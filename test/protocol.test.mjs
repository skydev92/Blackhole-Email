import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { join } from "node:path";
import Ajv from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { openApp, ALL_SCOPES, ROOT } from "./support/app.mjs";
import { dayOf } from "./support/dates.mjs";
import { readAgentSettings } from "../src/main/agent/index.js";

let app;
before(async () => (app = await openApp()));
after(() => app?.close());

test("lists every lite tool with a valid input and output schema and annotations", async () => {
  const agent = await app.connect({ scopes: ALL_SCOPES });
  const { tools } = await agent.client.listTools();
  assert.ok(tools.length >= 90, `only ${tools.length} tools`);
  const ajv = new Ajv({ strict: false, allErrors: true });
  addFormats(ajv);
  for (const t of tools) {
    assert.match(t.name, /^[a-z]+(_[a-z]+)+$/, t.name);
    assert.ok(t.description?.length > 10, `${t.name} has no description`);
    assert.equal(t.inputSchema.type, "object", t.name);
    assert.doesNotThrow(() => ajv.compile(t.inputSchema), `${t.name} input schema`);
    assert.doesNotThrow(() => ajv.compile(t.outputSchema), `${t.name} output schema`);
    for (const hint of ["readOnlyHint", "destructiveHint", "idempotentHint", "openWorldHint"]) {
      assert.equal(typeof t.annotations?.[hint], "boolean", `${t.name} lacks ${hint}`);
    }
  }
  const names = new Set(tools.map((t) => t.name));
  for (const name of ["mail_search", "mail_send_email", "calendar_create_event", "calendar_find_free_slots", "approvals_get", "changes_get"]) assert.ok(names.has(name), name);
});

test("tool results match their declared output schema", async () => {
  const agent = await app.connect({ scopes: ALL_SCOPES });
  const day = dayOf();
  // call() checks each result against the tool's listed output schema, in every test.
  for (const [name, args] of [["app_get_info", {}], ["accounts_list", {}], ["mail_list_threads", {}], ["calendar_list_events", { from: day, to: day }], ["rules_list", {}]]) {
    assert.ok(await agent.call(name, args), name);
  }
});

test("resources and prompts are listed and readable", async () => {
  const agent = await app.connect({ scopes: ALL_SCOPES });
  const { resources } = await agent.client.listResources();
  assert.ok(resources.some((r) => r.uri === "blackhole://changes"));
  const { resourceTemplates } = await agent.client.listResourceTemplates();
  assert.deepEqual(resourceTemplates.map((t) => t.uriTemplate).sort(), ["blackhole://event/{id}", "blackhole://thread/{id}"]);
  const threadId = (await agent.call("mail_list_threads", { limit: 1 })).threads[0].id;
  const read = await agent.client.readResource({ uri: `blackhole://thread/${threadId}` });
  assert.equal(JSON.parse(read.contents[0].text).id, threadId);
  const { prompts } = await agent.client.listPrompts();
  assert.deepEqual(prompts.map((p) => p.name).sort(), ["daily-briefing", "interview-status", "prepare-for-meeting", "reply-to-thread", "triage-inbox"]);
  const prompt = await agent.client.getPrompt({ name: "daily-briefing", arguments: {} });
  assert.ok(prompt.messages[0].content.text.length > 50);
});

test("arguments that don't fit a tool come back as invalid_input", async () => {
  const agent = await app.connect({ scopes: ALL_SCOPES });
  const err = await agent.fails("mail_list_threads", { limit: 5000 });
  assert.equal(err.code, "invalid_input");
  assert.equal(err.retryable, false);
  assert.equal((await agent.fails("mail_list_threads", { surprise: true })).code, "invalid_input");
  assert.equal((await agent.fails("no_such_tool", {})).code, "invalid_input");
});

/** Runs the bridge, sends the messages, and closes its input once every request has its answer. */
function runBridge(env, messages) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(ROOT, "src", "agent-bridge", "agent-bridge.mjs")], { env: { ...process.env, ...env } });
    const waiting = new Set(messages.filter((m) => "id" in m).map((m) => m.id));
    const replies = [];
    let buffer = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`The bridge answered ${replies.length} of ${messages.length} messages in 10 seconds.`));
    }, 1e4);
    child.stdout.on("data", (chunk) => {
      const lines = (buffer + chunk).split("\n");
      buffer = lines.pop();
      for (const line of lines.filter(Boolean)) {
        const reply = JSON.parse(line);
        replies.push(reply);
        waiting.delete(reply.id);
      }
      if (waiting.size === 0) child.stdin.end();
    });
    child.on("error", reject);
    child.on("exit", () => {
      clearTimeout(timer);
      resolve(replies);
    });
    for (const m of messages) child.stdin.write(`${JSON.stringify(m)}\n`);
  });
}

const initialize = { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "bridge-test", version: "1" } } };

test("the stdio bridge forwards requests to the running app", async () => {
  const { token } = app.integration.createToken({ name: "bridge", accountIds: app.accounts().map((a) => a.id) });
  const replies = await runBridge({ BLACKHOLE_MCP_TOKEN: token, BLACKHOLE_ENDPOINT_FILE: join(app.dir, "agent-endpoint.json") }, [
    initialize,
    { jsonrpc: "2.0", method: "notifications/initialized" },
    { jsonrpc: "2.0", id: 2, method: "tools/list" },
    { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "app_get_info", arguments: {} } }
  ]);
  const byId = new Map(replies.map((r) => [r.id, r]));
  assert.equal(byId.get(1).result.serverInfo.name, "blackhole-email");
  assert.ok(byId.get(2).result.tools.length > 50);
  assert.equal(byId.get(3).result.structuredContent.app.edition, "lite");
});

test("the stdio bridge says the app isn't running instead of failing silently", async () => {
  const replies = await runBridge({ BLACKHOLE_MCP_TOKEN: "bhp_nothing", BLACKHOLE_ENDPOINT_FILE: join(app.dir, "missing.json") }, [initialize]);
  assert.equal(replies[0].id, 1);
  assert.match(replies[0].error.message, /isn’t running/);
});

test("agents are allowed by default; turned off, the server stops and refuses calls, and that sticks", async () => {
  const agent = await app.connect({ scopes: ["mail:read"] });
  const url = app.url();
  try {
    app.db.db.prepare("DELETE FROM meta WHERE key = 'agent_settings'").run();
    assert.equal(readAgentSettings(app.db.db).enabled, true, "a new install has agents on");
    await app.integration.saveSettings({ enabled: false });
    assert.equal(readAgentSettings(app.db.db).enabled, false);
    assert.equal(app.integration.status().running, false);
    await assert.rejects(fetch(url, { method: "POST" }), (err) => err.cause?.code === "ECONNREFUSED");
    await assert.rejects(agent.client.callTool({ name: "app_get_info", arguments: {} }));
  } finally {
    await app.integration.saveSettings({ enabled: true });
  }
  assert.equal(app.integration.status().url, url, "turned on again, it serves the same address");
});
