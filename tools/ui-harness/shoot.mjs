import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync, cpSync, existsSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";

const here = dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).map((a, i, all) => (a.startsWith("--") ? [a.slice(2), all[i + 1]] : null)).filter(Boolean));
const outDir = resolve(args.out ?? "out-lite");
const shotsDir = resolve(args.shots ?? "harness-shots");
const port = Number(args.port ?? 9333);
const seed = args.seed ? resolve(args.seed) : null;
const dataDir = resolve(args.data ?? join(shotsDir, "data"));
const script = args.script ? resolve(args.script) : join(here, "views.mjs");
const electronBin = resolve("node_modules/.bin/electron");

rmSync(dataDir, { recursive: true, force: true });
if (seed) cpSync(seed, dataDir, { recursive: true });
mkdirSync(dataDir, { recursive: true });
mkdirSync(shotsDir, { recursive: true });

const child = spawn(electronBin, [join(here, "entry.cjs"), "--use-mock-keychain", `--remote-debugging-port=${port}`, "--force-device-scale-factor=1"], {
  env: { ...process.env, CC_HARNESS_DATA: dataDir, CC_HARNESS_OUT: outDir },
  stdio: ["ignore", "pipe", "pipe"]
});
const logs = [];
child.stdout.on("data", (d) => logs.push(String(d)));
child.stderr.on("data", (d) => logs.push(String(d)));

const finish = async (code) => {
  child.kill("SIGTERM");
  await sleep(1500);
  if (child.exitCode === null) child.kill("SIGKILL");
  writeFileSync(join(shotsDir, "electron.log"), logs.join(""));
  process.exit(code);
};

let target;
for (let i = 0; i < 120 && !target; i += 1) {
  await sleep(500);
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    target = list.find((t) => t.type === "page" && t.url.includes("renderer/index.html"));
  } catch {}
}
if (!target) {
  console.error("no renderer page found");
  await finish(1);
}

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
let nextId = 1;
const pending = new Map();
const consoleLines = [];
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const { ok, fail } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? fail(new Error(JSON.stringify(msg.error))) : ok(msg.result);
  } else if (msg.method === "Runtime.consoleAPICalled") {
    consoleLines.push(`${msg.params.type}: ${msg.params.args.map((a) => a.value ?? a.description).join(" ")}`);
  } else if (msg.method === "Runtime.exceptionThrown") {
    consoleLines.push(`exception: ${msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text}`);
  }
};
const send = (method, params = {}) => new Promise((ok, fail) => {
  const id = nextId++;
  pending.set(id, { ok, fail });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};

await send("Runtime.enable");
await send("Page.enable");

const ui = {
  evaluate,
  async settle(ms = 1200) {
    await sleep(ms);
  },
  async waitFor(expression, timeoutMs = 20000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (await evaluate(expression).catch(() => false)) return true;
      await sleep(250);
    }
    throw new Error(`timed out waiting for ${expression}`);
  },
  async click(text) {
    const ok = await evaluate(`(() => {
      const want = ${JSON.stringify(text)};
      const els = [...document.querySelectorAll('button,[role=button],[role=tab],[role=menuitem],a')];
      const el = els.find((e) => (e.getAttribute('aria-label') || '').trim() === want) || els.find((e) => e.textContent.trim() === want);
      if (!el) return false;
      el.click();
      return true;
    })()`);
    if (!ok) throw new Error(`no clickable element "${text}"`);
  },
  async key(key, modifiers = 0) {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key, modifiers });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key, modifiers });
  },
  async shot(name) {
    const r = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(shotsDir, `${name}.png`), Buffer.from(r.data, "base64"));
    console.log(`shot ${name}`);
  },
  async buttons() {
    return evaluate(`[...document.querySelectorAll('button,[role=button],[role=tab]')].map((e) => (e.getAttribute('aria-label') || e.textContent).trim()).filter(Boolean).slice(0, 300)`);
  }
};

let code = 0;
try {
  await ui.waitFor(`!document.getElementById('boot-splash')`, 60000);
  const { default: run } = await import(script);
  await run(ui);
} catch (err) {
  console.error(String(err?.stack ?? err));
  code = 1;
}
writeFileSync(join(shotsDir, "console.log"), consoleLines.join("\n"));
ws.close();
await finish(code);
