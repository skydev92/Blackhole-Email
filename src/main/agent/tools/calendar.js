import { createHash } from "node:crypto";
import { z } from "zod";
import { tool, UNTRUSTED_HINT } from "./define.js";
import { AgentError, approvalIdSchema, canonicalJson, cursorSchema, expectedVersion, idempotencyKey, limitSchema, listOutput, notFound, page, shapes, untrusted } from "../schemas.js";
import { eventOf, hasOtherAttendees, interviewFieldsOf, invitationOf, looksLikeInterview, myResponseOf, offerOf, providerSeriesOf, seriesOf, threadSummary } from "../present.js";
import { readChanges, versionOf, versionsOf } from "../changes.js";
import { addDays, allDayDates, allDayStored, dateInZone, formatDate, freeSlots, isZone, isoInZone, mergeIntervals, overlaps, parseDate, parseHourMinute, parseInstant, spanOf, wallToInstant } from "../time.js";
import { isEventHiddenByAccount, normalizeCalendarScope, primaryCalendarIdOf, repeatFallsOnADay } from "../../../shared/calendar.js";

const DAY_MS = 864e5;
const MAX_RANGE_DAYS = 366;
/** Events longer than this that started before a range are not found by it, as in the window. */
const LOOKBACK_MS = 31 * DAY_MS;

const scopeSchema = z.enum(["this_occurrence", "this_and_following", "whole_series"]).default("this_occurrence")
  .describe("For a time of a repeating event: this one, this and later ones, or every one. Ignored for a single event.");
const timeText = z.string().min(10).max(40);
const TO_DATE_RULE = "A date (YYYY-MM-DD) is exclusive, like endDate: from 2027-04-13 to 2027-04-14 is the 13th only, and a to on the same date as from covers that one day.";
const range = {
  from: timeText.describe("Start of the range: ISO 8601 with offset, or a date (YYYY-MM-DD) read in the calendar's time zone."),
  to: timeText.describe(`End of the range: ISO 8601 with offset, or a date read in the calendar's time zone. ${TO_DATE_RULE} At most 366 days after from.`)
};
const recurrenceSchema = z.object({
  freq: z.enum(["daily", "weekly", "monthly", "yearly"]),
  interval: z.number().int().min(1).max(99).default(1),
  weekdays: z.array(z.number().int().min(0).max(6)).max(7).optional().describe("For weekly: 0 Sunday to 6 Saturday."),
  monthWeek: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(-1)]).optional().describe("For monthly: the nth weekday of the month, -1 for the last."),
  until: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Last day, YYYY-MM-DD."),
  count: z.number().int().min(1).max(730).optional()
}).strict();
const attendeeList = z.array(z.email()).max(100);
const workingHoursSchema = z.object({
  days: z.array(z.number().int().min(0).max(6)).min(1).max(7).describe("0 Sunday to 6 Saturday."),
  start: z.string().regex(/^\d{2}:\d{2}$/).describe("HH:MM, 00:00 to 24:00."),
  end: z.string().regex(/^\d{2}:\d{2}$/).describe("HH:MM, after start.")
}).strict();
const RESPONSES = { accepted: "accepted", tentative: "tentative", declined: "declined" };

function zoneOf(call, timeZone) {
  if (timeZone === void 0) return call.zone;
  if (!isZone(timeZone)) throw new AgentError("invalid_input", `${timeZone} isn’t an IANA time zone.`);
  return timeZone;
}

function instant(text, zone, what) {
  const ms = parseInstant(text, zone);
  if (ms === null) throw new AgentError("invalid_input", `${what} isn’t a date or an ISO 8601 time.`, { field: what });
  return ms;
}

/**
 * A from/to pair as epoch ms, read in `zone`. A date-only `to` is the start of that day, so it is
 * exclusive; on the same day as `from` it is the start of the next, so the range is that day.
 */
function rangeOf(args, call, defaults, zone = call.zone) {
  const fromMs = args.from ? instant(args.from, zone, "from") : defaults.fromMs;
  let toMs = args.to ? instant(args.to, zone, "to") : defaults.toMs;
  const toDate = parseDate(args.to);
  if (toDate && args.to === dateInZone(fromMs, zone)) toMs = wallToInstant(addDays(toDate, 1), zone);
  if (toMs <= fromMs) throw new AgentError("invalid_input", "to has to be after from.");
  if (toMs - fromMs > MAX_RANGE_DAYS * DAY_MS + 2 * 36e5) throw new AgentError("invalid_input", `A range can be at most ${MAX_RANGE_DAYS} days.`);
  return { fromMs, toMs };
}

function accountFilter(call, accountIds) {
  if (!accountIds) return call.accountIds;
  for (const id of accountIds) call.requireAccount(id);
  return new Set(accountIds);
}

/**
 * The allowed events overlapping [fromMs, toMs), earliest first. `calendarId` "primary" is each
 * account's primary calendar, as in the window; `shownOnly` leaves out calendars the user hid.
 */
function eventsBetween(call, fromMs, toMs, { accountIds, calendarId, shownOnly = false, zone = call.zone } = {}) {
  const allowed = accountIds ?? call.accountIds;
  const accounts = new Map(call.accounts.filter((a) => allowed.has(a.id)).map((a) => [a.id, a]));
  const inCalendar = (e) => {
    const primary = primaryCalendarIdOf(accounts.get(e.accountId));
    return normalizeCalendarScope(e.calendarId, primary) === normalizeCalendarScope(calendarId, primary);
  };
  return call.store
    .listCalendarEventsStarting(new Date(fromMs - LOOKBACK_MS).toISOString(), new Date(toMs).toISOString())
    .filter((e) => accounts.has(e.accountId) && (!calendarId || inCalendar(e)) && !(shownOnly && isEventHiddenByAccount(e, accounts.get(e.accountId))))
    .filter((e) => {
      const [s, end] = spanOf(e, zone);
      return s < toMs && end > fromMs;
    });
}

/** Presents events with their versions, reading each series once. */
function presentEvents(call, events) {
  const versions = versionsOf(call.sql, "event", events.map((e) => e.id));
  const series = new Map();
  return events.map((e) => {
    const seriesId = e.series?.id;
    if (seriesId && !series.has(seriesId)) series.set(seriesId, call.store.getCalendarSeries(seriesId));
    return eventOf(e, { version: versions.get(e.id) ?? 0, zone: call.zone, series: seriesId ? series.get(seriesId) : null, accountEmail: call.accountEmail(e.accountId) });
  });
}

const presentEvent = (call, event) => presentEvents(call, [event])[0];

/**
 * A repeating event the client may see, presented: one made here, or one synced from a provider and
 * not taken on here, known by its times. `time` is one of its times, when the caller has it.
 */
function visibleSeries(call, seriesId, time) {
  if (call.store.getCalendarSeries(seriesId)) {
    const series = call.series(seriesId);
    return { presented: seriesOf(series, { version: call.version("series", series.id), zone: call.zone }), title: series.event?.title };
  }
  const anchor = time ?? call.sql
    .prepare("SELECT payload FROM calendar_events WHERE json_extract(payload, '$.series.id') = ? AND json_extract(payload, '$.accountId') IN (SELECT value FROM json_each(?)) ORDER BY start_at LIMIT 1")
    .all(seriesId, JSON.stringify([...call.accountIds]))
    .map((r) => JSON.parse(r.payload))[0];
  if (!anchor) throw notFound("That series");
  return { presented: providerSeriesOf(seriesId, anchor, { zone: call.zone }), title: anchor.title };
}

function noteOf(call, eventId) {
  const found = call.store.eventBriefsByEvent().get(eventId);
  if (!found) return null;
  const { brief } = found;
  return {
    by: brief.by === "you" ? "user" : "ai",
    updatedAt: brief.updatedAt ?? null,
    fields: untrusted(interviewFieldsOf(brief.text)),
    content: untrusted({ text: brief.text ?? "" })
  };
}

function busyOf(event, includeTentative) {
  if (event.rsvp === "declined") return false;
  if (event.rsvp === "tentative" || event.rsvp === "pending") return includeTentative;
  return true;
}

/** What a create or update input says about times, as the app stores them. */
function timesFrom(args, call, current) {
  const zone = zoneOf(call, args.timeZone);
  const allDay = args.isAllDay ?? (args.startDate !== void 0 ? true : args.start !== void 0 ? false : Boolean(current?.isAllDay));
  if (allDay) {
    if (args.start !== void 0 || args.end !== void 0) throw new AgentError("invalid_input", "An all-day event takes startDate and endDate (YYYY-MM-DD), not start and end.");
    if (args.startDate === void 0 && args.endDate === void 0 && current?.isAllDay && args.isAllDay === void 0) return {};
    // All-day dates are kept in the computer's own zone, as the window keeps them, whatever the calendar's zone.
    const was = current?.isAllDay ? allDayDates(current) : null;
    const startDate = args.startDate ?? was?.startDate ?? null;
    if (!startDate || !parseDate(startDate)) throw new AgentError("invalid_input", "An all-day event needs startDate as YYYY-MM-DD.");
    const endDate = args.endDate ?? formatDate(addDays(parseDate(startDate), was ? daysBetween(was.startDate, was.endDate) : 1));
    if (!parseDate(endDate) || endDate <= startDate) throw new AgentError("invalid_input", "endDate is the day after the last day, after startDate.");
    return { isAllDay: true, ...allDayStored(startDate, endDate) };
  }
  if (args.startDate !== void 0 || args.endDate !== void 0) throw new AgentError("invalid_input", "startDate and endDate are for all-day events; use start and end, or set isAllDay.");
  if (current && args.start === void 0 && args.end === void 0 && args.isAllDay === void 0) return {};
  const startMs = args.start !== void 0 ? instant(args.start, zone, "start") : current ? Date.parse(current.startAt) : null;
  if (startMs === null) throw new AgentError("invalid_input", "A timed event needs start.");
  const keptLength = current && !current.isAllDay ? Date.parse(current.endAt) - Date.parse(current.startAt) : 30 * 6e4;
  const endMs = args.end !== void 0 ? instant(args.end, zone, "end") : startMs + keptLength;
  if (endMs <= startMs) throw new AgentError("invalid_input", "end has to be after start.");
  if (endMs - startMs > 31 * DAY_MS) throw new AgentError("invalid_input", "A timed event can last at most 31 days.");
  return { isAllDay: false, startAt: new Date(startMs).toISOString(), endAt: new Date(endMs).toISOString() };
}

function daysBetween(startDate, endDate) {
  const [a, b] = [parseDate(startDate), parseDate(endDate)];
  return Math.round((Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / DAY_MS);
}

function whenText(event, call) {
  return event.isAllDay ? `${allDayDates(event).startDate} (all day)` : isoInZone(Date.parse(event.startAt), call.zone);
}

function describeWhen(event, call) {
  return `${event.isAllDay ? "on" : "at"} ${whenText(event, call)}`;
}

const others = (event, call) => hasOtherAttendees(event, call.accountEmail(event.accountId));
const timesMoved = (patch, event) =>
  ["startAt", "endAt"].some((k) => k in patch && Date.parse(patch[k]) !== Date.parse(event[k])) || ("isAllDay" in patch && Boolean(patch.isAllDay) !== Boolean(event.isAllDay));

/**
 * What the other attendees see of an event, hashed. An approval on an event carries it, so a
 * change since (a new guest, other times) asks again.
 */
function seenFingerprint(event) {
  const seen = {
    title: event.title ?? "",
    startAt: event.startAt,
    endAt: event.endAt,
    isAllDay: Boolean(event.isAllDay),
    location: event.location ?? "",
    notes: event.notes ?? "",
    meetingUrl: event.meetingUrl ?? "",
    organizer: event.organizer ?? null,
    attendees: (event.attendees ?? []).map((a) => String(a).toLowerCase()).sort()
  };
  return createHash("sha256").update(canonicalJson(seen)).digest("hex");
}

const SEEN_FIELDS = [["title", "title"], ["location", "place"], ["notes", "description"], ["meetingUrl", "meeting link"]];

/** The changes in a patch the other attendees see, as an approval names them. Alerts are the user's own. */
function seenChanges(patch, event, call) {
  const quoted = (value) => (value ? `“${value.length > 120 ? `${value.slice(0, 120)}…` : value}”` : "nothing");
  const changes = SEEN_FIELDS.filter(([key]) => key in patch && (patch[key] ?? "") !== (event[key] ?? "")).map(([key, name]) => `${name} to ${quoted(patch[key])}`);
  if (timesMoved(patch, event)) changes.unshift(`time from ${whenText(event, call)} to ${whenText({ ...event, ...patch }, call)}`);
  return changes;
}

const isRepeating = (event) => Boolean(event.series?.id);

/** An event as an approval names it, with the times of a repeating one the change reaches. */
function named(event, scope) {
  const title = `“${event.title}”`;
  if (scope === "this_occurrence" || !isRepeating(event)) return title;
  return `${scope === "whole_series" ? "every occurrence" : "this and later occurrences"} of ${title}`;
}

/** What an undo put back; one that put nothing back fails, and its token stays to be tried again. */
function restored(value) {
  if (!value) throw new AgentError("not_found", "Nothing was put back: the change has already gone to the calendar provider, or what it changed is gone.");
  return value;
}

function requireEditable(call, event) {
  if (event.readOnly) throw new AgentError("forbidden_scope", "That event is on a read-only calendar.");
  const cal = call.accounts.find((a) => a.id === event.accountId)?.calendars?.find((c) => c.id === event.calendarId);
  if (cal?.canEdit === false) throw new AgentError("forbidden_scope", "That event is on a read-only calendar.");
}

const UNDO_FIELDS = ["title", "startAt", "endAt", "isAllDay", "location", "notes", "meetingUrl", "alertMinutes", "attendees"];

/**
 * The part of an event the user sees and the agent sets. Undo compares it, not the version: a sync,
 * a provider refusal or the provider's id rewrite the event without the user changing it.
 */
function seenByUser(event) {
  return JSON.stringify(UNDO_FIELDS.map((field) => {
    if (field === "startAt" || field === "endAt") return Date.parse(event[field]);
    if (field === "isAllDay") return Boolean(event[field]);
    if (field === "attendees") return (event.attendees ?? []).map((a) => String(a).toLowerCase()).sort();
    return event[field] || null;
  }));
}

/**
 * The undo of a change to repeating times. The app's own undo puts back what it changed; this
 * refuses first when the user changed one of the times the change left, so that edit isn't lost.
 */
function seriesUndo(call, change) {
  const left = change.added.map((time) => [time.id, seenByUser(time)]);
  return () => {
    for (const [id, seen] of left) {
      // A time that is gone was deleted or split off since: putting the old ones back would undo that too.
      const now = call.store.getCalendarEvent(call.store.calendarEventNowKnownAs(id));
      if (!now || seenByUser(now) !== seen) {
        throw new AgentError("version_conflict", "A time of this repeating event changed or was removed after this change, so undoing it would overwrite that. Nothing was put back.", { id: now?.id ?? id, currentVersion: now ? versionOf(call.sql, "event", now.id) : null });
      }
    }
    return restored(call.ctx.services.calendar.undoSeriesChange(change.changeId));
  };
}

/**
 * Applies a patch to one event, this and later ones, or the whole series, and returns the event
 * the change left plus an undo token for the window and calendar_undo.
 */
async function changeEvent(call, event, patch, scope, label) {
  const calendar = call.ctx.services.calendar;
  if (scope !== "this_occurrence" && isRepeating(event)) {
    const change = await calendar.changeSeries({ id: event.id, patch, scope: scope === "this_and_following" ? "following" : "all" });
    const undoToken = call.ctx.undo.add(call.client.id, label, seriesUndo(call, change), "calendar");
    const after = call.store.getCalendarEvent(call.store.calendarEventNowKnownAs(change.eventId ?? event.id));
    return { event: after, undoToken, removed: change.removed.length, added: change.added.length };
  }
  const before = Object.fromEntries(Object.keys(patch).map((k) => [k, event[k] ?? null]));
  const updated = calendar.updateEvent({ id: event.id, patch });
  const leftAs = updated && seenByUser(updated);
  const undoToken = call.ctx.undo.add(call.client.id, label, () => {
    const now = call.store.getCalendarEvent(call.store.calendarEventNowKnownAs(event.id));
    if (now && seenByUser(now) !== leftAs) {
      throw new AgentError("version_conflict", "The event changed again after this change, so undoing it would overwrite that. Nothing was put back.", { id: now.id, currentVersion: versionOf(call.sql, "event", now.id) });
    }
    restored(calendar.updateEvent({ id: event.id, patch: before }));
  }, "calendar");
  return { event: updated ?? call.store.getCalendarEvent(event.id), undoToken };
}

function changeResult(call, done, summary, activity) {
  return {
    result: { event: done.event ? presentEvent(call, done.event) : null, undoToken: done.undoToken, ...done.removed !== void 0 ? { timesRemoved: done.removed, timesAdded: done.added } : {} },
    summary,
    targets: done.event ? [done.event.id] : [],
    activity: { message: activity, undoToken: done.undoToken }
  };
}

const eventFields = {
  title: z.string().min(1).max(500).optional(),
  start: timeText.optional().describe("ISO 8601 with offset, or a local date-time read in timeZone."),
  end: timeText.optional().describe("As start. Left out, an update keeps the length; a new event lasts 30 minutes."),
  startDate: z.string().optional().describe("All-day events: first day, YYYY-MM-DD."),
  endDate: z.string().optional().describe("All-day events: the day after the last day, YYYY-MM-DD. Left out, a change keeps the number of days and a new event lasts one day."),
  isAllDay: z.boolean().optional(),
  timeZone: z.string().max(64).optional().describe("IANA zone for local times. Default: the calendar's."),
  location: z.string().max(2000).optional(),
  description: z.string().max(20000).optional(),
  meetingUrl: z.url().max(2000).optional(),
  alertMinutes: z.array(z.number().int().min(0).max(40320)).max(5).optional()
};

function patchFrom(args, call, current) {
  const patch = { ...timesFrom(args, call, current) };
  if (args.title !== void 0) patch.title = args.title;
  if (args.location !== void 0) patch.location = args.location;
  if (args.description !== void 0) patch.notes = args.description;
  if (args.meetingUrl !== void 0) patch.meetingUrl = args.meetingUrl;
  if (args.alertMinutes !== void 0) patch.alertMinutes = args.alertMinutes;
  return patch;
}

/** A create input's times as the app stores them; a repeat that never falls on a day is refused. */
function createTimes(args, call) {
  const times = timesFrom(args, call, null);
  if (args.recurrence && !repeatFallsOnADay({ ...times, repeat: args.recurrence, timeZone: zoneOf(call, args.timeZone) })) {
    throw new AgentError("invalid_input", "That repeat never falls on a day, so nothing was created.", { field: "recurrence" });
  }
  return times;
}

function sameEvent(a, b) {
  return String(a.title ?? "").trim().toLowerCase() === String(b.title ?? "").trim().toLowerCase() && Date.parse(a.startAt) === Date.parse(b.startAt);
}

/** Calendar reads: events, series, invitations, notes, availability offers, holidays, interviews. */
export function calendarReadTools() {
  return [
    tool({
      name: "calendar_list_calendars",
      title: "List calendars",
      description: "The calendars of each allowed account, with whether they can be changed.",
      scope: "calendar:read",
      input: {},
      output: { calendars: z.array(z.looseObject({ accountId: z.string(), id: z.string(), name: z.string(), isPrimary: z.boolean(), canEdit: z.boolean() })), timeZone: z.string() },
      run(_args, call) {
        const calendars = call.accounts.flatMap((a) =>
          (a.calendars?.length ? a.calendars : [{ id: "primary", name: a.email, isPrimary: true, canEdit: true }]).map((c) => ({
            accountId: a.id,
            id: c.id,
            name: c.name ?? c.id,
            isPrimary: Boolean(c.isPrimary),
            canEdit: c.canEdit !== false
          }))
        );
        return { result: { calendars, timeZone: call.zone }, summary: `${calendars.length} calendars.` };
      }
    }),
    tool({
      name: "calendar_list_events",
      title: "List events",
      description: `Events overlapping a range of at most 366 days, earliest first. All-day events have startDate and an exclusive endDate instead of start and end. Times carry the event's offset.${UNTRUSTED_HINT}`,
      scope: "calendar:read",
      input: { ...range, accountIds: z.array(z.string()).max(50).optional(), calendarId: z.string().optional(), includeDeclined: z.boolean().default(true), limit: limitSchema, cursor: cursorSchema },
      output: listOutput(shapes.event, "events"),
      run(args, call) {
        const { fromMs, toMs } = rangeOf(args, call, {});
        const events = eventsBetween(call, fromMs, toMs, { accountIds: accountFilter(call, args.accountIds), calendarId: args.calendarId })
          .filter((e) => args.includeDeclined || e.rsvp !== "declined");
        const { slice, nextCursor, total } = page(events, args, { tool: "events", fromMs, toMs, a: args.accountIds, c: args.calendarId, d: args.includeDeclined });
        return { result: { events: presentEvents(call, slice), nextCursor }, summary: `${total} events, ${slice.length} shown.` };
      }
    }),
    tool({
      name: "calendar_search_events",
      title: "Search events",
      description: `Events whose title, location, description or attendees contain the words, in a range (default: 180 days back to 180 days ahead).${UNTRUSTED_HINT}`,
      scope: "calendar:read",
      input: { query: z.string().min(1).max(200), from: range.from.optional(), to: range.to.optional(), limit: limitSchema, cursor: cursorSchema },
      output: listOutput(shapes.event, "events"),
      run(args, call) {
        const now = Date.now();
        const { fromMs, toMs } = rangeOf(args, call, { fromMs: now - 180 * DAY_MS, toMs: now + 180 * DAY_MS });
        const words = args.query.toLowerCase().split(/\s+/).filter(Boolean);
        const events = eventsBetween(call, fromMs, toMs).filter((e) => {
          const text = [e.title, e.location, e.notes, ...(e.attendees ?? []), e.organizer].filter(Boolean).join(" ").toLowerCase();
          return words.every((w) => text.includes(w));
        });
        const { slice, nextCursor, total } = page(events, args, { tool: "search-events", q: args.query, fromMs, toMs });
        return { result: { events: presentEvents(call, slice), nextCursor }, summary: `${total} events match.` };
      }
    }),
    tool({
      name: "calendar_get_event",
      title: "Get an event",
      description: `One event with its note, its series rule if it repeats, and the invitation conversation if there is one.${UNTRUSTED_HINT}`,
      scope: "calendar:read",
      input: { eventId: z.string() },
      output: { event: shapes.event, note: z.looseObject({}).nullable(), series: shapes.series.nullable(), invitationThreadId: z.string().nullable() },
      run(args, call) {
        const event = call.event(args.eventId);
        const series = event.series?.id ? visibleSeries(call, event.series.id, event) : null;
        const invite = call.store.inviteThreadOf(event);
        return {
          result: {
            event: presentEvent(call, event),
            note: noteOf(call, event.id),
            series: series?.presented ?? null,
            invitationThreadId: invite && call.accountIds.has(invite.accountId) ? invite.id : null
          },
          summary: event.title ?? "Event",
          targets: [event.id]
        };
      }
    }),
    tool({
      name: "calendar_get_series",
      title: "Get a repeating event",
      description: "A repeating event's rule, time zone, cancelled times, and its next times. Give seriesId, or eventId of one of its times. A series synced from Google or Outlook that hasn't been changed here has rule null: the app knows only its synced times.",
      scope: "calendar:read",
      input: { seriesId: z.string().optional(), eventId: z.string().optional(), upcoming: z.number().int().min(0).max(50).default(10) },
      output: { series: shapes.series, upcoming: z.array(shapes.event) },
      run(args, call) {
        const event = !args.seriesId && args.eventId ? call.event(args.eventId) : null;
        const seriesId = args.seriesId ?? event?.series?.id;
        if (!seriesId) throw new AgentError("invalid_input", args.eventId ? "That event doesn’t repeat." : "Give seriesId or eventId.");
        const { presented, title } = visibleSeries(call, seriesId, event);
        const times = call.sql
          .prepare("SELECT payload FROM calendar_events WHERE json_extract(payload, '$.series.id') = ? AND json_extract(payload, '$.accountId') = ? AND start_at >= ? ORDER BY start_at LIMIT ?")
          .all(seriesId, presented.accountId, new Date().toISOString(), args.upcoming)
          .map((r) => JSON.parse(r.payload));
        return {
          result: { series: presented, upcoming: presentEvents(call, times) },
          summary: title ?? "Repeating event",
          targets: [seriesId]
        };
      }
    }),
    tool({
      name: "calendar_get_upcoming",
      title: "Upcoming events",
      description: `Events happening now or starting in the next hours (default 24, at most 168).${UNTRUSTED_HINT}`,
      scope: "calendar:read",
      input: { hours: z.number().int().min(1).max(168).default(24), includeDeclined: z.boolean().default(false), limit: limitSchema },
      output: { events: z.array(shapes.event), now: z.string() },
      run(args, call) {
        const now = Date.now();
        const events = eventsBetween(call, now, now + args.hours * 36e5).filter((e) => args.includeDeclined || e.rsvp !== "declined").slice(0, args.limit);
        return { result: { events: presentEvents(call, events), now: isoInZone(now, call.zone) }, summary: `${events.length} events in the next ${args.hours} hours.` };
      }
    }),
    tool({
      name: "calendar_list_invitations",
      title: "List invitations",
      description: `Meeting invitations received by email. status needs_action (default) lists those not answered yet; past ones are left out unless includePast.${UNTRUSTED_HINT}`,
      scope: "calendar:read",
      input: { status: z.enum(["needs_action", "all"]).default("needs_action"), includePast: z.boolean().default(false), limit: limitSchema, cursor: cursorSchema },
      output: listOutput(shapes.invitation, "invitations"),
      run(args, call) {
        const now = Date.now();
        const threads = call.sql
          .prepare("SELECT id FROM threads WHERE json_extract(payload, '$.calendarInvite') IS NOT NULL ORDER BY last_message_at DESC LIMIT 2000")
          .all()
          .map((r) => call.store.getThreadById(r.id))
          .filter((t) => t && call.accountIds.has(t.accountId) && t.mailbox !== "trash" && t.mailbox !== "spam")
          .filter((t) => args.includePast || Date.parse(t.calendarInvite.endAt ?? t.calendarInvite.startAt) >= now)
          .filter((t) => args.status === "all" || (t.calendarInvite.method !== "cancel" && myResponseOf(t.calendarInvite.rsvp) === "needs_action"));
        const { slice, nextCursor, total } = page(threads, args, { tool: "invitations", s: args.status, p: args.includePast });
        return { result: { invitations: slice.map((t) => invitationOf(t, call.zone)), nextCursor }, summary: `${total} invitations.` };
      }
    }),
    tool({
      name: "calendar_get_event_brief",
      title: "Get an event's note",
      description: `The note on an event, written by the user or by the app's AI, with any Role, Company, Stage, Interviewer and Via lines picked out.${UNTRUSTED_HINT}`,
      scope: "calendar:read",
      input: { eventId: z.string() },
      output: { eventId: z.string(), note: z.looseObject({}).nullable() },
      run(args, call) {
        const event = call.event(args.eventId);
        const note = noteOf(call, event.id);
        return { result: { eventId: event.id, note }, summary: note ? "Note found." : "No note yet.", targets: [event.id] };
      }
    }),
    tool({
      name: "calendar_list_availability_offers",
      title: "List availability offers",
      description: "Saved sets of times offered to someone for a meeting, with where they were sent.",
      scope: "calendar:read",
      input: { limit: limitSchema, cursor: cursorSchema },
      output: listOutput(shapes.offer, "offers"),
      run(args, call) {
        const offers = call.store.listAvailabilityOffers().filter((o) => call.accountIds.has(o.accountId));
        const { slice, nextCursor, total } = page(offers, args, { tool: "offers" });
        return { result: { offers: slice.map((o) => offerOf(o, call.zone)), nextCursor }, summary: `${total} offers.` };
      }
    }),
    tool({
      name: "calendar_list_holidays",
      title: "List public holidays",
      description: "Public holidays for countries (ISO 3166 codes such as US or DE) and years.",
      scope: "calendar:read",
      annotations: { openWorldHint: true },
      input: { countries: z.array(z.string().regex(/^[A-Za-z]{2}$/)).min(1).max(10), years: z.array(z.number().int().min(1975).max(2100)).min(1).max(5) },
      output: { holidays: z.array(z.looseObject({})) },
      async run(args, call) {
        const found = await call.ctx.services.calendar.listHolidays({ countries: args.countries.map((c) => c.toUpperCase()), years: args.years });
        const holidays = Array.isArray(found) ? found : found?.holidays ?? [];
        return { result: { holidays }, summary: `${holidays.length} holidays.` };
      }
    }),
    tool({
      name: "calendar_get_interviews",
      title: "Find interviews",
      description: `Events that look like job interviews (by their note's Role/Company/Stage lines, title or linked conversation), with the parsed fields, the linked conversation and any earlier reschedules. Default range: 30 days back to 90 ahead.${UNTRUSTED_HINT}`,
      scope: "calendar:read",
      input: { from: range.from.optional(), to: range.to.optional(), limit: limitSchema },
      output: { interviews: z.array(z.looseObject({ event: shapes.event })) },
      run(args, call) {
        const now = Date.now();
        const { fromMs, toMs } = rangeOf(args, call, { fromMs: now - 30 * DAY_MS, toMs: now + 90 * DAY_MS });
        const notes = call.store.eventBriefsByEvent();
        const found = [];
        for (const event of eventsBetween(call, fromMs, toMs)) {
          const fields = interviewFieldsOf(notes.get(event.id)?.brief?.text);
          const invite = call.store.inviteThreadOf(event);
          const linked = invite && call.accountIds.has(invite.accountId) ? invite : null;
          if (!looksLikeInterview(event, fields, linked)) continue;
          found.push({ event, fields, linked });
          if (found.length >= args.limit) break;
        }
        const presented = presentEvents(call, found.map((f) => f.event));
        const interviews = found.map((f, i) => ({
          event: presented[i],
          fields: untrusted(f.fields),
          linkedThread: f.linked ? threadSummary(f.linked, call.version("thread", f.linked.id), call.zone) : null,
          reschedules: readChanges(call.sql, { ids: [f.event.id], entities: ["event"], accountIds: call.accountIds, limit: 100, newest: true }).changes.filter((c) => c.kind === "rescheduled").slice(-20)
        }));
        return { result: { interviews }, summary: `${interviews.length} interviews.` };
      }
    }),
    tool({
      name: "calendar_create_event_from_email",
      title: "Suggest events from an email",
      description: `Reads one email with the app's AI and suggests calendar events from it (title, times, location). Nothing is created: pass a suggestion to calendar_create_event. Uses the latest message when messageId is left out.${UNTRUSTED_HINT}`,
      scope: "calendar:read",
      extraScopes: () => ["mail:read:body"],
      annotations: { openWorldHint: true, idempotentHint: false },
      input: { threadId: z.string(), messageId: z.string().optional() },
      output: { suggestions: z.array(z.looseObject({})) },
      async run(args, call) {
        const thread = call.thread(args.threadId);
        const message = args.messageId ? thread.messages.find((m) => m.id === args.messageId) : thread.messages.at(-1);
        if (!message) throw notFound("That message");
        const answer = await call.ctx.services.calendar.suggestEvent(thread.id, message.id);
        if (answer?.error) throw new AgentError("provider_error", answer.error);
        const suggestions = (answer?.suggestions ?? []).map((s) => ({ ...s, untrusted: true }));
        return { result: { suggestions }, summary: `${suggestions.length} suggestions.`, targets: [thread.id] };
      }
    })
  ];
}

/** Free and busy time, conflicts, and saved availability offers. */
export function availabilityTools(ctx) {
  const workingHours = (args) => args.workingHours ?? ctx.workingHours();
  return [
    tool({
      name: "calendar_check_availability",
      title: "Check a time",
      description: "Whether the user is free from start to end, and the events in the way. Declined events never count; tentative and unanswered ones count unless includeTentative is false.",
      scope: "calendar:availability",
      input: { start: timeText, end: timeText, accountIds: z.array(z.string()).max(50).optional(), includeTentative: z.boolean().default(true) },
      output: { free: z.boolean(), conflicts: z.array(shapes.event) },
      run(args, call) {
        const startMs = instant(args.start, call.zone, "start");
        const endMs = instant(args.end, call.zone, "end");
        if (endMs <= startMs) throw new AgentError("invalid_input", "end has to be after start.");
        if (endMs - startMs > 31 * DAY_MS) throw new AgentError("invalid_input", "Check at most 31 days at once.");
        const conflicts = eventsBetween(call, startMs, endMs, { accountIds: accountFilter(call, args.accountIds), shownOnly: true }).filter((e) => !e.isAllDay && busyOf(e, args.includeTentative));
        return { result: { free: conflicts.length === 0, conflicts: presentEvents(call, conflicts) }, summary: conflicts.length ? `Busy: ${conflicts.length} events.` : "Free." };
      }
    }),
    tool({
      name: "calendar_find_free_slots",
      title: "Find free times",
      description: "Free times of durationMinutes in a range, inside working hours (Settings → AI Agent Integrations, or workingHours here), keeping bufferMinutes clear around busy time. All-day events don't block time unless allDayBlocks.",
      scope: "calendar:availability",
      input: {
        from: timeText.describe("Start of the range: ISO 8601 with offset, or a date (YYYY-MM-DD) read in timeZone."),
        to: timeText.describe(`End of the range: ISO 8601 with offset, or a date read in timeZone. ${TO_DATE_RULE} At most 366 days after from.`),
        durationMinutes: z.number().int().min(5).max(24 * 60),
        bufferMinutes: z.number().int().min(0).max(240).default(0),
        workingHours: workingHoursSchema.optional(),
        timeZone: z.string().max(64).optional().describe("Zone the working hours and a date-only from or to are in. Default: the calendar's."),
        accountIds: z.array(z.string()).max(50).optional(),
        includeTentative: z.boolean().default(true),
        allDayBlocks: z.boolean().default(false),
        limit: limitSchema
      },
      output: { slots: z.array(shapes.slot), timeZone: z.string(), workingHours: z.looseObject({}) },
      run(args, call) {
        const zone = zoneOf(call, args.timeZone);
        const hours = workingHours(args);
        if (!parseHourMinute(hours.start) || !parseHourMinute(hours.end) || hours.end <= hours.start) {
          throw new AgentError("invalid_input", "workingHours need start and end as HH:MM from 00:00 to 24:00, with end after start.", { field: "workingHours" });
        }
        const range = rangeOf(args, call, {}, zone);
        const fromMs = Math.max(range.fromMs, Date.now());
        const toMs = range.toMs;
        // Busy time just outside the range still needs its buffer kept clear inside it.
        const bufferMs = args.bufferMinutes * 6e4;
        const busy = eventsBetween(call, fromMs - bufferMs, toMs + bufferMs, { accountIds: accountFilter(call, args.accountIds), shownOnly: true, zone })
          .filter((e) => busyOf(e, args.includeTentative) && (args.allDayBlocks || !e.isAllDay))
          .map((e) => spanOf(e, zone));
        const slots = freeSlots({ busy, fromMs, toMs, zone, durationMinutes: args.durationMinutes, bufferMinutes: args.bufferMinutes, workingHours: hours, limit: args.limit });
        return {
          result: { slots: slots.map(([s, e]) => ({ start: isoInZone(s, zone), end: isoInZone(e, zone) })), timeZone: zone, workingHours: { days: hours.days, start: hours.start, end: hours.end } },
          summary: `${slots.length} free times.`
        };
      }
    }),
    tool({
      name: "calendar_detect_conflicts",
      title: "Find overlapping events",
      description: "Pairs of timed events that overlap in a range, leaving out declined ones, plus the merged busy time per day.",
      scope: "calendar:availability",
      input: { ...range, accountIds: z.array(z.string()).max(50).optional(), includeTentative: z.boolean().default(true) },
      output: { conflicts: z.array(z.looseObject({ first: shapes.event, second: shapes.event, overlapMinutes: z.number() })), busyMinutesByDay: z.record(z.string(), z.number()) },
      run(args, call) {
        const { fromMs, toMs } = rangeOf(args, call, {});
        const events = eventsBetween(call, fromMs, toMs, { accountIds: accountFilter(call, args.accountIds), shownOnly: true }).filter((e) => !e.isAllDay && busyOf(e, args.includeTentative));
        const shown = new Map(presentEvents(call, events).map((p) => [p.id, p]));
        const pairs = overlaps(events.map((e) => ({ event: e, span: spanOf(e) })));
        const busyMinutesByDay = {};
        for (const [s, e] of mergeIntervals(events.map((e) => spanOf(e)))) {
          const end = Math.min(e, toMs);
          for (let at = Math.max(s, fromMs); at < end; ) {
            const day = dateInZone(at, call.zone);
            const dayEnd = Math.min(end, wallToInstant(addDays(parseDate(day), 1), call.zone));
            busyMinutesByDay[day] = (busyMinutesByDay[day] ?? 0) + Math.round((dayEnd - at) / 6e4);
            at = dayEnd;
          }
        }
        return {
          result: {
            conflicts: pairs.map(([a, b]) => ({
              first: shown.get(a.event.id),
              second: shown.get(b.event.id),
              overlapMinutes: Math.round((Math.min(a.span[1], b.span[1]) - Math.max(a.span[0], b.span[0])) / 6e4)
            })),
            busyMinutesByDay
          },
          summary: `${pairs.length} conflicts.`
        };
      }
    }),
    tool({
      name: "calendar_save_availability_offer",
      kind: "write",
      title: "Save an availability offer",
      description: "Saves a set of times to offer someone (for example a recruiter), as the window's availability picker does. Give offerId to change one. Nothing is sent; put the times in an email with the compose tools.",
      scope: "calendar:availability",
      input: {
        offerId: z.string().optional(),
        accountId: z.string(),
        company: z.string().min(1).max(200),
        minimumMinutes: z.number().int().min(5).max(24 * 60),
        dailyMinutes: z.number().int().min(5).max(24 * 60),
        totalMinutes: z.number().int().min(5).max(30 * 24 * 60),
        slots: z.array(z.object({ start: timeText, end: timeText }).strict()).min(1).max(200),
        timeZone: z.string().max(64).optional(),
        replyThreadId: z.string().optional()
      },
      output: { offer: shapes.offer },
      async run(args, call) {
        call.requireAccount(args.accountId);
        const zone = zoneOf(call, args.timeZone);
        if (args.offerId && !call.store.listAvailabilityOffers().some((o) => o.id === args.offerId && call.accountIds.has(o.accountId))) throw notFound("That offer");
        if (args.replyThreadId) call.thread(args.replyThreadId);
        const slots = args.slots.map((s) => {
          const startMs = instant(s.start, zone, "slot start");
          const endMs = instant(s.end, zone, "slot end");
          if (endMs <= startMs) throw new AgentError("invalid_input", "Each slot's end has to be after its start.");
          return { startAt: new Date(startMs).toISOString(), endAt: new Date(endMs).toISOString(), day: dateInZone(startMs, zone) };
        });
        const offer = await call.ctx.services.calendar.saveAvailability({
          ...args.offerId ? { id: args.offerId } : {},
          ...args.replyThreadId ? { replyThreadId: args.replyThreadId } : {},
          accountId: args.accountId,
          company: args.company,
          minimumMinutes: args.minimumMinutes,
          dailyMinutes: args.dailyMinutes,
          totalMinutes: args.totalMinutes,
          timeZone: zone,
          dates: [...new Set(slots.map((s) => s.day))],
          slots: slots.map(({ startAt, endAt }) => ({ startAt, endAt }))
        });
        return { result: { offer: offerOf(offer, call.zone) }, summary: "Availability saved.", targets: [offer.id], activity: { message: `Saved availability for ${offer.company}` } };
      }
    }),
    tool({
      name: "calendar_delete_availability_offer",
      kind: "write",
      title: "Delete an availability offer",
      description: "Deletes a saved availability offer. Emails already sent are not changed.",
      scope: "calendar:availability",
      annotations: { destructiveHint: true, idempotentHint: true },
      input: { offerId: z.string() },
      output: { deleted: z.string() },
      async run(args, call) {
        const offer = call.store.listAvailabilityOffers().find((o) => o.id === args.offerId && call.accountIds.has(o.accountId));
        if (!offer) throw notFound("That offer");
        await call.ctx.services.calendar.deleteAvailability(offer.id);
        return { result: { deleted: offer.id }, summary: "Offer deleted.", targets: [offer.id], activity: { message: `Deleted availability for ${offer.company ?? "an offer"}` } };
      }
    })
  ];
}

/** Calendar writes. Anything that reaches other people waits for the user's approval in the app. */
export function calendarWriteTools() {
  const removeEvent = (name, title, description, organizerOnly) =>
    tool({
      name,
      kind: "write",
      title,
      description,
      scope: "calendar:cancel",
      annotations: { destructiveHint: true, openWorldHint: true },
      input: { eventId: z.string(), scope: scopeSchema, expectedVersion: expectedVersion.optional(), approvalId: approvalIdSchema },
      output: { removed: z.array(z.string()), undoToken: z.string() },
      approval(args, call) {
        const event = call.event(args.eventId);
        if (!others(event, call)) return null;
        return { summary: `${title} ${named(event, args.scope)} ${describeWhen(event, call)}; the other attendees are told.`, targets: [event.id], fingerprint: seenFingerprint(event) };
      },
      async run(args, call) {
        const event = call.event(args.eventId);
        call.checkVersion("event", event.id, args.expectedVersion, () => presentEvent(call, event));
        requireEditable(call, event);
        const me = String(call.accountEmail(event.accountId) ?? "").toLowerCase();
        if (organizerOnly && event.organizer && String(event.organizer).toLowerCase() !== me) {
          throw new AgentError("invalid_input", "Someone else organizes this meeting, so it can’t be cancelled from here. Decline it with calendar_respond_to_invitation, or take it off the calendar with calendar_delete_event.");
        }
        const calendar = call.ctx.services.calendar;
        const repeating = isRepeating(event);
        let undoToken;
        let removed = [event.id];
        const label = `${title} “${event.title}”`;
        if (!repeating || args.scope === "this_occurrence") {
          calendar.deleteEvent(event.id);
          undoToken = call.ctx.undo.add(call.client.id, label, () => restored(calendar.undoDeleteEvent(event.id, event)), "calendar");
        } else if (args.scope === "this_and_following") {
          const change = await calendar.deleteSeriesFrom(event.id);
          removed = change.removed;
          undoToken = call.ctx.undo.add(call.client.id, label, seriesUndo(call, change), "calendar");
        } else {
          // The app deletes the times on this event's account, so those it took off are the ones reported.
          const ids = call.sql
            .prepare("SELECT id FROM calendar_events WHERE json_extract(payload, '$.series.id') = ? AND json_extract(payload, '$.accountId') = ?")
            .all(event.series.id, event.accountId)
            .map((r) => r.id);
          const seriesId = calendar.deleteSeries(event.id);
          removed = ids.filter((id) => !call.store.getCalendarEvent(id));
          undoToken = call.ctx.undo.add(call.client.id, label, () => restored(calendar.undoDeleteSeries(seriesId)), "calendar");
        }
        return {
          result: { removed, undoToken },
          summary: `${title}: ${removed.length === 1 ? "1 event" : `${removed.length} times`}.`,
          targets: removed,
          activity: { message: `${title} “${event.title}”`, undoToken }
        };
      }
    });

  const changeAttendees = (name, title, adding) =>
    tool({
      name,
      kind: "write",
      title,
      description: `${adding ? "Invites people to" : "Takes people off"} an event. The provider emails them, so this always needs the user's approval.`,
      scope: "calendar:invite",
      annotations: { openWorldHint: true, idempotentHint: true },
      input: { eventId: z.string(), emails: attendeeList.min(1), scope: scopeSchema, expectedVersion: expectedVersion.optional(), approvalId: approvalIdSchema },
      output: { event: shapes.event.nullable(), undoToken: z.string() },
      approval(args, call) {
        const event = call.event(args.eventId);
        return { summary: `${adding ? "Invite" : "Remove"} ${args.emails.join(", ")} ${adding ? "to" : "from"} ${named(event, args.scope)} ${describeWhen(event, call)}.`, targets: [event.id], fingerprint: seenFingerprint(event) };
      },
      async run(args, call) {
        const event = call.event(args.eventId);
        call.checkVersion("event", event.id, args.expectedVersion, () => presentEvent(call, event));
        requireEditable(call, event);
        const lower = new Set(args.emails.map((e) => e.toLowerCase()));
        const current = event.attendees ?? [];
        const kept = current.filter((a) => !lower.has(String(a).toLowerCase()));
        const attendees = adding ? [...current, ...args.emails.filter((e) => !current.some((a) => String(a).toLowerCase() === e.toLowerCase()))] : kept;
        const done = await changeEvent(call, event, { attendees: attendees.includes("you") ? attendees : ["you", ...attendees] }, args.scope, `${title} on “${event.title}”`);
        return changeResult(call, done, `${title}: ${args.emails.length}.`, `${adding ? "Invited" : "Removed"} ${args.emails.join(", ")} ${adding ? "to" : "from"} “${event.title}”`);
      }
    });

  /** Creates still running, by client and idempotency key. */
  const creating = new Map();
  async function createEvent(args, call) {
    const account = call.requireAccount(args.accountId);
    const times = createTimes(args, call);
    if (args.calendarId && account.calendars?.length && !account.calendars.some((c) => c.id === args.calendarId)) throw notFound("That calendar");
    if (!args.allowDuplicate) {
      const near = Date.parse(times.startAt);
      const twin = call.store.listCalendarEventsStarting(new Date(near - 6e4).toISOString(), new Date(near + 6e4).toISOString())
        .find((e) => e.accountId === account.id && sameEvent(e, { title: args.title, startAt: times.startAt }));
      if (twin) {
        throw new AgentError("invalid_input", `“${args.title}” is already on the calendar at that time. Pass allowDuplicate: true to add another.`, { duplicateEventId: twin.id });
      }
    }
    const created = await call.ctx.services.calendar.createEvent({
      accountId: account.id,
      ...args.calendarId ? { calendarId: args.calendarId } : {},
      title: args.title,
      ...times,
      location: args.location,
      notes: args.description,
      meetingUrl: args.meetingUrl,
      alertMinutes: args.alertMinutes,
      attendees: args.attendees?.length ? ["you", ...args.attendees] : void 0,
      ...args.recurrence ? { repeat: args.recurrence, timeZone: zoneOf(call, args.timeZone) } : {}
    });
    const event = call.store.getCalendarEvent(created.id) ?? created;
    return {
      result: { event: presentEvent(call, event) },
      summary: `Created “${args.title}” ${describeWhen(event, call)}.`,
      targets: [event.id],
      activity: { message: `Created “${args.title}”` }
    };
  }

  return [
    tool({
      name: "calendar_create_event",
      kind: "write",
      title: "Create an event",
      description: "Creates an event, or a repeating one with recurrence; a recurrence that never falls on a day is refused. With attendees it needs the calendar:invite scope and the user's approval, since the provider emails them. An event with the same title and start on the account is refused as a duplicate unless allowDuplicate; a call repeated with the same idempotencyKey returns the event the first one made.",
      scope: "calendar:write",
      idempotent: true,
      annotations: { openWorldHint: true },
      extraScopes: (args) => (args.attendees?.length ? ["calendar:invite"] : []),
      input: {
        accountId: z.string(),
        calendarId: z.string().optional(),
        ...eventFields,
        title: z.string().min(1).max(500),
        attendees: attendeeList.optional(),
        recurrence: recurrenceSchema.optional(),
        allowDuplicate: z.boolean().default(false),
        idempotencyKey,
        approvalId: approvalIdSchema
      },
      output: { event: shapes.event },
      approval(args, call) {
        if (!args.attendees?.length) return null;
        call.requireAccount(args.accountId);
        const times = createTimes(args, call);
        return {
          summary: `Create “${args.title}” ${describeWhen(times, call)}${args.recurrence ? `, repeating ${args.recurrence.freq}` : ""}, inviting ${args.attendees.join(", ")}.`,
          details: { title: args.title, attendees: args.attendees }
        };
      },
      async run(args, call) {
        if (!args.idempotencyKey) return createEvent(args, call);
        // A repeat of a call still running, as when the client gave up waiting on the provider, gets its event.
        const key = `${call.client.id}\0${args.idempotencyKey}`;
        const running = creating.get(key);
        if (running) return { ...await running, replayed: true };
        const work = createEvent(args, call).finally(() => creating.delete(key));
        creating.set(key, work);
        return work;
      }
    }),
    tool({
      name: "calendar_update_event",
      kind: "write",
      title: "Change an event",
      description: "Changes an event's title, times, location, description, meeting link or alerts. Fields left out stay. For a repeating event, scope picks which times change. Changing a meeting with other attendees needs the user's approval, except for alerts.",
      scope: "calendar:write",
      annotations: { openWorldHint: true, idempotentHint: true },
      input: { eventId: z.string(), scope: scopeSchema, expectedVersion: expectedVersion.optional(), ...eventFields, approvalId: approvalIdSchema },
      output: { event: shapes.event.nullable(), undoToken: z.string() },
      approval(args, call) {
        const event = call.event(args.eventId);
        const changes = others(event, call) ? seenChanges(patchFrom(args, call, event), event, call) : [];
        if (!changes.length) return null;
        return { summary: `Change the ${changes.join(", the ")} of ${named(event, args.scope)}; the other attendees are told.`, targets: [event.id], fingerprint: seenFingerprint(event) };
      },
      async run(args, call) {
        const event = call.event(args.eventId);
        call.checkVersion("event", event.id, args.expectedVersion, () => presentEvent(call, event));
        requireEditable(call, event);
        const patch = patchFrom(args, call, event);
        if (Object.keys(patch).length === 0) throw new AgentError("invalid_input", "Nothing to change.");
        const done = await changeEvent(call, event, patch, args.scope, `Change “${event.title}”`);
        return changeResult(call, done, `Changed “${done.event?.title ?? event.title}”.`, `Changed “${event.title}”`);
      }
    }),
    tool({
      name: "calendar_reschedule_event",
      kind: "write",
      title: "Reschedule an event",
      description: "Moves an event to a new start (end left out keeps its length), or new all-day dates. For a repeating event, scope picks which times move. With other attendees it needs the user's approval.",
      scope: "calendar:write",
      annotations: { openWorldHint: true, idempotentHint: true },
      input: {
        eventId: z.string(),
        scope: scopeSchema,
        expectedVersion: expectedVersion.optional(),
        start: eventFields.start,
        end: eventFields.end,
        startDate: eventFields.startDate,
        endDate: eventFields.endDate,
        timeZone: eventFields.timeZone,
        approvalId: approvalIdSchema
      },
      output: { event: shapes.event.nullable(), undoToken: z.string() },
      approval(args, call) {
        const event = call.event(args.eventId);
        if (!others(event, call)) return null;
        const patch = timesFrom(args, call, event);
        return { summary: `Move ${named(event, args.scope)} from ${whenText(event, call)} to ${whenText({ ...event, ...patch }, call)}; the other attendees are told.`, targets: [event.id], fingerprint: seenFingerprint(event) };
      },
      async run(args, call) {
        if (args.start === void 0 && args.startDate === void 0) throw new AgentError("invalid_input", "Give start, or startDate for an all-day event.");
        const event = call.event(args.eventId);
        call.checkVersion("event", event.id, args.expectedVersion, () => presentEvent(call, event));
        requireEditable(call, event);
        const patch = timesFrom(args, call, event);
        const done = await changeEvent(call, event, patch, args.scope, `Reschedule “${event.title}”`);
        return changeResult(call, done, `Moved “${event.title}” ${describeWhen(done.event ?? { ...event, ...patch }, call)}.`, `Rescheduled “${event.title}”`);
      }
    }),
    removeEvent(
      "calendar_cancel_event",
      "Cancel",
      "Cancels a meeting the user organizes, telling the attendees. Refused for a meeting someone else organizes: decline it instead. Needs the user's approval when others attend; calendar_undo brings it back for a while.",
      true
    ),
    removeEvent(
      "calendar_delete_event",
      "Delete",
      "Takes an event off the calendar. For a repeating event, scope picks which times go. Needs the user's approval when others attend; calendar_undo brings it back for a while.",
      false
    ),
    tool({
      name: "calendar_undo",
      kind: "write",
      title: "Undo a calendar change",
      description: "Undoes a calendar change made by this client, with the undoToken it returned. Tokens last 10 minutes and work once. An undo that puts nothing back fails, with not_found once the change has gone to the calendar provider, or version_conflict when the event changed again since; a failed undo leaves its token to be tried again.",
      scope: "calendar:write",
      annotations: { openWorldHint: true },
      input: { undoToken: z.string().max(100) },
      output: { undone: z.string() },
      async run(args, call) {
        const label = await call.ctx.undo.run(call.client.id, args.undoToken, "calendar");
        return { result: { undone: label }, summary: `Undone: ${label}.`, activity: { message: `Undid ${label}` } };
      }
    }),
    changeAttendees("calendar_add_attendees", "Add attendees", true),
    changeAttendees("calendar_remove_attendees", "Remove attendees", false),
    tool({
      name: "calendar_respond_to_invitation",
      kind: "write",
      title: "Answer an invitation",
      description: "Accepts, tentatively accepts, or declines an invitation, by eventId or by the invitation's threadId. The organizer is told, so this always needs the user's approval.",
      scope: "calendar:respond",
      annotations: { openWorldHint: true, idempotentHint: true },
      input: { eventId: z.string().optional(), threadId: z.string().optional(), response: z.enum(["accepted", "tentative", "declined"]), approvalId: approvalIdSchema },
      output: { myResponse: z.string(), event: shapes.event.nullable(), invitation: shapes.invitation.nullable() },
      approval(args, call) {
        const target = respondTarget(args, call);
        return { summary: `Answer “${target.title}” ${target.when} with ${args.response}; the organizer is told.`, targets: [target.id], ...target.event ? { fingerprint: seenFingerprint(target.event) } : {} };
      },
      async run(args, call) {
        const target = respondTarget(args, call);
        const calendar = call.ctx.services.calendar;
        if (target.thread) await calendar.updateRsvp(target.thread.id, RESPONSES[args.response]);
        else await calendar.respondToEvent(target.event.id, RESPONSES[args.response]);
        const thread = target.thread ? call.store.getThreadById(target.thread.id) : null;
        const event = target.event ? call.store.getCalendarEvent(target.event.id) : null;
        return {
          result: { myResponse: myResponseOf(args.response), event: event ? presentEvent(call, event) : null, invitation: thread ? invitationOf(thread, call.zone) : null },
          summary: `Answered ${args.response}.`,
          targets: [target.id],
          activity: { message: `Answered “${target.title}”: ${args.response}` }
        };
      }
    }),
    tool({
      name: "calendar_set_event_note",
      kind: "write",
      title: "Write an event's note",
      description: "Replaces the note on an event with the user's own text. For an interview, lines like Role:, Company:, Stage:, Interviewer: and Via: are picked out by calendar_get_interviews.",
      scope: "calendar:write",
      annotations: { idempotentHint: true },
      input: { eventId: z.string(), text: z.string().max(20000) },
      output: { eventId: z.string(), note: z.looseObject({}).nullable() },
      async run(args, call) {
        const event = call.event(args.eventId);
        await call.ctx.services.calendar.saveEventBrief(event.id, args.text);
        return { result: { eventId: event.id, note: noteOf(call, event.id) }, summary: "Note saved.", targets: [event.id], activity: { message: `Wrote the note on “${event.title}”` } };
      }
    }),
    tool({
      name: "calendar_regenerate_event_note",
      kind: "write",
      title: "Rewrite an event's note with AI",
      description: "Asks the app's AI to write the event's note again from the event and related mail. It's written in the background; read it later with calendar_get_event_brief.",
      scope: "calendar:write",
      annotations: { openWorldHint: true },
      input: { eventId: z.string() },
      output: { eventId: z.string(), requested: z.boolean() },
      async run(args, call) {
        const event = call.event(args.eventId);
        await call.ctx.services.calendar.rewriteEventBrief(event.id);
        return { result: { eventId: event.id, requested: true }, summary: "The note is being written again.", targets: [event.id] };
      }
    })
  ];
}

/** The event or invitation an answer goes to, checked against the client's accounts. */
function respondTarget(args, call) {
  if (Boolean(args.eventId) === Boolean(args.threadId)) throw new AgentError("invalid_input", "Give eventId or threadId, not both.");
  if (args.threadId) {
    const thread = call.thread(args.threadId);
    const invite = thread.calendarInvite;
    if (!invite) throw new AgentError("invalid_input", "That conversation has no invitation.");
    if (invite.method === "cancel") throw new AgentError("invalid_input", "That invitation was cancelled.");
    const event = invite.eventId ? call.store.getCalendarEvent(call.store.calendarEventNowKnownAs(invite.eventId)) : null;
    return { id: thread.id, thread, event, title: invite.title ?? thread.subject, when: describeWhen(invite, call) };
  }
  const event = call.event(args.eventId);
  if (!event.organizer || !others(event, call)) throw new AgentError("invalid_input", "That event has no organizer to answer; it’s the user’s own.");
  return { id: event.id, thread: null, event, title: event.title, when: describeWhen(event, call) };
}

export function calendarTools(ctx) {
  return [...calendarReadTools(), ...availabilityTools(ctx), ...calendarWriteTools()];
}
