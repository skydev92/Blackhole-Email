import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { openApp } from "./support/app.mjs";
import { claudeDesktopConfigPath } from "../src/main/agent/index.js";

let app;
before(async () => (app = await openApp()));
after(() => app?.close());

// The app under test is the lite edition, which leaves out the full-edition job-tracker-sync.
const skillNames = readdirSync(new URL("../agent-skills", import.meta.url), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== "job-tracker-sync").map((d) => d.name).sort();
const unzip = (...args) => spawnSync("unzip", args, { encoding: "utf8" });
const hasUnzip = unzip("-v").status === 0;

test("the skills download as one ZIP holding <name>/SKILL.md for every skill", { skip: !hasUnzip && "unzip isn’t installed" }, async () => {
  const out = await app.integration.skillsZip();
  assert.deepEqual(out.names, skillNames);
  const zip = join(app.dir, "blackhole-email-skills.zip");
  writeFileSync(zip, out.zip);
  assert.equal(unzip("-tq", zip).status, 0, "a valid archive");
  assert.deepEqual(unzip("-Z1", zip).stdout.trim().split("\n").filter((e) => !e.startsWith("claude-desktop/")).sort(), skillNames.map((n) => `${n}/SKILL.md`));
  for (const name of skillNames) {
    const source = readFileSync(new URL(`../agent-skills/${name}/SKILL.md`, import.meta.url), "utf8");
    assert.equal(unzip("-p", zip, `${name}/SKILL.md`).stdout, source);
    assert.match(source, new RegExp(`^---\\nname: ${name}\\n`), `${name}: the folder matches the skill’s name`);
  }
});

test("Add to Claude Desktop adds the bridge and keeps the other servers", async () => {
  const configPath = join(app.dir, "Claude", "claude_desktop_config.json");
  mkdirSync(join(app.dir, "Claude"), { recursive: true });
  const before = { mcpServers: { other: { command: "other-server" } }, globalShortcut: "Ctrl+Space" };
  writeFileSync(configPath, JSON.stringify(before));
  const { token } = app.integration.createToken({ name: "Claude Desktop", accountIds: [app.accounts()[0].id] });

  const out = await app.integration.connectClaudeDesktop(token);
  assert.equal(out.configPath, configPath);
  assert.equal(out.replaced, false);
  assert.deepEqual(JSON.parse(readFileSync(out.backupPath, "utf8")), before);
  const config = JSON.parse(readFileSync(configPath, "utf8"));
  assert.deepEqual(config.mcpServers.other, before.mcpServers.other);
  assert.equal(config.globalShortcut, "Ctrl+Space");
  const server = config.mcpServers.blackhole;
  assert.match(server.args[0], /agent-bridge\.mjs$/);
  assert.equal(server.env.BLACKHOLE_MCP_TOKEN, token);
  assert.equal(server.env.BLACKHOLE_ENDPOINT_FILE, join(app.dir, "agent-endpoint.json"));

  assert.equal((await app.integration.connectClaudeDesktop(token)).replaced, true, "running it again updates the same entry");
  assert.deepEqual(Object.keys(JSON.parse(readFileSync(configPath, "utf8")).mcpServers).sort(), ["blackhole", "other"]);
});

test("Add to Claude Desktop leaves a broken config alone and refuses a dead token", async () => {
  const configPath = join(app.dir, "Claude", "claude_desktop_config.json");
  writeFileSync(configPath, "{ not json");
  const { token } = app.integration.createToken({ name: "Claude Desktop 2", accountIds: [app.accounts()[0].id] });
  await assert.rejects(app.integration.connectClaudeDesktop(token), /isn’t valid JSON/);
  assert.equal(readFileSync(configPath, "utf8"), "{ not json");
  await assert.rejects(app.integration.connectClaudeDesktop("bhp_made_up"), /isn’t valid/);
});

test("Add to Claude Desktop creates the config when Claude Desktop has none yet", async () => {
  const fresh = await openApp();
  try {
    const { token } = fresh.integration.createToken({ name: "Claude Desktop", accountIds: [fresh.accounts()[0].id] });
    const out = await fresh.integration.connectClaudeDesktop(token);
    assert.equal(out.backupPath, null);
    assert.ok(existsSync(out.configPath));
    assert.deepEqual(Object.keys(JSON.parse(readFileSync(out.configPath, "utf8")).mcpServers), ["blackhole"]);
  } finally {
    await fresh.close();
  }
});

test("Claude Desktop's config is where each platform keeps it", () => {
  assert.match(claudeDesktopConfigPath("darwin"), /Library\/Application Support\/Claude\/claude_desktop_config\.json$/);
  assert.match(claudeDesktopConfigPath("win32"), /Claude[\\/]claude_desktop_config\.json$/);
  assert.match(claudeDesktopConfigPath("linux"), /\.config\/Claude\/claude_desktop_config\.json$/);
});
