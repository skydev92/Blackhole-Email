import { randomUUID } from "node:crypto";
import { AgentError, hashOf } from "./schemas.js";

export const APPROVAL_MS = 15 * 6e4;

/** The arguments an approval is bound to: everything but the approval id and idempotency key. */
export function approvalArgsHash(tool, args) {
  const { approvalId: _a, idempotencyKey: _k, ...rest } = args ?? {};
  return hashOf({ tool, args: rest });
}

/**
 * Requests for the user to approve what an agent wants to do. The tool records one and returns
 * approval_required at once; only the app's own window or notification can approve it. An
 * approval is good for 15 minutes, for the same client, tool and arguments, and for the content
 * the user saw (its fingerprint). A call holds it while it runs, and spends it only on success.
 */
export class Approvals {
  constructor({ db, onChange }) {
    this.db = db;
    this.onChange = onChange;
    /** Approvals a running call holds, so a second call can't use one at the same time. */
    this.held = new Set();
  }

  row(id) {
    return this.db.prepare("SELECT * FROM agent_approvals WHERE id = ?").get(id);
  }

  present(row) {
    if (!row) return null;
    const payload = JSON.parse(row.payload);
    const expired = row.status === "pending" || row.status === "approved" ? Date.parse(row.expires_at) < Date.now() : false;
    return {
      id: row.id,
      // Withdrawn because what it covered changed: it counts for nothing, as if it had expired.
      status: expired || row.status === "withdrawn" ? "expired" : row.status,
      ...row.status === "withdrawn" ? { withdrawn: payload.withdrawn } : {},
      tool: row.tool,
      clientId: row.client_id,
      clientName: payload.clientName,
      summary: payload.summary,
      details: payload.details,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
      decidedAt: payload.decidedAt ?? null
    };
  }

  request({ client, tool, args, summary, details, fingerprint }) {
    const id = `apr-${randomUUID()}`;
    const now = Date.now();
    this.db.prepare("INSERT INTO agent_approvals (id, client_id, tool, args_hash, payload, status, created_at, expires_at) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)").run(
      id,
      client.id,
      tool,
      approvalArgsHash(tool, args),
      JSON.stringify({ clientName: client.name, summary, details, fingerprint: fingerprint ?? null }),
      new Date(now).toISOString(),
      new Date(now + APPROVAL_MS).toISOString()
    );
    const approval = this.get(id);
    this.onChange?.(approval, "requested");
    return approval;
  }

  get(id, clientId) {
    const row = this.row(id);
    if (!row || (clientId && row.client_id !== clientId)) return null;
    return this.present(row);
  }

  pending() {
    return this.db.prepare("SELECT * FROM agent_approvals WHERE status = 'pending' AND expires_at > ? ORDER BY created_at ASC").all(new Date().toISOString()).map((r) => this.present(r));
  }

  recent(limit = 50) {
    return this.db.prepare("SELECT * FROM agent_approvals ORDER BY created_at DESC LIMIT ?").all(limit).map((r) => this.present(r));
  }

  /** The user's answer, from the app's approval panel or notification. */
  decide(id, approve) {
    const current = this.get(id);
    if (!current || current.status !== "pending") throw new Error("That request is no longer waiting for an answer.");
    const row = this.row(id);
    const payload = { ...JSON.parse(row.payload), decidedAt: new Date().toISOString() };
    this.db.prepare("UPDATE agent_approvals SET status = ?, payload = ? WHERE id = ?").run(approve ? "approved" : "denied", JSON.stringify(payload), id);
    const decided = this.get(id);
    this.onChange?.(decided, "decided");
    return decided;
  }

  /**
   * Holds an approval for this call while it runs. Throws the error the agent should see when it
   * can't be used: made for something else, still pending, denied, expired, used or in use. When
   * the content it covered changed since (another fingerprint), withdraws it and returns null, so
   * the caller asks the user again.
   */
  hold({ approvalId, client, tool, args, fingerprint }) {
    const row = this.row(approvalId);
    if (!row || row.client_id !== client.id) throw new AgentError("not_found", "That approval wasn’t found for this client.");
    const approval = this.present(row);
    if (row.tool !== tool || row.args_hash !== approvalArgsHash(tool, args)) {
      throw new AgentError("invalid_input", "That approval was for a different action. Ask again with exactly the same arguments.");
    }
    if (approval.status === "pending") throw new AgentError("approval_required", "The user hasn’t answered yet. Check again with approvals_get.", { approvalId });
    if (approval.status === "denied") throw new AgentError("approval_denied", "The user said no. Don’t try again unless they ask you to.", { approvalId });
    if (approval.status === "expired") throw new AgentError("approval_denied", "That approval expired. Ask again if the user still wants this.", { approvalId, expired: true });
    if (approval.status === "used" || this.held.has(approvalId)) throw new AgentError("approval_denied", "That approval was already used. Each approval covers one action.", { approvalId, used: true });
    if ((JSON.parse(row.payload).fingerprint ?? null) !== (fingerprint ?? null)) {
      this.withdraw(approvalId, "What it covered changed after the user approved it.");
      return null;
    }
    this.held.add(approvalId);
    return approval;
  }

  /** Lets go of a held approval: spent when its call succeeded, usable again when it failed. */
  release(approvalId, { spent }) {
    this.held.delete(approvalId);
    if (spent) this.db.prepare("UPDATE agent_approvals SET status = 'used' WHERE id = ? AND status = 'approved'").run(approvalId);
  }

  withdraw(approvalId, reason) {
    const payload = { ...JSON.parse(this.row(approvalId).payload), withdrawn: reason };
    this.db.prepare("UPDATE agent_approvals SET status = 'withdrawn', payload = ? WHERE id = ?").run(JSON.stringify(payload), approvalId);
    this.onChange?.(this.get(approvalId), "decided");
  }
}

const ADDRESS = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[^\s@<>(),;:"]+$/;

export function parseAddresses(raw) {
  const list = (Array.isArray(raw) ? raw : String(raw ?? "").split(",")).map((s) => String(s).trim()).filter(Boolean);
  const bare = list.map((s) => /<([^>]+)>\s*$/.exec(s)?.[1]?.trim() ?? s);
  const bad = bare.filter((a) => !ADDRESS.test(a));
  if (bad.length) throw new AgentError("invalid_input", `These aren’t email addresses: ${bad.slice(0, 5).join(", ")}`);
  return bare;
}

/**
 * Whether the client's send policy lets this mail go without asking: off by default; or only to
 * the user's own accounts; or only to the listed domains.
 */
export function sendAllowedByPolicy(client, recipients, ownAddresses) {
  const policy = client.policy ?? { autoSend: "off" };
  if (!recipients.length) return false;
  if (policy.autoSend === "own_accounts") {
    const own = new Set(ownAddresses.map((a) => a.toLowerCase()));
    return recipients.every((r) => own.has(r.toLowerCase()));
  }
  if (policy.autoSend === "domains") {
    const domains = new Set((policy.domains ?? []).map((d) => d.toLowerCase()));
    return domains.size > 0 && recipients.every((r) => domains.has(r.split("@").pop().toLowerCase()));
  }
  return false;
}
