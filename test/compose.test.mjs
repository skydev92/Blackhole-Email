import { test, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { openApp, ALL_SCOPES } from "./support/app.mjs";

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
