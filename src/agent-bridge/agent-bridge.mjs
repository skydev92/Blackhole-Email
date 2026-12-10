#!/usr/bin/env node
// Blackhole Email's stdio bridge: for MCP clients that only start local commands. It reads
// JSON-RPC lines on stdin, forwards them to the app's MCP endpoint over Streamable HTTP with the
// token in BLACKHOLE_MCP_TOKEN, and writes the replies on stdout. It never opens the mail
// database: when the app is closed, it says so.
//
// Environment:
//   BLACKHOLE_MCP_TOKEN      an access token made in Settings → AI Agent Integrations (required)
//   BLACKHOLE_ENDPOINT_FILE  the app's agent-endpoint.json (default: the app's data folder)
//   BLACKHOLE_MCP_URL        the endpoint, instead of reading the file
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

const NOT_RUNNING =
  "Blackhole Email isn’t running, or Allow AI agents is off. Open the app and turn it on in Settings → AI Agent Integrations, then try again.";
const APP_FOLDERS = ["Blackhole Email", "central-control"];

function dataFolders() {
  if (process.platform === "darwin") return APP_FOLDERS.map((n) => join(homedir(), "Library", "Application Support", n));
  if (process.platform === "win32") return APP_FOLDERS.map((n) => join(process.env.APPDATA ?? join(homedir(), "AppData", "Roaming"), n));
  return APP_FOLDERS.map((n) => join(process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config"), n));
}

/** The endpoint now: read each time, since the app may have moved to another port. */
export function endpointUrl(env = process.env) {
  if (env.BLACKHOLE_MCP_URL) return env.BLACKHOLE_MCP_URL;
  const files = env.BLACKHOLE_ENDPOINT_FILE ? [env.BLACKHOLE_ENDPOINT_FILE] : dataFolders().map((d) => join(d, "agent-endpoint.json"));
  for (const file of files) {
    try {
      const { url } = JSON.parse(readFileSync(file, "utf8"));
      if (typeof url === "string") return url;
    } catch {
      // Not there: the app isn't running, or is another edition.
    }
  }
  return null;
}

const write = (message) => process.stdout.write(`${JSON.stringify(message)}\n`);
const fail = (id, message, code = -32000) => {
  if (id !== void 0 && id !== null) write({ jsonrpc: "2.0", id, error: { code, message } });
};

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
  constructor({ token, url = () => endpointUrl(), fetchImpl = fetch, out = write } = {}) {
    this.token = token;
    this.url = url;
    this.fetch = fetchImpl;
    this.out = out;
    this.session = null;
    this.protocolVersion = null;
    this.initialize = null;
    this.ready = Promise.resolve();
    this.listening = null;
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

  async post(message) {
    const url = this.url();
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

  /** Starts a session again after the app restarted, replaying the client's initialize. */
  async reconnect() {
    this.session = null;
    if (!this.initialize) return false;
    const res = await this.post(this.initialize);
    if (!res.ok) return false;
    this.session = res.headers.get("mcp-session-id");
    await this.relay(res, () => void 0);
    await this.post({ jsonrpc: "2.0", method: "notifications/initialized" }).catch(() => void 0);
    return true;
  }

  async send(message) {
    const isInit = message.method === "initialize";
    if (isInit) this.initialize = message;
    let res = await this.post(message);
    if (res.status === 404 && this.session && !isInit && (await this.reconnect())) res = await this.post(message);
    if (res.status === 401 || res.status === 403) {
      const reason = (await res.json().catch(() => ({}))).error_description ?? "The token was refused: make a new one in Settings → AI Agent Integrations.";
      fail(message.id, reason, -32001);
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
      else fail(message.id, `Blackhole Email answered ${res.status}.`);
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
    await this.relay(res);
    if (message.method === "notifications/initialized") this.listen();
  }

  /** The server's own messages, such as resource updates, on a GET stream. */
  listen() {
    if (this.listening || !this.session) return;
    this.listening = (async () => {
      try {
        const url = this.url();
        if (!url) return;
        const res = await this.fetch(url, { method: "GET", headers: { ...this.headers(), accept: "text/event-stream" } });
        if (res.ok && res.body) await readEvents(res.body, (data) => this.out(JSON.parse(data)));
      } catch {
        // The stream ends when the app closes; requests still say so.
      } finally {
        this.listening = null;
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
        if (message.id !== void 0) fail(message.id, err.notRunning ? NOT_RUNNING : `The bridge failed: ${err.message}`);
      });
    if (message.method === "initialize" || message.method === "notifications/initialized") {
      this.ready = this.ready.then(run);
      return this.ready;
    }
    return this.ready.then(run);
  }

  async close() {
    const url = this.url();
    if (!url || !this.session) return;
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
