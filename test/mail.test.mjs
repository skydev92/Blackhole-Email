import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { openApp, ALL_SCOPES } from "./support/app.mjs";
import { addDays, freeWeek, instant, zoned } from "./support/dates.mjs";

let app, agent, accountId;
before(async () => {
  app = await openApp();
  accountId = app.accounts()[0].id;
  agent = await app.connect({ scopes: ALL_SCOPES });
});
after(() => app?.close());

test("filters and pagination walk the whole list once", async () => {
  const all = (await agent.call("mail_list_threads", { limit: 200 })).threads.map((t) => t.id);
  const seen = [];
  let cursor;
  do {
    const page = await agent.call("mail_list_threads", { limit: 4, ...cursor ? { cursor } : {} });
    seen.push(...page.threads.map((t) => t.id));
    cursor = page.nextCursor;
  } while (cursor);
  assert.deepEqual(seen, all);
  const unread = (await agent.call("mail_list_threads", { unread: true, limit: 200 })).threads;
  assert.ok(unread.every((t) => t.flags.isUnread));
  const bad = await agent.fails("mail_list_threads", { unread: false, cursor: (await agent.call("mail_list_threads", { limit: 1 })).nextCursor });
  assert.equal(bad.code, "invalid_input", "a cursor only fits the list that made it");
});

test("search uses the app's search syntax", async () => {
  app.addThread({ accountId, subject: "Quarterly zebra report", from: "zed@zoo.test", body: "Numbers attached." });
  const hits = (await agent.call("mail_search", { query: "zebra" })).threads;
  assert.ok(hits.some((t) => t.content.subject === "Quarterly zebra report"));
  const byFrom = (await agent.call("mail_search", { query: "from:zed@zoo.test" })).threads;
  assert.equal(byFrom.length, 1);
});

test("bodies come as plain text by default, HTML sanitized on request, and long ones in pages", async () => {
  const long = "word ".repeat(10000).trim();
  const thread = app.addThread({ accountId, subject: "Long one", body: long, html: `<p onclick="steal()">Hello <script>alert(1)</script><b>there</b></p>` });
  const messageId = thread.messages[0].id;
  const first = await agent.call("mail_get_message", { threadId: thread.id, messageId, maxBodyChars: 1000 });
  assert.equal(first.message.body.truncated, true);
  assert.equal(first.message.body.chars, long.length);
  assert.equal(first.message.content.untrusted, true);
  assert.equal(first.message.content.body.length, 1000);
  const next = await agent.call("mail_get_message", { threadId: thread.id, messageId, bodyOffset: first.message.body.nextOffset, maxBodyChars: 1000 });
  assert.equal(next.message.content.body, long.slice(1000, 2000));
  const html = await agent.call("mail_get_message", { threadId: thread.id, messageId, includeHtml: true });
  assert.match(html.message.content.html, /<b>there<\/b>/);
  assert.doesNotMatch(html.message.content.html, /script|onclick/);
});

test("attachments are listed with the message and fetched separately under a cap", async () => {
  const bytes = Buffer.from("hello attachment").toString("base64");
  const thread = app.addThread({ accountId, subject: "With file", attachments: [{ id: "att-1", filename: "note.txt", mimeType: "text/plain", sizeBytes: 16, contentBase64: bytes }] });
  const messageId = thread.messages[0].id;
  const msg = await agent.call("mail_get_message", { threadId: thread.id, messageId });
  assert.equal(msg.message.attachments[0].content.name, "note.txt");
  assert.equal(msg.message.attachments[0].contentBase64, undefined);
  const got = await agent.call("mail_get_attachment", { threadId: thread.id, messageId, attachmentId: msg.message.attachments[0].id });
  assert.equal(Buffer.from(got.contentBase64, "base64").toString(), "hello attachment");
  const capped = await agent.call("mail_get_attachment", { threadId: thread.id, messageId, attachmentId: msg.message.attachments[0].id, maxBytes: 4 });
  assert.equal(capped.contentBase64, null);
  assert.equal(readFileSync(new URL(capped.fileUrl), "utf8"), "hello attachment");
  const huge = app.addThread({ accountId, subject: "Huge file", attachments: [{ id: "att-big", filename: "big.bin", mimeType: "application/octet-stream", sizeBytes: 30 * 1048576 }] });
  const hugeMessage = huge.messages[0].id;
  const hugeId = (await agent.call("mail_get_message", { threadId: huge.id, messageId: hugeMessage })).message.attachments[0].id;
  assert.equal((await agent.fails("mail_get_attachment", { threadId: huge.id, messageId: hugeMessage, attachmentId: hugeId })).code, "invalid_input");
});

test("organize actions change the thread the same way the window's action does", async () => {
  const viaAgent = app.addThread({ accountId, subject: "Agent copy" });
  const viaWindow = app.addThread({ accountId, subject: "Window copy" });
  const snoozeDay = freeWeek();
  const pairs = [
    ["mail_archive", {}, { mailbox: "archive" }],
    ["mail_move_to_inbox", {}, { mailbox: "inbox", folderId: null }],
    ["mail_pin", {}, { isPinned: true }],
    ["mail_mark_read", {}, { isUnread: false }],
    ["mail_set_aside", {}, { isSetAside: true }],
    ["mail_snooze", { until: zoned(snoozeDay, "09:00") }, { mailbox: "snoozed", snoozedUntil: new Date(instant(snoozeDay, "09:00")).toISOString() }],
    ["mail_set_reminder", { at: zoned(addDays(snoozeDay, 1), "09:00") }, { reminderAt: new Date(instant(addDays(snoozeDay, 1), "09:00")).toISOString() }],
    ["mail_set_labels", { labels: ["Recruiting"] }, { labels: ["Recruiting"] }]
  ];
  const fields = ["mailbox", "isPinned", "isUnread", "isSetAside", "snoozedUntil", "reminderAt", "labels", "folderId"];
  for (const [tool, args, patch] of pairs) {
    await agent.call(tool, { threadIds: [viaAgent.id], ...args });
    await app.services.mail.updateThreads([viaWindow.id], patch);
    const a = app.db.getThreadById(viaAgent.id);
    const w = app.db.getThreadById(viaWindow.id);
    for (const f of fields) assert.deepEqual(a[f], w[f], `${tool}: ${f}`);
  }
});

test("organizing a signed-in account's mail queues the same provider change as the window", async () => {
  const real = await app.addRealAccount("acc-real-org", "org@real.test");
  const a = app.addThread({ accountId: real, subject: "Agent provider copy" });
  const w = app.addThread({ accountId: real, subject: "Window provider copy" });
  for (const t of [a, w]) {
    const stored = app.db.getThreadById(t.id);
    app.db.writeThread({ ...stored, externalThreadId: `ext-${t.id}`, messages: stored.messages.map((m) => ({ ...m, externalId: `ext-${m.id}` })) });
  }
  const withReal = await app.connect({ scopes: ALL_SCOPES });
  // Records what each path queues for the provider; the background flush may take entries after.
  const queued = [];
  const enqueue = app.db.enqueueOutboxMutation;
  app.db.enqueueOutboxMutation = function (accountId, kind, targetId, payload, ...rest) {
    queued.push({ accountId, kind, targetId, payload });
    return enqueue.call(this, accountId, kind, targetId, payload, ...rest);
  };
  try {
    await withReal.call("mail_archive", { threadIds: [a.id] });
    await app.services.mail.updateThreads([w.id], { mailbox: "archive" });
  } finally {
    app.db.enqueueOutboxMutation = enqueue;
  }
  const of = (id) => JSON.parse(JSON.stringify(queued.filter((q) => q.targetId === id)).replaceAll(id, "ID"));
  assert.equal(of(a.id).length, 1, "the agent's change is queued for the provider");
  assert.deepEqual(of(a.id), of(w.id));
});

test("undo puts an organize change back, once", async () => {
  const thread = app.addThread({ accountId, subject: "Undo me" });
  const { undoToken } = await agent.call("mail_move_to_trash", { threadIds: [thread.id] });
  assert.equal(app.db.getThreadById(thread.id).mailbox, "trash");
  await agent.call("mail_undo", { undoToken });
  assert.equal(app.db.getThreadById(thread.id).mailbox, "inbox");
  assert.equal((await agent.fails("mail_undo", { undoToken })).code, "not_found");
});

test("another client can't spend an undo token", async () => {
  const other = await app.connect({ scopes: ALL_SCOPES, name: "Other agent" });
  const thread = app.addThread({ accountId, subject: "My undo" });
  const { undoToken } = await agent.call("mail_archive", { threadIds: [thread.id] });
  assert.equal((await other.fails("mail_undo", { undoToken })).code, "not_found");
  assert.equal((await other.fails("calendar_undo", { undoToken })).code, "not_found");
  assert.equal(app.db.getThreadById(thread.id).mailbox, "archive", "the change stands");
  await agent.call("mail_undo", { undoToken });
  assert.equal(app.db.getThreadById(thread.id).mailbox, "inbox", "the client that made it can still undo it");
});

test("deleting forever and deleting folders wait for approval", async () => {
  const thread = app.addThread({ accountId, subject: "Delete forever" });
  await agent.call("mail_move_to_trash", { threadIds: [thread.id] });
  const err = await agent.fails("mail_delete_forever", { threadIds: [thread.id] });
  assert.equal(err.code, "approval_required");
  assert.ok(app.db.getThreadById(thread.id), "nothing deleted before approval");
  app.integration.decideApproval(err.details.approvalId, true);
  await agent.call("mail_delete_forever", { threadIds: [thread.id], approvalId: err.details.approvalId });
  assert.equal(app.db.getThreadById(thread.id), null);

  const folders = async () => (await agent.call("mail_list_mailboxes")).mailboxes.filter((m) => m.accountId === accountId).map((m) => m.folderId ?? m.id);
  const { folder } = await agent.call("mail_create_folder", { accountId, name: "Old projects" });
  assert.ok((await folders()).includes(folder.id));
  const asked = await agent.fails("mail_delete_folder", { folderId: folder.id });
  assert.equal(asked.code, "approval_required");
  assert.ok((await folders()).includes(folder.id), "nothing deleted before approval");
  app.integration.decideApproval(asked.details.approvalId, true);
  await agent.call("mail_delete_folder", { folderId: folder.id, approvalId: asked.details.approvalId });
  assert.equal((await folders()).includes(folder.id), false);
});
