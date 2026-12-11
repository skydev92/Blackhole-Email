import { payloadKind } from "../payload-kind.js";

export default payloadKind({
  kind: "template",
  table: "templates",
  key: "id",
  sources: [{ table: "templates", id: (row) => `${row}.id` }],
  out: (payload) => payload,
  into: (fields) => fields,
  write: (db, id, payload) => void db.prepare("INSERT OR REPLACE INTO templates (id, updated_at, payload) VALUES (?, ?, ?)").run(id, payload.updatedAt ?? new Date().toISOString(), JSON.stringify(payload))
});
