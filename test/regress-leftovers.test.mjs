import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openApp, ALL_SCOPES } from "./support/app.mjs";

let app, real;
before(async () => {
  app = await openApp();
  real = await app.addRealAccount();
});
after(() => app?.close());

const mail = (n) => ({ accountId: real, to: [`person${n}@outside.test`], subject: `Note ${n}`, body: "Hello" });
const waiting = (clientId) => app.integration.requests().approvals.filter((a) => a.clientId === clientId && a.status === "pending");

test("asking again for the same send returns the request already waiting", async () => {
  const agent = await app.connect({ scopes: ALL_SCOPES });
  const first = await agent.fails("mail_send_email", mail(1));
  const again = await agent.fails("mail_send_email", mail(1));
  assert.equal(first.code, "approval_required");
  assert.equal(again.details.approvalId, first.details.approvalId);
  assert.equal(waiting(agent.id).length, 1);
});

test("an agent can't pile up more than MAX_WAITING requests waiting for the user", async () => {
  const { MAX_WAITING } = await import("../src/main/agent/approvals.js");
  const agent = await app.connect({ scopes: ALL_SCOPES });
  for (let n = 1; n <= MAX_WAITING; n++) assert.equal((await agent.fails("mail_send_email", mail(n))).code, "approval_required");
  const next = await agent.fails("mail_send_email", mail(MAX_WAITING + 1));
  assert.equal(next.code, "rate_limited");
  assert.ok(next.details.retryAfterSeconds > 0);
  assert.equal(waiting(agent.id).length, MAX_WAITING);
  app.integration.decideApproval(waiting(agent.id)[0].id, false);
  assert.equal((await agent.fails("mail_send_email", mail(MAX_WAITING + 1))).code, "approval_required", "an answer frees a place");
});

test("an internal failure isn't marked retryable, a provider failure is", async () => {
  const { agentErrorFrom } = await import("../src/main/agent/schemas.js");
  const internal = agentErrorFrom(new TypeError("Cannot read properties of undefined (reading 'id')")).toJSON();
  assert.equal(internal.code, "provider_error");
  assert.equal(internal.retryable, false, "retrying a bug in the app gives the same failure");
  assert.doesNotMatch(internal.message, /Cannot read/);
  assert.equal(agentErrorFrom(new Error("Gmail didn’t answer in time.")).toJSON().retryable, true);
});

test("a sync started from the window or by connecting an account is journaled as sync", async () => {
  const { syncAccountsOrchestrator } = await import("../src/main/index.js");
  const { runAs, currentSource } = await import("../src/main/agent/changes.js");
  const demo = app.accounts().find((a) => a.authMode === "demo" || !a.authMode);
  const seen = [];
  const original = app.db.updateAccount;
  app.db.updateAccount = function (...a) {
    seen.push(currentSource());
    return original.apply(this, a);
  };
  try {
    await runAs("user", () => syncAccountsOrchestrator(app.db, demo.id));
  } finally {
    app.db.updateAccount = original;
  }
  assert.ok(seen.length > 0);
  assert.deepEqual([...new Set(seen)], ["sync"]);
});
