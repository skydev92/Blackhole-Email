#!/usr/bin/env node
// Blackhole Email's stdio bridge: for MCP clients that only start local commands. It reads
// JSON-RPC lines on stdin, forwards them to the app's MCP endpoint over Streamable HTTP with the
// token in BLACKHOLE_MCP_TOKEN, and writes the replies on stdout. It never opens the mail
// database: when the app is closed, it says so.
//
// Environment:
//   BLACKHOLE_MCP_TOKEN      an access token made in Settings → AI Agent Integrations (required)
//   BLACKHOLE_ENDPOINT_FILE  the app's agent-endpoint.json (default: the app's data folder)
//   BLACKHOLE_MCP_URL        the endpoint, instead of reading the file; used as given, unchecked
import { createHmac, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

const NOT_RUNNING =
  "Blackhole Email isn’t running, or Allow AI agents is off. Open the app and turn it on in Settings → AI Agent Integrations, then try again.";
/** How long the app may take to answer the challenge: its main process can be busy with a sync. */
const CHALLENGE_MS = 10_000;
const APP_FOLDERS = ["Blackhole Email", "central-control"];

function dataFolders() {
  if (process.platform === "darwin") return APP_FOLDERS.map((n) => join(homedir(), "Library", "Application Support", n));
  if (process.platform === "win32") return APP_FOLDERS.map((n) => join(process.env.APPDATA ?? join(homedir(), "AppData", "Roaming"), n));
  return APP_FOLDERS.map((n) => join(process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config"), n));
}

/** Each endpoint file whose app process still runs, as `{ url, instance }`. */
function liveEndpoints(env) {
  const files = env.BLACKHOLE_ENDPOINT_FILE ? [env.BLACKHOLE_ENDPOINT_FILE] : dataFolders().map((d) => join(d, "agent-endpoint.json"));
  const found = [];
  for (const file of files) {
    try {
      const { url, pid, instance } = JSON.parse(readFileSync(file, "utf8"));
      if (typeof url === "string" && isRunning(pid)) found.push({ url, instance });
    } catch {
      // Not there: the app isn't running, or is another edition.
    }
  }
  return found;
}

/**
 * The url the endpoint file names, if its app process still runs. A file whose process has exited
 * is left over from a crash, and whatever listens on its port now is not the app.
 */
export function endpointUrl(env = process.env) {
  return env.BLACKHOLE_MCP_URL || (liveEndpoints(env)[0]?.url ?? null);
}

/**
 * The endpoint now, read each time, since the app may have moved to another port, and used only
 * once the server there proves it is the app that wrote the file: it answers a fresh nonce with an
 * HMAC keyed by the file's instance, which the app never sends. A pid the system gave to another
 * process, with another server on the old port, fails that, so the token never goes there.
 */
export async function verifiedEndpointUrl(env = process.env, fetchImpl = fetch) {
  if (env.BLACKHOLE_MCP_URL) return env.BLACKHOLE_MCP_URL;
  for (const { url, instance } of liveEndpoints(env)) {
    if (typeof instance !== "string" || !instance) continue;
    const nonce = randomBytes(24).toString("base64url");
    try {
      const res = await fetchImpl(new URL(`/.well-known/blackhole-instance?nonce=${nonce}`, url), { signal: AbortSignal.timeout(CHALLENGE_MS) });
      const { proof } = res.ok ? await res.json() : {};
      if (proof === createHmac("sha256", instance).update(nonce).digest("base64url")) return url;
    } catch {
      // No answer: not the app.
    }
  }
  return null;
}

/**
 * Whether the app that wrote the endpoint file still runs. The app runs as this user, so a
 * process this user may not signal (EPERM) is someone else's that took over the pid.
 */
function isRunning(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** Why the app refused a request, by the `error` its guard answers with. */
const REFUSED = {
  bad_origin: "Blackhole Email refused the request because of its Origin header: only requests from this computer to the app's own address are allowed.",
  bad_host: "Blackhole Email refused the request because of its Host header: use the address in the app's endpoint file, 127.0.0.1 or localhost on the app's port.",
  loopback_only: "Blackhole Email only answers requests from this computer."
};
const TOKEN_REFUSED = "The token was refused: make a new one in Settings → AI Agent Integrations.";

const write = (message) => process.stdout.write(`${JSON.stringify(message)}\n`);

/** Reads a text/event-stream body and hands each event's data to `onData`. */
async function readEvents(body, onData) {
  const decoder = new TextDecoder();
  let buffer = "";
  for await (const chunk of body) {
    buffer += decoder.decode(chunk, { stream: true });
    let cut;
    while ((cut = buffer.search(/\r?\n\r?\n/)) !== -1) {
      const block = buffer.slice(0, cut);
      buffer = buffer.slice(cut).replace(/^\r?\n\r?\n/, "");
      const data = block
        .split(/\r?\n/)
        .filter((l) => l.startsWith("data:"))
        .map((l) => l.slice(5).replace(/^ /, ""))
        .join("\n");
      if (data) onData(data);
    }
  }
}

export class Bridge {
  constructor({ token, fetchImpl = fetch, url = () => verifiedEndpointUrl(process.env, fetchImpl), out = write } = {}) {
    this.token = token;
    this.url = url;
    this.fetch = fetchImpl;
    this.out = out;
    this.session = null;
    this.protocolVersion = null;
    this.initialize = null;
    this.ready = Promise.resolve();
    this.listening = null;
    this.subscriptions = new Set();
    this.reconnecting = null;
    this.reviveTimer = null;
    this.closed = false;
  }

  headers() {
    return {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      authorization: `Bearer ${this.token}`,
      ...this.session ? { "mcp-session-id": this.session } : {},
      ...this.protocolVersion ? { "mcp-protocol-version": this.protocolVersion } : {}
    };
  }

  /** An error answer to the client's request; notifications get none. */
  fail(id, message, code = -32000) {
    if (id !== void 0 && id !== null) this.out({ jsonrpc: "2.0", id, error: { code, message } });
  }

  async post(message) {
    const url = await this.url();
    if (!url) throw Object.assign(new Error(NOT_RUNNING), { notRunning: true });
    try {
      return await this.fetch(url, { method: "POST", headers: this.headers(), body: JSON.stringify(message) });
    } catch {
      throw Object.assign(new Error(NOT_RUNNING), { notRunning: true });
    }
  }

  async relay(res, onMessage = this.out) {
    const type = res.headers.get("content-type") ?? "";
    if (res.status === 202 || res.status === 204) return;
    if (type.includes("text/event-stream")) {
      await readEvents(res.body, (data) => onMessage(JSON.parse(data)));
      return;
    }
    const text = await res.text();
    if (!text) return;
    const body = JSON.parse(text);
    for (const one of Array.isArray(body) ? body : [body]) onMessage(one);
  }

  /** Starts a session again after the app restarted; one at a time, however many ask. */
  reconnect() {
    this.reconnecting ??= this.restart().finally(() => (this.reconnecting = null));
    return this.reconnecting;
  }

  /**
   * Replays what the client did to set up its session: initialize, initialized, and each resource
   * it subscribed to, then listens again. The answers are the client's from the first time, so
   * none of them reach it.
   */
  async restart() {
    this.session = null;
    if (!this.initialize || this.closed) return false;
    const res = await this.post(this.initialize);
    // A refused token stays refused: stop reviving, and let the client's next request say why.
    if (res.status === 401 || res.status === 403) this.subscriptions.clear();
    if (!res.ok) return false;
    this.session = res.headers.get("mcp-session-id");
    await this.relay(res, () => void 0);
    await this.post({ jsonrpc: "2.0", method: "notifications/initialized" }).catch(() => void 0);
    let n = 0;
    for (const uri of this.subscriptions) {
      const sub = await this.post({ jsonrpc: "2.0", id: `bridge-resubscribe-${++n}`, method: "resources/subscribe", params: { uri } }).catch(() => null);
      if (sub) await this.relay(sub, () => void 0).catch(() => void 0);
    }
    this.listen();
    return true;
  }

  /** After the server's stream ends, keeps trying to start again while the client has subscriptions. */
  revive(delay = 1000) {
    if (this.closed || this.reviveTimer || this.subscriptions.size === 0) return;
    this.reviveTimer = setTimeout(async () => {
      this.reviveTimer = null;
      if (!(await this.reconnect().catch(() => false))) this.revive(Math.min(delay * 2, 30000));
    }, delay);
    this.reviveTimer.unref?.();
  }

  async send(message) {
    const isInit = message.method === "initialize";
    if (isInit) this.initialize = message;
    let res = await this.post(message);
    if (res.status === 404 && this.session && !isInit && (await this.reconnect())) res = await this.post(message);
    if (res.status === 401 || res.status === 403) {
      const body = await res.json().catch(() => ({}));
      this.fail(message.id, REFUSED[body.error] ?? body.error_description ?? (res.status === 401 ? TOKEN_REFUSED : `Blackhole Email refused the request (${res.status}).`), -32001);
      return;
    }
    if (!res.ok && res.status !== 202) {
      const text = await res.text().catch(() => "");
      let body = null;
      try {
        body = JSON.parse(text);
      } catch {
        body = null;
      }
      if (body?.jsonrpc) this.out(body);
      else this.fail(message.id, `Blackhole Email answered ${res.status}.`);
      return;
    }
    if (isInit) {
      this.session = res.headers.get("mcp-session-id") ?? this.session;
      await this.relay(res, (reply) => {
        if (reply.id === message.id && reply.result?.protocolVersion) this.protocolVersion = reply.result.protocolVersion;
        this.out(reply);
      });
      return;
    }
    if (message.method === "resources/subscribe" || message.method === "resources/unsubscribe") {
      await this.relay(res, (reply) => {
        if (reply.id === message.id && reply.result) {
          if (message.method === "resources/subscribe") this.subscriptions.add(message.params?.uri);
          else this.subscriptions.delete(message.params?.uri);
        }
        this.out(reply);
      });
      return;
    }
    await this.relay(res);
    if (message.method === "notifications/initialized") this.listen();
  }

  /** The server's own messages, such as resource updates, on a GET stream. */
  listen() {
    if (this.listening || !this.session) return;
    this.listening = (async () => {
      let opened = false;
      try {
        const url = await this.url();
        if (!url) return;
        const res = await this.fetch(url, { method: "GET", headers: { ...this.headers(), accept: "text/event-stream" } });
        opened = res.ok && Boolean(res.body);
        if (opened) await readEvents(res.body, (data) => this.out(JSON.parse(data)));
      } catch {
        // The stream ends when the app closes or ends the session.
      } finally {
        this.listening = null;
        if (opened) this.revive();
      }
    })();
  }

  /** One line from stdin. initialize goes first; everything else waits for it, then runs at once. */
  handle(line) {
    let message;
    try {
      message = JSON.parse(line);
    } catch {
      this.out({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "That line isn’t JSON." } });
      return Promise.resolve();
    }
    const run = () =>
      this.send(message).catch((err) => {
        this.fail(message.id, err.notRunning ? NOT_RUNNING : `The bridge failed: ${err.message}`);
      });
    if (message.method === "initialize" || message.method === "notifications/initialized") {
      this.ready = this.ready.then(run);
      return this.ready;
    }
    return this.ready.then(run);
  }

  async close() {
    this.closed = true;
    clearTimeout(this.reviveTimer);
    this.reviveTimer = null;
    if (!this.session) return;
    const url = await this.url();
    if (!url) return;
    await this.fetch(url, { method: "DELETE", headers: this.headers() }).catch(() => void 0);
  }
}

async function main() {
  const token = process.env.BLACKHOLE_MCP_TOKEN;
  if (!token) {
    process.stderr.write("Set BLACKHOLE_MCP_TOKEN to a token made in Blackhole Email → Settings → AI Agent Integrations.\n");
    process.exit(2);
  }
  const bridge = new Bridge({ token });
  const pending = new Set();
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
  lines.on("line", (line) => {
    if (!line.trim()) return;
    const work = bridge.handle(line);
    pending.add(work);
    work.finally(() => pending.delete(work));
  });
  lines.on("close", async () => {
    await Promise.allSettled([...pending]);
    await bridge.close();
    process.exit(0);
  });
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("agent-bridge.mjs")) void main();
