import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openApp, ALL_SCOPES } from "./support/app.mjs";
import { NY, addDays, freeWeek } from "./support/dates.mjs";

const day = freeWeek();
const range = { from: day, to: addDays(day, 6) };

let app, agent, everything, allowed, other, otherThread;
/** Per account: two overlapping events, the second moved once, so each has events, a conflict and a journal entry. */
const seeded = {};
before(async () => {
  app = await openApp();
  const counts = (id) => app.db.db.prepare("SELECT count(*) n FROM threads WHERE account_id = ?").get(id).n;
  const withMail = app.accounts().filter((a) => counts(a.id) > 0);
  allowed = withMail[0].id;
  other = withMail.find((a) => a.id !== allowed).id;
  otherThread = app.db.db.prepare("SELECT id FROM threads WHERE account_id = ? LIMIT 1").get(other).id;
  everything = await app.connect({ scopes: ALL_SCOPES, name: "Every account" });
  agent = await app.connect({ scopes: ALL_SCOPES, accountIds: [allowed] });
  for (const accountId of [allowed, other]) {
    const create = (title, start, end) => everything.call("calendar_create_event", { accountId, timeZone: NY, title, start: `${day}T${start}:00`, end: `${day}T${end}:00` }).then((r) => r.event);
    const planning = await create(`Planning ${accountId}`, "10:00", "11:00");
    const review = await create(`Review ${accountId}`, "10:30", "11:30");
    await everything.call("calendar_reschedule_event", { eventId: review.id, start: `${day}T10:45:00` });
    seeded[accountId] = { planning: planning.id, review: review.id };
  }
});
after(() => app?.close());

const otherIds = () => new Set(Object.values(seeded[other]));
const pairOf = (c) => [c.first.id, c.second.id].sort().join();

test("lists, search and counts show only the allowed account", async () => {
  const threads = (await agent.call("mail_list_threads", { limit: 200 })).threads;
  assert.ok(threads.length > 0);
  assert.ok(threads.every((t) => t.accountId === allowed));
  const mailboxes = (await agent.call("mail_list_mailboxes")).mailboxes;
  assert.ok(mailboxes.length > 0);
  assert.ok(mailboxes.every((m) => m.accountId === allowed));
  const subject = app.db.getThreadById(otherThread).subject.split(/\s+/).slice(0, 2).join(" ");
  assert.ok((await everything.call("mail_search", { query: subject })).threads.some((t) => t.id === otherThread), "the search does find it for a client allowed every account");
  const found = (await agent.call("mail_search", { query: subject })).threads;
  assert.ok(found.every((t) => t.accountId === allowed));
  assert.deepEqual((await agent.call("accounts_list")).accounts.map((a) => a.id), [allowed]);
});

test("ids from another account read as not found", async () => {
  assert.equal((await agent.fails("mail_get_thread", { threadId: otherThread })).code, "not_found");
  assert.equal((await agent.fails("mail_archive", { threadIds: [otherThread] })).code, "not_found");
  assert.equal((await agent.fails("calendar_get_event", { eventId: seeded[other].planning })).code, "not_found");
  await assert.rejects(agent.client.readResource({ uri: `blackhole://thread/${otherThread}` }));
});

test("acting as another account is refused by name", async () => {
  assert.equal((await agent.fails("mail_send_email", { accountId: other, to: ["a@b.test"], subject: "x", body: "y" })).code, "account_not_allowed");
  assert.equal((await agent.fails("calendar_create_event", { accountId: other, title: "x", start: `${addDays(day, 1)}T10:00:00` })).code, "account_not_allowed");
});

test("calendar lists show the allowed account's events and none of the others'", async () => {
  const ids = (await agent.call("calendar_list_events", { ...range, limit: 200 })).events.map((e) => e.id);
  for (const id of Object.values(seeded[allowed])) assert.ok(ids.includes(id), `${id} is listed`);
  assert.equal(ids.some((id) => otherIds().has(id)), false);
});

test("free and busy time counts the allowed account's events only", async () => {
  const busy = await agent.call("calendar_check_availability", { start: `${day}T10:00:00`, end: `${day}T11:00:00` });
  assert.equal(busy.free, false);
  const conflicting = busy.conflicts.map((e) => e.id);
  assert.ok(conflicting.includes(seeded[allowed].planning));
  assert.equal(conflicting.some((id) => otherIds().has(id)), false);
  assert.equal((await agent.fails("calendar_check_availability", { start: `${day}T10:00:00`, end: `${day}T11:00:00`, accountIds: [other] })).code, "account_not_allowed");
});

test("conflicts pair the allowed account's events and none of the others'", async () => {
  const mine = [seeded[allowed].planning, seeded[allowed].review].sort().join();
  const theirs = [seeded[other].planning, seeded[other].review].sort().join();
  assert.ok((await everything.call("calendar_detect_conflicts", range)).conflicts.some((c) => pairOf(c) === theirs), "a client allowed every account sees the other pair");
  const conflicts = (await agent.call("calendar_detect_conflicts", range)).conflicts;
  assert.ok(conflicts.some((c) => pairOf(c) === mine));
  assert.ok(conflicts.every((c) => c.first.accountId === allowed && c.second.accountId === allowed));
});

test("the change journal shows the allowed account's changes and none of the others'", async () => {
  const changes = (await agent.call("changes_get", { since: 0, limit: 200 })).changes;
  assert.ok(changes.some((c) => c.id === seeded[allowed].review && c.kind === "rescheduled"));
  assert.ok(changes.every((c) => c.accountId === allowed));
  assert.equal(changes.some((c) => otherIds().has(c.id)), false);
});
