import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openApp, ALL_SCOPES } from "./support/app.mjs";

// Regression tests for the calendar, time, change-journal and undo findings of the 2026-12-10
// agent integration review. Dates are far ahead so demo data placed relative to today never meets them.

let app, agent, accountId;
before(async () => {
  app = await openApp();
  [accountId] = app.accounts().map((a) => a.id);
  agent = await app.connect({ scopes: ALL_SCOPES });
});
after(() => app.close());

const NY = "America/New_York";
const create = (args, who = agent) => who.call("calendar_create_event", { accountId, timeZone: NY, ...args }).then((r) => r.event);
const insertEvent = (event) => app.db.db.prepare("INSERT INTO calendar_events (id, start_at, payload) VALUES (?, ?, ?)").run(event.id, event.startAt, JSON.stringify(event));
const listIds = (from, to, who = agent) => who.call("calendar_list_events", { from, to, limit: 200 }).then((r) => r.events.map((e) => e.id));

test("calendar_undo fails, and keeps its token, when the delete already reached the provider", async () => {
  const real = await app.addRealAccount("acc-real-undo", "undo@real.test");
  const who = await app.connect({ scopes: ALL_SCOPES });
  insertEvent({ id: "gcal-acc-real-undo-x1", accountId: real, title: "Provider event", startAt: "2035-10-20T14:00:00.000Z", endAt: "2035-10-20T15:00:00.000Z", externalEventId: "x1" });
  const { undoToken } = await who.call("calendar_delete_event", { eventId: "gcal-acc-real-undo-x1" });
  app.db.db.prepare("UPDATE outbox_queue SET tried = 1 WHERE kind = 'calendar_delete' AND target_id = ?").run("gcal-acc-real-undo-x1");

  const failed = await who.fails("calendar_undo", { undoToken });
  assert.ok(failed, "an undo that restored nothing has to fail");
  assert.equal(app.db.getCalendarEvent("gcal-acc-real-undo-x1"), null);

  // While the token is still valid it can be tried again; here the delete is held back once more.
  app.db.db.prepare("UPDATE outbox_queue SET tried = 0 WHERE kind = 'calendar_delete' AND target_id = ?").run("gcal-acc-real-undo-x1");
  const retried = await who.call("calendar_undo", { undoToken });
  assert.match(retried.undone, /Provider event/);
  assert.ok(app.db.getCalendarEvent("gcal-acc-real-undo-x1"));
});

test("undoing a change to one event is refused once the event changed again", async () => {
  const event = await create({ title: "Undo check", start: "2035-06-04T10:00:00" });
  const first = await agent.call("calendar_update_event", { eventId: event.id, title: "Undo check 2" });
  await agent.call("calendar_update_event", { eventId: event.id, title: "Undo check 3" });
  const refused = await agent.fails("calendar_undo", { undoToken: first.undoToken });
  assert.equal(refused?.code, "version_conflict");
  const now = await agent.call("calendar_get_event", { eventId: event.id });
  assert.equal(now.event.content.title, "Undo check 3");
});

test("all-day dates are read and shown in the zone they are stored in", async () => {
  app.db.updateSettings({ calendarTimeZone: "America/Los_Angeles" });
  try {
    const made = (await agent.call("calendar_create_event", { accountId, title: "Offsite", startDate: "2035-08-02", endDate: "2035-08-04" })).event;
    assert.deepEqual([made.startDate, made.endDate], ["2035-08-02", "2035-08-04"]);
    const changed = await agent.call("calendar_update_event", { eventId: made.id, endDate: "2035-08-05" });
    assert.deepEqual([changed.event.startDate, changed.event.endDate], ["2035-08-02", "2035-08-05"]);

    const asked = await agent.fails("calendar_create_event", { accountId, title: "Team day", startDate: "2035-08-09", attendees: ["guest@outside.test"] });
    assert.equal(asked.code, "approval_required");
    assert.match(asked.details.summary, /2035-08-09 \(all day\)/);
  } finally {
    app.db.updateSettings({ calendarTimeZone: "" });
  }
});

test("rescheduling a multi-day all-day event keeps its length", async () => {
  const trip = await create({ title: "Trip", startDate: "2035-08-13", endDate: "2035-08-16" });
  const moved = await agent.call("calendar_reschedule_event", { eventId: trip.id, startDate: "2035-08-20" });
  assert.deepEqual([moved.event.startDate, moved.event.endDate], ["2035-08-20", "2035-08-23"]);
});

test("a whole-series reschedule keeps versions rising and is journaled as a reschedule", async () => {
  const first = await create({ title: "Interview loop", start: "2035-07-02T10:00:00", end: "2035-07-02T10:30:00", recurrence: { freq: "weekly", count: 3 } });
  const second = (await agent.call("calendar_get_series", { eventId: first.id, upcoming: 5 })).upcoming[1];
  await agent.call("calendar_reschedule_event", { eventId: second.id, scope: "whole_series", start: "2035-07-09T14:00:00" });

  const after = (await agent.call("calendar_get_event", { eventId: second.id })).event;
  assert.equal(after.start, "2035-07-09T14:00:00-04:00");
  assert.ok(after.version > second.version, `version went from ${second.version} to ${after.version}`);
  const stale = await agent.fails("calendar_update_event", { eventId: second.id, expectedVersion: second.version, title: "stale write" });
  assert.equal(stale?.code, "version_conflict");

  const { changes: mine } = await agent.call("changes_get", { ids: [second.id], limit: 200 });
  assert.deepEqual(mine.map((c) => c.kind).filter((k) => k === "delete"), []);
  const moved = mine.find((c) => c.kind === "rescheduled");
  assert.ok(moved, JSON.stringify(mine.map((c) => c.kind)));
  assert.equal(moved.before.startAt, "2035-07-09T10:00:00-04:00");
  assert.equal(moved.after.startAt, "2035-07-09T14:00:00-04:00");

  const { interviews } = await agent.call("calendar_get_interviews", { from: "2035-07-01", to: "2035-07-31" });
  const found = interviews.find((i) => i.event.id === second.id);
  assert.equal(found?.reschedules.length, 1);
});

test("interview reschedules are the newest journal rows", async () => {
  const event = await create({ title: "Interview with Acme", start: "2035-09-03T09:00:00" });
  let at = Date.parse("2035-09-03T13:00:00Z");
  for (let i = 0; i < 25; i++) {
    at += 15 * 6e4;
    app.services.calendar.updateEvent({ id: event.id, patch: { startAt: new Date(at).toISOString(), endAt: new Date(at + 18e5).toISOString() } });
  }
  const { interviews } = await agent.call("calendar_get_interviews", { from: "2035-09-01", to: "2035-09-30" });
  const found = interviews.find((i) => i.event.id === event.id);
  assert.equal(found.reschedules.at(-1).after.startAt, new Date(at).toISOString());
});

test("a date-only to is exclusive and follows the zone's clock changes", async () => {
  const late = await create({ title: "Late on fall-back day", start: "2035-11-04T23:15:00", end: "2035-11-04T23:45:00" });
  const nextDay = await create({ title: "Morning after fall-back", start: "2035-11-05T10:00:00" });
  const fallBack = await listIds("2035-11-04", "2035-11-05");
  assert.ok(fallBack.includes(late.id), "the last hour of a 25-hour day is in it");
  assert.ok(!fallBack.includes(nextDay.id), "the to date itself is not");
  assert.ok((await listIds("2035-11-04", "2035-11-04")).includes(late.id), "a to equal to from covers that day");

  const early = await create({ title: "Just after spring day", start: "2035-03-12T00:30:00", end: "2035-03-12T00:45:00" });
  assert.ok(!(await listIds("2035-03-11", "2035-03-12")).includes(early.id), "a 23-hour day ends at midnight");
  assert.ok(!(await listIds("2035-03-11", "2035-03-11")).includes(early.id));
});

test("free slots read a date-only range in timeZone, buffer events just outside it, and check workingHours", async () => {
  const everyDay = { days: [0, 1, 2, 3, 4, 5, 6], start: "09:00", end: "17:00" };
  const tokyo = await agent.call("calendar_find_free_slots", { from: "2035-10-14", to: "2035-10-14", durationMinutes: 60, timeZone: "Asia/Tokyo", workingHours: everyDay, limit: 200 });
  assert.equal(tokyo.slots[0].start, "2035-10-14T09:00:00+09:00");
  assert.ok(tokyo.slots.every((s) => s.start.startsWith("2035-10-14T")), tokyo.slots.map((s) => s.start).join(" "));

  const who = await app.connect({ scopes: ALL_SCOPES, accountIds: [accountId] });
  await create({ title: "Edge busy", start: "2035-10-17T12:00:00", end: "2035-10-17T13:00:00" }, who);
  const buffered = await who.call("calendar_find_free_slots", { from: "2035-10-17T11:00:00", to: "2035-10-17T12:00:00", durationMinutes: 30, bufferMinutes: 30, workingHours: everyDay });
  assert.deepEqual(buffered.slots.map((s) => s.start), ["2035-10-17T11:00:00-04:00"]);

  for (const workingHours of [{ ...everyDay, start: "25:00" }, { ...everyDay, start: "09:75" }, { ...everyDay, start: "17:00", end: "08:00" }]) {
    const bad = await agent.fails("calendar_find_free_slots", { from: "2035-10-20", to: "2035-10-21", durationMinutes: 60, workingHours });
    assert.equal(bad?.code, "invalid_input", JSON.stringify(workingHours));
  }
});

test("busyMinutesByDay splits a block that crosses midnight", async () => {
  const who = await app.connect({ scopes: ALL_SCOPES, accountIds: [accountId] });
  await create({ title: "Night shift", start: "2035-12-04T23:00:00", end: "2035-12-05T01:00:00" }, who);
  const { busyMinutesByDay } = await who.call("calendar_detect_conflicts", { from: "2035-12-04", to: "2035-12-06" });
  assert.deepEqual(busyMinutesByDay, { "2035-12-04": 60, "2035-12-05": 60 });
});

test("hidden calendars aren't busy, and calendarId primary matches the real primary calendar", async () => {
  const id = "acc-cal-rules";
  app.db.upsertAccount({
    id,
    email: "rules@cal.test",
    displayName: "Rules",
    provider: "gmail",
    authMode: "demo",
    accessLevel: "send",
    calendars: [{ id: "rules@cal.test", name: "Rules", isPrimary: true, canEdit: true }, { id: "team@cal.test", name: "Team", isPrimary: false, canEdit: true }],
    hiddenCalendarIds: ["team@cal.test"]
  });
  const who = await app.connect({ scopes: ALL_SCOPES, accountIds: [id] });
  const own = { id: "gcal-acc-cal-rules-own", accountId: id, calendarId: "rules@cal.test", title: "Own", startAt: "2035-05-07T14:00:00.000Z", endAt: "2035-05-07T15:00:00.000Z" };
  const hidden = { id: "gcal-acc-cal-rules:team:hid", accountId: id, calendarId: "team@cal.test", title: "Hidden", startAt: "2035-05-07T14:30:00.000Z", endAt: "2035-05-07T16:00:00.000Z" };
  insertEvent(own);
  insertEvent(hidden);

  const primary = await who.call("calendar_list_events", { from: "2035-05-07", to: "2035-05-08", calendarId: "primary" });
  assert.deepEqual(primary.events.map((e) => e.id), [own.id]);
  const check = await who.call("calendar_check_availability", { start: "2035-05-07T15:00:00Z", end: "2035-05-07T16:00:00Z" });
  assert.equal(check.free, true);
  const { conflicts } = await who.call("calendar_detect_conflicts", { from: "2035-05-07", to: "2035-05-08" });
  assert.deepEqual(conflicts, []);
});

test("series approval prompts say which times they change", async () => {
  const who = await app.connect({ scopes: ALL_SCOPES, accountIds: [accountId] });
  const ask = { accountId, timeZone: NY, title: "Weekly sync", start: "2035-04-02T10:00:00", end: "2035-04-02T10:30:00", attendees: ["guest@outside.test"], recurrence: { freq: "weekly", count: 3 } };
  const pending = await who.fails("calendar_create_event", ask);
  assert.equal(pending.code, "approval_required");
  app.approveLatest();
  const first = (await who.call("calendar_create_event", { ...ask, approvalId: pending.details.approvalId })).event;

  const summary = async (name, args) => {
    const asked = await who.fails(name, { eventId: first.id, ...args });
    app.integration.decideApproval(asked.details.approvalId, false);
    return asked.details.summary;
  };
  assert.match(await summary("calendar_reschedule_event", { scope: "whole_series", start: "2035-04-02T11:00:00" }), /every occurrence/i);
  assert.match(await summary("calendar_reschedule_event", { scope: "this_and_following", start: "2035-04-02T11:00:00" }), /this and later occurrences/i);
  assert.match(await summary("calendar_update_event", { scope: "whole_series", start: "2035-04-02T11:00:00" }), /every occurrence/i);
  assert.match(await summary("calendar_add_attendees", { scope: "whole_series", emails: ["two@outside.test"] }), /every occurrence/i);
  assert.match(await summary("calendar_remove_attendees", { scope: "this_and_following", emails: ["guest@outside.test"] }), /this and later occurrences/i);
  assert.match(await summary("calendar_delete_event", { scope: "whole_series" }), /every occurrence/i);
  assert.doesNotMatch(await summary("calendar_reschedule_event", { start: "2035-04-02T11:00:00" }), /occurrences/i);
});

test("a whole-series delete reports only the events it deleted on accounts this client may see", async () => {
  const [mine, theirs] = ["acc-hana", "acc-lian"];
  const who = await app.connect({ scopes: ALL_SCOPES, accountIds: [mine] });
  const occurrence = (account, n) => ({ id: `gcal-${account}-shared_${n}`, accountId: account, title: "Shared series", startAt: `2035-02-0${n}T15:00:00.000Z`, endAt: `2035-02-0${n}T16:00:00.000Z`, externalEventId: `shared_${n}`, series: { id: "shared-provider-series" } });
  insertEvent(occurrence(mine, 1));
  insertEvent(occurrence(mine, 2));
  insertEvent(occurrence(theirs, 3));
  const { removed } = await who.call("calendar_delete_event", { eventId: `gcal-${mine}-shared_1`, scope: "whole_series" });
  assert.deepEqual([...removed].sort(), [`gcal-${mine}-shared_1`, `gcal-${mine}-shared_2`]);
  assert.ok(app.db.getCalendarEvent(`gcal-${theirs}-shared_3`), "the other account's copy stays");
});

test("a series synced from Google can be read", async () => {
  insertEvent({ id: "gcal-acc-bob-primary-occ1", accountId, title: "Synced weekly", startAt: "2035-09-05T14:00:00.000Z", endAt: "2035-09-05T15:00:00.000Z", externalEventId: "occ1", series: { id: "gseries-1", originalStartAt: "2035-09-05T14:00:00.000Z" } });
  const got = await agent.call("calendar_get_event", { eventId: "gcal-acc-bob-primary-occ1" });
  assert.equal(got.series?.id, "gseries-1");
  const byEvent = await agent.call("calendar_get_series", { eventId: "gcal-acc-bob-primary-occ1" });
  assert.equal(byEvent.series.id, "gseries-1");
  assert.deepEqual(byEvent.upcoming.map((e) => e.id), ["gcal-acc-bob-primary-occ1"]);
  const byId = await agent.call("calendar_get_series", { seriesId: "gseries-1" });
  assert.equal(byId.series.accountId, accountId);
  const outsider = await app.connect({ scopes: ALL_SCOPES, accountIds: ["acc-lian"] });
  assert.equal((await outsider.fails("calendar_get_series", { seriesId: "gseries-1" }))?.code, "not_found");
});

test("impossible local times are refused", async () => {
  for (const start of ["2035-03-08T99:99", "2035-13-45T10:00", "2035-02-30T10:00:00", "2035-02-30T10:00:00Z", "2035-03-08T24:30:00-05:00"]) {
    assert.equal((await agent.fails("calendar_create_event", { accountId, title: "Bad time", start }))?.code, "invalid_input", start);
  }
});

test("a repeat that never falls on a day is refused and creates nothing", async () => {
  const refused = await agent.fails("calendar_create_event", { accountId, timeZone: NY, title: "Never repeats", start: "2035-09-10T10:00:00", recurrence: { freq: "weekly", until: "2035-09-01" } });
  assert.equal(refused?.code, "invalid_input");
  const found = await agent.call("calendar_search_events", { query: "Never repeats", from: "2035-09-01", to: "2035-10-01" });
  assert.deepEqual(found.events, []);
});

test("a repeated create with the same idempotency key returns the event it made", async () => {
  const calendar = app.services.calendar;
  const createEvent = calendar.createEvent;
  calendar.createEvent = async (input) => {
    const made = await createEvent.call(calendar, input);
    await new Promise((resolve) => setTimeout(resolve, 300));
    return made;
  };
  try {
    const args = { accountId, timeZone: NY, title: "Once only", start: "2035-05-14T10:00:00", idempotencyKey: "once-only-1" };
    const [a, b] = await Promise.all([agent.call("calendar_create_event", args), agent.call("calendar_create_event", args)]);
    assert.equal(a.event.id, b.event.id);
  } finally {
    calendar.createEvent = createEvent;
  }
  const found = await agent.call("calendar_search_events", { query: "Once only", from: "2035-05-01", to: "2035-06-01" });
  assert.equal(found.events.length, 1);
});

test("an unchanged start on an event without isAllDay doesn't ask for approval", async () => {
  insertEvent({ id: "evt-no-allday-flag", accountId, title: "Old shape", startAt: "2035-06-11T14:00:00.000Z", endAt: "2035-06-11T15:00:00.000Z", attendees: ["you", "guest@outside.test"] });
  // Alerts are the user's own: with the same start sent again, nothing the guest sees changes.
  const done = await agent.call("calendar_update_event", { eventId: "evt-no-allday-flag", start: "2035-06-11T14:00:00Z", alertMinutes: [15] });
  assert.deepEqual(app.db.getCalendarEvent(done.event.id).alertMinutes, [15]);
});
