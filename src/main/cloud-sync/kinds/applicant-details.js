import { awayOf, emailOfAccount, keepAway, placesOf } from "../accounts.js";
import { onlyKeys, payloadKind, withoutKeys } from "../payload-kind.js";

const KIND = "applicant-details";
const LOCAL = ["password", "staticResume"];

const portable = (details) => withoutKeys(details ?? {}, LOCAL);
const kept = (details) => onlyKeys(details, LOCAL);

export default payloadKind({
  kind: KIND,
  table: "applicant_details",
  key: "profile_id",
  sources: [{ table: "applicant_details", id: (row) => `${row}.profile_id` }],
  out: (doc, db, id) => ({
    ...withoutKeys(doc, ["details", "mailboxes"]),
    details: portable(doc.details),
    mailboxes: {
      ...Object.fromEntries(Object.entries(doc.mailboxes ?? {}).flatMap(([accountId, mailbox]) => (emailOfAccount(db, accountId) ? [[emailOfAccount(db, accountId), { ...mailbox, details: portable(mailbox.details) }]] : []))),
      ...awayOf(db, KIND, id)
    }
  }),
  into: (fields, existing, db, id) => {
    const places = placesOf(db, Object.keys(fields.mailboxes ?? {}));
    if (!places || !db.prepare("SELECT 1 FROM profiles WHERE id = ?").get(fields.profileId)) return false;
    const before = existing?.mailboxes ?? {};
    keepAway(db, KIND, id, onlyKeys(fields.mailboxes, places.away));
    return {
      ...fields,
      details: { ...fields.details, ...kept(existing?.details) },
      mailboxes: {
        ...Object.fromEntries(Object.entries(before).filter(([accountId]) => emailOfAccount(db, accountId) === null)),
        ...Object.fromEntries([...places.here].map(([email, accountId]) => [accountId, { ...fields.mailboxes[email], details: { ...fields.mailboxes[email].details, ...kept(before[accountId]?.details) } }]))
      }
    };
  },
  write: (db, id, payload) => void db.prepare("INSERT OR REPLACE INTO applicant_details (profile_id, updated_at, payload) VALUES (?, ?, ?)").run(id, payload.updatedAt ?? "", JSON.stringify(payload))
});
