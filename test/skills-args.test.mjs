// The skills tell agents which tools to call, with which arguments, under which scopes. These tests
// read every agent-skills/*/SKILL.md and check those claims against what the MCP server lists, so a
// schema change that leaves a skill behind fails here instead of in an agent's session.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { openApp, ALL_SCOPES } from "./support/app.mjs";
import { buildTools } from "../src/main/agent/index.js";
import { ERROR_CODES } from "../src/main/agent/schemas.js";
import { EXTRA_SCOPES } from "../tools/generate-agent-docs.mjs";

const SKILLS = new URL("../agent-skills/", import.meta.url);
const skills = readdirSync(SKILLS, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => ({ name: d.name, text: readFileSync(new URL(`${d.name}/SKILL.md`, SKILLS), "utf8") }));

/** Output fields a skill may name that the loose output schemas declare, or that skills got wrong before. */
const OUTPUT_FIELDS = [
  "bodyTruncated",
  "undoToken",
  "undoableUntil",
  "nextCursor",
  "nextSince",
  "more",
  "deliveryStatus",
  "overlapMinutes",
  "busyMinutesByDay",
  "contentBase64",
  "fileUrl",
  "myResponse",
  "unavailableTools",
  "approvalsNeededFor",
  "draftThreadId",
  "invitationThreadId",
  "suggestions",
  "requested"
];
const TOOL_SHAPE = /^(app|settings|approvals|changes|accounts|mail|calendar|contacts|rules|profiles|signatures|templates|jobs|queue)_[a-z_]+$/;
const SCOPE_SHAPE = /^(mail|calendar|contacts|rules|profiles|jobs):[a-z:]+$/;

/** Every property name anywhere in a JSON schema. */
function fieldNames(schema, into = new Set()) {
  if (!schema || typeof schema !== "object") return into;
  for (const [key, value] of Object.entries(schema.properties ?? {})) {
    into.add(key);
    fieldNames(value, into);
  }
  for (const key of ["items", "additionalProperties"]) fieldNames(schema[key], into);
  for (const key of ["anyOf", "oneOf", "allOf"]) for (const s of schema[key] ?? []) fieldNames(s, into);
  return into;
}

/** Every enum value in a JSON schema: words such as `priority` that are values there, not fields. */
function enumValues(schema, into = new Set()) {
  if (Array.isArray(schema)) schema.forEach((s) => enumValues(s, into));
  else if (schema && typeof schema === "object") {
    for (const v of schema.enum ?? []) into.add(String(v));
    if (schema.const !== void 0) into.add(String(schema.const));
    for (const inner of Object.values(schema)) enumValues(inner, into);
  }
  return into;
}

/**
 * Every field name in a value, by the key that holds it: `{ event: { attendees: [...] } }` files
 * `attendees` (and the names inside it) under `event`.
 */
function observe(value, into) {
  if (Array.isArray(value)) return value.forEach((v) => observe(v, into));
  if (!value || typeof value !== "object") return;
  for (const [key, inner] of Object.entries(value)) {
    if (inner && typeof inner === "object") {
      const names = into.get(key) ?? new Set();
      walk(inner, names);
      into.set(key, names);
    }
    observe(inner, into);
  }
}
function walk(value, names) {
  if (Array.isArray(value)) return value.forEach((v) => walk(v, names));
  if (!value || typeof value !== "object") return;
  for (const [key, inner] of Object.entries(value)) {
    names.add(key);
    walk(inner, names);
  }
}

/**
 * Records the demo data really returns. Output schemas declare only each record's core fields, so a
 * tool's outputs are its declared fields plus every field seen under the same key here.
 */
async function sampleRecords(agent) {
  const seen = new Map();
  const read = async (name, args = {}) => {
    const result = await agent.call(name, args);
    observe(result, seen);
    return result;
  };
  const now = Date.now();
  const day = (offset) => new Date(now + offset * 864e5).toISOString().slice(0, 10);
  const { events } = await read("calendar_list_events", { from: day(-60), to: day(120), limit: 200 });
  for (const e of events.slice(0, 20)) await read("calendar_get_event", { eventId: e.id });
  const { threads } = await read("mail_list_threads", { limit: 50 });
  for (const t of threads.slice(0, 20)) {
    const { messages } = await read("mail_get_thread", { threadId: t.id });
    for (const m of messages.slice(0, 2)) await read("mail_get_message", { threadId: t.id, messageId: m.id, maxBodyChars: 20 });
  }
  for (const name of ["app_get_info", "settings_get", "calendar_list_calendars", "calendar_list_invitations", "calendar_get_interviews", "mail_list_outbox", "mail_list_mailboxes", "rules_list", "profiles_list", "templates_list", "signatures_list"]) await read(name);
  const { accounts } = await read("accounts_list");
  await read("calendar_save_availability_offer", { accountId: accounts[0].id, company: "Sample", minimumMinutes: 30, dailyMinutes: 60, totalMinutes: 60, slots: [{ start: `${day(3)}T10:00`, end: `${day(3)}T11:00` }] });
  await read("calendar_list_availability_offers");
  await read("mail_pin", { threadIds: [threads[0].id] });
  await read("changes_get", { since: 0, limit: 200 });
  await read("contacts_search", { query: "a" });
  await read("calendar_detect_conflicts", { from: day(-60), to: day(120) });
  return seen;
}

/** The tools the server lists in an edition, each with its input and output field names. */
async function listed(edition) {
  const app = await openApp({ edition });
  try {
    const agent = await app.connect({ scopes: ALL_SCOPES });
    const { tools } = await agent.client.listTools();
    const seen = await sampleRecords(agent);
    return new Map(
      tools.map((t) => {
        const outputs = fieldNames(t.outputSchema);
        for (const key of [...outputs]) for (const like of [key, `${key}s`, key.replace(/s$/, "")]) for (const name of seen.get(like) ?? []) outputs.add(name);
        return [t.name, { inputs: fieldNames(t.inputSchema), values: enumValues(t.inputSchema), outputs }];
      })
    );
  } finally {
    await app.close();
  }
}

let lite;
let full;
let known;
const definitions = new Map(buildTools({ edition: { kind: "full", name: "Blackhole Email" }, workingHours: () => ({}) }, () => []).map((t) => [t.name, t]));
before(async () => {
  [lite, full] = await Promise.all([listed("lite"), listed("full")]);
  // Arguments, the output fields above, and camelCase output fields. A lowercase output field such as
  // `rule` or `reply` reads too often as a value (a change's source, a draft mode) to check.
  known = new Set(OUTPUT_FIELDS);
  for (const t of full.values()) for (const f of [...t.inputs, ...[...t.outputs].filter((o) => /[A-Z]/.test(o))]) known.add(f);
});

const ticks = (text) => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]);

/** The body's lines outside code fences, with their line numbers. */
function lines(text) {
  const out = [];
  let fenced = false;
  text.split("\n").forEach((line, i) => {
    if (/^\s*```/.test(line)) fenced = !fenced;
    else if (!fenced && i > 0 && !/^(name|description):/.test(line)) out.push({ n: i + 1, line });
  });
  return out;
}

/** A line cut into sentences, never inside a code span. */
function sentences(line) {
  const out = [];
  let current = "";
  let code = false;
  for (let i = 0; i < line.length; i++) {
    current += line[i];
    if (line[i] === "`") code = !code;
    else if (!code && /[.!?]/.test(line[i]) && /\s/.test(line[i + 1] ?? " ")) {
      out.push(current);
      current = "";
    }
  }
  if (current.trim()) out.push(current);
  return out;
}

/** The field a code span names: `name`, or `name: value`. */
function fieldOf(span) {
  if (/^[a-z][a-zA-Z0-9]*$/.test(span)) return span;
  return span.match(/^([a-z][a-zA-Z0-9]*):\s/)?.[1] ?? null;
}

test("every tool a skill names is one the server lists", () => {
  const problems = [];
  for (const skill of skills)
    for (const { n, line } of lines(skill.text))
      for (const span of ticks(line)) if (TOOL_SHAPE.test(span) && !(span in ERROR_CODES) && !full.has(span)) problems.push(`${skill.name}:${n}: no tool named ${span}`);
  assert.deepEqual(problems, []);
});

test("arguments and output fields a skill names with a tool are in that tool's schema", () => {
  const problems = [];
  for (const skill of skills)
    for (const { n, line } of lines(skill.text)) {
      const lineTools = ticks(line).filter((s) => full.has(s));
      for (const sentence of sentences(line)) {
        const own = ticks(sentence).filter((s) => full.has(s));
        const tools = own.length ? own : lineTools;
        if (!tools.length) continue;
        for (const span of ticks(sentence)) {
          const field = fieldOf(span);
          if (!field || !known.has(field)) continue;
          if (tools.some((t) => full.get(t).inputs.has(field) || full.get(t).outputs.has(field) || full.get(t).values.has(field))) continue;
          problems.push(`${skill.name}:${n}: \`${field}\` isn't an input or output of ${tools.join(", ")}`);
        }
      }
    }
  assert.deepEqual(problems, []);
});

test("scopes a skill names exist, and match the tools they're named with", () => {
  const scopesOf = (name) => [...[definitions.get(name).scope].flat().filter(Boolean), ...(EXTRA_SCOPES[name] ?? []).map((e) => e.scope)];
  const problems = [];
  for (const skill of skills)
    for (const { n, line } of lines(skill.text)) {
      for (const span of ticks(line)) if (SCOPE_SHAPE.test(span) && !ALL_SCOPES.includes(span)) problems.push(`${skill.name}:${n}: no scope named ${span}`);
      // "- `scope`: `tool`, `tool`" and "- No scope: `tool`" in the Required tools sections.
      const listed = line.match(/^\s*- ((?:`[a-z]+:[a-z:]+`(?:,? (?:or |and )?)?)+):/);
      const lineTools = ticks(line).filter((s) => full.has(s));
      if (listed) {
        const scopes = ticks(listed[1]);
        for (const t of lineTools) if (!scopesOf(t).some((s) => scopes.includes(s))) problems.push(`${skill.name}:${n}: ${t} needs ${scopesOf(t).join(" or ")}, not ${scopes.join(" or ")}`);
      }
      if (/^\s*- No scope:/.test(line)) for (const t of lineTools) if (scopesOf(t).length) problems.push(`${skill.name}:${n}: ${t} needs ${scopesOf(t).join(" or ")}`);
      // "`tool` (`scope`)" in prose.
      for (const [, t, scope] of line.matchAll(/`([a-z_]+)` \(`([a-z]+:[a-z:]+)`/g)) if (full.has(t) && !scopesOf(t).includes(scope)) problems.push(`${skill.name}:${n}: ${t} needs ${scopesOf(t).join(" or ")}, not ${scope}`);
    }
  assert.deepEqual(problems, []);
});

test("every skill's frontmatter names its folder and has a description under 1024 characters", () => {
  for (const skill of skills) {
    const front = skill.text.match(/^---\n([\s\S]*?)\n---\n/)?.[1];
    assert.ok(front, `${skill.name}: frontmatter`);
    assert.equal(front.match(/^name: (.*)$/m)?.[1], skill.name, `${skill.name}: the name matches the folder`);
    const description = front.match(/^description: (.*)$/m)?.[1]?.trim() ?? "";
    assert.ok(description.length > 0, `${skill.name}: has a description`);
    assert.ok(description.length < 1024, `${skill.name}: the description is ${description.length} characters`);
  }
});

test("in the lite edition only job-tracker-sync names a full-edition tool", () => {
  const fullOnly = [...full.keys()].filter((t) => !lite.has(t));
  assert.ok(fullOnly.includes("jobs_list"), "the full edition lists the job tools");
  const problems = [];
  for (const skill of skills.filter((s) => s.name !== "job-tracker-sync"))
    for (const { n, line } of lines(skill.text)) for (const span of ticks(line)) if (fullOnly.includes(span)) problems.push(`${skill.name}:${n}: ${span} is full edition only`);
  assert.deepEqual(problems, []);
});
