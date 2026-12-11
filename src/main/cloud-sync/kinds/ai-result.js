import { isKnown, keepFrom, parse, sortedMail } from "../ai-ids.js";

const CATEGORIES = new Set(["priority", "people", "notifications", "newsletters"]);

function fill(db) {
  const ruleOf = new Map(
    db.prepare("SELECT payload FROM automation_rules").all().map((row) => parse(row.payload)).filter((rule) => rule?.enabled && rule.triggerSummary?.trim()).map((rule) => [rule.name, rule])
  );
  const contact = db.prepare("SELECT json_extract(payload, '$.category') AS category, json_extract(payload, '$.isPriority') AS priority FROM contacts WHERE email = ?");
  const keep = db.prepare("INSERT OR IGNORE INTO ai_shared_results (id, payload) VALUES (?, ?)");
  const known = isKnown(db, "ai-result");
  const since = keepFrom();
  for (const row of sortedMail(db)) {
    const { id, sentAt: at } = row;
    if (at < since || known(id)) continue;
    if (row.skipped) {
      keep.run(id, JSON.stringify({ category: null, ruleCategory: null, rules: [], priority: false, mute: false, skipped: true, at }));
      continue;
    }
    const owner = contact.get(row.sender);
    const yours = row.chosen || owner?.category || owner?.priority;
    const rules = (parse(row.labels) ?? []).filter((label) => ruleOf.has(label)).map((label) => ({ id: ruleOf.get(label).id, name: label }));
    keep.run(
      id,
      JSON.stringify({ category: !yours && CATEGORIES.has(row.category) ? row.category : null, ruleCategory: null, rules, priority: Boolean(row.priority) && rules.length > 0, mute: Boolean(row.muted) && rules.length > 0, skipped: false, at })
    );
  }
}

export default {
  kind: "ai-result",
  version: 1,
  sources: [{ table: "ai_shared_results", id: (row) => `${row}.id`, columns: ["payload"] }],
  fill,
  ids: (db) => db.prepare("SELECT id FROM ai_shared_results").all().map((row) => row.id),
  read: (db, id) => {
    const row = db.prepare("SELECT payload FROM ai_shared_results WHERE id = ?").get(id);
    return row ? parse(row.payload) : null;
  },
  apply: (db, id, fields) =>
    void db
      .prepare(
        `INSERT INTO ai_shared_results (id, payload) VALUES (?, ?)
           ON CONFLICT (id) DO UPDATE SET was = CASE WHEN was IS NOT NULL THEN was WHEN payload <> excluded.payload THEN mine END, mine = NULL, payload = excluded.payload`
      )
      .run(id, JSON.stringify(fields)),
  remove: (db, id) => void db.prepare("DELETE FROM ai_shared_results WHERE id = ?").run(id),
  merge: (_local, remote) => remote.fields
};
