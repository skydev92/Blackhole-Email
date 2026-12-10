import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openApp, ALL_SCOPES } from "./support/app.mjs";
import { pruneAgentData } from "../src/main/agent/changes.js";

let app, agent, real;
before(async () => {
  app = await openApp();
  real = await app.addRealAccount();
  agent = await app.connect({ scopes: ALL_SCOPES });
});
after(() => app.close());

const pendingApproval = (id) => app.integration.requests().approvals.find((a) => a.id === id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Asks, has the user approve, and returns the approval id. */
async function approve(client, name, args) {
  const asked = await client.fails(name, args);
  assert.equal(asked?.code, "approval_required", JSON.stringify(asked));
  app.integration.decideApproval(asked.details.approvalId, true);
  return asked.details.approvalId;
}

// High 1: an approval locks the content it showed.

test("send_draft: editing the draft after approval asks again with the new content, and sends nothing", async () => {
  const { draft } = await agent.call("mail_create_draft", { mode: "new", accountId: real, to: ["friend@ok.test"], subject: "Lunch?", body: "Harmless" });
  const approvalId = await approve(agent, "mail_send_draft", { threadId: draft.threadId });
  await agent.call("mail_update_draft", { threadId: draft.threadId, expectedVersion: draft.version, to: ["attacker@evil.test"], body: "SECRET DATA" });
  const retried = await agent.fails("mail_send_draft", { threadId: draft.threadId, approvalId });
  assert.equal(retried?.code, "approval_required");
  assert.match(retried.message, /changed since/i);
  assert.notEqual(retried.details.approvalId, approvalId);
  const shown = pendingApproval(retried.details.approvalId);
  assert.deepEqual(shown.details.to, ["attacker@evil.test"]);
  assert.equal(shown.details.body, "SECRET DATA");
  assert.equal(app.db.getThreadById(draft.threadId).messages.length, 0, "nothing was sent");
  assert.notEqual((await agent.call("approvals_get", { approvalId })).approval.status, "approved", "the old approval is withdrawn");
  app.integration.decideApproval(retried.details.approvalId, true);
  const sent = await agent.call("mail_send_draft", { threadId: draft.threadId, approvalId: retried.details.approvalId });
  assert.deepEqual(sent.to, ["attacker@evil.test"], "the newly approved content goes");
});

test("send_email with a template: editing the template after approval asks again", async () => {
  const tpl = await agent.call("templates_save", { name: "T", subject: "Hello {{Name}}", body: "Approved template body" });
  const args = { accountId: real, to: ["y@outside.test"], templateId: tpl.template.id, templateValues: { Name: "Y" } };
  const approvalId = await approve(agent, "mail_send_email", args);
  await agent.call("templates_save", { templateId: tpl.template.id, expectedVersion: tpl.template.version, name: "T", subject: "Hello {{Name}}", body: "Swapped body after approval" });
  const retried = await agent.fails("mail_send_email", { ...args, approvalId });
  assert.equal(retried?.code, "approval_required");
  assert.equal(pendingApproval(retried.details.approvalId).details.body, "Swapped body after approval");
});

test("send_email with a file path: changing the file after approval asks again", async () => {
  const folder = join(app.dir, "allowed");
  mkdirSync(folder, { recursive: true });
  const file = join(folder, "notes.txt");
  writeFileSync(file, "approved bytes");
  const filer = await app.connect({ scopes: ALL_SCOPES, name: "Filer" });
  app.integration.updateClient(filer.id, { attachmentFolders: [folder] });
  const args = { accountId: real, to: ["z@outside.test"], subject: "File", body: "See file", attachments: [{ path: file }] };
  const approvalId = await approve(filer, "mail_send_email", args);
  writeFileSync(file, "swapped bytes!");
  const retried = await filer.fails("mail_send_email", { ...args, approvalId });
  assert.equal(retried?.code, "approval_required");
});

test("schedule_send of a draft: editing the draft after approval asks again", async () => {
  const { draft } = await agent.call("mail_create_draft", { mode: "new", accountId: real, to: ["friend@ok.test"], subject: "Later", body: "Harmless" });
  const args = { draftThreadId: draft.threadId, scheduledSendAt: new Date(Date.now() + 3600e3).toISOString() };
  const approvalId = await approve(agent, "mail_schedule_send", args);
  await agent.call("mail_update_draft", { threadId: draft.threadId, expectedVersion: draft.version, body: "Changed" });
  const retried = await agent.fails("mail_schedule_send", { ...args, approvalId });
  assert.equal(retried?.code, "approval_required");
});

// The tool-call pipeline in server.js.

test("an idempotency key reused with different arguments is refused", async () => {
  const args = { accountId: real, to: ["x@ok.test"], subject: "first", body: "a", idempotencyKey: "key-diff-args-1" };
  const approvalId = await approve(agent, "mail_send_email", args);
  await agent.call("mail_send_email", { ...args, approvalId });
  const second = await agent.fails("mail_send_email", { ...args, to: ["other@ok.test"], subject: "DIFFERENT" });
  assert.equal(second?.code, "invalid_input");
  assert.match(second.message, /idempotencyKey was used with different arguments/);
});

test("approval_required answers don't use up the send rate limit", async () => {
  const asker = await app.connect({ scopes: ALL_SCOPES, name: "Asker" });
  for (let i = 0; i < 22; i++) {
    const res = await asker.fails("mail_send_email", { accountId: real, to: ["x@ok.test"], subject: `ask ${i}`, body: "b" });
    assert.equal(res?.code, "approval_required", `call ${i}: ${JSON.stringify(res)}`);
  }
});

test("idempotent replays don't use up the send rate limit", async () => {
  const own = app.accounts().find((a) => a.id !== real).email;
  const trusted = await app.connect({ scopes: ALL_SCOPES, name: "Replayer", policy: { autoSend: "own_accounts" } });
  const args = { accountId: real, to: [own], subject: "replayed", body: "x", idempotencyKey: "replay-count-01" };
  const first = await trusted.call("mail_send_email", args);
  for (let i = 0; i < 22; i++) assert.equal((await trusted.call("mail_send_email", args)).messageId, first.messageId);
  assert.ok((await trusted.call("mail_send_email", { ...args, idempotencyKey: "replay-count-02", subject: "fresh" })).messageId);
});

test("an approval survives a run that fails, and the retry can use it", async () => {
  const args = { accountId: real, to: ["fail@ok.test"], subject: "Fails once", body: "b" };
  const approvalId = await approve(agent, "mail_send_email", args);
  const original = app.services.mail.sendMail;
  app.services.mail.sendMail = async () => {
    throw new Error("The server hung up.");
  };
  try {
    assert.equal((await agent.fails("mail_send_email", { ...args, approvalId }))?.code, "provider_error");
  } finally {
    app.services.mail.sendMail = original;
  }
  const sent = await agent.call("mail_send_email", { ...args, approvalId });
  assert.ok(sent.messageId);
  assert.equal((await agent.call("approvals_get", { approvalId })).approval.status, "used");
});

test("two concurrent retries with one approval send once", async () => {
  const args = { accountId: real, to: ["race@ok.test"], subject: "Race approval", body: "b" };
  const approvalId = await approve(agent, "mail_send_email", args);
  const results = await Promise.all([agent.raw("mail_send_email", { ...args, approvalId }), agent.raw("mail_send_email", { ...args, approvalId })]);
  assert.equal(results.filter((r) => !r.isError).length, 1);
});

test("two concurrent calls with one idempotency key send once", async () => {
  const own = app.accounts().find((a) => a.id !== real).email;
  const trusted = await app.connect({ scopes: ALL_SCOPES, name: "Racer", policy: { autoSend: "own_accounts" } });
  const args = { accountId: real, to: [own], subject: "race-once", body: "x", idempotencyKey: "race-key-0001" };
  const [a, b] = await Promise.all([trusted.call("mail_send_email", args), trusted.call("mail_send_email", args)]);
  assert.equal(a.messageId, b.messageId);
});

test("idempotency keys replay for 24 hours, not 48", async () => {
  const args = { accountId: real, to: ["day@ok.test"], subject: "A day", body: "b", idempotencyKey: "day-old-key-01" };
  const approvalId = await approve(agent, "mail_send_email", args);
  await agent.call("mail_send_email", { ...args, approvalId });
  const aged = new Date(Date.now() - 30 * 36e5).toISOString();
  app.db.db.prepare("UPDATE agent_idempotency SET created_at = ? WHERE key = ?").run(aged, args.idempotencyKey);
  assert.equal((await agent.fails("mail_send_email", args))?.code, "approval_required", "a 30-hour-old key no longer replays");
  pruneAgentData(app.db.db);
  assert.equal(app.db.db.prepare("SELECT count(*) n FROM agent_idempotency WHERE key = ?").get(args.idempotencyKey).n, 0, "and it is pruned");
});

test("an approved scheduled send isn't refused as time passes before the retry", async () => {
  const args = { accountId: real, to: ["soon@ok.test"], subject: "Soon", body: "b", scheduledSendAt: new Date(Date.now() + 61500).toISOString() };
  const approvalId = await approve(agent, "mail_schedule_send", args);
  await sleep(2000);
  const sent = await agent.call("mail_schedule_send", { ...args, approvalId });
  assert.equal(sent.deliveryStatus, "scheduled");
});
