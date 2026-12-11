const lower = (text) => String(text ?? "").trim().toLowerCase();

export function emailOfAccount(db, accountId) {
  const row = db.prepare("SELECT payload FROM accounts WHERE id = ?").get(accountId);
  try {
    return row ? lower(JSON.parse(row.payload).email) || null : null;
  } catch {
    return null;
  }
}

export function accountOfEmail(db, email) {
  const wanted = lower(email);
  if (!wanted) return null;
  for (const row of db.prepare("SELECT id, payload FROM accounts ORDER BY sort_order").all()) {
    try {
      if (lower(JSON.parse(row.payload).email) === wanted) return row.id;
    } catch {
    }
  }
  return null;
}

export const emailsOfAccounts = (db, ids) => [...new Set(ids.map((id) => emailOfAccount(db, id)).filter(Boolean))].sort();

export function accountsOfEmails(db, emails) {
  const ids = emails.map((email) => accountOfEmail(db, email));
  return ids.some((id) => id === null) ? null : ids;
}

export const accountEmailSql = (accountId) => `(SELECT lower(json_extract(a.payload, '$.email')) FROM accounts a WHERE a.id = ${accountId})`;

const hosts = new WeakMap();

export const hostAccounts = (db, host) => void hosts.set(db, host);
export const accountHost = (db) => hosts.get(db) ?? null;

export const isMailbox = (account) => account?.authMode === "oauth" || account?.authMode === "imap";
export const mailboxKey = (account) => `${account.provider}|${lower(account.email)}`;
export const mailboxSql = (row) => `(json_valid(${row}.payload) AND json_extract(${row}.payload, '$.authMode') IN ('oauth', 'imap'))`;
export const mailboxKeySql = (row) => `CASE WHEN json_valid(${row}.payload) THEN json_extract(${row}.payload, '$.provider') || '|' || lower(trim(json_extract(${row}.payload, '$.email'))) END`;

export function mailboxes(db) {
  return db.prepare("SELECT id, payload FROM accounts ORDER BY id").all().flatMap((row) => {
    try {
      const account = { ...JSON.parse(row.payload), id: row.id };
      return isMailbox(account) ? [account] : [];
    } catch {
      return [];
    }
  });
}

export const mailboxesOf = (db, key) => mailboxes(db).filter((account) => mailboxKey(account) === key);

const keeps = (db) => Boolean(db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'sync_accounts'").get());
const rowOf = (db, key) => db.prepare("SELECT mark, signed_in_at FROM sync_accounts WHERE id = ?").get(key);

export const markOf = (db, key) => rowOf(db, key)?.mark ?? null;
export const signedInAt = (db, key) => rowOf(db, key)?.signed_in_at ?? null;

export const setMark = (db, key, mark) => void db.prepare("INSERT INTO sync_accounts (id, mark) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET mark = excluded.mark").run(key, mark);

export const setSignedInAt = (db, key, at) =>
  void db.prepare("INSERT INTO sync_accounts (id, signed_in_at) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET signed_in_at = excluded.signed_in_at").run(key, at);

export function noteSignIn(db, account) {
  if (!isMailbox(account) || !keeps(db)) return;
  setMark(db, mailboxKey(account), null);
  setSignedInAt(db, mailboxKey(account), new Date().toISOString());
}

export const wasRemoved = (db, email) => Boolean(db.prepare("SELECT 1 FROM sync_accounts WHERE mark = 'removed' AND substr(id, instr(id, '|') + 1) = ?").get(email));
