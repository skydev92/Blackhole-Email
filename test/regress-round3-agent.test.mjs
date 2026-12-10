// Repros for round 3 of the agent review: each failed before its fix.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chmodSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer, request } from "node:http";
import { basename, join } from "node:path";
import { openApp, waitFor, ROOT } from "./support/app.mjs";

let app;
before(async () => (app = await openApp()));
after(() => app.close());

const initialize = { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "round3", version: "1" } } };
const endpointFile = () => join(app.dir, "agent-endpoint.json");

/** The stdio bridge as Claude Desktop runs it, with only these variables set. */
function startBridge(env) {
  const { BLACKHOLE_MCP_URL: _url, BLACKHOLE_ENDPOINT_FILE: _file, BLACKHOLE_MCP_TOKEN: _token, ...base } = process.env;
  const child = spawn(process.execPath, [join(ROOT, "src", "agent-bridge", "agent-bridge.mjs")], { env: { ...base, ...env }, stdio: ["pipe", "pipe", "inherit"] });
  const replies = [];
  let buffer = "";
  child.stdout.on("data", (chunk) => {
    const lines = (buffer + chunk).split("\n");
    buffer = lines.pop();
    for (const line of lines.filter(Boolean)) replies.push(JSON.parse(line));
  });
  const exited = new Promise((resolve) => child.once("exit", resolve));
  return {
    send: (message) => child.stdin.write(`${JSON.stringify(message)}\n`),
    // Past the bridge's 10-second wait for a server that never answers the challenge.
    reply: (id) => waitFor(() => replies.find((r) => r.id === id), { timeoutMs: 15000, what: `the bridge's answer to ${id}` }),
    async stop() {
      child.stdin.end();
      const timer = setTimeout(() => child.kill(), 5000);
      await exited;
      clearTimeout(timer);
    }
  };
}

/** An HTTP server that isn't the app: it records every request, and answers the instance route with `answer`. */
async function stranger(answer, port = 0) {
  const seen = [];
  const server = createServer((req, res) => {
    seen.push({ path: req.url, authorization: req.headers.authorization });
    if (req.url.startsWith("/.well-known/blackhole-instance")) return answer(res);
    res.writeHead(401, { "content-type": "application/json" }).end(JSON.stringify({ error: "invalid_token" }));
  });
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}/mcp`,
    seen,
    tokens: () => seen.filter((r) => r.authorization),
    close: () => {
      server.closeAllConnections();
      return new Promise((resolve) => server.close(resolve));
    }
  };
}

const json = (body) => (res) => res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(body));
const STRANGERS = {
  "answers with another instance": json({ instance: "someone-else", proof: "someone-else" }),
  "has no instance route": (res) => res.writeHead(404).end(),
  "never answers": () => void 0
};

for (const [what, answer] of Object.entries(STRANGERS)) {
  test(`the bridge sends no token to a server on the endpoint's port that ${what}`, async () => {
    const fake = await stranger(answer);
    const file = join(app.dir, "reused-pid-endpoint.json");
    // The pid is alive (this test runner's), as when the system gave the app's old pid to another process.
    writeFileSync(file, JSON.stringify({ url: fake.url, pid: process.pid, instance: "the-app-that-wrote-this" }));
    const bridge = startBridge({ BLACKHOLE_MCP_TOKEN: "bhp_secret_token", BLACKHOLE_ENDPOINT_FILE: file });
    try {
      bridge.send(initialize);
      const reply = await bridge.reply(1);
      assert.match(reply.error?.message ?? "", /isn’t running/, JSON.stringify(reply));
      assert.deepEqual(fake.tokens(), [], "no request carried the token");
    } finally {
      await bridge.stop();
      await fake.close();
    }
  });
}

test("after the app quits, the bridge checks again before it reconnects, and a stranger on the old port gets no token", async () => {
  const accountId = app.accounts()[0].id;
  const { token } = app.integration.createToken({ name: "Bridge reconnect", scopes: ["mail:read"], accountIds: [accountId] });
  const bridge = startBridge({ BLACKHOLE_MCP_TOKEN: token, BLACKHOLE_ENDPOINT_FILE: endpointFile() });
  let fake = null;
  try {
    bridge.send(initialize);
    assert.ok((await bridge.reply(1)).result, "the bridge reaches the app through its endpoint file");
    bridge.send({ jsonrpc: "2.0", method: "notifications/initialized" });
    bridge.send({ jsonrpc: "2.0", id: 2, method: "resources/subscribe", params: { uri: "blackhole://changes" } });
    assert.ok((await bridge.reply(2)).result);

    // The app goes away but its file stays, naming a pid that is alive, and another server takes the port.
    const left = readFileSync(endpointFile(), "utf8");
    const port = Number(new URL(app.url()).port);
    await app.integration.stop();
    fake = await stranger(json({ instance: JSON.parse(left).instance }), port);
    writeFileSync(endpointFile(), left);

    await waitFor(() => fake.seen.length > 0, { timeoutMs: 6000, what: "the bridge trying to reconnect" });
    bridge.send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "app_get_info", arguments: {} } });
    assert.match((await bridge.reply(3)).error?.message ?? "", /isn’t running/);
    assert.deepEqual(fake.tokens(), [], "no request to the new server carried the token");
  } finally {
    await bridge.stop();
    await fake?.close();
    rmSync(endpointFile(), { force: true });
    await app.integration.start();
  }
});

test("the bridge still reaches the app through its endpoint file, and again after the app restarts", async () => {
  const { token } = app.integration.createToken({ name: "Bridge file", scopes: ["mail:read"], accountIds: [app.accounts()[0].id] });
  const bridge = startBridge({ BLACKHOLE_MCP_TOKEN: token, BLACKHOLE_ENDPOINT_FILE: endpointFile() });
  const info = { jsonrpc: "2.0", method: "tools/call", params: { name: "app_get_info", arguments: {} } };
  try {
    bridge.send(initialize);
    assert.equal((await bridge.reply(1)).result?.serverInfo?.name, "blackhole-email");
    bridge.send({ jsonrpc: "2.0", method: "notifications/initialized" });
    bridge.send({ ...info, id: 2 });
    assert.ok((await bridge.reply(2)).result?.structuredContent, "a call goes through");

    await app.integration.stop();
    await app.integration.start();
    bridge.send({ ...info, id: 3 });
    const after = await bridge.reply(3);
    assert.ok(after.result?.structuredContent, JSON.stringify(after));
  } finally {
    await bridge.stop();
  }
});

test("the instance route proves the app knows its instance without telling it, behind the Host and Origin guard", async () => {
  const { instance } = JSON.parse(readFileSync(endpointFile(), "utf8"));
  assert.equal(typeof instance, "string", "the endpoint file names this run's instance");
  const port = Number(new URL(app.url()).port);
  const get = (headers) =>
    new Promise((resolve, reject) => {
      const req = request({ host: "127.0.0.1", port, path: "/.well-known/blackhole-instance?nonce=round3-nonce-0123456789", headers }, (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => resolve({ status: res.statusCode, body }));
      });
      req.on("error", reject);
      req.end();
    });
  const ok = await get({ host: `127.0.0.1:${port}` });
  assert.equal(ok.status, 200);
  assert.equal(typeof JSON.parse(ok.body).proof, "string");
  assert.ok(!ok.body.includes(instance), "the answer never holds the instance itself");
  assert.equal((await get({ host: `evil.test:${port}` })).status, 403, "a foreign Host is refused");
  assert.equal((await get({ host: `127.0.0.1:${port}`, origin: "https://evil.example" })).status, 403, "a foreign Origin is refused");
});

// Add to Claude Desktop's backup.

const claudeDir = () => join(app.dir, "Claude");
const configPath = () => join(claudeDir(), "claude_desktop_config.json");
const backupPath = () => `${configPath()}.blackhole-backup`;

/** A Claude Desktop config with other servers, settings, and a blackhole entry holding `token`. */
function desktopConfig(token) {
  return {
    globalShortcut: "Alt+Space",
    mcpServers: {
      other: { command: "other-server", env: { OTHER_TOKEN: "keep-me" } },
      blackhole: { command: "/old/node", args: ["/old/agent-bridge.mjs"], env: { ELECTRON_RUN_AS_NODE: "1", BLACKHOLE_MCP_TOKEN: token, BLACKHOLE_ENDPOINT_FILE: "/old/agent-endpoint.json" } }
    }
  };
}
const withoutToken = (config) => {
  const copy = structuredClone(config);
  delete copy.mcpServers.blackhole.env.BLACKHOLE_MCP_TOKEN;
  return copy;
};
const desktopToken = (name) => app.integration.createToken({ name, scopes: ["mail:read"], accountIds: [app.accounts()[0].id] }).token;

test("Add to Claude Desktop strips the token from a backup an older build left, and revokes it", async () => {
  rmSync(claudeDir(), { recursive: true, force: true });
  mkdirSync(claudeDir(), { recursive: true });
  const old = desktopToken("Desktop before");
  writeFileSync(backupPath(), JSON.stringify(desktopConfig(old), null, 2));
  chmodSync(backupPath(), 0o644);
  writeFileSync(configPath(), "{}\n");
  const now = desktopToken("Desktop now");

  await app.integration.connectClaudeDesktop(now);

  const text = readFileSync(backupPath(), "utf8");
  assert.ok(!text.includes(old), "the backup no longer holds the token");
  assert.deepEqual(JSON.parse(text), withoutToken(desktopConfig(old)), "the rest of the backup is unchanged");
  assert.equal(statSync(backupPath()).mode & 0o777, 0o600);
  assert.ok(app.integration.auth.authenticate(old).error, "the token from the backup is revoked");
  const res = await fetch(app.url(), { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${old}` }, body: JSON.stringify(initialize) });
  assert.equal(res.status, 401, "the server refuses it");
  assert.equal(app.integration.auth.authenticate(now).error, undefined, "the token connected now still works");
});

test("Add to Claude Desktop keeps the token it connects now working when an old backup holds that same token", async () => {
  rmSync(claudeDir(), { recursive: true, force: true });
  mkdirSync(claudeDir(), { recursive: true });
  const now = desktopToken("Desktop same");
  writeFileSync(backupPath(), JSON.stringify(desktopConfig(now)));
  writeFileSync(configPath(), "{}\n");
  await app.integration.connectClaudeDesktop(now);
  assert.ok(!readFileSync(backupPath(), "utf8").includes(now), "the backup no longer holds the token");
  assert.equal(app.integration.auth.authenticate(now).error, undefined, "the token connected now isn't revoked");
});

test("the first Add to Claude Desktop over a config that has a blackhole entry writes a backup without its token", async () => {
  rmSync(claudeDir(), { recursive: true, force: true });
  mkdirSync(claudeDir(), { recursive: true });
  const before = desktopToken("Desktop by hand");
  writeFileSync(configPath(), JSON.stringify(desktopConfig(before), null, 2));

  const out = await app.integration.connectClaudeDesktop(desktopToken("Desktop first"));

  const text = readFileSync(out.backupPath, "utf8");
  assert.ok(!text.includes(before), "the new backup holds no token");
  assert.deepEqual(JSON.parse(text), withoutToken(desktopConfig(before)), "the rest of the old config is kept");
  assert.equal(statSync(out.backupPath).mode & 0o777, 0o600);
  assert.equal(statSync(out.backupPath).nlink, 1, "the backup is its own file, not a second name for another");
  assert.deepEqual(readdirSync(claudeDir()).sort(), [basename(configPath()), basename(out.backupPath)].sort(), "no temporary file is left behind");

  // A second connect keeps the first backup as it is.
  await app.integration.connectClaudeDesktop(desktopToken("Desktop second"));
  assert.equal(readFileSync(out.backupPath, "utf8"), text);
});

test("the bridge waits for an app that is slow to answer the challenge, as during a large sync", async () => {
  const { verifiedEndpointUrl } = await import("../src/agent-bridge/agent-bridge.mjs");
  const { createHmac } = await import("node:crypto");
  const file = join(app.dir, "slow-endpoint.json");
  writeFileSync(file, JSON.stringify({ url: "http://127.0.0.1:1/mcp", pid: process.pid, instance: "slow-instance" }));
  const slowApp = (url, { signal }) => new Promise((resolve, reject) => {
    const nonce = new URL(url).searchParams.get("nonce");
    const timer = setTimeout(() => resolve(new Response(JSON.stringify({ proof: createHmac("sha256", "slow-instance").update(nonce).digest("base64url") }))), 3000);
    signal?.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); });
  });
  assert.equal(await verifiedEndpointUrl({ BLACKHOLE_ENDPOINT_FILE: file }, slowApp), "http://127.0.0.1:1/mcp");
});
