import { accountOfEmail, accountsOfEmails, emailOfAccount, emailsOfAccounts } from "../accounts.js";
import { onlyKeys, payloadKind, withoutKeys, withoutPayloadKeys } from "../payload-kind.js";

const LOCAL = ["weather", "exportFolder"];

const emailKeys = (db, byId) => Object.fromEntries(Object.entries(byId ?? {}).flatMap(([id, value]) => (emailOfAccount(db, id) ? [[emailOfAccount(db, id), value]] : [])));

function idKeys(db, byEmail) {
  const entries = Object.entries(byEmail).map(([email, value]) => [accountOfEmail(db, email), value]);
  return entries.some(([id]) => id === null) ? null : Object.fromEntries(entries);
}

export default payloadKind({
  kind: "profile",
  table: "profiles",
  key: "id",
  sources: [
    {
      table: "profiles",
      id: (row) => `${row}.id`,
      changed: (before, after) => `json_valid(${before}.payload) AND json_valid(${after}.payload) AND ${withoutPayloadKeys(before, LOCAL)} IS NOT ${withoutPayloadKeys(after, LOCAL)}`
    }
  ],
  out: (payload, db) => {
    const { accountIds, mailboxTailorApply, ...rest } = withoutKeys(payload, LOCAL);
    return { ...rest, accountIds: emailsOfAccounts(db, accountIds ?? []), ...(mailboxTailorApply ? { mailboxTailorApply: emailKeys(db, mailboxTailorApply) } : {}) };
  },
  into: (fields, existing, db) => {
    const { accountIds, mailboxTailorApply, ...rest } = fields;
    const ids = accountsOfEmails(db, accountIds ?? []);
    const tailor = mailboxTailorApply ? idKeys(db, mailboxTailorApply) : undefined;
    if (ids === null || tailor === null) return false;
    return { ...(existing ? onlyKeys(existing, LOCAL) : { weather: null }), ...rest, accountIds: ids, ...(tailor ? { mailboxTailorApply: tailor } : {}) };
  },
  write: (db, id, payload) => void db.prepare("INSERT OR REPLACE INTO profiles (id, created_at, payload) VALUES (?, ?, ?)").run(id, payload.createdAt ?? new Date().toISOString(), JSON.stringify(payload))
});
