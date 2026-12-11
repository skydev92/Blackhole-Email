import { eventBriefBasis, isKnown, keepFrom, parse, sharedNoteId } from "../ai-ids.js";

function fill(db) {
  const known = isKnown(db, "event-note");
  const since = keepFrom();
  const keep = db.prepare("INSERT OR IGNORE INTO ai_shared_notes (id, payload) VALUES (?, ?)");
  const written = db.prepare(
    `SELECT e.payload AS event, b.basis AS basis, json_extract(b.payload, '$.text') AS text, json_extract(b.payload, '$.writtenBy') AS writtenBy
       FROM event_briefs b JOIN calendar_events e ON e.id = b.event_id
       WHERE json_extract(b.payload, '$.by') = 'ai' AND json_extract(b.payload, '$.error') IS NULL
         AND json_extract(b.payload, '$.writing') IS NULL AND json_extract(b.payload, '$.writtenBy') IS NOT NULL`
  );
  for (const row of written.all()) {
    const event = parse(row.event);
    const id = event && event.endAt >= since && row.basis === eventBriefBasis(event) && sharedNoteId(db, event);
    if (id && !known(id)) keep.run(id, JSON.stringify({ text: row.text, writtenBy: row.writtenBy, at: event.endAt }));
  }
}

export default {
  kind: "event-note",
  version: 1,
  sources: [{ table: "ai_shared_notes", id: (row) => `${row}.id`, columns: ["payload"] }],
  fill,
  ids: (db) => db.prepare("SELECT id FROM ai_shared_notes").all().map((row) => row.id),
  read: (db, id) => {
    const row = db.prepare("SELECT payload FROM ai_shared_notes WHERE id = ?").get(id);
    return row ? parse(row.payload) : null;
  },
  apply: (db, id, fields) => void db.prepare("INSERT INTO ai_shared_notes (id, payload) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET payload = excluded.payload").run(id, JSON.stringify(fields)),
  remove: (db, id) => void db.prepare("DELETE FROM ai_shared_notes WHERE id = ?").run(id),
  merge: (_local, remote) => remote.fields
};
