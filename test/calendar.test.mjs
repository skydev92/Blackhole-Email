import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openApp, ALL_SCOPES } from "./support/app.mjs";

let app, agent, accountId, otherAccount;
before(async () => {
  app = await openApp();
  [accountId, otherAccount] = app.accounts().map((a) => a.id);
  agent = await app.connect({ scopes: ALL_SCOPES });
});
after(() => app.close());

const NY = "America/New_York";
const create = (args) => agent.call("calendar_create_event", { accountId, timeZone: NY, ...args }).then((r) => r.event);
const seriesOf = (eventId) => agent.call("calendar_get_series", { eventId, upcoming: 20 });
const listDay = (from, to = from) => agent.call("calendar_list_events", { from, to, limit: 200 }).then((r) => r.events);

test("a weekly series keeps its wall-clock time across the spring change", async () => {
  const event = await create({ title: "Spring standup", start: "2027-03-08T09:00:00", end: "2027-03-08T09:30:00", recurrence: { freq: "weekly", count: 3 } });
  const { upcoming } = await seriesOf(event.id);
  assert.deepEqual(upcoming.map((e) => e.start), ["2027-03-08T09:00:00-05:00", "2027-03-15T09:00:00-04:00", "2027-03-22T09:00:00-04:00"]);
});

test("a weekly series keeps its wall-clock time across the autumn change", async () => {
  const event = await create({ title: "Autumn standup", start: "2027-10-25T09:00:00", end: "2027-10-25T09:30:00", recurrence: { freq: "weekly", count: 3 } });
  const { upcoming } = await seriesOf(event.id);
  assert.deepEqual(upcoming.map((e) => e.start), ["2027-10-25T09:00:00-04:00", "2027-11-01T09:00:00-04:00", "2027-11-08T09:00:00-05:00"]);
});

test("a time skipped on the spring-forward day moves forward by the gap, and an offset time is kept exactly", async () => {
  const gap = await create({ title: "Gap", start: "2027-03-14T02:30:00" });
  assert.equal(gap.start, "2027-03-14T03:30:00-04:00");
  const exact = await create({ title: "Exact", start: "2027-03-14T12:00:00+01:00", end: "2027-03-14T13:00:00+01:00" });
  assert.equal(Date.parse(exact.start), Date.parse("2027-03-14T11:00:00Z"));
  assert.equal(exact.start, "2027-03-14T07:00:00-04:00");
});

test("all-day events are dates with an exclusive end, and show on each of their days only", async () => {
  const event = await create({ title: "Conference", startDate: "2027-04-12", endDate: "2027-04-14", isAllDay: true });
  assert.equal(event.isAllDay, true);
  assert.equal(event.startDate, "2027-04-12");
  assert.equal(event.endDate, "2027-04-14");
  assert.equal(event.start, null);
  assert.ok((await listDay("2027-04-13")).some((e) => e.id === event.id));
  assert.equal((await listDay("2027-04-14")).some((e) => e.id === event.id), false);
});

test("the three scopes change one occurrence, this and later ones, or every one", async () => {
  const first = await create({ title: "Scoped", start: "2027-05-03T10:00:00", end: "2027-05-03T10:30:00", recurrence: { freq: "weekly", count: 4 } });
  const occurrences = (await seriesOf(first.id)).upcoming;
  const seriesId = first.seriesId;

  await agent.call("calendar_reschedule_event", { eventId: occurrences[1].id, scope: "this_occurrence", start: "2027-05-10T15:00:00" });
  const afterOne = (await seriesOf(first.id)).upcoming;
  assert.deepEqual(afterOne.map((e) => e.start.slice(11, 16)), ["10:00", "15:00", "10:00", "10:00"]);
  assert.equal(afterOne[1].isException, true);
  assert.equal(afterOne[1].originalStartAt, "2027-05-10T10:00:00-04:00");

  await agent.call("calendar_update_event", { eventId: afterOne[2].id, scope: "this_and_following", title: "Scoped (later)" });
  const all = (await listDay("2027-05-01", "2027-05-31")).filter((e) => e.content.title.startsWith("Scoped"));
  assert.deepEqual(all.map((e) => e.content.title), ["Scoped", "Scoped", "Scoped (later)", "Scoped (later)"]);
  assert.notEqual(all[2].seriesId, seriesId, "later ones split into their own series");

  await agent.call("calendar_update_event", { eventId: all[0].id, scope: "whole_series", location: "Room 4" });
  const original = (await seriesOf(first.id)).upcoming;
  assert.ok(original.every((e) => e.location === "Room 4" || e.content.location === "Room 4"));
});

test("a reschedule is in the journal with its old and new times", async () => {
  const event = await create({ title: "Journal me", start: "2027-06-01T09:00:00", end: "2027-06-01T09:30:00" });
  const { nextSince } = await agent.call("changes_get", { since: 0, limit: 200 });
  let since = nextSince;
  for (let more = true; more; ) ({ nextSince: since, more } = await agent.call("changes_get", { since, limit: 200 }));
  await agent.call("calendar_reschedule_event", { eventId: event.id, expectedVersion: event.version, start: "2027-06-02T11:00:00" });
  const { changes } = await agent.call("changes_get", { since, ids: [event.id] });
  const moved = changes.find((c) => c.kind === "rescheduled");
  assert.ok(moved, JSON.stringify(changes));
  assert.equal(moved.before.startAt, "2027-06-01T09:00:00-04:00");
  assert.equal(moved.after.startAt, "2027-06-02T11:00:00-04:00");
  assert.match(moved.source, /^agent:/);
});

test("a cancelled occurrence drops out of the list and stays listed as an exception", async () => {
  const first = await create({ title: "Skip one", start: "2027-07-05T10:00:00", end: "2027-07-05T10:30:00", recurrence: { freq: "weekly", count: 3 } });
  const occurrences = (await seriesOf(first.id)).upcoming;
  await agent.call("calendar_delete_event", { eventId: occurrences[1].id, scope: "this_occurrence" });
  const left = (await listDay("2027-07-01", "2027-07-31")).filter((e) => e.seriesId === first.seriesId);
  assert.deepEqual(left.map((e) => e.start.slice(0, 10)), ["2027-07-05", "2027-07-19"]);
  const { series } = await seriesOf(first.id);
  assert.ok(series.exceptions.some((x) => String(x.originalStartAt ?? x.date ?? x).startsWith("2027-07-12")), JSON.stringify(series.exceptions));
});

test("a second event with the same title and start is refused unless asked for", async () => {
  const event = await create({ title: "No twins", start: "2027-08-02T10:00:00" });
  const dup = await agent.fails("calendar_create_event", { accountId, timeZone: NY, title: "No twins", start: "2027-08-02T10:00:00" });
  assert.equal(dup.code, "invalid_input");
  assert.equal(dup.details.duplicateEventId, event.id);
  assert.ok((await create({ title: "No twins", start: "2027-08-02T10:00:00", allowDuplicate: true })).id);
});

test("free slots and conflicts count every account, whatever zone each event was made in", async () => {
  const day = "2027-01-14";
  const mine = await create({ title: "NY meeting", start: `${day}T14:00:00`, end: `${day}T15:00:00` });
  const theirs = (await agent.call("calendar_create_event", { accountId: otherAccount, timeZone: "Europe/London", title: "London call", start: `${day}T19:30:00`, end: `${day}T20:30:00` })).event;
  assert.equal(Date.parse(theirs.start), Date.parse(`${day}T19:30:00Z`));

  const { conflicts } = await agent.call("calendar_detect_conflicts", { from: day, to: day });
  const pair = conflicts.find((c) => [c.first.id, c.second.id].sort().join() === [mine.id, theirs.id].sort().join());
  assert.ok(pair, "the overlap across accounts and zones is found");
  assert.equal(pair.overlapMinutes, 30);

  const { slots } = await agent.call("calendar_find_free_slots", { from: `${day}T13:00:00-05:00`, to: `${day}T17:00:00-05:00`, durationMinutes: 30, timeZone: NY, workingHours: { days: [4], start: "13:00", end: "17:00" }, limit: 50 });
  const busy = [[Date.parse(`${day}T14:00:00-05:00`), Date.parse(`${day}T15:30:00-05:00`)]];
  assert.ok(slots.length > 0);
  for (const s of slots) {
    const [a, b] = [Date.parse(s.start), Date.parse(s.end)];
    assert.ok(busy.every(([x, y]) => b <= x || a >= y), `${s.start} overlaps a meeting`);
  }
  assert.ok(slots.some((s) => Date.parse(s.start) === Date.parse(`${day}T15:30:00-05:00`)), "the first free time after both meetings is offered");

  const check = await agent.call("calendar_check_availability", { start: `${day}T15:00:00-05:00`, end: `${day}T15:30:00-05:00` });
  assert.equal(check.free, false);
  assert.deepEqual(check.conflicts.map((e) => e.id), [theirs.id]);
});

test("moving a meeting with other attendees waits for approval; moving one's own doesn't", async () => {
  const solo = await create({ title: "Solo", start: "2027-09-06T10:00:00" });
  await agent.call("calendar_reschedule_event", { eventId: solo.id, start: "2027-09-06T11:00:00" });
  const asked = await agent.fails("calendar_create_event", { accountId, timeZone: NY, title: "With guests", start: "2027-09-07T10:00:00", attendees: ["guest@outside.test"] });
  assert.equal(asked.code, "approval_required");
  app.integration.decideApproval(asked.details.approvalId, true);
  const shared = (await agent.call("calendar_create_event", { accountId, timeZone: NY, title: "With guests", start: "2027-09-07T10:00:00", attendees: ["guest@outside.test"], approvalId: asked.details.approvalId })).event;
  assert.equal(shared.hasOtherAttendees, true);
  const move = await agent.fails("calendar_reschedule_event", { eventId: shared.id, start: "2027-09-07T14:00:00" });
  assert.equal(move.code, "approval_required");
  assert.equal((await agent.call("calendar_get_event", { eventId: shared.id })).event.start, "2027-09-07T10:00:00-04:00");
});

test("calendar undo puts a reschedule back", async () => {
  const event = await create({ title: "Undo move", start: "2027-09-13T10:00:00" });
  const { undoToken } = await agent.call("calendar_reschedule_event", { eventId: event.id, start: "2027-09-13T16:00:00" });
  await agent.call("calendar_undo", { undoToken });
  assert.equal((await agent.call("calendar_get_event", { eventId: event.id })).event.start, "2027-09-13T10:00:00-04:00");
});
