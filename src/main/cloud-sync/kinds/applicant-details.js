import { accountOfEmail, emailOfAccount } from "../accounts.js";
import { onlyKeys, payloadKind, withoutKeys } from "../payload-kind.js";

const LOCAL = ["password", "staticResume"];

const portable = (details) => withoutKeys(details ?? {}, LOCAL);
const kept = (details) => onlyKeys(details, LOCAL);

export default payloadKind({
  kind: "applicant-details",
  table: "applicant_details",
  key: "profile_id",
  sources: [{ table: "applicant_details", id: (row) => `${row}.profile_id` }],
  out: (doc, db) => ({
    ...withoutKeys(doc, ["details", "mailboxes"]),
    details: portable(doc.details),
    mailboxes: Object.fromEntries(Object.entries(doc.mailboxes ?? {}).flatMap(([id, mailbox]) => (emailOfAccount(db, id) ? [[emailOfAccount(db, id), { ...mailbox, details: portable(mailbox.details) }]] : [])))
  }),
  into: (fields, existing, db) => {
    const entries = Object.entries(fields.mailboxes ?? {}).map(([email, mailbox]) => [accountOfEmail(db, email), mailbox]);
    if (entries.some(([id]) => id === null) || !db.prepare("SELECT 1 FROM profiles WHERE id = ?").get(fields.profileId)) return false;
    return {
      ...fields,
      details: { ...fields.details, ...kept(existing?.details) },
      mailboxes: Object.fromEntries(entries.map(([id, mailbox]) => [id, { ...mailbox, details: { ...mailbox.details, ...kept(existing?.mailboxes?.[id]?.details) } }]))
    };
  },
  write: (db, id, payload) => void db.prepare("INSERT OR REPLACE INTO applicant_details (profile_id, updated_at, payload) VALUES (?, ?, ?)").run(id, payload.updatedAt ?? "", JSON.stringify(payload))
});
