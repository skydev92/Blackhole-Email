import { createHash, randomBytes, randomUUID } from "node:crypto";
import { InvalidGrantError, InvalidTokenError } from "@modelcontextprotocol/sdk/server/auth/errors.js";

export const SCOPES = [
  "mail:read",
  "mail:read:body",
  "mail:organize",
  "mail:draft",
  "mail:send",
  "mail:delete",
  "calendar:read",
  "calendar:availability",
  "calendar:write",
  "calendar:invite",
  "calendar:respond",
  "calendar:cancel",
  "contacts:read",
  "contacts:write",
  "rules:read",
  "rules:write",
  "profiles:read",
  "profiles:write",
  "jobs:read",
  "jobs:write"
];

/** Granted unless the user unticks them; every other scope is opt-in. */
export const READ_SCOPES = SCOPES.filter((s) => /:read(:body)?$/.test(s) || s === "calendar:availability");
export const DEFAULT_SCOPES = READ_SCOPES.filter((s) => s !== "mail:read:body");

export const SCOPE_LABELS = {
  "mail:read": "See mail lists, subjects, senders and counts",
  "mail:read:body": "Read email bodies and attachments",
  "mail:organize": "Mark, file, label, snooze and move mail",
  "mail:draft": "Write and change drafts and templates",
  "mail:send": "Send mail (each send asks you unless you allow it)",
  "mail:delete": "Delete mail forever (asks every time)",
  "calendar:read": "See calendars and events",
  "calendar:availability": "See free and busy time, save availability",
  "calendar:write": "Create and change events",
  "calendar:invite": "Invite people to events (asks you)",
  "calendar:respond": "Answer invitations (asks you)",
  "calendar:cancel": "Cancel and delete events",
  "contacts:read": "See contacts",
  "contacts:write": "Change contacts (blocking asks you)",
  "rules:read": "See AI rules",
  "rules:write": "Change AI rules (asks you)",
  "profiles:read": "See profiles",
  "profiles:write": "Change profiles",
  "jobs:read": "See the job tracker (full edition)",
  "jobs:write": "Change the job tracker (full edition)"
};

const ACCESS_TOKEN_SECONDS = 3600;
const REFRESH_TOKEN_DAYS = 30;
const CODE_MS = 5 * 6e4;
const CONSENT_MS = 10 * 6e4;
export const PERSONAL_TOKEN_DAYS = 90;
const TOUCH_MS = 6e4;
/** A registration the user never allowed is dropped after this long. */
const UNUSED_REGISTRATION_MS = 7 * 864e5;
const LOOPBACK_NAMES = new Set(["127.0.0.1", "localhost", "[::1]"]);

export const hashToken = (token) => createHash("sha256").update(token).digest("hex");
const newToken = (prefix) => `${prefix}_${randomBytes(32).toString("base64url")}`;

/**
 * Agent clients, their grants and their tokens. Tokens are kept only as SHA-256 hashes; an OAuth
 * client's secret, when it has one, is kept encrypted with the app's keychain-backed vault.
 */
export class AgentAuth {
  constructor({ db, vault, onConsent, resourceUrl }) {
    this.db = db;
    this.vault = vault;
    this.onConsent = onConsent;
    this.resourceUrl = resourceUrl;
    this.consents = new Map();
    this.codes = new Map();
    this.touched = new Map();
    this.revokeListeners = new Set();
  }

  /** Calls `listener(clientId)` whenever a client is revoked. Returns the function that stops it. */
  onRevoke(listener) {
    this.revokeListeners.add(listener);
    return () => this.revokeListeners.delete(listener);
  }

  // Clients

  readClient(id) {
    const row = this.db.prepare("SELECT payload FROM agent_clients WHERE id = ?").get(id);
    return row ? JSON.parse(row.payload) : null;
  }

  writeClient(client) {
    this.db.prepare("INSERT INTO agent_clients (id, payload) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET payload = excluded.payload").run(client.id, JSON.stringify(client));
    return client;
  }

  listClients() {
    return this.db.prepare("SELECT payload FROM agent_clients").all().map((r) => JSON.parse(r.payload)).filter((c) => c.status !== "registered").sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }

  updateClient(id, edit) {
    const client = this.readClient(id);
    if (!client || client.status === "revoked") throw new Error("That client isn’t connected.");
    const next = { ...client };
    if (typeof edit.name === "string" && edit.name.trim()) next.name = edit.name.trim().slice(0, 80);
    if (Array.isArray(edit.scopes)) next.scopes = edit.scopes.filter((s) => SCOPES.includes(s));
    if (Array.isArray(edit.accountIds)) next.accountIds = [...new Set(edit.accountIds.filter((a) => typeof a === "string"))];
    if (edit.policy && typeof edit.policy === "object") {
      const autoSend = ["off", "own_accounts", "domains"].includes(edit.policy.autoSend) ? edit.policy.autoSend : "off";
      const domains = Array.isArray(edit.policy.domains) ? edit.policy.domains.map((d) => String(d).trim().toLowerCase().replace(/^@/, "")).filter((d) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)) : [];
      next.policy = { autoSend, domains };
    }
    if (Array.isArray(edit.attachmentFolders)) next.attachmentFolders = edit.attachmentFolders.filter((f) => typeof f === "string" && f.startsWith("/"));
    return this.writeClient(next);
  }

  revokeClient(id) {
    const client = this.readClient(id);
    if (!client) return false;
    this.db.prepare("DELETE FROM agent_tokens WHERE client_id = ?").run(id);
    this.writeClient({ ...client, status: "revoked", revokedAt: new Date().toISOString() });
    for (const listener of this.revokeListeners) listener(id);
    return true;
  }

  touch(client) {
    const last = this.touched.get(client.id) ?? 0;
    if (Date.now() - last < TOUCH_MS) return;
    this.touched.set(client.id, Date.now());
    const fresh = this.readClient(client.id);
    if (fresh) this.writeClient({ ...fresh, lastUsedAt: new Date().toISOString() });
  }

  /** Drops registrations the user never allowed, once they are a week old. */
  pruneRegistrations(now = Date.now()) {
    const cut = new Date(now - UNUSED_REGISTRATION_MS).toISOString();
    const stale = this.db.prepare("SELECT id, payload FROM agent_clients").all().filter((r) => {
      const client = JSON.parse(r.payload);
      return client.status === "registered" && String(client.createdAt) < cut;
    });
    for (const { id } of stale) this.db.prepare("DELETE FROM agent_clients WHERE id = ?").run(id);
  }

  // Tokens. A token carries no scopes of its own: the client's current scopes rule every call, so
  // an edit in Settings reaches every token the client holds at once.

  issue(clientId, kind, resource, seconds) {
    const token = newToken(kind === "refresh" ? "bhr" : kind === "personal" ? "bhp" : "bha");
    this.db.prepare("INSERT INTO agent_tokens (hash, client_id, kind, scopes, resource, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      hashToken(token),
      clientId,
      kind,
      "null",
      resource ?? null,
      Date.now() + seconds * 1e3,
      new Date().toISOString()
    );
    return token;
  }

  /** The client and grant behind a bearer token, or a reason it is refused. */
  authenticate(token) {
    if (typeof token !== "string" || !token) return { error: "missing" };
    const row = this.db.prepare("SELECT * FROM agent_tokens WHERE hash = ?").get(hashToken(token));
    if (!row || row.kind === "refresh") return { error: "unknown" };
    if (row.expires_at <= Date.now()) return { error: "expired" };
    if (row.resource && !this.isOurResource(row.resource)) return { error: "audience" };
    const client = this.readClient(row.client_id);
    if (!client || client.status !== "active") return { error: "revoked" };
    return { client, scopes: client.scopes, expiresAt: Math.floor(row.expires_at / 1e3), resource: row.resource };
  }

  /** Tokens are bound to this server's MCP endpoint: its own port, by any loopback name, path /mcp. */
  isOurResource(resource) {
    try {
      const url = new URL(resource);
      const ours = new URL(this.resourceUrl());
      return url.protocol === "http:" && LOOPBACK_NAMES.has(url.hostname) && url.port === ours.port && url.pathname.replace(/\/$/, "") === "/mcp";
    } catch {
      return false;
    }
  }

  createPersonalToken({ name, scopes, accountIds, days }) {
    const wanted = Number(days ?? PERSONAL_TOKEN_DAYS);
    if (!Number.isFinite(wanted)) throw new Error("A token lasts a number of days, from 1 to 365.");
    const lifetime = Math.min(Math.max(wanted, 1), 365);
    const client = this.writeClient({
      id: `agc-${randomUUID()}`,
      name: String(name || "Agent").trim().slice(0, 80),
      kind: "token",
      status: "active",
      scopes: (scopes ?? DEFAULT_SCOPES).filter((s) => SCOPES.includes(s)),
      accountIds: [...new Set(accountIds ?? [])],
      policy: { autoSend: "off", domains: [] },
      createdAt: new Date().toISOString(),
      lastUsedAt: null
    });
    const token = this.issue(client.id, "personal", null, lifetime * 86400);
    return { client, token, expiresAt: new Date(Date.now() + lifetime * 864e5).toISOString() };
  }

  // OAuth consent: asked in the app window, never in a browser login.

  /** Forgets consents and codes past their time. Runs whenever either is used. */
  sweep(now = Date.now()) {
    for (const [id, consent] of this.consents) if (consent.expiresAt < now) this.consents.delete(id);
    for (const [code, grant] of this.codes) if (grant.expiresAt < now) this.codes.delete(code);
  }

  pendingConsents() {
    this.sweep();
    const now = Date.now();
    return [...this.consents.values()].filter((c) => c.status === "pending" && c.expiresAt > now).map(publicConsent);
  }

  /** What the waiting page polls. Once it has the redirect, the consent is done and forgotten. */
  consentStatus(id) {
    this.sweep();
    const consent = this.consents.get(id);
    if (!consent) return { status: "expired" };
    if (consent.redirect) this.consents.delete(id);
    return { status: consent.status, ...consent.redirect ? { redirect: consent.redirect } : {} };
  }

  /** The user's answer from the consent screen: the scopes and accounts they ticked. */
  decideConsent(id, { approve, scopes, accountIds, name }) {
    this.sweep();
    const consent = this.consents.get(id);
    if (!consent || consent.status !== "pending" || consent.expiresAt < Date.now()) throw new Error("That request has expired. Connect the agent again.");
    const redirect = new URL(consent.redirectUri);
    if (consent.state !== void 0) redirect.searchParams.set("state", consent.state);
    if (!approve) {
      consent.status = "denied";
      redirect.searchParams.set("error", "access_denied");
      redirect.searchParams.set("error_description", "The user said no in Blackhole Email.");
      consent.redirect = redirect.href;
      return;
    }
    const granted = (scopes ?? consent.scopes).filter((s) => SCOPES.includes(s));
    const registered = this.readClient(consent.clientId);
    this.writeClient({
      ...registered,
      name: String(name || registered.name).slice(0, 80),
      status: "active",
      scopes: granted,
      accountIds: [...new Set(accountIds ?? [])],
      policy: registered.policy ?? { autoSend: "off", domains: [] },
      lastUsedAt: null
    });
    const code = randomBytes(24).toString("base64url");
    this.codes.set(code, {
      clientId: consent.clientId,
      codeChallenge: consent.codeChallenge,
      redirectUri: consent.redirectUri,
      resource: consent.resource,
      expiresAt: Date.now() + CODE_MS
    });
    redirect.searchParams.set("code", code);
    consent.status = "approved";
    consent.redirect = redirect.href;
  }

  /** The SDK's OAuthServerProvider, backed by this store. */
  provider() {
    const auth = this;
    return {
      clientsStore: {
        async getClient(clientId) {
          const client = auth.readClient(clientId);
          if (!client || client.status === "revoked" || !client.registration) return void 0;
          const secret = client.secretCipher ? (await auth.vault.decrypt(client.secretCipher)).value : void 0;
          return { ...client.registration, client_id: client.id, ...secret ? { client_secret: secret } : {} };
        },
        async registerClient(metadata) {
          auth.pruneRegistrations();
          const { client_secret, ...registration } = metadata;
          const id = registration.client_id ?? `agc-${randomUUID()}`;
          auth.writeClient({
            id,
            name: String(registration.client_name || "AI agent").slice(0, 80),
            kind: "oauth",
            status: "registered",
            scopes: [],
            accountIds: [],
            policy: { autoSend: "off", domains: [] },
            registration: { ...registration, client_id: id },
            secretCipher: client_secret ? await auth.vault.encrypt(client_secret) : null,
            createdAt: new Date().toISOString(),
            lastUsedAt: null
          });
          return { ...registration, client_id: id, ...client_secret ? { client_secret } : {} };
        }
      },
      async authorize(client, params, res) {
        auth.sweep();
        const request = {
          scopes: (params.scopes?.length ? params.scopes : DEFAULT_SCOPES).filter((s) => SCOPES.includes(s)),
          redirectUri: params.redirectUri,
          codeChallenge: params.codeChallenge,
          state: params.state,
          resource: params.resource?.href ?? auth.resourceUrl()
        };
        // The agent asked again before the user answered: the card already waiting answers the
        // newest request, with no second card, notification or window focus.
        const waiting = [...auth.consents.values()].find((c) => c.clientId === client.client_id && c.status === "pending");
        if (waiting) {
          Object.assign(waiting, request);
          res.status(200).type("html").send(waitingPage(waiting));
          return;
        }
        const consent = {
          id: randomUUID(),
          clientId: client.client_id,
          clientName: client.client_name || "AI agent",
          ...request,
          status: "pending",
          createdAt: Date.now(),
          expiresAt: Date.now() + CONSENT_MS
        };
        auth.consents.set(consent.id, consent);
        auth.onConsent?.(publicConsent(consent));
        res.status(200).type("html").send(waitingPage(consent));
      },
      async challengeForAuthorizationCode(client, code) {
        auth.sweep();
        const grant = auth.codes.get(code);
        if (!grant || grant.clientId !== client.client_id || grant.expiresAt < Date.now()) throw new InvalidGrantError("The code is not valid.");
        return grant.codeChallenge;
      },
      async exchangeAuthorizationCode(client, code, _verifier, redirectUri, resource) {
        const grant = auth.codes.get(code);
        auth.codes.delete(code);
        if (!grant || grant.clientId !== client.client_id || grant.expiresAt < Date.now()) throw new InvalidGrantError("The code is not valid.");
        if (redirectUri && redirectUri !== grant.redirectUri) throw new InvalidGrantError("The redirect URI doesn’t match.");
        const audience = resource?.href ?? grant.resource;
        if (!auth.isOurResource(grant.resource) || !auth.isOurResource(audience)) throw new InvalidGrantError("Tokens can only be issued for this app’s MCP endpoint.");
        return auth.tokenPair(client.client_id, audience);
      },
      async exchangeRefreshToken(client, refreshToken, _scopes, resource) {
        const row = auth.db.prepare("SELECT * FROM agent_tokens WHERE hash = ? AND kind = 'refresh'").get(hashToken(refreshToken));
        if (!row || row.client_id !== client.client_id || row.expires_at <= Date.now()) throw new InvalidGrantError("The refresh token is not valid.");
        const current = auth.readClient(client.client_id);
        if (!current || current.status !== "active") throw new InvalidGrantError("This client was disconnected.");
        // The grant stays bound to the endpoint it was issued for: after a port change the agent
        // connects again.
        if (!auth.isOurResource(row.resource)) throw new InvalidGrantError("This refresh token is for another port. Connect the agent again.");
        const audience = resource?.href ?? row.resource;
        if (!auth.isOurResource(audience)) throw new InvalidGrantError("Tokens can only be issued for this app’s MCP endpoint.");
        auth.db.prepare("DELETE FROM agent_tokens WHERE hash = ?").run(row.hash);
        return auth.tokenPair(client.client_id, audience);
      },
      async verifyAccessToken(token) {
        const found = auth.authenticate(token);
        if (found.error) throw new InvalidTokenError(found.error === "expired" ? "The token has expired." : "The token is not valid.");
        return {
          token,
          clientId: found.client.id,
          scopes: found.scopes,
          expiresAt: found.expiresAt,
          ...found.resource ? { resource: new URL(found.resource) } : {},
          extra: { client: found.client }
        };
      },
      async revokeToken(client, request) {
        auth.db.prepare("DELETE FROM agent_tokens WHERE hash = ? AND client_id = ?").run(hashToken(request.token), client.client_id);
      }
    };
  }

  /** A refresh asking for fewer scopes still gets the client's own: the reply's `scope` says which. */
  tokenPair(clientId, resource) {
    return {
      access_token: this.issue(clientId, "access", resource, ACCESS_TOKEN_SECONDS),
      token_type: "bearer",
      expires_in: ACCESS_TOKEN_SECONDS,
      refresh_token: this.issue(clientId, "refresh", resource, REFRESH_TOKEN_DAYS * 86400),
      scope: this.readClient(clientId).scopes.join(" ")
    };
  }
}

function publicConsent(consent) {
  let returnsTo = null;
  try {
    returnsTo = new URL(consent.redirectUri).host;
  } catch {
    returnsTo = null;
  }
  return { id: consent.id, clientId: consent.clientId, clientName: consent.clientName, returnsTo, scopes: consent.scopes, createdAt: consent.createdAt, expiresAt: consent.expiresAt };
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function waitingPage(consent) {
  return `<!doctype html><html><head><meta charset="utf-8"><title>Blackhole Email</title>
<style>body{font:15px -apple-system,system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 1rem;color:#222}h1{font-size:1.25rem}p{color:#555}</style></head>
<body><h1>Approve “${escapeHtml(consent.clientName)}” in Blackhole Email</h1>
<p id="s">Switch to the Blackhole Email window, choose what this agent may do, and click Allow. This page continues by itself.</p>
<script>
const id=${JSON.stringify(consent.id)};
async function poll(){try{const r=await fetch('/oauth/consent/'+encodeURIComponent(id));const j=await r.json();
if(j.redirect){location.replace(j.redirect);return}
if(j.status==='expired'){document.getElementById('s').textContent='This request expired. Connect the agent again.';return}}catch(e){}
setTimeout(poll,1000)}poll();
</script></body></html>`;
}
