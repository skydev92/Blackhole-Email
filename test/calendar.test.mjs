import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openApp, ALL_SCOPES } from "./support/app.mjs";
import { NY, addDays, freeWeek, instant, nextClockChange, onOrAfter, wallIn, zoned } from "./support/dates.mjs";

let app, agent, accountId, otherAccount;
before(async () => {
  app = await openApp();
  [accountId, otherAccount] = app.accounts().map((a) => a.id);
  agent = await app.connect({ scopes: ALL_SCOPES });
});
after(() => app?.close());

const create = (args) => agent.call("calendar_create_event", { accountId, timeZone: NY, ...args }).then((r) => r.event);
const seriesOf = (eventId) => agent.call("calendar_get_series", { eventId, upcoming: 20 });
const listDay = (from, to = from) => agent.call("calendar_list_events", { from, to, limit: 200 }).then((r) => r.events);

test("a weekly series keeps its wall-clock time across the spring change", async () => {
  const change = nextClockChange("forward");
  const monday = addDays(change, -6);
  const event = await create({ title: "Spring standup", start: `${monday}T09:00:00`, end: `${monday}T09:30:00`, recurrence: { freq: "weekly", count: 3 } });
  const { upcoming } = await seriesOf(event.id);
  assert.deepEqual(upcoming.map((e) => e.start), [zoned(monday, "09:00"), zoned(addDays(monday, 7), "09:00"), zoned(addDays(monday, 14), "09:00")]);
  assert.notEqual(upcoming[0].start.slice(-6), upcoming[1].start.slice(-6), "the offset changes between the first two");
});

test("a weekly series keeps its wall-clock time across the autumn change", async () => {
  const change = nextClockChange("back");
  const monday = addDays(change, -13);
  const event = await create({ title: "Autumn standup", start: `${monday}T09:00:00`, end: `${monday}T09:30:00`, recurrence: { freq: "weekly", count: 3 } });
  const { upcoming } = await seriesOf(event.id);
  assert.deepEqual(upcoming.map((e) => e.start), [zoned(monday, "09:00"), zoned(addDays(monday, 7), "09:00"), zoned(addDays(monday, 14), "09:00")]);
  assert.notEqual(upcoming[1].start.slice(-6), upcoming[2].start.slice(-6), "the offset changes between the last two");
});

test("a time skipped on the spring-forward day moves forward by the gap, and an offset time is kept exactly", async () => {
  const day = nextClockChange("forward");
  const gap = await create({ title: "Gap", start: `${day}T02:30:00` });
  assert.equal(gap.start, `${day}T03:30:00-04:00`);
  const exact = await create({ title: "Exact", start: `${day}T12:00:00+01:00`, end: `${day}T13:00:00+01:00` });
  assert.equal(Date.parse(exact.start), Date.parse(`${day}T11:00:00Z`));
  assert.equal(exact.start, `${day}T07:00:00-04:00`);
});

test("all-day events are dates with an exclusive end, and show on each of their days only", async () => {
  const first = freeWeek(0);
  const event = await create({ title: "Conference", startDate: first, endDate: addDays(first, 2), isAllDay: true });
  assert.equal(event.isAllDay, true);
  assert.equal(event.startDate, first);
  assert.equal(event.endDate, addDays(first, 2));
  assert.equal(event.start, null);
  assert.ok((await listDay(addDays(first, 1))).some((e) => e.id === event.id));
  assert.equal((await listDay(addDays(first, 2))).some((e) => e.id === event.id), false);
});

test("the three scopes change one occurrence, this and later ones, or every one", async () => {
  const monday = freeWeek(1);
  const first = await create({ title: "Scoped", start: `${monday}T10:00:00`, end: `${monday}T10:30:00`, recurrence: { freq: "weekly", count: 4 } });
  const occurrences = (await seriesOf(first.id)).upcoming;
  const seriesId = first.seriesId;

  await agent.call("calendar_reschedule_event", { eventId: occurrences[1].id, scope: "this_occurrence", start: `${addDays(monday, 7)}T15:00:00` });
  const afterOne = (await seriesOf(first.id)).upcoming;
  assert.deepEqual(afterOne.map((e) => e.start.slice(11, 16)), ["10:00", "15:00", "10:00", "10:00"]);
  assert.equal(afterOne[1].isException, true);
  assert.equal(afterOne[1].originalStartAt, zoned(addDays(monday, 7), "10:00"));

  await agent.call("calendar_update_event", { eventId: afterOne[2].id, scope: "this_and_following", title: "Scoped (later)" });
  const all = (await listDay(monday, addDays(monday, 27))).filter((e) => e.content.title.startsWith("Scoped"));
  assert.deepEqual(all.map((e) => e.content.title), ["Scoped", "Scoped", "Scoped (later)", "Scoped (later)"]);
  assert.notEqual(all[2].seriesId, seriesId, "later ones split into their own series");

  await agent.call("calendar_update_event", { eventId: all[0].id, scope: "whole_series", location: "Room 4" });
  const original = (await seriesOf(first.id)).upcoming;
  assert.ok(original.every((e) => e.location === "Room 4" || e.content.location === "Room 4"));
});

test("a reschedule is in the journal with its old and new times", async () => {
  const day = freeWeek(6);
  const event = await create({ title: "Journal me", start: `${day}T09:00:00`, end: `${day}T09:30:00` });
  const { nextSince } = await agent.call("changes_get", { since: 0, limit: 200 });
  let since = nextSince;
  for (let more = true; more; ) ({ nextSince: since, more } = await agent.call("changes_get", { since, limit: 200 }));
  await agent.call("calendar_reschedule_event", { eventId: event.id, expectedVersion: event.version, start: `${addDays(day, 1)}T11:00:00` });
  const { changes } = await agent.call("changes_get", { since, ids: [event.id] });
  const moved = changes.find((c) => c.kind === "rescheduled");
  assert.ok(moved, JSON.stringify(changes));
  assert.equal(moved.before.startAt, zoned(day, "09:00"));
  assert.equal(moved.after.startAt, zoned(addDays(day, 1), "11:00"));
  assert.match(moved.source, /^agent:/);
});

test("a cancelled occurrence drops out of the list and stays listed as an exception", async () => {
  const monday = freeWeek(7);
  const first = await create({ title: "Skip one", start: `${monday}T10:00:00`, end: `${monday}T10:30:00`, recurrence: { freq: "weekly", count: 3 } });
  const occurrences = (await seriesOf(first.id)).upcoming;
  await agent.call("calendar_delete_event", { eventId: occurrences[1].id, scope: "this_occurrence" });
  const left = (await listDay(monday, addDays(monday, 20))).filter((e) => e.seriesId === first.seriesId);
  assert.deepEqual(left.map((e) => e.start.slice(0, 10)), [monday, addDays(monday, 14)]);
  const { series } = await seriesOf(first.id);
  assert.ok(series.exceptions.some((x) => String(x.originalStartAt ?? x.date ?? x).startsWith(addDays(monday, 7))), JSON.stringify(series.exceptions));
});

test("a second event with the same title and start is refused unless asked for", async () => {
  const start = `${freeWeek(10)}T10:00:00`;
  const event = await create({ title: "No twins", start });
  const dup = await agent.fails("calendar_create_event", { accountId, timeZone: NY, title: "No twins", start });
  assert.equal(dup.code, "invalid_input");
  assert.equal(dup.details.duplicateEventId, event.id);
  assert.ok((await create({ title: "No twins", start, allowDuplicate: true })).id);
});

test("free slots and conflicts count every account, whatever zone each event was made in", async () => {
  const day = onOrAfter(freeWeek(11), 4);
  const meetingStart = instant(day, "14:00");
  const callStart = meetingStart + 30 * 6e4;
  const mine = await create({ title: "NY meeting", start: `${day}T14:00:00`, end: `${day}T15:00:00` });
  // Half an hour later, written as London's wall clock shows it that day.
  const london = (ms) => wallIn("Europe/London", ms);
  const theirs = (await agent.call("calendar_create_event", { accountId: otherAccount, timeZone: "Europe/London", title: "London call", start: london(callStart), end: london(callStart + 60 * 6e4) })).event;
  assert.equal(Date.parse(theirs.start), callStart);

  const { conflicts } = await agent.call("calendar_detect_conflicts", { from: day, to: day });
  const pair = conflicts.find((c) => [c.first.id, c.second.id].sort().join() === [mine.id, theirs.id].sort().join());
  assert.ok(pair, "the overlap across accounts and zones is found");
  assert.equal(pair.overlapMinutes, 30);

  const { slots } = await agent.call("calendar_find_free_slots", { from: zoned(day, "13:00"), to: zoned(day, "17:00"), durationMinutes: 30, timeZone: NY, workingHours: { days: [4], start: "13:00", end: "17:00" }, limit: 50 });
  const busy = [[meetingStart, callStart + 60 * 6e4]];
  assert.ok(slots.length > 0);
  for (const s of slots) {
    const [a, b] = [Date.parse(s.start), Date.parse(s.end)];
    assert.ok(busy.every(([x, y]) => b <= x || a >= y), `${s.start} overlaps a meeting`);
  }
  assert.ok(slots.some((s) => Date.parse(s.start) === instant(day, "15:30")), "the first free time after both meetings is offered");

  const check = await agent.call("calendar_check_availability", { start: zoned(day, "15:00"), end: zoned(day, "15:30") });
  assert.equal(check.free, false);
  assert.deepEqual(check.conflicts.map((e) => e.id), [theirs.id]);
});

test("moving a meeting with other attendees waits for approval; moving one's own doesn't", async () => {
  const day = freeWeek(12);
  const next = addDays(day, 1);
  const solo = await create({ title: "Solo", start: `${day}T10:00:00` });
  await agent.call("calendar_reschedule_event", { eventId: solo.id, start: `${day}T11:00:00` });
  assert.equal((await agent.call("calendar_get_event", { eventId: solo.id })).event.start, zoned(day, "11:00"));
  const guests = { accountId, timeZone: NY, title: "With guests", start: `${next}T10:00:00`, attendees: ["guest@outside.test"] };
  const asked = await agent.fails("calendar_create_event", guests);
  assert.equal(asked.code, "approval_required");
  app.integration.decideApproval(asked.details.approvalId, true);
  const shared = (await agent.call("calendar_create_event", { ...guests, approvalId: asked.details.approvalId })).event;
  assert.equal(shared.hasOtherAttendees, true);
  const move = await agent.fails("calendar_reschedule_event", { eventId: shared.id, start: `${next}T14:00:00` });
  assert.equal(move.code, "approval_required");
  assert.equal((await agent.call("calendar_get_event", { eventId: shared.id })).event.start, zoned(next, "10:00"));
});

test("calendar undo puts a reschedule back", async () => {
  const day = freeWeek(13);
  const event = await create({ title: "Undo move", start: `${day}T10:00:00` });
  const { undoToken } = await agent.call("calendar_reschedule_event", { eventId: event.id, start: `${day}T16:00:00` });
  assert.equal((await agent.call("calendar_get_event", { eventId: event.id })).event.start, zoned(day, "16:00"));
  const other = await app.connect({ scopes: ALL_SCOPES, name: "Other agent" });
  assert.equal((await other.fails("calendar_undo", { undoToken })).code, "not_found", "another client can't spend the token");
  assert.equal((await agent.call("calendar_get_event", { eventId: event.id })).event.start, zoned(day, "16:00"));
  await agent.call("calendar_undo", { undoToken });
  assert.equal((await agent.call("calendar_get_event", { eventId: event.id })).event.start, zoned(day, "10:00"));
});
