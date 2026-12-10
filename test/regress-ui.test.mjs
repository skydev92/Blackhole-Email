import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { LocalCockpitDatabase, createServices } from "../src/main/index.js";
import { createAgentIntegration } from "../src/main/agent/index.js";
import * as ui from "../src/renderer/src/chunks/agent-ui.js";

const ROOT = new URL("..", import.meta.url).pathname;
const SHIPPED_SKILLS = readdirSync(join(ROOT, "agent-skills"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
const unzip = (...args) => spawnSync("unzip", args, { encoding: "utf8" });
const hasUnzip = unzip("-v").status === 0;
const modeOf = (path) => statSync(path).mode & 0o777;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** A port nothing listens on right now, so the tests never take the app's own. */
async function freePort() {
  const probe = createServer();
  await new Promise((resolve) => probe.listen(0, "127.0.0.1", resolve));
  const { port } = probe.address();
  await new Promise((resolve) => probe.close(resolve));
  return port;
}

async function portIsFree(port) {
  const probe = createServer();
  return new Promise((resolve) => {
    probe.once("error", () => resolve(false));
    probe.listen(port, "127.0.0.1", () => probe.close(() => resolve(true)));
  });
}

/** The integration on a fresh database, not started, with the paths and services a test picks. */
function openIntegration({ edition = "lite", executable, services: patch } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "blackhole-regress-ui-"));
  const db = new LocalCockpitDatabase(join(dir, "test.sqlite"));
  const services = createServices(db);
  if (patch) patch(services);
  const told = [];
  const integration = createAgentIntegration({
    store: db,
    services,
    edition: { kind: edition, name: "Blackhole Email" },
    appVersion: "0.0.0-test",
    sendChanges: () => void 0,
    tellWindow: (channel, value) => told.push([channel, value]),
    notify: () => void 0,
    vault: { encrypt: async (s) => s, decrypt: async (c) => ({ value: c }) },
    undoSendMs: 1e4,
    paths: {
      userData: dir,
      exports: join(dir, "exports"),
      skills: join(ROOT, "agent-skills"),
      bridge: join(ROOT, "src/agent-bridge/agent-bridge.mjs"),
      claudeDesktopConfig: join(dir, "Claude", "claude_desktop_config.json"),
      ...(executable ? { executable } : {})
    }
  });
  return {
    dir,
    db,
    integration,
    told,
    accountIds: () => db.getAllAccounts().map((a) => a.id),
    lastRequests: () => told.filter(([channel]) => channel === "cockpit:agent-requests").at(-1)?.[1],
    async close() {
      await integration.stop();
      db.db.close();
      rmSync(dir, { recursive: true, force: true });
    }
  };
}

/** Runs `work` with HOME and CODEX_HOME pointing into a temp folder. */
async function withHome(dir, work) {
  const saved = { HOME: process.env.HOME, CODEX_HOME: process.env.CODEX_HOME };
  process.env.HOME = join(dir, "home");
  delete process.env.CODEX_HOME;
  try {
    return await work(process.env.HOME);
  } finally {
    for (const [key, value] of Object.entries(saved)) value === undefined ? delete process.env[key] : (process.env[key] = value);
  }
}

// High 2

test("the consent card starts with only the requested default scopes ticked, and every account", () => {
  const catalog = {
    scopes: [
      { id: "mail:read", default: true },
      { id: "mail:read:body", default: false },
      { id: "mail:send", default: false },
      { id: "calendar:read", default: true },
      { id: "calendar:cancel", default: false }
    ],
    accounts: [{ id: "acc-1" }, { id: "acc-2" }]
  };
  const consent = { id: "c1", scopes: ["mail:read", "mail:send", "calendar:cancel", "mail:read:body"] };
  const start = ui.consentStart(consent, catalog);
  assert.deepEqual(start.scopes, ["mail:read"], "write scopes the agent asked for start unticked");
  assert.deepEqual(start.accounts, ["acc-1", "acc-2"]);
});

// Medium: a dismissed approval dialog

test("a dismissed request dialog stays shut when another request leaves, and opens for a new one", () => {
  const requests = (ids) => ({ approvals: ids.map((id) => ({ id })), consents: [] });
  let dismissed = ui.dismissRequests([], requests(["a", "b"]));
  assert.equal(ui.requestsDialogOpen(requests(["a", "b"]), dismissed), false, "dismissed");
  assert.equal(ui.requestsDialogOpen(requests(["b"]), dismissed), false, "a expired: still shut");
  assert.equal(ui.requestsDialogOpen(requests(["b", "c"]), dismissed), true, "a new request opens it");
  dismissed = ui.dismissRequests(dismissed, requests(["b", "c"]));
  assert.deepEqual(dismissed, ["b", "c"], "ids that no longer wait are dropped");
  assert.equal(ui.requestsDialogOpen(requests(["b", "c"]), dismissed), false);
  assert.equal(ui.requestsDialogOpen(requests(["b", "c"]), []), true, "reopening clears what was dismissed");
});

test("an expired approval leaves the window's list without another request coming in", async () => {
  const app = openIntegration();
  try {
    const { client } = app.integration.createToken({ name: "Agent", accountIds: app.accountIds() });
    const ask = (summary) => app.integration.approvals.request({ client, tool: "mail_send_email", args: { summary }, summary, details: {} });
    const first = ask("first");
    app.db.db.prepare("UPDATE agent_approvals SET expires_at = ? WHERE id = ?").run(new Date(Date.now() + 300).toISOString(), first.id);
    const second = ask("second");
    assert.deepEqual(app.lastRequests().approvals.map((a) => a.id), [first.id, second.id]);
    await wait(900);
    assert.deepEqual(app.lastRequests().approvals.map((a) => a.id), [second.id], "the window is told when the first one runs out");
  } finally {
    await app.close();
  }
});

// Medium: every recipient on the approval card

test("the approval card lists every recipient and attachment even with no body", () => {
  const details = {
    from: "me@example.com",
    to: ["a@x.test", "b@x.test", "c@x.test", "d@x.test", "e@x.test"],
    cc: ["f@x.test", "g@x.test"],
    bcc: ["hidden@x.test"],
    subject: "Hi",
    body: "",
    attachments: [
      { name: "plan.pdf", sizeBytes: 2048 },
      { name: "photo.jpg", sizeBytes: 3e6 }
    ]
  };
  const facts = ui.approvalFacts(details, (bytes) => `${bytes} B`);
  const shown = facts.map((f) => `${f.label}: ${f.items.join(" | ")}`).join("\n");
  for (const address of [...details.to, ...details.cc, ...details.bcc]) assert.ok(shown.includes(address), `${address} is shown`);
  assert.match(shown, /Bcc: hidden@x\.test/);
  assert.match(shown, /plan\.pdf \(2048 B\)/);
  assert.match(shown, /photo\.jpg \(3000000 B\)/);
});

// Medium: Add to Claude Desktop

test("Add to Claude Desktop keeps the first backup private, writes the config 0600, and revokes the token it replaces", async () => {
  const app = openIntegration();
  try {
    const configPath = join(app.dir, "Claude", "claude_desktop_config.json");
    mkdirSync(join(app.dir, "Claude"), { recursive: true });
    const original = JSON.stringify({ mcpServers: { other: { command: "other-server" } } });
    writeFileSync(configPath, original);
    chmodSync(configPath, 0o644);
    const first = app.integration.createToken({ name: "Desktop 1", accountIds: app.accountIds() });
    const out1 = await app.integration.connectClaudeDesktop(first.token);
    assert.equal(modeOf(out1.backupPath), 0o600, "the backup is private");
    assert.equal(modeOf(configPath), 0o600, "the existing config is made private");

    const second = app.integration.createToken({ name: "Desktop 2", accountIds: app.accountIds() });
    const out2 = await app.integration.connectClaudeDesktop(second.token);
    assert.equal(readFileSync(out2.backupPath, "utf8"), original, "the first backup is kept");
    assert.ok(app.integration.auth.authenticate(first.token).error, "the replaced token stops working");
    assert.equal(app.integration.auth.authenticate(second.token).error, undefined);
    assert.deepEqual(readdirSync(join(app.dir, "Claude")).sort(), ["claude_desktop_config.json", "claude_desktop_config.json.blackhole-backup"], "no temp files are left");
  } finally {
    await app.close();
  }
});

test("Add to Claude Desktop runs the bridge with the app's own runtime even when no executable is given", async () => {
  const app = openIntegration();
  try {
    const { token } = app.integration.createToken({ name: "Desktop", accountIds: app.accountIds() });
    const out = await app.integration.connectClaudeDesktop(token);
    const entry = JSON.parse(readFileSync(out.configPath, "utf8")).mcpServers.blackhole;
    assert.equal(entry.command, process.execPath);
    assert.equal(entry.env.ELECTRON_RUN_AS_NODE, "1");
    assert.equal((await app.integration.state()).executable, process.execPath);
  } finally {
    await app.close();
  }
});

// Medium: installSkills

test("installing skills leaves a same-named skill the user wrote alone and says so", async () => {
  const app = openIntegration({ edition: "full" });
  try {
    await withHome(app.dir, async (home) => {
      const mine = join(home, ".claude", "skills", "daily-briefing", "SKILL.md");
      mkdirSync(join(home, ".claude", "skills", "daily-briefing"), { recursive: true });
      writeFileSync(mine, "---\nname: daily-briefing\n---\nMy own briefing.\n");
      const out = await app.integration.installSkills("claude");
      assert.equal(readFileSync(mine, "utf8"), "---\nname: daily-briefing\n---\nMy own briefing.\n", "the user's skill is untouched");
      assert.deepEqual(out.skipped, ["daily-briefing"]);
      assert.equal(out.installed.includes("daily-briefing"), false);
      assert.ok(out.installed.includes("inbox-triage"));
      const again = await app.integration.installSkills("claude");
      assert.deepEqual(again.skipped, ["daily-briefing"], "skills it installed itself are updated, the user's still skipped");
      assert.ok(again.installed.includes("inbox-triage"));
    });
  } finally {
    await app.close();
  }
});

test("the lite edition neither installs nor downloads the full-edition job-tracker-sync skill", async () => {
  const lite = openIntegration({ edition: "lite" });
  const full = openIntegration({ edition: "full" });
  try {
    await withHome(lite.dir, async (home) => {
      const out = await lite.integration.installSkills("codex");
      assert.equal(out.installed.includes("job-tracker-sync"), false);
      assert.equal(existsSync(join(home, ".codex", "skills", "job-tracker-sync")), false);
    });
    assert.equal((await lite.integration.skillsZip()).names.includes("job-tracker-sync"), false);
    assert.equal((await lite.integration.state()).skills.includes("job-tracker-sync"), false);
    assert.ok((await full.integration.skillsZip()).names.includes("job-tracker-sync"));
  } finally {
    await lite.close();
    await full.close();
  }
});

// Medium: Claude Desktop takes one skill per ZIP

test("the skills ZIP also holds one ZIP per skill for Claude Desktop", { skip: !hasUnzip && "unzip isn’t installed" }, async () => {
  const app = openIntegration({ edition: "full" });
  try {
    const out = await app.integration.skillsZip();
    const zip = join(app.dir, "skills.zip");
    writeFileSync(zip, out.zip);
    const entries = unzip("-Z1", zip).stdout.trim().split("\n");
    for (const name of SHIPPED_SKILLS) {
      assert.ok(entries.includes(`${name}/SKILL.md`));
      assert.ok(entries.includes(`claude-desktop/${name}.zip`), `claude-desktop/${name}.zip`);
    }
    const inner = join(app.dir, "one.zip");
    writeFileSync(inner, spawnSync("unzip", ["-p", zip, "claude-desktop/inbox-triage.zip"]).stdout);
    assert.deepEqual(unzip("-Z1", inner).stdout.trim().split("\n"), ["inbox-triage/SKILL.md"]);
    assert.equal(unzip("-p", inner, "inbox-triage/SKILL.md").stdout, readFileSync(join(ROOT, "agent-skills/inbox-triage/SKILL.md"), "utf8"));
  } finally {
    await app.close();
  }
});

test("the setup prompt sends Claude Desktop users to one ZIP per skill, scopes Claude Code to the user, and honours CODEX_HOME", () => {
  const endpointFile = "/Users/me/Library/Application Support/Blackhole Email/agent-endpoint.json";
  const state = {
    status: { url: "http://127.0.0.1:47999/mcp" },
    settings: { port: 47999 },
    endpointFile,
    bridgePath: "/Applications/Blackhole Email.app/Contents/Resources/agent-bridge/agent-bridge.mjs",
    executable: "/Applications/Blackhole Email.app/Contents/MacOS/Blackhole Email",
    skillsFolder: "/Applications/Blackhole Email.app/Contents/Resources/agent-skills",
    claudeDesktopConfig: "/Users/me/Library/Application Support/Claude/claude_desktop_config.json",
    skillTargets: { claude: { label: "Claude Code", folder: "/Users/me/.claude/skills" }, codex: { label: "Codex", folder: "/Users/me/.codex/skills" } }
  };
  const list = ui.snippets(state, "bhp_secret");
  const prompt = list.find((s) => s.id === "prompt").text;
  assert.match(prompt, /claude-desktop/, "Claude Desktop users upload the per-skill ZIPs");
  assert.match(prompt, /one at a time|each ZIP|each file/i);
  assert.match(prompt, /claude mcp add --transport http --scope user blackhole /);
  assert.match(list.find((s) => s.id === "claude-code").text, /--scope user/);
  assert.match(prompt, /CODEX_HOME/);

  const envLine = prompt.split("\n").find((l) => l.includes("environment variables:"));
  const assignments = envLine.slice(envLine.indexOf("environment variables:") + "environment variables:".length).trim();
  const read = spawnSync("sh", ["-c", `${assignments} printenv BLACKHOLE_ENDPOINT_FILE`], { encoding: "utf8" });
  assert.equal(read.stdout.trim(), endpointFile, "the variables survive a shell, spaces and all");
  const stdio = list.find((s) => s.id === "stdio").text;
  const viaStdio = spawnSync("sh", ["-c", stdio.replace(/ '[^']*' '[^']*'$/, " printenv BLACKHOLE_ENDPOINT_FILE")], { encoding: "utf8" });
  assert.equal(viaStdio.stdout.trim(), endpointFile);
});

// Low: lifecycle

test("two starts at once run one server, and stop frees its port", async () => {
  const app = openIntegration();
  try {
    const port = await freePort();
    await app.integration.saveSettings({ port });
    await app.integration.stop();
    await Promise.all([app.integration.start(), app.integration.start()]);
    assert.equal(app.integration.status().port, port);
    await app.integration.stop();
    assert.equal(await portIsFree(port), true, "no second server is left listening");
  } finally {
    await app.close();
  }
});

test("on a fallback port, Change to the preferred port moves the server back once it's free", async () => {
  const app = openIntegration();
  const blocker = createServer();
  try {
    const port = await freePort();
    await new Promise((resolve) => blocker.listen(port, "127.0.0.1", resolve));
    await app.integration.saveSettings({ port });
    assert.equal(app.integration.status().usingFallbackPort, true);
    await new Promise((resolve) => blocker.close(resolve));
    await app.integration.saveSettings({ port });
    assert.equal(app.integration.status().port, port);
    assert.equal(app.integration.status().usingFallbackPort, false);
  } finally {
    if (blocker.listening) blocker.close();
    await app.close();
  }
});

test("stop waits for an agent call in flight before it returns", async () => {
  let release;
  let entered;
  const inSync = new Promise((resolve) => (entered = resolve));
  const app = openIntegration({
    services: (services) => {
      services.accounts.syncAccount = () => (entered(), new Promise((resolve) => (release = resolve)));
    }
  });
  try {
    await app.integration.saveSettings({ port: await freePort() });
    const { token } = app.integration.createToken({ name: "Agent", scopes: ["mail:read", "calendar:read"], accountIds: app.accountIds() });
    const client = new Client({ name: "regress-ui", version: "1.0.0" });
    await client.connect(new StreamableHTTPClientTransport(new URL(app.integration.status().url), { requestInit: { headers: { Authorization: `Bearer ${token}` } } }));
    const call = client.callTool({ name: "accounts_sync", arguments: { accountId: app.accountIds()[0] } }).catch(() => null);
    await inSync;
    let stopped = false;
    const stopping = app.integration.stop().then(() => (stopped = true));
    await wait(200);
    assert.equal(stopped, false, "stop waits while the call runs");
    release();
    await stopping;
    await client.close();
    await call;
    assert.equal(existsSync(join(app.dir, "agent-endpoint.json")), false);
  } finally {
    release?.();
    await app.close();
  }
});

// Low: Settings UI

test("a client edit reports the domains and folders the app didn't keep", () => {
  const dropped = ui.droppedEdits(
    { policy: { domains: ["example.com", "not a domain", "partner.org"] }, attachmentFolders: ["/Users/me/Shared", "relative/folder"] },
    { policy: { domains: ["example.com", "partner.org"] }, attachmentFolders: ["/Users/me/Shared"] }
  );
  assert.deepEqual(dropped, { domains: ["not a domain"], folders: ["relative/folder"] });
});

// Low: CSS checker

test("the CSS class checker matches whole classes, single quotes and class maps, and the agent chunks pass", () => {
  const dir = mkdtempSync(join(tmpdir(), "blackhole-css-"));
  try {
    const fixture = join(dir, "Fixture.jsx");
    writeFileSync(
      fixture,
      [
        'const MAP_CLASS = { ok: "text-foreground zz-in-a-map" };',
        "export const A = () => <p className=\"text-destructive-soft-fore\">x</p>;",
        "export const B = () => <p className={'zz-single-quoted'}>x</p>;"
      ].join("\n")
    );
    const run = (...files) => spawnSync(process.execPath, [join(ROOT, "tools/check-css-classes.mjs"), ...files], { encoding: "utf8" });
    const bad = run(fixture);
    assert.equal(bad.status, 1);
    for (const name of ["text-destructive-soft-fore", "zz-single-quoted", "zz-in-a-map"]) assert.match(bad.stdout, new RegExp(`: ${name}\\n`), name);
    assert.doesNotMatch(bad.stdout, /: text-foreground\n/);
    const chunks = ["AgentIntegrationsPanel.jsx", "AgentRequests.jsx"].map((f) => join(ROOT, "src/renderer/src/chunks", f));
    const good = run(...chunks);
    assert.equal(good.status, 0, good.stdout);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// App Translocation

test("an app run from a translocated copy says so in the state", async () => {
  const moved = openIntegration({ executable: "/private/var/folders/ab/T/AppTranslocation/1234-ABCD/d/Blackhole Email.app/Contents/MacOS/Blackhole Email" });
  const home = openIntegration({ executable: "/Applications/Blackhole Email.app/Contents/MacOS/Blackhole Email" });
  try {
    assert.equal((await moved.integration.state()).appTranslocated, true);
    assert.equal((await home.integration.state()).appTranslocated, false);
  } finally {
    await moved.close();
    await home.close();
  }
});
