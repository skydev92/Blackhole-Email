import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openApp, ALL_SCOPES } from "./support/app.mjs";
import { NY, addDays, freeWeek, instant } from "./support/dates.mjs";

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

/**
 * Mail on an account, as sync stores it: from a sender only this account hears from, with a file
 * and a meeting invitation. Returns the thread and the attachment id agents see.
 */
async function seedMail(accountId, sender) {
  const at = (time) => new Date(instant(addDays(day, 2), time)).toISOString();
  const thread = app.addThread({
    accountId,
    subject: `Planning with ${sender}`,
    from: `${sender}@iso.test`,
    fromName: sender,
    attachments: [{ id: `att-${sender}`, filename: "plan.txt", mimeType: "text/plain", sizeBytes: 4, contentBase64: Buffer.from("plan").toString("base64") }],
    extra: { calendarInvite: { uid: `${sender}@iso.test`, title: `Sync with ${sender}`, startAt: at("13:00"), endAt: at("14:00"), organizer: `${sender}@iso.test`, organizerName: sender, method: "request", rsvp: "pending" } }
  });
  app.db.harvestContacts(thread, thread.messages);
  const messageId = thread.messages[0].id;
  const { message } = await everything.call("mail_get_message", { threadId: thread.id, messageId });
  return { thread, messageId, attachmentId: message.attachments[0].id };
}

test("another account's contacts are neither found nor listed nor changed", async () => {
  await seedMail(allowed, "only-allowed");
  await seedMail(other, "only-other");
  assert.equal((await everything.call("contacts_get", { email: "only-other@iso.test" })).contact.email, "only-other@iso.test");
  assert.equal((await agent.call("contacts_get", { email: "only-allowed@iso.test" })).contact.email, "only-allowed@iso.test");
  assert.equal((await agent.fails("contacts_get", { email: "only-other@iso.test" })).code, "not_found");
  assert.deepEqual((await agent.call("contacts_search", { query: "iso.test" })).contacts.map((c) => c.email), ["only-allowed@iso.test"]);
  assert.equal((await agent.fails("contacts_apply_action", { email: "only-other@iso.test", action: "markContactAsPrimary" })).code, "not_found");
  assert.equal((await agent.fails("contacts_apply_action", { email: "only-other@iso.test", action: "blockContact" })).code, "not_found");
});

test("another account's attachments and reply context can't be read, nor its threads replied to", async () => {
  const mine = await seedMail(allowed, "files-allowed");
  const theirs = await seedMail(other, "files-other");
  const file = ({ thread, messageId, attachmentId }) => ({ threadId: thread.id, messageId, attachmentId });
  assert.equal(Buffer.from((await agent.call("mail_get_attachment", file(mine))).contentBase64, "base64").toString(), "plan");
  assert.equal((await agent.fails("mail_get_attachment", file(theirs))).code, "not_found");
  assert.ok((await agent.call("mail_get_reply_context", { threadId: mine.thread.id })));
  assert.equal((await agent.fails("mail_get_reply_context", { threadId: theirs.thread.id })).code, "not_found");
  assert.equal((await agent.fails("mail_create_draft", { mode: "reply", threadId: theirs.thread.id, body: "Sounds good." })).code, "not_found");
  assert.equal(app.db.getThreadById(theirs.thread.id).draft ?? null, null, "no draft was written on their thread");
});

test("another account's invitations are neither listed nor answered", async () => {
  const mine = await seedMail(allowed, "invite-allowed");
  const theirs = await seedMail(other, "invite-other");
  const listed = (await agent.call("calendar_list_invitations", { status: "all", limit: 200 })).invitations.map((i) => i.threadId);
  assert.ok(listed.includes(mine.thread.id));
  assert.equal(listed.includes(theirs.thread.id), false);
  const approvals = app.integration.requests().approvals.length;
  assert.equal((await agent.fails("calendar_respond_to_invitation", { threadId: theirs.thread.id, response: "accepted" })).code, "not_found");
  assert.equal(app.integration.requests().approvals.length, approvals, "no approval was asked for");
});

test("another account's repeating events and event resources read as not found", async () => {
  const weekly = (accountId) => everything.call("calendar_create_event", { accountId, timeZone: NY, title: `Weekly ${accountId}`, start: `${addDays(day, 3)}T09:00:00`, end: `${addDays(day, 3)}T09:30:00`, recurrence: { freq: "weekly", count: 3 } }).then((r) => r.event);
  const mine = await weekly(allowed);
  const theirs = await weekly(other);
  assert.equal((await agent.call("calendar_get_series", { eventId: mine.id })).series.id, mine.seriesId);
  assert.equal((await agent.fails("calendar_get_series", { eventId: theirs.id })).code, "not_found");
  assert.equal((await agent.fails("calendar_get_series", { seriesId: theirs.seriesId })).code, "not_found");
  const read = await agent.client.readResource({ uri: `blackhole://event/${seeded[allowed].planning}` });
  assert.equal(JSON.parse(read.contents[0].text).id, seeded[allowed].planning);
  await assert.rejects(agent.client.readResource({ uri: `blackhole://event/${seeded[other].planning}` }));
});

test("another client's approval reads as not found", async () => {
  const asked = await everything.fails("mail_send_email", { accountId: other, to: ["someone@outside.test"], subject: "Theirs", body: "Private" });
  assert.equal(asked.code, "approval_required");
  assert.equal((await everything.call("approvals_get", { approvalId: asked.details.approvalId })).approval.status, "pending");
  assert.equal((await agent.fails("approvals_get", { approvalId: asked.details.approvalId })).code, "not_found");
});
