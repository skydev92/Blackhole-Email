import { randomUUID } from "node:crypto";
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { AgentAuth, DEFAULT_SCOPES, SCOPES, SCOPE_LABELS } from "./auth.js";
import { Approvals } from "./approvals.js";
import { AuditLog } from "./audit.js";
import { AgentServer, DEFAULT_PORT, PROTOCOL_VERSION, toolListing } from "./server.js";
import { pruneAgentData } from "./changes.js";
import { AgentError } from "./schemas.js";
import { parseHourMinute } from "./time.js";
import { appTools } from "./tools/app.js";
import { mailOrganizeTools, mailReadTools } from "./tools/mail.js";
import { composeTools } from "./tools/compose.js";
import { calendarTools } from "./tools/calendar.js";
import { contactTools } from "./tools/contacts.js";
import { ruleTools } from "./tools/rules.js";
import { profileTools } from "./tools/profiles.js";
import { jobTools } from "./tools/jobs.js";
import { zipFiles } from "./zip.js";

const SETTINGS_KEY = "agent_settings";
export const DEFAULT_WORKING_HOURS = { days: [1, 2, 3, 4, 5], start: "09:00", end: "17:00" };
export const UNDO_MS = 10 * 6e4;
const PRUNE_MS = 6 * 36e5;

export const SKILL_TARGETS = {
  claude: { label: "Claude Code", folder: () => join(homedir(), ".claude", "skills") },
  codex: { label: "Codex", folder: () => join(process.env.CODEX_HOME || join(homedir(), ".codex"), "skills") }
};

/** Where Claude Desktop keeps its list of local MCP servers. */
export function claudeDesktopConfigPath(platform = process.platform) {
  if (platform === "darwin") return join(homedir(), "Library", "Application Support", "Claude", "claude_desktop_config.json");
  if (platform === "win32") return join(process.env.APPDATA || join(homedir(), "AppData", "Roaming"), "Claude", "claude_desktop_config.json");
  return join(process.env.XDG_CONFIG_HOME || join(homedir(), ".config"), "Claude", "claude_desktop_config.json");
}

/** The integration's own settings, kept apart from the app's settings, which agents can't change. */
export function readAgentSettings(db) {
  const row = db.prepare("SELECT value FROM meta WHERE key = ?").get(SETTINGS_KEY);
  let saved = {};
  try {
    saved = row ? JSON.parse(row.value) : {};
  } catch {
    saved = {};
  }
  return {
    enabled: saved.enabled !== false,
    port: Number.isInteger(saved.port) && saved.port >= 1024 && saved.port <= 65535 ? saved.port : DEFAULT_PORT,
    workingHours: workingHoursOf(saved.workingHours) ?? DEFAULT_WORKING_HOURS
  };
}

function workingHoursOf(value) {
  if (!value || typeof value !== "object") return null;
  const days = Array.isArray(value.days) ? [...new Set(value.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort() : [];
  const start = parseHourMinute(value.start);
  const end = parseHourMinute(value.end);
  if (!days.length || !start || !end || value.end <= value.start) return null;
  return { days, start: value.start, end: value.end };
}

function writeAgentSettings(db, settings) {
  db.prepare("INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value").run(SETTINGS_KEY, JSON.stringify(settings));
}

/**
 * Undo for what agents change: the tool keeps how to put it back under a token, which the agent
 * can spend with mail_undo or calendar_undo and the window with its undo banner. A token is good
 * for 10 minutes, until an undo with it works; an undo that throws, having put nothing back,
 * leaves it to be tried again.
 */
export class UndoStore {
  constructor(now = () => Date.now()) {
    this.now = now;
    this.entries = new Map();
  }

  add(clientId, label, run, kind = "mail") {
    this.sweep();
    const token = `undo-${randomUUID()}`;
    this.entries.set(token, { clientId, label, run, kind, expires: this.now() + UNDO_MS, running: false });
    return token;
  }

  /** Runs the undo kept under `token`, if `check` allows it, and spends the token once it worked. */
  async take(token, check) {
    this.sweep();
    const entry = this.entries.get(token);
    if (!entry || !check(entry)) throw new AgentError("not_found", "That undo token wasn’t found. Tokens last 10 minutes and work once.");
    if (entry.running) throw new AgentError("invalid_input", "That undo is already running.");
    entry.running = true;
    try {
      await entry.run();
    } finally {
      entry.running = false;
    }
    this.entries.delete(token);
    return entry.label;
  }

  /** For an agent: only its own tokens, of the right kind. */
  run(clientId, token, kind) {
    return this.take(token, (e) => e.clientId === clientId && e.kind === kind);
  }

  /** For the window's undo banner. */
  runFromWindow(token) {
    return this.take(token, () => true);
  }

  sweep() {
    const now = this.now();
    for (const [token, entry] of this.entries) if (entry.expires < now) this.entries.delete(token);
  }
}

/** Every tool, in the order clients list them. */
export function buildTools(ctx, registry) {
  return [
    ...appTools(ctx, registry),
    ...mailReadTools(ctx),
    ...mailOrganizeTools(ctx),
    ...composeTools(),
    ...calendarTools(ctx),
    ...contactTools(),
    ...ruleTools(),
    ...profileTools(),
    ...jobTools()
  ];
}

const DOMAINS = [
  ["app", "App and accounts", /^(app|settings|approvals|changes|accounts)_/],
  ["mail", "Mail", /^mail_(list|search|get|generate)/],
  ["organize", "Organize mail", /^mail_/],
  ["calendar", "Calendar", /^calendar_/],
  ["contacts", "Contacts", /^contacts_/],
  ["rules", "AI rules", /^rules_/],
  ["profiles", "Profiles, signatures, templates", /^(profiles|signatures|templates)_/],
  ["jobs", "Job tracker (full edition)", /^(jobs|queue)_/]
];
const COMPOSE = /^mail_(create_draft|update_draft|delete_draft|send|schedule|undo_send|cancel_scheduled|retry|ai_assist)/;

function domainOf(name) {
  if (COMPOSE.test(name)) return "compose";
  return DOMAINS.find(([, , re]) => re.test(name))?.[0] ?? "app";
}

const publicClient = ({ registration: _r, secretCipher: _s, ...client }) => client;

/**
 * The AI agent integration: the MCP server, its clients, approvals, audit log and undo, started
 * and stopped with the "Allow AI agents" switch.
 *
 * `ctx` holds what the app gives it: store, services, edition, appVersion, sendChanges,
 * tellWindow, notify, vault, undoSendMs and paths (userData, exports, skills, bridge).
 */
export function createAgentIntegration(ctx) {
  const db = ctx.store.db;
  let settings = readAgentSettings(db);
  let server = null;
  let lastError = null;
  let pruneTimer = null;
  const undo = new UndoStore();
  const endpointFile = join(ctx.paths.userData, "agent-endpoint.json");

  const announceRequests = () => ctx.tellWindow("cockpit:agent-requests", requests());
  const approvals = new Approvals({
    db,
    onChange(approval, what) {
      if (what === "requested") ctx.notify({ title: `${approval.clientName} asks to: ${approval.summary}`.slice(0, 200), body: "Open Blackhole Email to approve or deny.", surface: "agent-approvals" });
      announceRequests();
    }
  });
  const auth = new AgentAuth({
    db,
    vault: ctx.vault,
    resourceUrl: () => server?.mcpUrl ?? `http://127.0.0.1:${settings.port}/mcp`,
    onConsent(consent) {
      ctx.notify({ title: `${consent.clientName} wants to connect`, body: "Open Blackhole Email to choose what it may do.", surface: "agent-approvals" });
      ctx.showWindow?.();
      announceRequests();
    }
  });
  const audit = new AuditLog(db);
  const fullCtx = { ...ctx, protocolVersion: PROTOCOL_VERSION, workingHours: () => settings.workingHours, undo, approvals };
  const tools = buildTools(fullCtx, () => tools);

  function requests() {
    return { approvals: approvals.pending(), consents: auth.pendingConsents() };
  }

  function status() {
    return {
      enabled: settings.enabled,
      running: Boolean(server?.url),
      url: server?.mcpUrl ?? null,
      port: server?.url ? Number(new URL(server.url).port) : null,
      preferredPort: settings.port,
      usingFallbackPort: Boolean(server?.url) && Number(new URL(server.url).port) !== settings.port,
      error: lastError,
      sessions: server?.sessions.size ?? 0
    };
  }

  async function writeEndpoint() {
    const body = { url: server.mcpUrl, port: Number(new URL(server.url).port), pid: process.pid, version: ctx.appVersion, startedAt: new Date().toISOString() };
    await writeFile(endpointFile, `${JSON.stringify(body, null, 2)}\n`, { mode: 0o600 });
  }

  async function start() {
    if (server) return status();
    lastError = null;
    const next = new AgentServer({ ctx: fullCtx, tools, auth, approvals, audit, port: settings.port });
    try {
      await next.start();
      server = next;
      await writeEndpoint();
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      await next.stop().catch(() => void 0);
      server = null;
      console.warn("[agents] the MCP server didn’t start:", lastError);
    }
    pruneTimer ??= setInterval(() => pruneAgentData(db), PRUNE_MS);
    pruneTimer.unref?.();
    return status();
  }

  async function stop() {
    clearInterval(pruneTimer);
    pruneTimer = null;
    const running = server;
    server = null;
    if (running) await running.stop();
    await rm(endpointFile, { force: true });
    return status();
  }

  async function saveSettings(patch) {
    const next = { ...settings };
    if (typeof patch.enabled === "boolean") next.enabled = patch.enabled;
    if (patch.port !== void 0) {
      if (!Number.isInteger(patch.port) || patch.port < 1024 || patch.port > 65535) throw new Error("The port has to be a whole number from 1024 to 65535.");
      next.port = patch.port;
    }
    if (patch.workingHours !== void 0) {
      const hours = workingHoursOf(patch.workingHours);
      if (!hours) throw new Error("Working hours need at least one day and an end after the start.");
      next.workingHours = hours;
    }
    const restart = server && next.port !== settings.port;
    settings = next;
    writeAgentSettings(db, settings);
    if (!settings.enabled) await stop();
    else if (restart) {
      await stop();
      await start();
    } else await start();
    return state();
  }

  function toolCatalog() {
    return tools.map((t) => ({
      name: t.name,
      title: t.title,
      description: t.description,
      domain: domainOf(t.name),
      scope: t.scope,
      kind: t.kind,
      approval: Boolean(t.approval),
      available: !t.edition || t.edition === ctx.edition.kind
    }));
  }

  async function skills() {
    const names = await readdir(ctx.paths.skills, { withFileTypes: true }).catch(() => []);
    return names.filter((d) => d.isDirectory()).map((d) => d.name).sort();
  }

  async function installSkills(target) {
    const where = SKILL_TARGETS[target];
    if (!where) throw new Error("Pick Claude Code or Codex.");
    const folder = where.folder();
    const names = await skills();
    if (names.length === 0) throw new Error("This copy of the app has no skills to install.");
    const installed = [];
    for (const name of names) {
      await mkdir(join(folder, name), { recursive: true });
      await copyFile(join(ctx.paths.skills, name, "SKILL.md"), join(folder, name, "SKILL.md"));
      installed.push(name);
    }
    return { folder, installed };
  }

  /** Every skill in one ZIP, as `<name>/SKILL.md`: unzipped into a skills folder, each is ready to use. */
  async function skillsZip() {
    const names = await skills();
    if (names.length === 0) throw new Error("This copy of the app has no skills to download.");
    const files = await Promise.all(names.map(async (name) => ({ path: `${name}/SKILL.md`, data: await readFile(join(ctx.paths.skills, name, "SKILL.md")) })));
    return { names, zip: zipFiles(files) };
  }

  /**
   * Adds this app as the "blackhole" server in Claude Desktop's config, through the stdio bridge,
   * keeping every other server. The old file is copied beside it first.
   */
  async function connectClaudeDesktop(token) {
    if (auth.authenticate(token).error) throw new Error("That token isn’t valid any more. Make a new one and try again.");
    const configPath = ctx.paths.claudeDesktopConfig ?? claudeDesktopConfigPath();
    const old = await readFile(configPath, "utf8").catch((err) => (err.code === "ENOENT" ? null : Promise.reject(err)));
    let config = {};
    if (old?.trim()) {
      try {
        config = JSON.parse(old);
      } catch {
        throw new Error(`Claude Desktop’s config at ${configPath} isn’t valid JSON, so it was left alone. Fix or remove it, then try again.`);
      }
      if (!config || typeof config !== "object" || Array.isArray(config)) throw new Error(`Claude Desktop’s config at ${configPath} isn’t a JSON object, so it was left alone.`);
    }
    const env = { BLACKHOLE_MCP_TOKEN: token, BLACKHOLE_ENDPOINT_FILE: endpointFile };
    const server = ctx.paths.executable
      ? { command: ctx.paths.executable, args: [ctx.paths.bridge], env: { ELECTRON_RUN_AS_NODE: "1", ...env } }
      : { command: "node", args: [ctx.paths.bridge], env };
    const updated = { ...config, mcpServers: { ...config.mcpServers, blackhole: server } };
    await mkdir(dirname(configPath), { recursive: true });
    const backupPath = old === null ? null : `${configPath}.blackhole-backup`;
    if (backupPath) await writeFile(backupPath, old);
    await writeFile(configPath, `${JSON.stringify(updated, null, 2)}\n`, { mode: 0o600 });
    return { configPath, backupPath, replaced: Boolean(config.mcpServers?.blackhole) };
  }

  const skillText = async (name) => {
    if (!(await skills()).includes(name)) throw new Error("There’s no skill by that name.");
    return readFile(join(ctx.paths.skills, name, "SKILL.md"), "utf8");
  };

  async function state() {
    return {
      skills: await skills(),
      settings,
      status: status(),
      edition: ctx.edition,
      clients: auth.listClients().map(publicClient),
      scopes: SCOPES.map((id) => ({ id, label: SCOPE_LABELS[id] ?? id, default: DEFAULT_SCOPES.includes(id) })),
      accounts: ctx.store.getAllAccounts().map((a) => ({ id: a.id, email: a.email, provider: a.provider })),
      tools: toolCatalog(),
      requests: requests(),
      recentApprovals: approvals.recent(30),
      endpointFile,
      bridgePath: ctx.paths.bridge,
      skillsFolder: ctx.paths.skills,
      claudeDesktopConfig: ctx.paths.claudeDesktopConfig ?? claudeDesktopConfigPath(),
      executable: ctx.paths.executable ?? null,
      skillTargets: Object.fromEntries(Object.entries(SKILL_TARGETS).map(([id, t]) => [id, { label: t.label, folder: t.folder() }]))
    };
  }

  return {
    tools,
    auth,
    approvals,
    audit,
    undo,
    settings: () => settings,
    status,
    state,
    start,
    stop,
    saveSettings,
    /** Starts the server if the user left the switch on. */
    async resume() {
      pruneAgentData(db);
      return settings.enabled ? start() : status();
    },
    requests,
    skills,
    skillText,
    installSkills,
    skillsZip,
    connectClaudeDesktop,
    updateClient(id, edit) {
      const accounts = new Set(ctx.store.getAllAccounts().map((a) => a.id));
      if (Array.isArray(edit?.accountIds) && edit.accountIds.some((a) => !accounts.has(a))) throw new Error("That account isn’t in the app.");
      return publicClient(auth.updateClient(id, edit ?? {}));
    },
    revokeClient: (id) => auth.revokeClient(id),
    createToken(input) {
      const made = auth.createPersonalToken(input ?? {});
      return { client: publicClient(made.client), token: made.token, expiresAt: made.expiresAt };
    },
    decideApproval(id, approve) {
      return approvals.decide(String(id), approve === true);
    },
    decideConsent(id, decision) {
      auth.decideConsent(String(id), decision ?? {});
      announceRequests();
      return state();
    },
    async undoFromWindow(token) {
      const label = await undo.runFromWindow(String(token));
      ctx.sendChanges();
      return label;
    },
    auditLog: (filters) => audit.list(filters ?? {}),
    auditExport: () => audit.exportLines(),
    toolListings: () => tools.filter((t) => !t.edition || t.edition === ctx.edition.kind).map(toolListing)
  };
}
