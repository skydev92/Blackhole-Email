const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export default {
  kind: "event-note",
  version: 1,
  sources: [{ table: "ai_shared_notes", id: (row) => `${row}.id`, columns: ["payload"] }],
  ids: (db) => {
    db.exec(
      `INSERT OR IGNORE INTO ai_shared_notes (id, payload)
         SELECT basis, json_object('text', json_extract(payload, '$.text'), 'writtenBy', json_extract(payload, '$.writtenBy')) FROM event_briefs
         WHERE basis <> '' AND json_extract(payload, '$.by') = 'ai' AND json_extract(payload, '$.error') IS NULL
           AND json_extract(payload, '$.writing') IS NULL AND json_extract(payload, '$.writtenBy') IS NOT NULL`
    );
    return db.prepare("SELECT id FROM ai_shared_notes").all().map((row) => row.id);
  },
  read: (db, id) => {
    const row = db.prepare("SELECT payload FROM ai_shared_notes WHERE id = ?").get(id);
    return row ? parse(row.payload) : null;
  },
  apply: (db, id, fields) => void db.prepare("INSERT INTO ai_shared_notes (id, payload) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET payload = excluded.payload").run(id, JSON.stringify(fields)),
  remove: (db, id) => void db.prepare("DELETE FROM ai_shared_notes WHERE id = ?").run(id),
  merge: (_local, remote) => remote.fields
};
