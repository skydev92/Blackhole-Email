import { accountEmailSql, accountOfEmail, emailOfAccount, isKept, wasRemoved } from "../accounts.js";
import { merge } from "../merge.js";
import { hasSecrets, plainSecret, sealedSecret } from "../secrets.js";

const idSql = (row) => `${row}.profile_id || '|' || ${accountEmailSql(`${row}.account_id`)} || '|' || ${row}.site_key`;

function partsOf(db, id) {
  const [profileId, email, ...site] = id.split("|");
  return { profileId, email, accountId: accountOfEmail(db, email), siteKey: site.join("|") };
}

const rowOf = (db, { profileId, accountId, siteKey }) => db.prepare("SELECT cipher, verified FROM employer_credentials WHERE profile_id = ? AND account_id = ? AND site_key = ?").get(profileId, accountId, siteKey);
const hasProfile = (db, profileId) => Boolean(db.prepare("SELECT 1 FROM profiles WHERE id = ?").get(profileId));

export default {
  kind: "employer-sign-in",
  version: 1,
  secret: true,
  sources: [{ table: "employer_credentials", id: idSql }],
  ids: (db) => (hasSecrets(db) ? db.prepare("SELECT profile_id, account_id, site_key FROM employer_credentials WHERE cipher IS NOT NULL").all() : []).flatMap((row) => {
    const email = emailOfAccount(db, row.account_id);
    return email === null ? [] : [`${row.profile_id}|${email}|${row.site_key}`];
  }),
  ciphers: (db) => db.prepare("SELECT cipher FROM employer_credentials").all().map((row) => row.cipher),
  secrets: (fields) => [fields.password],
  read: (db, id) => {
    const parts = partsOf(db, id);
    if (!hasSecrets(db) || !hasProfile(db, parts.profileId) || isKept(db, parts.email)) return undefined;
    if (parts.accountId === null) return wasRemoved(db, parts.email) ? null : undefined;
    const row = rowOf(db, parts);
    if (!row) return null;
    const password = row.cipher ? plainSecret(db, row.cipher) : null;
    return password === null ? undefined : { password, verified: row.verified === 1 };
  },
  apply: (db, id, fields) => {
    const { profileId, accountId, siteKey } = partsOf(db, id);
    if (!hasSecrets(db) || accountId === null || !hasProfile(db, profileId)) return false;
    db.prepare(
      `INSERT INTO employer_credentials (profile_id, account_id, site_key, cipher, verified, updated_at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (profile_id, account_id, site_key) DO UPDATE SET cipher = excluded.cipher, verified = excluded.verified, updated_at = excluded.updated_at`
    ).run(profileId, accountId, siteKey, sealedSecret(db, fields.password), fields.verified ? 1 : 0, new Date().toISOString());
  },
  remove: (db, id) => {
    const { profileId, email, accountId, siteKey } = partsOf(db, id);
    if (accountId !== null && !isKept(db, email)) db.prepare("DELETE FROM employer_credentials WHERE profile_id = ? AND account_id = ? AND site_key = ?").run(profileId, accountId, siteKey);
  },
  merge: merge.newest
};
