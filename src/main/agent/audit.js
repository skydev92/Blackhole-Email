/**
 * Every tool call an agent makes: when, which client, which tool and scope, the ids it touched,
 * how it ended, and the approval it used. Never bodies, addresses typed by the agent, or secrets.
 */
export class AuditLog {
  constructor(db) {
    this.db = db;
  }

  record({ clientId, tool, scope, targets, result, approvalId }) {
    this.db.prepare("INSERT INTO agent_audit (at, client_id, tool, scope, targets, result, approval_id) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      new Date().toISOString(),
      clientId,
      tool,
      scope ?? null,
      JSON.stringify([...new Set(targets ?? [])].slice(0, 200)),
      result,
      approvalId ?? null
    );
  }

  list({ clientId, tool, result, since, limit = 200, before } = {}) {
    const where = [];
    const params = [];
    const add = (clause, ...values) => {
      where.push(clause);
      params.push(...values);
    };
    if (clientId) add("client_id = ?", clientId);
    if (tool) add("tool LIKE ?", `%${tool}%`);
    if (result === "error") add("result <> 'ok'");
    else if (result) add("result = ?", result);
    if (since) add("at >= ?", since);
    if (before) add("seq < ?", before);
    const sql = `SELECT * FROM agent_audit ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY seq DESC LIMIT ?`;
    return this.db.prepare(sql).all(...params, Math.min(limit, 5000)).map((r) => ({
      seq: r.seq,
      at: r.at,
      clientId: r.client_id,
      tool: r.tool,
      scope: r.scope,
      targets: JSON.parse(r.targets),
      result: r.result,
      approvalId: r.approval_id
    }));
  }

  /** The whole log as JSON Lines, oldest first, for the Settings export. */
  exportLines() {
    return this.db.prepare("SELECT * FROM agent_audit ORDER BY seq ASC").all().map((r) => JSON.stringify({ ...r, targets: JSON.parse(r.targets) })).join("\n");
  }
}
