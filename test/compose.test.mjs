import { test, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { openApp, ALL_SCOPES, waitFor } from "./support/app.mjs";
import { freeWeek, zoned } from "./support/dates.mjs";

let app, agent, real;
before(async () => {
  app = await openApp();
  real = await app.addRealAccount();
});
// Sends are rate-limited per client and hour, so each test sends as its own client.
beforeEach(async () => {
  agent = await app.connect({ scopes: ALL_SCOPES });
});
after(() => app?.close());

/** The codes a call gets for an approval it can't use. */
const REFUSED = new Set(["not_found", "invalid_input", "approval_denied"]);
const sentCount = () => app.db.db.prepare("SELECT count(*) n FROM threads WHERE mailbox = 'sent' OR json_extract(payload, '$.messages[#-1].deliveryStatus') IS NOT NULL").get().n;
const mail = (extra = {}) => ({ accountId: real, to: ["recruiter@vuesol.test"], subject: "Interested", body: "Hi, I’m interested.", ...extra });

/** Sends after the user approves in the app; returns the result. */
async function approvedSend(args) {
  const asked = await agent.fails("mail_send_email", args);
  assert.equal(asked.code, "approval_required");
  app.integration.decideApproval(asked.details.approvalId, true);
  return agent.call("mail_send_email", { ...args, approvalId: asked.details.approvalId });
}

test("a new draft shows in Drafts and nothing is sent", async () => {
  const before = sentCount();
  const { draft } = await agent.call("mail_create_draft", { mode: "new", accountId: real, to: ["a@outside.test"], subject: "Draft only", body: "Words" });
  const drafts = (await agent.call("mail_list_threads", { mailbox: "drafts", limit: 200 })).threads.map((t) => t.id);
  assert.ok(drafts.includes(draft.threadId));
  assert.equal(sentCount(), before);
  assert.ok(app.told.some(([channel, v]) => channel === "cockpit:agent-activity" && /draft/i.test(v.message)));
});

test("a send waits for approval, with the full email shown to the user", async () => {
  const before = sentCount();
  const asked = await agent.fails("mail_send_email", mail({ subject: "Needs approval" }));
  assert.equal(asked.code, "approval_required");
  assert.match(asked.details.approvalId, /^apr-/);
  assert.equal(sentCount(), before, "nothing sent yet");
  const pending = app.integration.requests().approvals.find((a) => a.id === asked.details.approvalId);
  assert.deepEqual(pending.details.to, ["recruiter@vuesol.test"]);
  assert.equal(pending.details.body, "Hi, I’m interested.");
  assert.ok(app.notified.some((n) => n.surface === "agent-approvals"));
  const status = await agent.call("approvals_get", { approvalId: asked.details.approvalId });
  assert.equal(status.approval.status, "pending");
});

test("a denied approval sends nothing", async () => {
  const before = sentCount();
  const args = mail({ subject: "Denied" });
  const asked = await agent.fails("mail_send_email", args);
  app.integration.decideApproval(asked.details.approvalId, false);
  const retried = await agent.fails("mail_send_email", { ...args, approvalId: asked.details.approvalId });
  assert.equal(retried.code, "approval_denied");
  assert.equal(sentCount(), before);
});

test("an expired approval fails", async () => {
  const args = mail({ subject: "Too late" });
  const asked = await agent.fails("mail_send_email", args);
  app.integration.decideApproval(asked.details.approvalId, true);
  app.db.db.prepare("UPDATE agent_approvals SET expires_at = ? WHERE id = ?").run(new Date(Date.now() - 1000).toISOString(), asked.details.approvalId);
  const retried = await agent.fails("mail_send_email", { ...args, approvalId: asked.details.approvalId });
  assert.equal(retried.code, "approval_denied");
  assert.equal(retried.details.expired, true);
});

test("an approval covers one send of exactly what was shown", async () => {
  const args = mail({ subject: "Exactly this" });
  const asked = await agent.fails("mail_send_email", args);
  app.integration.decideApproval(asked.details.approvalId, true);
  const changed = await agent.fails("mail_send_email", { ...args, body: "Something else", approvalId: asked.details.approvalId });
  assert.equal(changed.code, "invalid_input");
  await agent.call("mail_send_email", { ...args, approvalId: asked.details.approvalId });
  const again = await agent.fails("mail_send_email", { ...args, approvalId: asked.details.approvalId });
  assert.equal(again.code, "approval_denied");
  assert.equal(again.details.used, true);
});

test("an agent can't approve its own request", async () => {
  const asked = await agent.fails("mail_send_email", mail({ subject: "Self approve" }));
  const tools = (await agent.client.listTools()).tools.map((t) => t.name);
  assert.equal(tools.some((n) => /approve|decide/.test(n)), false);
  assert.equal((await agent.call("approvals_get", { approvalId: asked.details.approvalId })).approval.status, "pending");
});

test("a repeated idempotency key sends once", async () => {
  const args = mail({ subject: "Once only", idempotencyKey: "send-once-0001" });
  const first = await approvedSend(args);
  const messages = () => app.db.getThreadById(first.threadId).messages.filter((m) => m.subject === "Once only" || app.db.getThreadById(first.threadId).subject === "Once only").length;
  const count = messages();
  const second = await agent.call("mail_send_email", args);
  assert.equal(second.messageId, first.messageId);
  assert.equal(messages(), count);
});

test("a send is held for undo, and undo keeps the words as a draft", async () => {
  const sent = await approvedSend(mail({ subject: "Take it back" }));
  assert.equal(sent.deliveryStatus, "sending");
  assert.ok(Date.parse(sent.undoableUntil) > Date.now());
  const activity = app.told.filter(([c]) => c === "cockpit:agent-activity").at(-1)[1];
  assert.equal(activity.send, true);
  assert.ok(activity.undoToken, "the window can offer Undo");
  const undone = await agent.call("mail_undo_send", { threadId: sent.threadId, messageId: sent.messageId });
  assert.equal(undone.undone, true);
  const drafts = (await agent.call("mail_list_threads", { mailbox: "drafts", limit: 200 })).threads;
  assert.ok(drafts.some((t) => t.content.subject === "Take it back"));
  assert.equal((await agent.call("mail_list_outbox")).outgoing.some((o) => o.messageId === sent.messageId), false);
});

test("the window's Undo on an agent's send works the same way", async () => {
  const sent = await approvedSend(mail({ subject: "Window undo" }));
  const activity = app.told.filter(([c]) => c === "cockpit:agent-activity").at(-1)[1];
  await app.integration.undoFromWindow(activity.undoToken);
  assert.equal(app.db.getThreadById(sent.threadId)?.messages.some((m) => m.id === sent.messageId) ?? false, false);
});

test("a failed send reports its reason, and retry queues it again", async () => {
  const sent = await approvedSend(mail({ subject: "Will fail" }));
  app.db.setMessageDeliveryStatus(sent.threadId, sent.messageId, "failed", { error: "The recipient’s mailbox is full." });
  const failed = (await agent.call("mail_list_outbox")).outgoing.find((o) => o.messageId === sent.messageId);
  assert.equal(failed.deliveryStatus, "failed");
  assert.equal(failed.failureReason, "The recipient’s mailbox is full.");
  const retried = await agent.call("mail_retry_send", { threadId: sent.threadId, messageId: sent.messageId });
  assert.equal(retried.deliveryStatus, "queued");
});

test("a per-client policy can allow sending to the user's own addresses without asking", async () => {
  const trusted = await app.connect({ scopes: ALL_SCOPES, policy: { autoSend: "own_accounts" } });
  const own = app.accounts().find((a) => a.id !== real).email;
  const sent = await trusted.call("mail_send_email", { accountId: real, to: [own], subject: "Note to self", body: "Remember" });
  assert.ok(sent.messageId);
  assert.equal((await trusted.fails("mail_send_email", { accountId: real, to: ["stranger@outside.test"], subject: "x", body: "y" })).code, "approval_required");
});

test("an approval is refused to another client and for another tool", async () => {
  const other = await app.connect({ scopes: ALL_SCOPES, name: "Other agent" });
  const args = mail({ subject: "Only for the asker" });
  const asked = await agent.fails("mail_send_email", args);
  app.integration.decideApproval(asked.details.approvalId, true);
  const before = sentCount();
  const borrowed = await other.fails("mail_send_email", { ...args, approvalId: asked.details.approvalId });
  assert.ok(REFUSED.has(borrowed?.code), JSON.stringify(borrowed));
  const scheduledSendAt = zoned(freeWeek(), "09:00");
  const elsewhere = await agent.fails("mail_schedule_send", { ...args, scheduledSendAt, approvalId: asked.details.approvalId });
  assert.ok(REFUSED.has(elsewhere?.code), JSON.stringify(elsewhere));
  assert.equal(sentCount(), before, "nothing was sent or scheduled");
  assert.ok((await agent.call("mail_send_email", { ...args, approvalId: asked.details.approvalId })).messageId, "the approval still works for what it was given for");
});

test("after the undo window a held send can't be taken back, waits in the queue while the provider fails, then reaches it", async () => {
  const gmail = await app.addRealAccount("acc-gmail-delivery", "me@gmail-delivery.test", { kind: "oauth", provider: "gmail" });
  agent = await app.connect({ scopes: ALL_SCOPES });
  const received = [];
  let providerUp = false;
  const guardedFetch = globalThis.fetch;
  // Gmail's API as the outbox reaches it: failing at first, then up. Every other host stays blocked.
  globalThis.fetch = async (input, init) => {
    const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
    if (url.hostname !== "gmail.googleapis.com") return guardedFetch(input, init);
    received.push({ path: url.pathname, body: init?.body });
    return providerUp ? Response.json({ id: "gm-1", threadId: "gt-1", labelIds: ["SENT"] }) : new Response("Backend Error", { status: 500 });
  };
  try {
    const sent = await approvedSend(mail({ accountId: gmail, subject: "Goes out later" }));
    const outgoing = async () => (await agent.call("mail_list_outbox")).outgoing.find((o) => o.messageId === sent.messageId);
    const status = async () => (await outgoing())?.deliveryStatus ?? "sent";
    /** The window's next action on the thread, which hands the outbox its due items. */
    const nudgeOutbox = () => app.services.mail.updateThread(sent.threadId, { isUnread: false });
    assert.equal(await status(), "sending", "held for undo");
    await nudgeOutbox();
    assert.equal(received.length, 0, "nothing reaches the provider during the undo window");

    assert.ok(app.db.releaseHeldSends() >= 1, "the undo window ends");
    assert.equal((await agent.call("mail_undo_send", { threadId: sent.threadId, messageId: sent.messageId })).undone, false);
    await nudgeOutbox();
    await waitFor(async () => (await status()) === "queued", { what: "the send to wait in the queue" });
    assert.equal(received.length, 1, "the provider was tried once");
    assert.match((await outgoing()).failureReason ?? "", /\S/, "the queue says why it waits");

    providerUp = true;
    app.db.db.prepare("UPDATE outbox_queue SET next_attempt_at = ? WHERE kind = 'send_mail' AND target_id = ?").run(new Date().toISOString(), sent.threadId);
    await nudgeOutbox();
    await waitFor(async () => (await status()) === "sent", { what: "the provider to take the send" });
    assert.equal(received.at(-1).path, "/gmail/v1/users/me/messages/send");
    const raw = Buffer.from(JSON.parse(received.at(-1).body).raw, "base64url").toString();
    assert.match(raw, /^To: recruiter@vuesol\.test/m);
    assert.match(raw, /^Subject: Goes out later/m);
  } finally {
    globalThis.fetch = guardedFetch;
  }
});
