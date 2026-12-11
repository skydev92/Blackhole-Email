import { accountHost, holdsMail, mailboxKey, mailboxKeySql, mailboxSql, mailboxes, mailboxesOf, markOf, noteSeen, setSignedInAt, signedInAt } from "../accounts.js";
import { parse, withoutKeys } from "../payload-kind.js";
import { hasSecrets, plainSecret, sealedSecret } from "../secrets.js";

const SHORT_LIVED = ["accessToken", "expiresAt"];

const cipherOf = (db, accountId) => db.prepare("SELECT cipher_text FROM account_credentials WHERE account_id = ?").get(accountId)?.cipher_text;
const works = (db, account) => !account.needsSignIn && Boolean(cipherOf(db, account.id));
const ageOf = (db, key, account) => signedInAt(db, key) ?? account.addedAt ?? "";
const signIn = (row) => `json_extract(${row}.payload, '$.needsSignIn')`;

export default {
  kind: "sign-in",
  version: 1,
  secret: true,
  sources: [
    { table: "accounts", id: mailboxKeySql, columns: ["payload"], when: mailboxSql, changed: (before, after) => `${mailboxSql(after)} AND json_valid(${before}.payload) AND ${signIn(before)} IS NOT ${signIn(after)}` },
    { table: "sync_accounts", id: (row) => `${row}.id`, columns: ["signed_in_at"], changed: (before, after) => `${before}.signed_in_at IS NOT ${after}.signed_in_at` }
  ],
  ids: (db) => (accountHost(db) && hasSecrets(db) ? mailboxes(db).filter((account) => works(db, account)).map(mailboxKey) : []),
  ciphers: (db) => db.prepare("SELECT cipher_text FROM account_credentials").all().map((row) => row.cipher_text),
  secrets: (fields) => (fields.secret ? [JSON.stringify(fields.secret)] : []),
  identity: ({ at }) => ({ at }),
  read: (db, key) => {
    if (!accountHost(db) || !hasSecrets(db)) return undefined;
    const [account] = mailboxesOf(db, key);
    const mark = markOf(db, key);
    if (!account) return mark === "removed" ? null : undefined;
    if (mark === "kept" || !works(db, account)) return undefined;
    const secret = parse(plainSecret(db, cipherOf(db, account.id)));
    if (!secret || (secret.kind === "oauth" && !secret.refreshToken)) return undefined;
    return { at: ageOf(db, key, account), secret: withoutKeys(secret, SHORT_LIVED), ...(account.canDeleteForever === undefined ? {} : { canDeleteForever: account.canDeleteForever }) };
  },
  apply: (db, key, fields) => {
    const host = accountHost(db);
    const [account] = mailboxesOf(db, key);
    noteSeen(db, key, fields.at);
    if (!host || !hasSecrets(db) || !account || works(db, account) || holdsMail(db, account.id)) return false;
    if ((fields.secret?.kind === "imap") !== (account.authMode === "imap")) return false;
    if (fields.at < ageOf(db, key, account)) return;
    const { syncError: _ended, ...rest } = account;
    db.prepare("INSERT OR REPLACE INTO account_credentials (account_id, cipher_text) VALUES (?, ?)").run(account.id, sealedSecret(db, JSON.stringify(fields.secret)));
    db.prepare("UPDATE accounts SET payload = ? WHERE id = ?").run(JSON.stringify({ ...rest, needsSignIn: false, syncStatus: "syncing", ...(fields.canDeleteForever === undefined ? {} : { canDeleteForever: fields.canDeleteForever }) }), account.id);
    setSignedInAt(db, key, fields.at);
    host.note("signed-in", account.id);
  },
  remove: () => {},
  merge: (local, remote) => (local.fields.at > remote.fields.at ? local.fields : remote.fields)
};
