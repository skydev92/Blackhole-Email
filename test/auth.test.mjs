import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { request } from "node:http";
import { openApp, ALL_SCOPES } from "./support/app.mjs";
import { AgentServer } from "../src/main/agent/server.js";
import { hashToken } from "../src/main/agent/auth.js";

let app;
before(async () => (app = await openApp()));
after(() => app?.close());

const initBody = { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "t", version: "1" } } };
const post = (headers = {}, body = initBody) =>
  fetch(app.url(), { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...headers }, body: JSON.stringify(body) });

test("a request without a token gets 401 and points at the resource metadata", async () => {
  const res = await post();
  assert.equal(res.status, 401);
  assert.match(res.headers.get("www-authenticate") ?? "", /resource_metadata=.*oauth-protected-resource/);
});

test("an unknown, expired or revoked token is refused", async () => {
  assert.equal((await post({ authorization: "Bearer bhp_made_up" })).status, 401);
  const expired = app.integration.createToken({ name: "old", accountIds: [app.accounts()[0].id] });
  app.db.db.prepare("UPDATE agent_tokens SET expires_at = ? WHERE hash = ?").run(Date.now() - 1000, hashToken(expired.token));
  assert.equal((await post({ authorization: `Bearer ${expired.token}` })).status, 401);
  const revoked = app.integration.createToken({ name: "gone", accountIds: [app.accounts()[0].id] });
  assert.equal((await post({ authorization: `Bearer ${revoked.token}` })).status, 200);
  app.integration.revokeClient(revoked.client.id);
  assert.equal((await post({ authorization: `Bearer ${revoked.token}` })).status, 401);
});

test("revoking a client ends its open session at once", async () => {
  const agent = await app.connect({ scopes: ["mail:read"] });
  await agent.call("app_get_info");
  app.integration.revokeClient(agent.id);
  await assert.rejects(agent.client.callTool({ name: "app_get_info", arguments: {} }), (err) => err.code === 401 && /invalid_token/.test(err.message));
});

test("a token for another audience is refused", async () => {
  const made = app.integration.createToken({ name: "aud", accountIds: [app.accounts()[0].id] });
  app.db.db.prepare("UPDATE agent_tokens SET resource = ? WHERE hash = ?").run("https://elsewhere.example/mcp", hashToken(made.token));
  assert.equal((await post({ authorization: `Bearer ${made.token}` })).status, 401);
});

test("a call needing a scope the client lacks returns forbidden_scope", async () => {
  const agent = await app.connect({ scopes: ["mail:read"] });
  const threadId = (await agent.call("mail_list_threads", { limit: 1 })).threads[0].id;
  const err = await agent.fails("mail_archive", { threadIds: [threadId] });
  assert.equal(err.code, "forbidden_scope");
  assert.equal(err.details.scope, "mail:organize");
  assert.equal((await agent.fails("mail_get_message", { threadId, messageId: "x" })).code, "forbidden_scope");
  assert.equal((await agent.fails("calendar_list_calendars", {})).code, "forbidden_scope");
});

test("a browser Origin or Host other than the loopback endpoint is refused", async () => {
  const made = app.integration.createToken({ name: "origin", accountIds: [app.accounts()[0].id] });
  const evil = await post({ authorization: `Bearer ${made.token}`, origin: "https://evil.example" });
  assert.equal(evil.status, 403);
  assert.equal((await evil.json()).error, "bad_origin");
  const url = new URL(app.url());
  const status = await new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port: url.port, path: "/mcp", method: "POST", headers: { host: "rebind.example:80", "content-type": "application/json" } }, (res) => resolve(res.statusCode));
    req.on("error", reject);
    req.end("{}");
  });
  assert.equal(status, 403);
});

test("a request from another computer is refused before routing", () => {
  let status = null;
  const res = { status(code) { status = code; return { json: () => void 0 }; } };
  let passed = false;
  const fake = { http: { address: () => ({ port: 1234 }) } };
  AgentServer.prototype.guard.call(fake, { socket: { remoteAddress: "192.168.1.20" }, headers: { host: "127.0.0.1:1234" } }, res, () => (passed = true));
  assert.equal(status, 403);
  assert.equal(passed, false);
  AgentServer.prototype.guard.call(fake, { socket: { remoteAddress: "127.0.0.1" }, headers: { host: "127.0.0.1:1234" } }, res, () => (passed = true));
  assert.equal(passed, true);
});

test("tokens are stored only as hashes", () => {
  const made = app.integration.createToken({ name: "hash", accountIds: [app.accounts()[0].id] });
  const dump = JSON.stringify(app.db.db.prepare("SELECT * FROM agent_tokens").all()) + JSON.stringify(app.db.db.prepare("SELECT * FROM agent_clients").all());
  assert.ok(!dump.includes(made.token));
  assert.ok(dump.includes(hashToken(made.token)));
});

test("OAuth 2.1: metadata, registration, PKCE, consent in the app, audience-bound tokens", async () => {
  const base = new URL(app.url()).origin;
  const resourceMeta = await (await fetch(`${base}/.well-known/oauth-protected-resource/mcp`)).json();
  assert.equal(resourceMeta.resource, `${base}/mcp`);
  const asMeta = await (await fetch(`${base}/.well-known/oauth-authorization-server`)).json();
  assert.ok(asMeta.code_challenge_methods_supported.includes("S256"));
  assert.ok(asMeta.registration_endpoint);

  const redirect = "http://127.0.0.1:9/callback";
  const reg = await (await fetch(asMeta.registration_endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ client_name: "OAuth Agent", redirect_uris: [redirect], token_endpoint_auth_method: "none", grant_types: ["authorization_code", "refresh_token"], response_types: ["code"] })
  })).json();
  assert.ok(reg.client_id);

  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const authorize = new URL(asMeta.authorization_endpoint);
  for (const [k, v] of Object.entries({ response_type: "code", client_id: reg.client_id, redirect_uri: redirect, code_challenge: challenge, code_challenge_method: "S256", scope: "mail:read calendar:read mail:send", state: "s1", resource: `${base}/mcp` })) authorize.searchParams.set(k, v);
  const page = await fetch(authorize, { redirect: "manual" });
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Approve “OAuth Agent” in Blackhole Email/);

  const consent = app.integration.requests().consents.find((c) => c.clientName === "OAuth Agent");
  assert.ok(consent, "the consent waits in the app");
  assert.ok(app.notified.some((n) => /wants to connect/.test(n.title)));
  const allowed = app.accounts()[0].id;
  await app.integration.decideConsent(consent.id, { approve: true, scopes: ["mail:read", "calendar:read"], accountIds: [allowed] });
  const status = await (await fetch(`${base}/oauth/consent/${consent.id}`)).json();
  const back = new URL(status.redirect);
  assert.equal(back.searchParams.get("state"), "s1");
  const code = back.searchParams.get("code");

  const exchange = (params) => fetch(asMeta.token_endpoint, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(params) });
  const wrongVerifier = await exchange({ grant_type: "authorization_code", client_id: reg.client_id, code, code_verifier: "x".repeat(43), redirect_uri: redirect });
  assert.equal(wrongVerifier.status, 400);

  const page2 = await fetch(authorize, { redirect: "manual" });
  assert.equal(page2.status, 200);
  const consent2 = app.integration.requests().consents.find((c) => c.clientName === "OAuth Agent");
  await app.integration.decideConsent(consent2.id, { approve: true, scopes: ["mail:read", "calendar:read"], accountIds: [allowed] });
  const code2 = new URL((await (await fetch(`${base}/oauth/consent/${consent2.id}`)).json()).redirect).searchParams.get("code");
  const elsewhere = await exchange({ grant_type: "authorization_code", client_id: reg.client_id, code: code2, code_verifier: verifier, redirect_uri: redirect, resource: "https://elsewhere.example/mcp" });
  assert.equal(elsewhere.status, 400);

  const page3 = await fetch(authorize, { redirect: "manual" });
  assert.equal(page3.status, 200);
  const consent3 = app.integration.requests().consents.find((c) => c.clientName === "OAuth Agent");
  await app.integration.decideConsent(consent3.id, { approve: true, scopes: ["mail:read", "calendar:read"], accountIds: [allowed] });
  const code3 = new URL((await (await fetch(`${base}/oauth/consent/${consent3.id}`)).json()).redirect).searchParams.get("code");
  const tokens = await (await exchange({ grant_type: "authorization_code", client_id: reg.client_id, code: code3, code_verifier: verifier, redirect_uri: redirect, resource: `${base}/mcp` })).json();
  assert.ok(tokens.access_token && tokens.refresh_token);
  assert.equal(tokens.scope, "mail:read calendar:read");

  const res = await post({ authorization: `Bearer ${tokens.access_token}` });
  assert.equal(res.status, 200);
  const refreshed = await (await exchange({ grant_type: "refresh_token", client_id: reg.client_id, refresh_token: tokens.refresh_token })).json();
  assert.ok(refreshed.access_token);
  assert.equal((await exchange({ grant_type: "refresh_token", client_id: reg.client_id, refresh_token: tokens.refresh_token })).status, 400, "a refresh token works once");
});

test("a denied consent sends the agent back with access_denied", async () => {
  const base = new URL(app.url()).origin;
  const asMeta = await (await fetch(`${base}/.well-known/oauth-authorization-server`)).json();
  const redirect = "http://127.0.0.1:9/cb";
  const reg = await (await fetch(asMeta.registration_endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ client_name: "Denied Agent", redirect_uris: [redirect], token_endpoint_auth_method: "none" }) })).json();
  const authorize = new URL(asMeta.authorization_endpoint);
  for (const [k, v] of Object.entries({ response_type: "code", client_id: reg.client_id, redirect_uri: redirect, code_challenge: "a".repeat(43), code_challenge_method: "S256" })) authorize.searchParams.set(k, v);
  await fetch(authorize);
  const consent = app.integration.requests().consents.find((c) => c.clientName === "Denied Agent");
  await app.integration.decideConsent(consent.id, { approve: false });
  const back = new URL((await (await fetch(`${base}/oauth/consent/${consent.id}`)).json()).redirect);
  assert.equal(back.searchParams.get("error"), "access_denied");
});

test("every call is in the audit log without bodies or secrets", async () => {
  const agent = await app.connect({ scopes: ALL_SCOPES });
  const accountId = app.accounts()[0].id;
  await agent.fails("mail_send_email", { accountId, to: ["someone@outside.test"], subject: "Audit me", body: "SECRET BODY TEXT" });
  const rows = app.integration.auditLog({ clientId: agent.id });
  assert.ok(rows.some((r) => r.tool === "mail_send_email" && r.result === "approval_required" && r.approvalId));
  const exported = app.integration.auditExport();
  assert.ok(!exported.includes("SECRET BODY TEXT"));
  assert.ok(!exported.includes(agent.token));
});

/** An OAuth client registered the way an MCP client registers, with PKCE. */
async function oauthClient(name) {
  const base = new URL(app.url()).origin;
  const redirect = "http://127.0.0.1:9/callback";
  const meta = await (await fetch(`${base}/.well-known/oauth-authorization-server`)).json();
  const reg = await (await fetch(meta.registration_endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ client_name: name, redirect_uris: [redirect], token_endpoint_auth_method: "none" }) })).json();
  const verifier = randomBytes(32).toString("base64url");
  const authorizeUrl = (params = {}) => {
    const url = new URL(meta.authorization_endpoint);
    const challenge = createHash("sha256").update(verifier).digest("base64url");
    for (const [k, v] of Object.entries({ response_type: "code", client_id: reg.client_id, redirect_uri: redirect, code_challenge: challenge, code_challenge_method: "S256", scope: "mail:read", ...params })) url.searchParams.set(k, v);
    return url;
  };
  const consentFor = () => app.integration.requests().consents.find((c) => c.clientId === reg.client_id);
  return {
    base,
    clientId: reg.client_id,
    authorizeUrl,
    consentFor,
    /** Asks to connect, has the user allow it in the window, and returns the code. */
    async code() {
      await fetch(authorizeUrl(), { redirect: "manual" });
      const consent = consentFor();
      await app.integration.decideConsent(consent.id, { approve: true, scopes: ["mail:read"], accountIds: [app.accounts()[0].id] });
      return new URL((await (await fetch(`${base}/oauth/consent/${consent.id}`)).json()).redirect).searchParams.get("code");
    },
    exchange: (params) => fetch(meta.token_endpoint, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", client_id: reg.client_id, code_verifier: verifier, redirect_uri: redirect, ...params }) })
  };
}

test("an authorization code works once", async () => {
  const agent = await oauthClient("Replay Agent");
  const code = await agent.code();
  const first = await agent.exchange({ code });
  assert.equal(first.status, 200);
  assert.ok((await first.json()).access_token);
  const again = await agent.exchange({ code });
  assert.equal(again.status, 400);
  assert.equal((await again.json()).error, "invalid_grant");
});

test("a code is refused at another redirect URI, and an unregistered one gets no consent", async () => {
  const agent = await oauthClient("Redirect Agent");
  const elsewhere = "http://127.0.0.1:9/elsewhere";
  const wrong = await agent.exchange({ code: await agent.code(), redirect_uri: elsewhere });
  assert.equal(wrong.status, 400);
  assert.equal((await wrong.json()).error, "invalid_grant");
  const waiting = app.integration.requests().consents.length;
  const page = await fetch(agent.authorizeUrl({ redirect_uri: elsewhere }), { redirect: "manual" });
  assert.equal(page.status, 400);
  assert.equal(page.headers.get("location"), null, "the agent isn't sent to the unregistered address");
  assert.equal(app.integration.requests().consents.length, waiting, "nothing waits for the user");
});

test("a consent left unanswered expires, and allowing it then connects nothing", async (t) => {
  const agent = await oauthClient("Slow Agent");
  await fetch(agent.authorizeUrl(), { redirect: "manual" });
  const consent = agent.consentFor();
  assert.ok(consent, "the consent waits in the app");
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 2 * 36e5 });
  try {
    assert.equal(agent.consentFor(), undefined, "it no longer waits");
    await assert.rejects(async () => app.integration.decideConsent(consent.id, { approve: true, scopes: ["mail:read"], accountIds: [app.accounts()[0].id] }));
    assert.equal((await (await fetch(`${agent.base}/oauth/consent/${consent.id}`)).json()).status, "expired");
  } finally {
    t.mock.timers.reset();
  }
  assert.notEqual((await app.integration.state()).clients.find((c) => c.id === agent.clientId)?.status, "active");
});
