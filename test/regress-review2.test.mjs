// Repros for the second review of the agent fixes: each failed before its fix.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:net";
import { chmodSync, mkdirSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ResourceUpdatedNotificationSchema } from "@modelcontextprotocol/sdk/types.js";
import { openApp, waitFor, ALL_SCOPES } from "./support/app.mjs";
import { endpointUrl } from "../src/agent-bridge/agent-bridge.mjs";

let app, agent, real;
before(async () => {
  app = await openApp();
  real = await app.addRealAccount();
  agent = await app.connect({ scopes: ALL_SCOPES });
});
after(() => app.close());

test("send_draft: an approval covers the bytes of the draft's files", async () => {
  const content = Buffer.from("approved bytes").toString("base64");
  const saved = await app.services.mail.saveDraft({
    accountId: real,
    to: "friend@ok.test",
    subject: "Report",
    body: "Attached.",
    attachments: [{ id: "att-report", filename: "report.txt", mimeType: "text/plain", sizeBytes: 14, contentBase64: content }]
  });
  const asked = await agent.fails("mail_send_draft", { threadId: saved.id });
  assert.equal(asked?.code, "approval_required", JSON.stringify(asked));
  app.integration.decideApproval(asked.details.approvalId, true);

  // The file's bytes change under the same id and size after the user approved.
  const swapped = app.db.db.prepare("UPDATE message_files SET content = ? WHERE thread_id = ? AND attachment_id = ?").run(Buffer.from("swapped bytes!"), saved.id, "att-report");
  assert.equal(swapped.changes, 1, "the draft's file is kept on this PC");

  const retried = await agent.fails("mail_send_draft", { threadId: saved.id, approvalId: asked.details.approvalId });
  assert.equal(retried?.code, "approval_required", "the approval no longer covers what would go");
  assert.equal(app.db.getThreadById(saved.id).messages.length, 0, "nothing was sent");
});

test("two calls with one idempotency key in one JSON-RPC batch run once", async () => {
  const own = app.accounts().find((a) => a.id !== real).email;
  const trusted = await app.connect({ scopes: ALL_SCOPES, name: "Batcher", policy: { autoSend: "own_accounts" } });
  const headers = await rawSession(trusted.token);
  const subject = `Batch ${Date.now()}`;
  const args = { accountId: real, to: [own], subject, body: "x", idempotencyKey: "batch-key-01" };
  const batch = [1, 2].map((id) => ({ jsonrpc: "2.0", id, method: "tools/call", params: { name: "mail_send_email", arguments: args } }));
  const res = await fetch(app.url(), { method: "POST", headers, body: JSON.stringify(batch) });
  assert.equal(res.status, 200);
  await res.text();
  const sent = app.db.db.prepare("SELECT payload FROM threads").all().flatMap((row) => JSON.parse(row.payload).messages ?? []).filter((m) => m.subject === subject);
  assert.equal(sent.length, 1, `one email went, not ${sent.length}`);
});

test("asking for approval counts against the write limit, so a loop of asks is bounded", async () => {
  const asker = await app.connect({ scopes: ALL_SCOPES, name: "Loop asker" });
  const args = { accountId: real, to: ["x@ok.test"], subject: "same ask", body: "b" };
  let limited = null;
  for (let i = 0; i < 70 && !limited; i++) {
    const res = await asker.fails("mail_send_email", args);
    if (res?.code === "rate_limited") limited = { at: i, res };
    else assert.equal(res?.code, "approval_required", `call ${i}: ${JSON.stringify(res)}`);
  }
  assert.ok(limited, "70 asks in a minute are not all answered");
  assert.equal(limited.at, 60, "the 61st ask in a minute is refused");
});

test("a refresh token issued for the old port is refused after the port changes", async () => {
  // Its own app: the port change would cut off the other tests' clients.
  const moved = await openApp();
  try {
    const flow = await oauthClient(moved, ["mail:read"]);
    const tokens = await (await flow.tokensFor(await flow.codeFor())).json();
    assert.ok(tokens.refresh_token);
    await moved.integration.saveSettings({ port: await freePort() });
    const base = new URL(moved.url()).origin;
    const refresh = (extra) => fetch(`${base}/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: flow.clientId, grant_type: "refresh_token", refresh_token: tokens.refresh_token, ...extra })
    });
    assert.equal((await refresh({ resource: `${base}/mcp` })).status, 400, "the grant's resource is the old port's");
    assert.equal((await refresh({})).status, 400);
  } finally {
    await moved.close();
  }
});

test("send_draft refuses a recipient that isn't an address instead of dropping it", async () => {
  const { draft } = await agent.call("mail_create_draft", { mode: "new", accountId: real, to: ["alice@x.test"], subject: "Plans", body: "B" });
  const thread = app.db.getThreadById(draft.threadId);
  // Typed in the window: the draft keeps the text as written.
  app.db.insertThreadWithFts({ ...thread, draft: { ...thread.draft, to: "bob, alice@x.test" } });
  const res = await agent.fails("mail_send_draft", { threadId: draft.threadId });
  assert.equal(res?.code, "invalid_input", JSON.stringify(res));
  assert.match(res.message, /bob/);
});

test("an all-day event is listed on its own day when the calendar zone differs from the computer's", async () => {
  const system = Intl.DateTimeFormat().resolvedOptions().timeZone;
  app.db.updateSettings({ calendarTimeZone: system.startsWith("America") ? "Asia/Tokyo" : "America/Los_Angeles" });
  try {
    const { event } = await agent.call("calendar_create_event", { accountId: real, title: "Holiday", startDate: "2027-04-14", isAllDay: true });
    const listedOn = async (day) => (await agent.call("calendar_list_events", { from: day, to: day, limit: 200 })).events.some((e) => e.id === event.id);
    assert.deepEqual([await listedOn("2027-04-13"), await listedOn("2027-04-14"), await listedOn("2027-04-15")], [false, true, false]);
  } finally {
    app.db.updateSettings({ calendarTimeZone: null });
  }
});

const insertEvent = (event) => app.db.db.prepare("INSERT INTO calendar_events (id, start_at, payload) VALUES (?, ?, ?)").run(event.id, event.startAt, JSON.stringify(event));
const meeting = (id) => ({ id, accountId: real, title: "Design review", startAt: "2035-05-07T14:00:00.000Z", endAt: "2035-05-07T15:00:00.000Z", attendees: ["guest@outside.test"], organizer: app.accounts().find((a) => a.id === real).email });

test("changing what a meeting's attendees see asks first, not only moving it", async () => {
  insertEvent(meeting("evt-review-title"));
  for (const change of [{ title: "Design review (cancelled?)" }, { location: "Somewhere else" }, { description: "New agenda" }, { meetingUrl: "https://meet.example/other" }]) {
    const asked = await agent.fails("calendar_update_event", { eventId: "evt-review-title", ...change });
    assert.equal(asked?.code, "approval_required", `${JSON.stringify(change)}: ${JSON.stringify(asked)}`);
    app.integration.decideApproval(asked.details.approvalId, false);
  }
  const alerts = await agent.call("calendar_update_event", { eventId: "evt-review-title", alertMinutes: [10] });
  assert.ok(alerts.event, "alerts are the user's own and need no approval");
});

test("an approval to cancel a meeting no longer counts once its attendees change", async () => {
  insertEvent(meeting("evt-review-cancel"));
  const asked = await agent.fails("calendar_cancel_event", { eventId: "evt-review-cancel" });
  assert.equal(asked?.code, "approval_required", JSON.stringify(asked));
  app.integration.decideApproval(asked.details.approvalId, true);
  const stored = app.db.getCalendarEvent("evt-review-cancel");
  app.db.db.prepare("UPDATE calendar_events SET payload = ? WHERE id = ?").run(JSON.stringify({ ...stored, attendees: [...stored.attendees, "boss@outside.test"] }), stored.id);
  const retried = await agent.fails("calendar_cancel_event", { eventId: "evt-review-cancel", approvalId: asked.details.approvalId });
  assert.equal(retried?.code, "approval_required", "the user approved telling one guest, not two");
  assert.ok(app.db.getCalendarEvent("evt-review-cancel"), "the meeting is still there");
});

test("change notifications follow the client's current scopes", async () => {
  // An account of its own: the other tests' sends would ping it for mail.
  const watched = await app.addRealAccount("acc-watched", "watched@real.test");
  const watcher = await app.connect({ scopes: ["mail:read", "calendar:read"], accountIds: [watched], name: "Watcher" });
  const told = [];
  watcher.client.setNotificationHandler(ResourceUpdatedNotificationSchema, (n) => told.push(n.params.uri));
  await watcher.client.subscribeResource({ uri: "blackhole://changes" });
  app.integration.updateClient(watcher.id, { scopes: ["mail:read"] });
  const writer = await app.connect({ scopes: ALL_SCOPES, accountIds: [watched], name: "Writer" });
  await writer.call("calendar_create_event", { accountId: watched, title: "Private dentist", start: "2035-09-03T09:00:00Z" });
  await new Promise((r) => setTimeout(r, 2500));
  assert.deepEqual(told, [], "a calendar change isn't announced to a client that can't read the calendar");
  app.addThread({ accountId: watched, subject: "Mail it may read" });
  assert.ok(await waitFor(() => told.length > 0, { timeoutMs: 6000 }), "a mail change still is");
});

test("the bridge ignores an endpoint file whose pid belongs to another user", { skip: process.platform === "win32" || process.getuid?.() === 0 }, () => {
  // The app writes this file as the user, so a process this user may not signal isn't the app.
  const file = join(app.dir, "endpoint-root-pid.json");
  writeFileSync(file, JSON.stringify({ url: "http://127.0.0.1:1/mcp", pid: 1 }));
  assert.equal(endpointUrl({ BLACKHOLE_ENDPOINT_FILE: file }), null);
});

test("Add to Claude Desktop never changes a file a backup link points to", { skip: process.platform === "win32" }, async () => {
  const config = join(app.dir, "Claude", "claude_desktop_config.json");
  mkdirSync(join(app.dir, "Claude"), { recursive: true });
  writeFileSync(config, "{}\n");
  const elsewhere = join(app.dir, "shared-notes.txt");
  writeFileSync(elsewhere, "notes");
  chmodSync(elsewhere, 0o644);
  symlinkSync(elsewhere, `${config}.blackhole-backup`);
  const { token } = app.integration.createToken({ name: "Desktop link", scopes: ["mail:read"], accountIds: [real] });
  await app.integration.connectClaudeDesktop(token);
  assert.equal(statSync(elsewhere).mode & 0o777, 0o644, "the linked file keeps its mode");
});

async function rawSession(token) {
  const protocolVersion = "2025-06-18";
  const headers = { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${token}` };
  const init = await fetch(app.url(), { method: "POST", headers, body: JSON.stringify({ jsonrpc: "2.0", id: 0, method: "initialize", params: { protocolVersion, capabilities: {}, clientInfo: { name: "batch", version: "1" } } }) });
  await init.text();
  const session = { ...headers, "mcp-session-id": init.headers.get("mcp-session-id"), "mcp-protocol-version": protocolVersion };
  await (await fetch(app.url(), { method: "POST", headers: session, body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) })).text();
  return session;
}

async function oauthClient(app, scopes) {
  const base = new URL(app.url()).origin;
  const meta = await (await fetch(`${base}/.well-known/oauth-authorization-server`)).json();
  const redirect = "http://127.0.0.1:9/callback";
  const reg = await (await fetch(meta.registration_endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ client_name: "Port agent", redirect_uris: [redirect], token_endpoint_auth_method: "none" })
  })).json();
  const verifier = randomBytes(32).toString("base64url");
  const authorize = new URL(meta.authorization_endpoint);
  const params = { response_type: "code", client_id: reg.client_id, redirect_uri: redirect, code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256", scope: scopes.join(" ") };
  for (const [k, v] of Object.entries(params)) authorize.searchParams.set(k, v);
  return {
    clientId: reg.client_id,
    async codeFor() {
      await fetch(authorize);
      const consent = app.integration.requests().consents.find((c) => c.clientId === reg.client_id);
      await app.integration.decideConsent(consent.id, { approve: true, scopes, accountIds: app.accounts().map((a) => a.id) });
      return new URL((await (await fetch(`${base}/oauth/consent/${consent.id}`)).json()).redirect).searchParams.get("code");
    },
    tokensFor: (code) => fetch(meta.token_endpoint, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: reg.client_id, grant_type: "authorization_code", code, code_verifier: verifier, redirect_uri: redirect })
    })
  };
}

function freePort() {
  return new Promise((done) => {
    const server = createServer();
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => done(port));
    });
  });
}
