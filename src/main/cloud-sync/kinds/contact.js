import { payloadKind } from "../payload-kind.js";

const category = (row) => `CASE WHEN json_valid(${row}.payload) THEN json_extract(${row}.payload, '$.category') END`;
const priority = (row) => `CASE WHEN json_valid(${row}.payload) THEN json_extract(${row}.payload, '$.isPriority') END`;

export default payloadKind({
  kind: "contact",
  table: "contacts",
  key: "email",
  absent: undefined,
  sources: [
    {
      table: "contacts",
      id: (row) => `${row}.email`,
      when: (row) => `${category(row)} IS NOT NULL`,
      changed: (before, after) => `${category(before)} IS NOT ${category(after)} OR ${priority(before)} IS NOT ${priority(after)}`
    }
  ],
  eligible: (contact) => typeof contact.category === "string",
  out: (contact) => ({ category: contact.category, isPriority: contact.isPriority === true }),
  into: (fields, existing) => (existing ? { ...existing, category: fields.category, isPriority: fields.isPriority === true } : false),
  write: (db, id, payload) => void db.prepare("INSERT OR REPLACE INTO contacts (email, domain, last_interaction_at, payload) VALUES (?, ?, ?, ?)").run(id, payload.domain, payload.lastInteractionAt, JSON.stringify(payload)),
  remove: () => {}
});
