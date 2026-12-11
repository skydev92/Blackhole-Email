import { isKnown, keepFrom, parse, sharedMessageId } from "../ai-ids.js";

function fill(db) {
  const known = isKnown(db, "ai-brief");
  const since = keepFrom();
  const accounts = new Map(db.prepare("SELECT id, payload FROM accounts").all().map((row) => [row.id, parse(row.payload)]));
  const keep = db.prepare("INSERT OR IGNORE INTO ai_shared_briefs (id, payload) VALUES (?, ?)");
  const briefed = db.prepare(
    `SELECT account_id AS account, payload FROM threads
       WHERE json_extract(payload, '$.aiBrief.forMessageId') IS NOT NULL
         AND json_extract(payload, '$.aiBrief.forMessageId') = json_extract(payload, '$.messages[#-1].id')`
  );
  for (const row of briefed.all()) {
    const thread = parse(row.payload);
    const latest = thread?.messages?.at(-1);
    const id = sharedMessageId(accounts.get(row.account), latest);
    if (!id || !thread.aiBrief || latest.sentAt < since || known(id)) continue;
    const { forMessageId: _for, ...brief } = thread.aiBrief;
    keep.run(id, JSON.stringify({ ...brief, sentAt: latest.sentAt, at: latest.sentAt }));
  }
}

export default {
  kind: "ai-brief",
  version: 1,
  sources: [{ table: "ai_shared_briefs", id: (row) => `${row}.id`, columns: ["payload"] }],
  fill,
  ids: (db) => db.prepare("SELECT id FROM ai_shared_briefs").all().map((row) => row.id),
  read: (db, id) => {
    const row = db.prepare("SELECT payload FROM ai_shared_briefs WHERE id = ?").get(id);
    return row ? parse(row.payload) : null;
  },
  apply: (db, id, fields) =>
    void db
      .prepare("INSERT INTO ai_shared_briefs (id, payload, waiting) VALUES (?, ?, 1) ON CONFLICT (id) DO UPDATE SET payload = excluded.payload, waiting = 1")
      .run(id, JSON.stringify(fields)),
  remove: (db, id) => void db.prepare("DELETE FROM ai_shared_briefs WHERE id = ?").run(id),
  merge: (local, remote) => ((local.fields.fresh ?? "") > (remote.fields.fresh ?? "") ? local.fields : remote.fields)
};
