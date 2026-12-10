import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import tls from "node:tls";
import { BrowserWindow, Menu, shell } from "electron";
import { openApp } from "./support/app.mjs";

const apps = [];
after(() => Promise.all(apps.map((a) => a.close())));
const open = async (options) => {
  const app = await openApp(options);
  apps.push(app);
  return app;
};

const REAL_PORT = 47821;
const FAR = "tests-never-reach.invalid";
const names = (host) => (err) => err instanceof Error && err.message.includes(host);

test("tests can't reach another computer by socket, TLS, DNS, HTTP or HTTPS", async () => {
  assert.throws(() => net.connect({ host: FAR, port: 443 }).destroy(), names(FAR));
  assert.throws(() => net.connect(443, "192.0.2.1").destroy(), names("192.0.2.1"));
  assert.throws(() => tls.connect({ host: FAR, port: 443 }).destroy(), names(FAR));
  assert.throws(() => http.get(`http://${FAR}/`).destroy(), names(FAR));
  assert.throws(() => https.request({ hostname: FAR, path: "/" }).destroy(), names(FAR));
  assert.throws(() => dns.lookup(FAR, () => {}), names(FAR));
  await assert.rejects(dns.promises.lookup(FAR), names(FAR));
  await assert.rejects(dns.promises.resolve4(FAR), names(FAR));
  await assert.rejects(new dns.promises.Resolver().resolveMx(FAR), names(FAR));
  await assert.rejects(fetch(`https://${FAR}/`), names(FAR));
});

test("tests still reach this computer's loopback address", async () => {
  const app = await open();
  const url = new URL(app.url());
  assert.equal((await fetch(new URL("/.well-known/oauth-authorization-server", url))).status, 200);
  const status = await new Promise((resolve, reject) => http.get({ host: "localhost", port: url.port, path: "/.well-known/oauth-authorization-server" }, (res) => resolve(res.resume().statusCode)).on("error", reject));
  assert.equal(status, 200);
  assert.match((await dns.promises.lookup("localhost")).address, /^(127\.|::1$)/);
});

test("a test app never takes the real app's port", async () => {
  const app = await open();
  const { port, preferredPort } = app.integration.status();
  assert.notEqual(preferredPort, REAL_PORT);
  assert.notEqual(port, REAL_PORT);
});

test("the Electron stub refuses calls it doesn't fake, by name", () => {
  assert.throws(() => Menu.buildFromTemplate([]), /Menu\.buildFromTemplate/);
  assert.throws(() => new BrowserWindow({}), /BrowserWindow/);
  assert.throws(() => shell.openExternal("https://example.com"), /shell\.openExternal/);
});

test("the packaged app's Claude Desktop entry runs the bridge with the app's own binary as Node", async () => {
  const executable = join("/Applications", "Blackhole Email.app", "Contents", "MacOS", "Blackhole Email");
  const app = await open({ paths: { executable } });
  const { token } = app.integration.createToken({ name: "Claude Desktop", accountIds: [app.accounts()[0].id] });
  const out = await app.integration.connectClaudeDesktop(token);
  const entry = JSON.parse(readFileSync(out.configPath, "utf8")).mcpServers.blackhole;
  assert.equal(entry.command, executable);
  assert.equal(entry.args.length, 1);
  assert.match(entry.args[0], /agent-bridge\.mjs$/);
  assert.deepEqual(entry.env, { ELECTRON_RUN_AS_NODE: "1", BLACKHOLE_MCP_TOKEN: token, BLACKHOLE_ENDPOINT_FILE: join(app.dir, "agent-endpoint.json") });
});
