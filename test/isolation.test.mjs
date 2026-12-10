import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openApp, ALL_SCOPES } from "./support/app.mjs";

let app, agent, allowed, other, otherThread, otherEvent;
before(async () => {
  app = await openApp();
  const accounts = app.accounts();
  const counts = (id) => app.db.db.prepare("SELECT count(*) n FROM threads WHERE account_id = ?").get(id).n;
  const withMail = accounts.filter((a) => counts(a.id) > 0);
  allowed = withMail[0].id;
  other = withMail.find((a) => a.id !== allowed).id;
  otherThread = app.db.db.prepare("SELECT id FROM threads WHERE account_id = ? LIMIT 1").get(other).id;
  agent = await app.connect({ scopes: ALL_SCOPES, accountIds: [allowed] });
  const created = await (await app.connect({ scopes: ALL_SCOPES })).call("calendar_create_event", { accountId: other, title: "Private planning", start: "2026-12-21T10:00:00", end: "2026-12-21T11:00:00" });
  otherEvent = created.event.id;
});
after(() => app.close());

const range = { from: "2026-12-01", to: "2027-01-31" };

test("lists, search and counts show only the allowed account", async () => {
  const threads = (await agent.call("mail_list_threads", { limit: 200 })).threads;
  assert.ok(threads.length > 0);
  assert.ok(threads.every((t) => t.accountId === allowed));
  const mailboxes = (await agent.call("mail_list_mailboxes")).mailboxes;
  assert.ok(mailboxes.every((m) => m.accountId === allowed));
  const subject = app.db.getThreadById(otherThread).subject.split(/\s+/).slice(0, 2).join(" ");
  const found = (await agent.call("mail_search", { query: subject })).threads;
  assert.ok(found.every((t) => t.accountId === allowed));
  assert.deepEqual((await agent.call("accounts_list")).accounts.map((a) => a.id), [allowed]);
});

test("ids from another account read as not found", async () => {
  assert.equal((await agent.fails("mail_get_thread", { threadId: otherThread })).code, "not_found");
  assert.equal((await agent.fails("mail_archive", { threadIds: [otherThread] })).code, "not_found");
  assert.equal((await agent.fails("calendar_get_event", { eventId: otherEvent })).code, "not_found");
  await assert.rejects(agent.client.readResource({ uri: `blackhole://thread/${otherThread}` }));
});

test("acting as another account is refused by name", async () => {
  assert.equal((await agent.fails("mail_send_email", { accountId: other, to: ["a@b.test"], subject: "x", body: "y" })).code, "account_not_allowed");
  assert.equal((await agent.fails("calendar_create_event", { accountId: other, title: "x", start: "2026-12-22T10:00:00" })).code, "account_not_allowed");
});

test("calendar lists, free and busy time and conflicts ignore other accounts", async () => {
  const events = (await agent.call("calendar_list_events", { ...range, limit: 200 })).events;
  assert.ok(events.every((e) => e.accountId === allowed));
  const busy = await agent.call("calendar_check_availability", { start: "2026-12-21T10:00:00", end: "2026-12-21T11:00:00" });
  assert.equal(busy.conflicts.some((e) => e.id === otherEvent), false);
  assert.equal((await agent.fails("calendar_check_availability", { start: "2026-12-21T10:00:00", end: "2026-12-21T11:00:00", accountIds: [other] })).code, "account_not_allowed");
  const conflicts = (await agent.call("calendar_detect_conflicts", range)).conflicts;
  assert.ok(conflicts.every((c) => c.first.accountId === allowed && c.second.accountId === allowed));
});

test("the change journal leaves out other accounts", async () => {
  const changes = (await agent.call("changes_get", { since: 0, limit: 200 })).changes;
  assert.ok(changes.every((c) => c.accountId === allowed));
  assert.equal(changes.some((c) => c.id === otherEvent), false);
});
