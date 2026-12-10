// Round 3, mail: mailbox counts in one pass, and a private reply to a mailing-list sender.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openApp, ALL_SCOPES } from "./support/app.mjs";
import { inMailboxView } from "../src/shared/mail.js";

let app;
before(async () => {
  app = await openApp();
});
after(() => app.close());

const BUILTIN = ["inbox", "pins", "drafts", "sent", "scheduled", "set_aside", "snoozed", "reminders", "trash", "spam", "archive", "blocked"];

test("mailbox counts equal the window's view rule applied thread by thread", async () => {
  const accounts = [await app.addRealAccount("acc-count-a", "a@count.test"), await app.addRealAccount("acc-count-b", "b@count.test"), await app.addRealAccount("acc-count-c", "c@count.test")];
  for (const accountId of accounts) for (const n of [1, 2, 3]) app.db.saveMailFolder({ id: `${accountId}-f${n}`, accountId, externalId: `ext-${n}`, parentId: null, name: `Folder ${n}` });
  const later = new Date(Date.now() + 864e5).toISOString();
  const states = [
    { mailbox: "inbox" },
    { mailbox: "inbox", isUnread: false },
    { mailbox: "inbox", isPinned: true },
    { mailbox: "inbox", isSetAside: true },
    { mailbox: "inbox", isSetAside: true, isPinned: true, reminderAt: later },
    { mailbox: "trash", isPinned: true },
    { mailbox: "trash", isSetAside: true, reminderAt: later },
    { mailbox: "trash", draft: { id: "drf", to: "", subject: "", body: "", revision: 1 } },
    { mailbox: "archive", reminderAt: later },
    { mailbox: "archive", draft: { id: "drf", to: "x@y.test", subject: "Re", body: "b", revision: 2 } },
    { mailbox: "drafts" },
    { mailbox: "sent", isUnread: false },
    { mailbox: "scheduled", scheduledSendAt: later },
    { mailbox: "snoozed", snoozedUntil: later },
    { mailbox: "snoozed", snoozedUntil: later, isPinned: true },
    { mailbox: "spam" },
    { mailbox: "blocked" },
    { mailbox: "folder", folderId: "f1" },
    { mailbox: "folder", folderId: "f2", isPinned: true, isUnread: false },
    { mailbox: "folder", folderId: "f2", isSetAside: true },
    { mailbox: "folder", folderId: "gone" },
    { mailbox: "inbox", folderId: "f3" },
    { mailbox: "archive", isPinned: false, isSetAside: false, draft: null }
  ];
  const made = [];
  accounts.forEach((accountId, a) => {
    states.forEach((state, s) => {
      // Not every account holds every state, so the accounts' counts differ.
      if ((s + a) % 4 === 3) return;
      const { mailbox, folderId, ...extra } = state;
      made.push(app.addThread({ accountId, subject: `State ${s}`, mailbox, extra: { ...extra, ...folderId ? { folderId: `${accountId}-${folderId}` } : {} } }));
    });
  });
  // One account's folder named on another account's thread counts for neither.
  made.push(app.addThread({ accountId: accounts[0], subject: "Elsewhere", mailbox: "folder", extra: { folderId: `${accounts[1]}-f1` } }));

  const counter = await app.connect({ scopes: ALL_SCOPES, name: "Counter", accountIds: accounts });
  const listed = (await counter.call("mail_list_mailboxes")).mailboxes;

  const threads = accounts.flatMap((accountId) => app.db.db.prepare("SELECT payload FROM threads WHERE account_id = ?").all(accountId).map((r) => JSON.parse(r.payload)));
  const tally = (shown) => ({ total: shown.length, unread: shown.filter((t) => t.isUnread).length });
  const expected = accounts.flatMap((accountId) => {
    const mine = threads.filter((t) => t.accountId === accountId);
    const folders = app.db.listMailFolders().filter((f) => f.accountId === accountId);
    return [
      ...BUILTIN.map((name) => ({ accountId, id: name, ...tally(mine.filter((t) => inMailboxView(t, name))) })),
      ...folders.map((f) => ({ accountId, id: f.id, ...tally(mine.filter((t) => inMailboxView(t, "folder", f.id))) }))
    ];
  });
  // Accounts may come in any order; each account's mailboxes keep theirs.
  const byAccount = (list) => list.toSorted((x, y) => x.accountId.localeCompare(y.accountId));
  assert.deepEqual(byAccount(listed.map(({ accountId, id, total, unread }) => ({ accountId, id, total, unread }))), byAccount(expected));
  assert.ok(expected.filter((m) => m.total > 0).length > 30, "the fixture fills most mailboxes");
});

/** A mailing-list email: from person@y.test, asking replies to go to list@x.test. */
function listEmail(accountId, subject) {
  const made = app.addThread({ accountId, subject, from: "person@y.test", fromName: "Person" });
  const thread = app.db.getThreadById(made.id);
  thread.messages[0].replyTo = ["list@x.test"];
  app.db.insertThreadWithFts(thread);
  return thread;
}

/** A client whose policy would send to y.test without asking. */
const autoSender = (name) => app.connect({ scopes: ALL_SCOPES, name, policy: { autoSend: "domains", domains: ["y.test", "x.test"] } });

test("send_email with replyToSender asks the user even under auto-send, then replies privately to the sender", async () => {
  const real = await app.addRealAccount("acc-private", "me@private.test");
  const agent = await autoSender("Private replier");
  const list = listEmail(real, "List question");
  const args = { accountId: real, to: ["person@y.test"], subject: "Re: List question", body: "Just to you.", replyToThreadId: list.id, replyToMessageId: list.messages[0].id, replyToSender: true };

  const asked = await agent.fails("mail_send_email", args);
  assert.equal(asked?.code, "approval_required", JSON.stringify(asked));
  const shown = app.integration.requests().approvals.find((a) => a.id === asked.details.approvalId);
  assert.match(shown.summary, /privately to person@y\.test/);
  assert.match(shown.summary, /not to list@x\.test/);

  app.integration.decideApproval(asked.details.approvalId, true);
  const sent = await agent.call("mail_send_email", { ...args, approvalId: asked.details.approvalId });
  assert.deepEqual(sent.to, ["person@y.test"]);
  assert.equal(app.db.getThreadById(list.id).messages.at(-1).recipientEmail, "person@y.test");
});

test("without replyToSender a reply to the sender of a list email is still refused", async () => {
  const real = await app.addRealAccount("acc-refused", "me@refused.test");
  const agent = await autoSender("Plain replier");
  const list = listEmail(real, "List refusal");
  const refused = await agent.fails("mail_send_email", { accountId: real, to: ["person@y.test"], subject: "Re: List refusal", body: "b", replyToThreadId: list.id, replyToMessageId: list.messages[0].id });
  assert.equal(refused?.code, "invalid_input");
  assert.deepEqual(refused.details.replyTo, ["list@x.test"]);
});

test("a reply draft made with replyToSender goes to the sender and its send asks the user", async () => {
  const real = await app.addRealAccount("acc-private-draft", "me@private-draft.test");
  const agent = await autoSender("Private drafter");
  const list = listEmail(real, "List draft");
  const { draft } = await agent.call("mail_create_draft", { mode: "reply", threadId: list.id, body: "Just to you.", replyToSender: true });
  assert.deepEqual(draft.to, ["person@y.test"]);

  const asked = await agent.fails("mail_send_draft", { threadId: list.id });
  assert.equal(asked?.code, "approval_required", JSON.stringify(asked));
  assert.match(app.integration.requests().approvals.find((a) => a.id === asked.details.approvalId).summary, /privately to person@y\.test/);
  app.integration.decideApproval(asked.details.approvalId, true);
  await agent.call("mail_send_draft", { threadId: list.id, approvalId: asked.details.approvalId });
  assert.equal(app.db.getThreadById(list.id).messages.at(-1).recipientEmail, "person@y.test");
});

test("a private reply taken back with mail_undo_send can be sent again after approval", async () => {
  const real = await app.addRealAccount("acc-private-undo", "me@undo.test");
  const agent = await autoSender("Private undoer");
  const list = listEmail(real, "List undo");
  const args = { accountId: real, to: ["person@y.test"], subject: "Re: List undo", body: "Just to you.", replyToThreadId: list.id, replyToMessageId: list.messages[0].id, replyToSender: true };
  const asked = await agent.fails("mail_send_email", args);
  app.integration.decideApproval(asked.details.approvalId, true);
  const sent = await agent.call("mail_send_email", { ...args, approvalId: asked.details.approvalId });

  const undone = await agent.call("mail_undo_send", { threadId: sent.threadId, messageId: sent.messageId });
  assert.equal(undone.undone, true);
  const draftThreadId = undone.threadId;
  assert.ok(app.db.getThreadById(draftThreadId)?.draft, `the words came back as a draft: ${JSON.stringify(undone)}`);

  const again = await agent.fails("mail_send_draft", { threadId: draftThreadId });
  assert.equal(again?.code, "approval_required", `the user's choice of the sender is kept, so it asks again rather than refusing: ${JSON.stringify(again)}`);
  assert.match(app.integration.requests().approvals.find((a) => a.id === again.details.approvalId).summary, /privately to person@y\.test/);
});

test("a private-reply draft can't be aimed at a mail server's bounce report", async () => {
  const real = await app.addRealAccount("acc-bounce", "me@bounce.test");
  const agent = await autoSender("Bounce replier");
  const made = app.addThread({ accountId: real, subject: "Bounced", from: "person@y.test" });
  const thread = app.db.getThreadById(made.id);
  thread.messages.push({ ...thread.messages[0], id: `${made.id}-bounce`, senderEmail: "MAILER-DAEMON@mx.y.test", senderName: "Mail Delivery", sentAt: new Date(Date.now() + 1000).toISOString() });
  app.db.insertThreadWithFts(thread);

  const refused = await agent.fails("mail_create_draft", { mode: "reply", threadId: made.id, messageId: `${made.id}-bounce`, body: "Hi", replyToSender: true });
  assert.equal(refused?.code, "invalid_input", JSON.stringify(refused));
  assert.ok(!app.db.getThreadById(made.id).draft, "no draft to the bounce report");
});
