import { accountEmailSql, accountOfEmail, emailOfAccount, isKept, wasRemoved } from "../accounts.js";
import { merge } from "../merge.js";
import { hasSecrets, plainSecret, sealedSecret } from "../secrets.js";

const idSql = (row) => `${row}.profile_id || '|' || CASE WHEN ${row}.account_id = '' THEN '' ELSE ${accountEmailSql(`${row}.account_id`)} END`;

function partsOf(db, id) {
  const [profileId, email] = id.split("|");
  return { profileId, email, accountId: email ? accountOfEmail(db, email) : "" };
}

const hasProfile = (db, profileId) => Boolean(db.prepare("SELECT 1 FROM profiles WHERE id = ?").get(profileId));

export default {
  kind: "applicant-password",
  version: 1,
  secret: true,
  sources: [{ table: "applicant_passwords", id: idSql }],
  ids: (db) => (hasSecrets(db) ? db.prepare("SELECT profile_id, account_id FROM applicant_passwords").all() : []).flatMap((row) => {
    const email = row.account_id ? emailOfAccount(db, row.account_id) : "";
    return email === null ? [] : [`${row.profile_id}|${email}`];
  }),
  ciphers: (db) => db.prepare("SELECT cipher FROM applicant_passwords").all().map((row) => row.cipher),
  secrets: (fields) => [fields.password],
  read: (db, id) => {
    const { profileId, email, accountId } = partsOf(db, id);
    if (!hasSecrets(db) || !hasProfile(db, profileId) || isKept(db, email)) return undefined;
    if (accountId === null) return wasRemoved(db, email) ? null : undefined;
    const row = db.prepare("SELECT cipher FROM applicant_passwords WHERE profile_id = ? AND account_id = ?").get(profileId, accountId);
    if (!row) return null;
    const password = plainSecret(db, row.cipher);
    return password === null ? undefined : { password };
  },
  apply: (db, id, fields) => {
    const { profileId, accountId } = partsOf(db, id);
    if (!hasSecrets(db) || accountId === null || !hasProfile(db, profileId)) return false;
    db.prepare("INSERT OR REPLACE INTO applicant_passwords (profile_id, account_id, cipher) VALUES (?, ?, ?)").run(profileId, accountId, sealedSecret(db, fields.password));
  },
  remove: (db, id) => {
    const { profileId, email, accountId } = partsOf(db, id);
    if (accountId !== null && !isKept(db, email)) db.prepare("DELETE FROM applicant_passwords WHERE profile_id = ? AND account_id = ?").run(profileId, accountId);
  },
  merge: merge.newest
};
