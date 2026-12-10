#!/usr/bin/env node
// Writes docs/agent-integration/tools.md from the tool definitions themselves, so the reference
// can't drift from what the MCP server lists. Run: node tools/generate-agent-docs.mjs [--check]
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * Scopes a tool needs beyond its own for some arguments, or that widen what it returns. The tool
 * definitions check these in code, so they are listed here by hand; the generator fails when a tool
 * with an `extraScopes` check has no entry. test/skills-args.test.mjs reads this table too.
 */
export const EXTRA_SCOPES = {
  mail_list_threads: [{ scope: "mail:read:body", when: "adds each thread's `snippet`" }],
  mail_search: [{ scope: "mail:read:body", when: "lets words match what the emails say, and adds each thread's `snippet`" }],
  mail_get_thread: [{ scope: "mail:read:body", when: "adds the plain text, snippet and AI brief" }],
  mail_create_draft: [{ scope: "mail:read:body", when: "is needed for `mode: \"forward\"`, and for an attachment taken from a message" }],
  mail_update_draft: [{ scope: "mail:read:body", when: "is needed for an attachment taken from a message" }],
  mail_send_email: [{ scope: "mail:read:body", when: "is needed for an attachment taken from a message" }],
  mail_schedule_send: [{ scope: "mail:read:body", when: "is needed for an attachment taken from a message" }],
  mail_ai_assist: [{ scope: "mail:read:body", when: "is needed with `threadId`" }],
  calendar_create_event_from_email: [{ scope: "mail:read:body", when: "is always needed, because the email's text goes to the AI" }],
  calendar_create_event: [{ scope: "calendar:invite", when: "is needed with `attendees`" }]
};

async function main() {
  // The agent tools import the main process, which imports "electron": load the test stub first.
  await import("../test/support/register.mjs");
  const { buildTools } = await import("../src/main/agent/index.js");
  const { toolListing } = await import("../src/main/agent/server.js");
  const { SCOPES, SCOPE_LABELS, DEFAULT_SCOPES } = await import("../src/main/agent/auth.js");
  const { PROMPTS } = await import("../src/main/agent/prompts.js");
  const ctx = { edition: { kind: "lite", name: "Blackhole Email" }, workingHours: () => ({}) };
  const tools = buildTools(ctx, () => tools);
  const unlisted = tools.filter((t) => t.extraScopes && !EXTRA_SCOPES[t.name]).map((t) => t.name);
  if (unlisted.length) throw new Error(`Add ${unlisted.join(", ")} to EXTRA_SCOPES in tools/generate-agent-docs.mjs`);
  const unknown = Object.keys(EXTRA_SCOPES).filter((name) => !tools.some((t) => t.name === name));
  if (unknown.length) throw new Error(`EXTRA_SCOPES names tools that don't exist: ${unknown.join(", ")}`);
  write(render({ tools, toolListing, SCOPES, SCOPE_LABELS, DEFAULT_SCOPES, PROMPTS }), tools.length);
}

const OUT = new URL("../docs/agent-integration/tools.md", import.meta.url);

const GROUPS = [
  ["App and accounts", /^(app|settings|approvals|changes|accounts)_/],
  ["Mail: read", /^mail_(list_mailboxes|list_threads|search|get_|generate_brief|list_outbox)/],
  ["Mail: compose and send", /^mail_(create_draft|update_draft|delete_draft|send|schedule|undo_send|cancel_scheduled|retry|ai_assist)/],
  ["Mail: organize", /^mail_/],
  ["Calendar: read", /^calendar_(list|search|get|create_event_from_email)/],
  ["Calendar: availability", /^calendar_(check|find|detect|save_availability|delete_availability)/],
  ["Calendar: write", /^calendar_/],
  ["Contacts", /^contacts_/],
  ["AI rules", /^rules_/],
  ["Profiles, signatures and templates", /^(profiles|signatures|templates)_/],
  ["Full edition only", /^(jobs|queue)_/]
];

const cell = (text) => String(text ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
function typeOf(schema) {
  if (!schema) return "";
  if (schema.enum) return schema.enum.map((v) => `\`${JSON.stringify(v)}\``).join(" | ");
  if (schema.const !== void 0) return `\`${JSON.stringify(schema.const)}\``;
  if (schema.anyOf) return schema.anyOf.map(typeOf).join(" | ");
  if (schema.type === "array") return `${typeOf(schema.items)}[]`;
  if (schema.format) return `${schema.type} (${schema.format})`;
  return schema.type ?? "object";
}

function section(tool, toolListing) {
  const listing = toolListing(tool);
  const props = listing.inputSchema.properties ?? {};
  const required = new Set(listing.inputSchema.required ?? []);
  const scopes = [tool.scope].flat().filter(Boolean);
  const hints = Object.entries(tool.annotations).filter(([k, v]) => v === true && k.endsWith("Hint")).map(([k]) => k.replace(/Hint$/, ""));
  const lines = [
    `### \`${tool.name}\``,
    "",
    tool.description,
    "",
    `- Scope: ${scopes.length ? scopes.map((s) => `\`${s}\``).join(" or ") : "none (any connected client)"}`,
    ...(EXTRA_SCOPES[tool.name] ?? []).map((e) => `- Also: \`${e.scope}\` ${e.when}`),
    `- Kind: ${tool.kind}${hints.length ? ` (${hints.join(", ")})` : ""}`,
    ...tool.approval ? ["- Approval: can return `approval_required`; repeat the call with `approvalId` once the user approves it in the app"] : [],
    ...tool.idempotent ? ["- Idempotent with `idempotencyKey` (24 hours)"] : [],
    ...tool.edition ? [`- Edition: ${tool.edition} only; other editions return \`edition_unavailable\``] : [],
    ""
  ];
  const names = Object.keys(props);
  if (names.length) {
    lines.push("| Input | Type | Required | Notes |", "| --- | --- | --- | --- |");
    for (const name of names) {
      const p = props[name];
      const notes = [p.description, p.default !== void 0 && !/Default/.test(p.description ?? "") ? `Default ${JSON.stringify(p.default)}.` : ""].filter(Boolean).join(" ");
      lines.push(`| \`${name}\` | ${cell(typeOf(p))} | ${required.has(name) && p.default === void 0 ? "yes" : ""} | ${cell(notes)} |`);
    }
  } else lines.push("No input.");
  const out = Object.keys(listing.outputSchema.properties ?? {});
  if (out.length) lines.push("", `Returns: ${out.map((k) => `\`${k}\``).join(", ")}.`);
  return lines.join("\n");
}

function render({ tools, toolListing, SCOPES, SCOPE_LABELS, DEFAULT_SCOPES, PROMPTS }) {
  const seen = new Set();
  const parts = [
    "# Blackhole Email MCP tools",
    "",
    "This file is generated by `node tools/generate-agent-docs.mjs` from the tool definitions in `src/main/agent/tools/`. Do not edit it by hand.",
    "",
    `${tools.filter((t) => !t.edition).length} tools in the lite edition, ${tools.filter((t) => t.edition).length} more in the full edition. Every tool returns \`structuredContent\` matching its output schema. A failure returns \`isError: true\` and text whose first line is \`code: message\` and whose last line is the JSON \`{ "error": { "code", "message", "retryable", "details"? } }\`.`,
    "",
    "## Scopes",
    "",
    "| Scope | What it allows | Granted by default |",
    "| --- | --- | --- |",
    ...SCOPES.map((s) => `| \`${s}\` | ${cell(SCOPE_LABELS[s] ?? "")} | ${DEFAULT_SCOPES.includes(s) ? "yes" : ""} |`),
    "",
    "## Resources",
    "",
    "- `blackhole://changes`: the latest 100 changes the client may see. Subscribe to be told of new ones.",
    "- `blackhole://thread/{id}`: a conversation with its messages (bodies need `mail:read:body`).",
    "- `blackhole://event/{id}`: a calendar event.",
    "",
    "## Prompts",
    "",
    ...PROMPTS.map((p) => `- \`${p.name}\`: ${p.description}`),
    ""
  ];
  for (const [title, re] of GROUPS) {
    const group = tools.filter((t) => !seen.has(t.name) && re.test(t.name));
    if (!group.length) continue;
    group.forEach((t) => seen.add(t.name));
    parts.push(`## ${title}`, "", ...group.map((t) => `${section(t, toolListing)}\n`));
}
const left = tools.filter((t) => !seen.has(t.name));
if (left.length) throw new Error(`No group for ${left.map((t) => t.name).join(", ")}`);
return `${parts.join("\n").trimEnd()}\n`;
}

function write(text, count) {
  if (process.argv.includes("--check")) {
    const current = readFileSync(OUT, "utf8");
    if (current !== text) {
      console.error("docs/agent-integration/tools.md is out of date: run node tools/generate-agent-docs.mjs");
      process.exit(1);
    }
  } else {
    writeFileSync(OUT, text);
    console.log(`Wrote ${count} tools to docs/agent-integration/tools.md`);
}
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
