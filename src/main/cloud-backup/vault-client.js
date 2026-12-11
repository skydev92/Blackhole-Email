import { sha256Hex } from "./format.js";

export const DEFAULT_VAULT_URL = typeof __BLACKHOLE_VAULT_URL__ === "string" ? __BLACKHOLE_VAULT_URL__ : "";

export function vaultUrl(env = process.env) {
  const url = env.BLACKHOLE_VAULT_URL?.trim() || DEFAULT_VAULT_URL;
  return url.endsWith("/") ? url : `${url}/`;
}

export class VaultError extends Error {
  constructor(status, code, message, body = null) {
    super(message);
    this.name = "VaultError";
    this.status = status;
    this.code = code;
    this.body = body;
  }
}

export class VaultConflict extends VaultError {
  constructor(latest) {
    super(409, "CONFLICT", "Another Mac has made a newer backup.", { latest });
    this.name = "VaultConflict";
    this.latest = latest ?? null;
  }
}

export function saysNoSync(err, answeredBefore) {
  if (!(err instanceof VaultError)) return false;
  return err.status === 503 ? err.code === "SYNC_DISABLED" : err.status === 404 && err.code === null && !answeredBefore;
}

const SAID = {
  401: "The cloud backup doesn’t recognise this Mac any more. Turn cloud backup on again.",
  413: "The backup is bigger than Blackhole cloud accepts.",
  429: "Too many requests to Blackhole cloud. Try again in a few minutes.",
  503: "Cloud backup isn’t switched on at Blackhole cloud yet."
};

const SAID_FULL = "Your Blackhole cloud storage is full, so new changes can’t be sent until some is freed.";

function uploadTimeoutMs(bytes) {
  return Math.min(30_000 + Math.ceil(bytes / (48 * 1024)) * 1000, 20 * 60_000);
}

export function createVaultClient({ baseUrl, send = fetch, deviceToken = null }) {
  async function call(method, path, { json, body, headers = {}, auth = true, timeoutMs = 30_000 } = {}) {
    const init = { method, headers: { ...headers }, signal: AbortSignal.timeout(timeoutMs) };
    if (auth) init.headers.authorization = `Bearer ${deviceToken}`;
    if (json !== undefined) {
      init.headers["content-type"] = "application/json";
      init.body = JSON.stringify(json);
    }
    if (body !== undefined) init.body = body;
    let res;
    try {
      res = await send(path === "" ? baseUrl.replace(/\/$/, "") : new URL(path, baseUrl).href, init);
    } catch {
      throw new VaultError(0, "NETWORK", "Couldn’t reach Blackhole cloud. Check your connection and try again.");
    }
    return res;
  }

  async function failure(res) {
    const body = await res.json().catch(() => null);
    const code = body?.error?.code ?? null;
    if (res.status === 409) return new VaultConflict(body?.latest);
    const said = (code === "VAULT_FULL" ? SAID_FULL : SAID[res.status]) ?? (typeof body?.error?.message === "string" ? body.error.message : null) ?? `Blackhole cloud answered ${res.status}.`;
    const error = new VaultError(res.status, code, said, body);
    const retryAfter = Number(res.headers.get("retry-after"));
    if (Number.isFinite(retryAfter) && retryAfter > 0) error.retryAfter = retryAfter;
    return error;
  }

  async function jsonOf(res) {
    if (!res.ok) throw await failure(res);
    return res.json();
  }

  return {
    challenge: async () => jsonOf(await call("POST", "challenge", { json: {}, auth: false })),
    enroll: async (input) => jsonOf(await call("POST", "enroll", { json: input, auth: false })),
    meta: async () => jsonOf(await call("GET", "")),
    async download() {
      const res = await call("GET", "snapshot", { timeoutMs: 20 * 60_000 });
      if (res.status === 404) return null;
      if (!res.ok) throw await failure(res);
      const bytes = Buffer.from(await res.arrayBuffer());
      const sha256 = res.headers.get("x-vault-sha256");
      if (sha256 && sha256 !== sha256Hex(bytes)) throw new VaultError(0, "CORRUPT", "The backup was damaged on its way here. Try again.");
      return { version: Number(res.headers.get("x-vault-version")), sha256: sha256Hex(bytes), bytes };
    },
    async upload(bytes, baseVersion) {
      const res = await call("PUT", "snapshot", {
        body: bytes,
        headers: { "content-type": "application/octet-stream", "x-vault-base-version": String(baseVersion), "x-vault-sha256": sha256Hex(bytes) },
        timeoutMs: uploadTimeoutMs(bytes.length)
      });
      return jsonOf(res);
    },
    records: async ({ after, limit }) => jsonOf(await call("GET", `records?after=${after}&limit=${limit}`)),
    postRecords: async (records) => jsonOf(await call("POST", "records", { json: { records }, timeoutMs: 60_000 })),
    reserve: async (keys) => jsonOf(await call("POST", "reservations", { json: { keys }, timeoutMs: 8_000 })),
    async release(keys) {
      const res = await call("POST", "reservations/release", { json: { keys }, timeoutMs: 8_000 });
      if (!res.ok) throw await failure(res);
    },
    async removeDevice(id) {
      const res = await call("DELETE", `devices/${encodeURIComponent(id)}`);
      if (!res.ok) throw await failure(res);
    },
    async removeVault() {
      const res = await call("DELETE", "");
      if (!res.ok) throw await failure(res);
    }
  };
}
