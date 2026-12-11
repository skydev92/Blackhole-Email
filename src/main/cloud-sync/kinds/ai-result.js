import { sharedMessageId } from "../ai-once.js";

const CATEGORIES = new Set(["priority", "people", "notifications", "newsletters"]);
const TRIAGE_MESSAGE = "json_extract(t.payload, '$.aiTriage.messageId')";

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

function backfill(db) {
  const accounts = new Map(db.prepare("SELECT id, payload FROM accounts").all().map((row) => [row.id, parse(row.payload)]));
  const ruleOf = new Map(
    db.prepare("SELECT payload FROM automation_rules").all().map((row) => parse(row.payload)).filter((rule) => rule?.enabled && rule.triggerSummary?.trim()).map((rule) => [rule.name, rule])
  );
  const contact = db.prepare("SELECT json_extract(payload, '$.category') AS category, json_extract(payload, '$.isPriority') AS priority FROM contacts WHERE email = ?");
  const keep = db.prepare("INSERT OR IGNORE INTO ai_shared_results (id, payload) VALUES (?, ?)");
  const sorted = db.prepare(
    `SELECT t.account_id AS account, json_extract(t.payload, '$.aiTriage.messageId') AS message, json_extract(t.payload, '$.aiTriage.skipped') AS skipped,
        json_extract(t.payload, '$.smartCategory') AS category, json_extract(t.payload, '$.categoryChosen') AS chosen, json_extract(t.payload, '$.labels') AS labels,
        json_extract(t.payload, '$.isPriority') AS priority, json_extract(t.payload, '$.isMuted') AS muted, lower(json_extract(t.payload, '$.senderEmail')) AS sender,
        CASE WHEN ${TRIAGE_MESSAGE} LIKE 'gm-msg-%' OR ${TRIAGE_MESSAGE} LIKE 'ms-msg-%' THEN NULL
          ELSE (SELECT json_extract(m.value, '$.rfcMessageId') FROM json_each(t.payload, '$.messages') m WHERE json_extract(m.value, '$.id') = ${TRIAGE_MESSAGE}) END AS rfc
      FROM threads t WHERE ${TRIAGE_MESSAGE} IS NOT NULL`
  );
  for (const row of sorted.all()) {
    const id = sharedMessageId(accounts.get(row.account), { id: row.message, rfcMessageId: row.rfc });
    if (!id) continue;
    if (row.skipped) {
      keep.run(id, JSON.stringify({ category: null, ruleCategory: null, rules: [], priority: false, mute: false, skipped: true }));
      continue;
    }
    const owner = contact.get(row.sender);
    const yours = row.chosen || owner?.category || owner?.priority;
    const rules = (parse(row.labels) ?? []).filter((label) => ruleOf.has(label)).map((label) => ({ id: ruleOf.get(label).id, name: label }));
    keep.run(
      id,
      JSON.stringify({ category: !yours && CATEGORIES.has(row.category) ? row.category : null, ruleCategory: null, rules, priority: Boolean(row.priority) && rules.length > 0, mute: Boolean(row.muted) && rules.length > 0, skipped: false })
    );
  }
}

export default {
  kind: "ai-result",
  version: 1,
  sources: [{ table: "ai_shared_results", id: (row) => `${row}.id`, columns: ["payload"] }],
  ids: (db) => {
    backfill(db);
    return db.prepare("SELECT id FROM ai_shared_results").all().map((row) => row.id);
  },
  read: (db, id) => {
    const row = db.prepare("SELECT payload FROM ai_shared_results WHERE id = ?").get(id);
    return row ? parse(row.payload) : null;
  },
  apply: (db, id, fields) =>
    void db
      .prepare(
        `INSERT INTO ai_shared_results (id, payload) VALUES (?, ?)
           ON CONFLICT (id) DO UPDATE SET was = CASE WHEN was IS NOT NULL THEN was WHEN payload <> excluded.payload THEN payload END, payload = excluded.payload`
      )
      .run(id, JSON.stringify(fields)),
  remove: (db, id) => void db.prepare("DELETE FROM ai_shared_results WHERE id = ?").run(id),
  merge: (_local, remote) => remote.fields
};
