import { test, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { openApp } from "./support/app.mjs";
import { hashToken } from "../src/main/agent/auth.js";
import * as serverModule from "../src/main/agent/server.js";
import { Bridge, endpointUrl } from "../src/agent-bridge/agent-bridge.mjs";

let app;
before(async () => (app = await openApp()));
after(() => app.close());

const PROTOCOL = "2025-11-25";
const initBody = { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: PROTOCOL, capabilities: {}, clientInfo: { name: "t", version: "1" } } };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** The promise's value, or "timeout" if it takes longer than `ms`. */
const within = (ms, promise) => Promise.race([promise, sleep(ms).then(() => "timeout")]);
async function waitFor(check, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (check()) return true;
    await sleep(50);
  }
  return check();
}

async function mcpClient(token) {
  const client = new Client({ name: "regress", version: "1" });
  await client.connect(new StreamableHTTPClientTransport(new URL(app.url()), { requestInit: { headers: { Authorization: `Bearer ${token}` } } }));
  return client;
}
const callTool = async (client, name, args = {}) => {
  const res = await client.callTool({ name, arguments: args });
  return res.isError ? { error: JSON.parse(res.content[0].text.split("\n").at(-1)).error } : { ok: res.structuredContent };
};

/** An OAuth client through registration, the consent in the app, and the code exchange. */
async function oauthClient(target, { name, scopes, accountIds, resource }) {
  const base = new URL(target.url()).origin;
  const asMeta = await (await fetch(`${base}/.well-known/oauth-authorization-server`)).json();
  const redirect = "http://127.0.0.1:9/callback";
  const reg = await (await fetch(asMeta.registration_endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ client_name: name, redirect_uris: [redirect], token_endpoint_auth_method: "none" })
  })).json();
  const verifier = randomBytes(32).toString("base64url");
  const authorize = new URL(asMeta.authorization_endpoint);
  const params = { response_type: "code", client_id: reg.client_id, redirect_uri: redirect, code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256", scope: scopes.join(" ") };
  for (const [k, v] of Object.entries(params)) authorize.searchParams.set(k, v);
  const exchange = (p) => fetch(asMeta.token_endpoint, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: reg.client_id, ...p }) });
  const codeFor = async () => {
    await fetch(authorize);
    const consent = target.integration.requests().consents.find((c) => c.clientId === reg.client_id);
    await target.integration.decideConsent(consent.id, { approve: true, scopes, accountIds });
    return new URL((await (await fetch(`${base}/oauth/consent/${consent.id}`)).json()).redirect).searchParams.get("code");
  };
  const tokensFor = async (code, extra = {}) => exchange({ grant_type: "authorization_code", code, code_verifier: verifier, redirect_uri: redirect, ...resource ? { resource } : {}, ...extra });
  return { base, asMeta, reg, authorize, exchange, codeFor, tokensFor };
}

/** A raw MCP session with its server-to-client SSE stream open. `ended` settles when the server closes it. */
async function openSession(token) {
  const auth = { authorization: `Bearer ${token}` };
  const init = await fetch(app.url(), { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...auth }, body: JSON.stringify(initBody) });
  const sessionId = init.headers.get("mcp-session-id");
  await init.text();
  const session = { "mcp-session-id": sessionId, "mcp-protocol-version": PROTOCOL };
  await (await fetch(app.url(), { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...auth, ...session }, body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) })).text();
  const stream = await fetch(app.url(), { method: "GET", headers: { accept: "text/event-stream", ...auth, ...session } });
  assert.equal(stream.status, 200);
  const reader = stream.body.getReader();
  const ended = (async () => {
    try {
      while (!(await reader.read()).done);
    } catch {
      // A reset stream ended too.
    }
    return true;
  })();
  return { sessionId, ended, cancel: () => reader.cancel().catch(() => void 0) };
}

// 1. Scopes come from the client, not from what a token was issued with.

test("a scope added under Edit reaches existing personal tokens, and a removed one stops at once", async () => {
  const agent = await app.connect({ scopes: ["mail:read"] });
  assert.equal((await agent.fails("calendar_list_calendars", {}))?.code, "forbidden_scope");
  app.integration.updateClient(agent.id, { scopes: ["mail:read", "calendar:read"] });
  assert.equal(await agent.fails("calendar_list_calendars", {}), null, "the added scope works with the token the client already holds");
  app.integration.updateClient(agent.id, { scopes: ["mail:read"] });
  assert.equal((await agent.fails("calendar_list_calendars", {}))?.code, "forbidden_scope", "a removed scope stops at once");
});

test("a scope added under Edit reaches an OAuth client's access and refresh tokens", async () => {
  const accountIds = app.accounts().map((a) => a.id);
  const flow = await oauthClient(app, { name: "Scope Edit Agent", scopes: ["mail:read"], accountIds });
  const tokens = await (await flow.tokensFor(await flow.codeFor())).json();
  assert.ok(tokens.access_token, JSON.stringify(tokens));
  const client = await mcpClient(tokens.access_token);
  assert.equal((await callTool(client, "calendar_list_calendars")).error?.code, "forbidden_scope");
  app.integration.updateClient(flow.reg.client_id, { scopes: ["mail:read", "calendar:read"] });
  assert.ok((await callTool(client, "calendar_list_calendars")).ok, "the existing access token gets the added scope");
  const refreshed = await (await flow.exchange({ grant_type: "refresh_token", refresh_token: tokens.refresh_token })).json();
  assert.deepEqual(refreshed.scope.split(" ").sort(), ["calendar:read", "mail:read"], "a refresh reports the client's current scopes");
  const second = await mcpClient(refreshed.access_token);
  assert.ok((await callTool(second, "calendar_list_calendars")).ok);
  app.integration.updateClient(flow.reg.client_id, { scopes: ["mail:read"] });
  assert.equal((await callTool(second, "calendar_list_calendars")).error?.code, "forbidden_scope");
  const again = await (await flow.exchange({ grant_type: "refresh_token", refresh_token: refreshed.refresh_token })).json();
  assert.equal(again.scope, "mail:read", "a refresh after a removal drops the scope");
  await client.close();
  await second.close();
});

// 2. resources/read is audited, rate limited and marks the client as used.

test("resources/read is in the audit log and marks the client as used", async () => {
  const accountId = app.accounts()[0].id;
  const thread = app.addThread({ accountId, subject: "Resource audit" });
  const agent = await app.connect({ scopes: ["mail:read"], accountIds: [accountId], name: "Resource reader" });
  const lastUsed = () => app.integration.auth.listClients().find((c) => c.id === agent.id).lastUsedAt;
  assert.equal(lastUsed(), null);
  for (let i = 0; i < 3; i++) await agent.client.readResource({ uri: `blackhole://thread/${thread.id}` });
  const rows = app.integration.auditLog({ clientId: agent.id });
  const reads = rows.filter((r) => r.tool === "resources/read" && r.result === "ok");
  assert.equal(reads.length, 3, JSON.stringify(rows));
  assert.ok(reads.every((r) => r.targets.includes(thread.id) && r.scope === "mail:read"));
  assert.ok(lastUsed(), "reading a resource counts as using the client");
});

test("resources/read keeps its scope and account checks, and audits the refusals", async () => {
  const [allowed, other] = app.accounts().map((a) => a.id);
  const mine = app.addThread({ accountId: allowed, subject: "Mine" });
  const theirs = app.addThread({ accountId: other, subject: "Theirs" });
  const agent = await app.connect({ scopes: ["calendar:read"], accountIds: [allowed], name: "No mail" });
  await assert.rejects(agent.client.readResource({ uri: `blackhole://thread/${mine.id}` }), /forbidden_scope/);
  const reader = await app.connect({ scopes: ["mail:read"], accountIds: [allowed], name: "One account" });
  await assert.rejects(reader.client.readResource({ uri: `blackhole://thread/${theirs.id}` }), /not_found/);
  assert.ok(app.integration.auditLog({ clientId: agent.id }).some((r) => r.tool === "resources/read" && r.result === "forbidden_scope"));
  assert.ok(app.integration.auditLog({ clientId: reader.id }).some((r) => r.tool === "resources/read" && r.result === "not_found"));
});

test("resources/read shares the read rate limit with tool calls", async () => {
  const accountId = app.accounts()[0].id;
  const thread = app.addThread({ accountId, subject: "Rate" });
  const agent = await app.connect({ scopes: ["mail:read"], accountIds: [accountId], name: "Rate reader" });
  let refused = null;
  for (let i = 0; i < 301 && !refused; i++) {
    await agent.client.readResource({ uri: `blackhole://thread/${thread.id}` }).catch((err) => (refused = err));
  }
  assert.match(String(refused?.message), /rate_limited/, "the 301st read in a minute is refused");
  assert.equal((await agent.fails("mail_list_threads", { limit: 1 }))?.code, "rate_limited", "resource reads count against the same limit as read tools");
});

// 3. Sessions end when the client is revoked, when its token expires, and when idle.

test("revoking a client closes its open sessions, SSE streams included", async () => {
  const made = app.integration.createToken({ name: "Revoked stream", accountIds: [app.accounts()[0].id], scopes: ["mail:read"] });
  const session = await openSession(made.token);
  const before = app.integration.status().sessions;
  app.integration.revokeClient(made.client.id);
  assert.equal(await within(1000, session.ended), true, "the SSE stream is closed");
  assert.equal(app.integration.status().sessions, before - 1);
});

test("a session whose token expired is closed", async () => {
  const made = app.integration.createToken({ name: "Expiring stream", accountIds: [app.accounts()[0].id], scopes: ["mail:read"] });
  const session = await openSession(made.token);
  app.db.db.prepare("UPDATE agent_tokens SET expires_at = ? WHERE hash = ?").run(Date.now() - 1000, hashToken(made.token));
  assert.equal(await within(5000, session.ended), true, "the SSE stream is closed once the token expired");
});

test("an idle session is closed", async () => {
  const made = app.integration.createToken({ name: "Idle stream", accountIds: [app.accounts()[0].id], scopes: ["mail:read"] });
  const session = await openSession(made.token);
  mock.timers.enable({ apis: ["Date"], now: Date.now() });
  try {
    mock.timers.tick(3 * 36e5);
    assert.equal(await within(5000, session.ended), true, "a session with no request for hours is closed");
  } finally {
    mock.timers.reset();
    session.cancel();
  }
});

// 4. Audience: only this server's own origin and port; refresh checks it too.

test("tokens are issued and refreshed only for this server's own MCP endpoint", async () => {
  const accountIds = app.accounts().map((a) => a.id);
  const port = new URL(app.url()).port;
  const flow = await oauthClient(app, { name: "Audience Agent", scopes: ["mail:read"], accountIds });
  const otherPort = await flow.tokensFor(await flow.codeFor(), { resource: "http://localhost:1/mcp" });
  assert.equal(otherPort.status, 400, "another loopback port is another server");
  const alias = await flow.tokensFor(await flow.codeFor(), { resource: `http://localhost:${port}/mcp` });
  assert.equal(alias.status, 200, "localhost on our own port is this server");
  const tokens = await alias.json();
  const elsewhere = await flow.exchange({ grant_type: "refresh_token", refresh_token: tokens.refresh_token, resource: "https://elsewhere.example/mcp" });
  assert.equal(elsewhere.status, 400, "a refresh for another resource is refused");
  assert.equal((await elsewhere.json()).error, "invalid_grant");
  const made = app.integration.createToken({ name: "Wrong port", accountIds });
  app.db.db.prepare("UPDATE agent_tokens SET resource = ? WHERE hash = ?").run("http://127.0.0.1:1/mcp", hashToken(made.token));
  const res = await fetch(app.url(), { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${made.token}` }, body: JSON.stringify(initBody) });
  assert.equal(res.status, 401, "a token bound to another loopback port is refused");
});

// 5. Registration limit, pruning, and repeated /authorize.

test("dynamic registration allows 20 an hour", async () => {
  const own = await openApp();
  try {
    const endpoint = (await (await fetch(`${new URL(own.url()).origin}/.well-known/oauth-authorization-server`)).json()).registration_endpoint;
    const register = () => fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ client_name: "Flood", redirect_uris: ["http://127.0.0.1:9/cb"], token_endpoint_auth_method: "none" }) });
    for (let i = 0; i < 20; i++) assert.equal((await register()).status, 201, `registration ${i + 1}`);
    assert.equal((await register()).status, 429);
    mock.timers.enable({ apis: ["Date"], now: Date.now() });
    try {
      mock.timers.tick(2 * 6e4);
      assert.equal((await register()).status, 429, "still refused two minutes later");
    } finally {
      mock.timers.reset();
    }
  } finally {
    await own.close();
  }
});

test("registrations that never connected are pruned after a week", async () => {
  const base = new URL(app.url()).origin;
  const endpoint = (await (await fetch(`${base}/.well-known/oauth-authorization-server`)).json()).registration_endpoint;
  const register = async (name) => (await (await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ client_name: name, redirect_uris: ["http://127.0.0.1:9/cb"], token_endpoint_auth_method: "none" }) })).json()).client_id;
  const stale = await register("Stale registration");
  const row = app.db.db.prepare("SELECT payload FROM agent_clients WHERE id = ?").get(stale);
  app.db.db.prepare("UPDATE agent_clients SET payload = ? WHERE id = ?").run(JSON.stringify({ ...JSON.parse(row.payload), createdAt: new Date(Date.now() - 8 * 864e5).toISOString() }), stale);
  const fresh = await register("Fresh registration");
  const ids = app.db.db.prepare("SELECT id FROM agent_clients").all().map((r) => r.id);
  assert.ok(!ids.includes(stale), "the week-old registration that never connected is gone");
  assert.ok(ids.includes(fresh));
});

test("repeated /authorize for one client makes one consent and one notification", async () => {
  const flow = await oauthClient(app, { name: "Impatient Agent", scopes: ["mail:read"], accountIds: [app.accounts()[0].id] });
  const notifiedBefore = app.notified.length;
  for (let i = 0; i < 4; i++) await (await fetch(flow.authorize)).text();
  const pending = app.integration.requests().consents.filter((c) => c.clientId === flow.reg.client_id);
  assert.equal(pending.length, 1, "one card in the window");
  assert.equal(app.notified.length - notifiedBefore, 1, "one notification");
});

test("used and expired consents and codes are not kept", async () => {
  const auth = app.integration.auth;
  const flow = await oauthClient(app, { name: "Pruned Agent", scopes: ["mail:read"], accountIds: [app.accounts()[0].id] });
  const code = await flow.codeFor();
  assert.equal((await flow.tokensFor(code)).status, 200);
  await (await fetch(flow.authorize)).text();
  mock.timers.enable({ apis: ["Date"], now: Date.now() });
  try {
    mock.timers.tick(60 * 6e4);
    await (await fetch(flow.authorize)).text();
    // Memory is the only place these live, so their size is the observable.
    assert.equal(auth.consents.size, 1, "only the consent just asked for is kept");
    assert.equal(auth.codes.size, 0);
  } finally {
    mock.timers.reset();
  }
});

// 6. Sanitized HTML.

test("message HTML loses event handlers, remote and javascript: URLs, and media, whatever the separator", async () => {
  const accountId = app.accounts()[0].id;
  const attacks = [
    `<img/src=https://track.example/a.gif>`,
    `<img/onerror=alert(1) src=cid:x>`,
    `<a/href="javascript:alert(1)">a</a>`,
    `<video src=https://track.example/v.mp4 poster=https://track.example/p.jpg>fallback</video>`,
    `<audio><source src=https://track.example/a.mp3></audio>`,
    `<img srcset="https://track.example/1.png 1x" src=cid:y>`,
    `<a href="jav&#x61;script:alert(1)">b</a>`,
    `<a href="  javascript:alert(1)">c</a>`,
    `<a href="java\tscript:alert(1)">d</a>`,
    `<IMG SRC=JaVaScRiPt:alert(1)>`,
    `<svg/onload=alert(1)>`,
    `<a title="x>y" onclick=alert(1) href=#>e</a>`,
    `<p style="background:url(https://track.example/s)" onmouseover="alert(1)">f</p>`,
    `<img src=x onerror=alert(1)//`,
    `<scr<script>x</script>ipt>alert(1)</script>`,
    `<body background=https://track.example/b.png onload=alert(1)>g</body>`,
    `<a href="data:text/html,<script>alert(1)</script>">h</a>`,
    `<img src="//track.example/proto-relative.gif">`
  ];
  const good = `<p>Hello <a href="https://ok.example/page">link</a> <b>bold</b> <img src="cid:logo" alt="Logo"></p>`;
  const thread = app.addThread({ accountId, subject: "HTML", html: good + attacks.join("\n") });
  const agent = await app.connect({ scopes: ["mail:read", "mail:read:body"], accountIds: [accountId], name: "HTML reader" });
  const { message } = await agent.call("mail_get_message", { threadId: thread.id, messageId: thread.messages[0].id, includeHtml: true });
  const html = message.content.html;
  const tags = html.match(/<[^>]*>/g) ?? [];
  for (const tag of tags) {
    assert.doesNotMatch(tag, /[\s/"']on[a-z]+\s*=/i, `event handler left in ${tag}`);
    assert.doesNotMatch(tag, /script|track\.example|data:|srcset|poster|style|background/i, `unsafe URL or attribute left in ${tag}`);
    assert.doesNotMatch(tag, /^<\/?(video|audio|source|svg|script|body)\b/i, `media or script tag left: ${tag}`);
  }
  assert.doesNotMatch(html, /<script|<img src=x/i);
  assert.match(html, /<a href="https:\/\/ok\.example\/page">link<\/a>/, "safe links stay");
  assert.match(html, /<img src="cid:logo" alt="Logo">/, "inline images stay");
  assert.match(html, /fallback/, "fallback text stays");
});

// 7. The stdio bridge.

test("the bridge re-initializes after the app restarts and restores resource subscriptions", async () => {
  const accountId = app.accounts()[0].id;
  const { token } = app.integration.createToken({ name: "Bridge restart", scopes: ["mail:read"], accountIds: [accountId] });
  const out = [];
  const bridge = new Bridge({ token, url: () => app.url(), out: (m) => out.push(m) });
  const send = (m) => bridge.handle(JSON.stringify(m));
  try {
    await send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: PROTOCOL, capabilities: {}, clientInfo: { name: "b", version: "1" } } });
    await send({ jsonrpc: "2.0", method: "notifications/initialized" });
    await send({ jsonrpc: "2.0", id: 2, method: "resources/subscribe", params: { uri: "blackhole://changes" } });
    assert.ok(out.some((m) => m.id === 2 && m.result), JSON.stringify(out));
    const updated = () => out.some((m) => m.method === "notifications/resources/updated" && m.params?.uri === "blackhole://changes");
    app.addThread({ accountId, subject: "Before restart" });
    assert.ok(await waitFor(updated, 6000), "updates arrive before the restart");

    await app.integration.stop();
    await app.integration.start();
    out.length = 0;
    // A change made before the bridge is back is not announced, so keep making them.
    let arrived = false;
    for (let i = 0; i < 20 && !arrived; i++) {
      app.addThread({ accountId, subject: `After restart ${i}` });
      arrived = await waitFor(updated, 1000);
    }
    assert.ok(arrived, "updates arrive again after the restart, without a request from the client");
    await send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "app_get_info", arguments: {} } });
    assert.ok(out.find((m) => m.id === 3)?.result?.structuredContent, JSON.stringify(out.find((m) => m.id === 3)));
    assert.ok(!out.some((m) => m.id === 1 || m.id === 2), "the replayed initialize and subscribe answers are not shown to the client");
  } finally {
    await bridge.close();
  }
});

test("the bridge never sends the token when the endpoint file's process is gone", async () => {
  const seen = [];
  const stranger = createServer((req, res) => {
    seen.push(req.headers.authorization);
    res.writeHead(500).end();
  });
  await new Promise((resolve) => stranger.listen(0, "127.0.0.1", resolve));
  try {
    const dead = spawnSync(process.execPath, ["-e", ""]).pid;
    const file = join(app.dir, "stale-endpoint.json");
    writeFileSync(file, JSON.stringify({ url: `http://127.0.0.1:${stranger.address().port}/mcp`, pid: dead }));
    const env = { BLACKHOLE_ENDPOINT_FILE: file };
    assert.equal(endpointUrl(env), null, "a file left by a process that has exited names no endpoint");
    const out = [];
    const bridge = new Bridge({ token: "bhp_secret_token", url: () => endpointUrl(env), out: (m) => out.push(m) });
    await bridge.handle(JSON.stringify(initBody));
    assert.equal(seen.length, 0, "nothing was sent to the stranger on that port");
    assert.match(out[0]?.error?.message ?? "", /isn’t running/);
    writeFileSync(file, JSON.stringify({ url: app.url(), pid: process.pid }));
    assert.equal(endpointUrl(env), app.url(), "a live process's endpoint is used");
  } finally {
    stranger.close();
  }
});

test("the bridge reports a refused Origin as that, not as a refused token", async () => {
  const { token } = app.integration.createToken({ name: "Bridge origin", accountIds: [app.accounts()[0].id] });
  const out = [];
  const withOrigin = (url, init) => fetch(url, { ...init, headers: { ...init.headers, origin: "https://evil.example" } });
  const bridge = new Bridge({ token, url: () => app.url(), fetchImpl: withOrigin, out: (m) => out.push(m) });
  await bridge.handle(JSON.stringify(initBody));
  const message = out[0]?.error?.message ?? "";
  assert.doesNotMatch(message, /token/i);
  assert.match(message, /origin/i);
});

// 8. Nits.

test("malformed JSON is a JSON-RPC parse error, and an internal failure is a 500", async () => {
  const made = app.integration.createToken({ name: "Bad JSON", accountIds: [app.accounts()[0].id] });
  const res = await fetch(app.url(), { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${made.token}` }, body: "{not json" });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.jsonrpc, "2.0");
  assert.equal(body.error.code, -32700);
  let status = null;
  let sent = null;
  const fake = { status(code) { status = code; return { json: (v) => (sent = v) }; }, headersSent: false };
  const original = console.error;
  console.error = () => void 0;
  try {
    serverModule.transportError(new TypeError("Cannot read properties of undefined (reading 'x')"), {}, fake, () => void 0);
  } finally {
    console.error = original;
  }
  assert.equal(status, 500);
  assert.doesNotMatch(JSON.stringify(sent), /Cannot read/);
});

test("internal SQLite and TypeError text never reaches an agent", async () => {
  const accountId = app.accounts()[0].id;
  const thread = app.addThread({ accountId, subject: "Internal" });
  const agent = await app.connect({ scopes: ["mail:read"], accountIds: [accountId], name: "Internal errors" });
  const original = app.db.getThreadById;
  const warn = console.warn;
  console.warn = () => void 0;
  try {
    app.db.getThreadById = () => app.db.db.prepare("SELECT nope FROM no_such_table").get();
    const sqlite = await agent.fails("mail_get_thread", { threadId: thread.id });
    assert.equal(sqlite.code, "provider_error");
    assert.doesNotMatch(sqlite.message, /no_such_table|no such table|SQLITE/i);
    app.db.getThreadById = () => undefined.messages;
    const typeError = await agent.fails("mail_get_thread", { threadId: thread.id });
    assert.equal(typeError.code, "provider_error");
    assert.doesNotMatch(typeError.message, /Cannot read|undefined/);
  } finally {
    app.db.getThreadById = original;
    console.warn = warn;
  }
});

test("a grant that ended mid-request is an auth error, not forbidden_scope", () => {
  // The bearer check passed; by the time the call asks for its grant, the token is gone.
  for (const reason of ["revoked", "expired", "unknown"]) {
    const fake = { auth: { authenticate: () => ({ error: reason }) } };
    assert.throws(() => serverModule.AgentServer.prototype.grantOf.call(fake, { token: "bhp_x" }), (err) => err.code === "unauthorized" && err.toJSON().retryable === false);
  }
});

test("the changes resource holds the latest 100 changes this client may see", async () => {
  const [allowed, other] = app.accounts().map((a) => a.id);
  const mine = app.addThread({ accountId: allowed, subject: "Visible change" });
  for (let i = 0; i < 120; i++) app.addThread({ accountId: other, subject: `Noise ${i}` });
  const agent = await app.connect({ scopes: ["mail:read"], accountIds: [allowed], name: "Changes reader" });
  const read = await agent.client.readResource({ uri: "blackhole://changes" });
  const { changes } = JSON.parse(read.contents[0].text);
  assert.ok(changes.some((c) => c.id === mine.id), "the client's own latest change is there");
  assert.ok(changes.every((c) => c.accountId === allowed));
});

test("a personal token asked to last 0 days lasts 1, not 90", () => {
  const made = app.integration.createToken({ name: "Zero days", accountIds: [app.accounts()[0].id], days: 0 });
  const days = (Date.parse(made.expiresAt) - Date.now()) / 864e5;
  assert.ok(days > 0.99 && days <= 1, `lasts ${days} days`);
});
