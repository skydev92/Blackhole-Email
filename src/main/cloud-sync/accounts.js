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

const SCHEDULED = `SELECT 1 FROM threads t WHERE t.mailbox = 'scheduled' AND (t.account_id = :id OR EXISTS (
    SELECT 1 FROM json_each(CASE WHEN json_valid(t.payload) THEN t.payload ELSE '{}' END, '$.messages') m WHERE json_extract(m.value, '$.fromAccountId') = :id))`;

const outboxOr = (which) => `SELECT 1 FROM outbox_queue WHERE account_id = :id ${which} UNION ALL ${SCHEDULED} LIMIT 1`;

export const holdsMail = (db, accountId) => Boolean(db.prepare(outboxOr("")).get({ id: accountId }));
export const holdsUnsent = (db, accountId) => Boolean(db.prepare(outboxOr("AND kind NOT IN ('thread_patch', 'thread_delete')")).get({ id: accountId }));

export const keeps = (db) => Boolean(db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'sync_accounts'").get());
const rowOf = (db, key) => db.prepare("SELECT mark, signed_in_at, seen_at FROM sync_accounts WHERE id = ?").get(key);

export const markOf = (db, key) => rowOf(db, key)?.mark ?? null;
export const signedInAt = (db, key) => rowOf(db, key)?.signed_in_at ?? null;

export const setMark = (db, key, mark) => void db.prepare("INSERT INTO sync_accounts (id, mark) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET mark = excluded.mark").run(key, mark);

export const setSignedInAt = (db, key, at) =>
  void db.prepare("INSERT INTO sync_accounts (id, signed_in_at) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET signed_in_at = excluded.signed_in_at").run(key, at);

export function noteSeen(db, key, at) {
  if (at > (rowOf(db, key)?.seen_at ?? "")) db.prepare("INSERT INTO sync_accounts (id, seen_at) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET seen_at = excluded.seen_at").run(key, at);
}

export function noteSignIn(db, account) {
  if (!isMailbox(account) || !keeps(db)) return;
  const key = mailboxKey(account);
  const { signed_in_at: mine, seen_at: seen } = rowOf(db, key) ?? {};
  const latest = Math.max(...[mine, seen].map((at) => Date.parse(at) || 0));
  setMark(db, key, null);
  setSignedInAt(db, key, new Date(Math.max(Date.now(), latest + 1)).toISOString());
}

const isMarked = (db, email, mark) => Boolean(db.prepare("SELECT 1 FROM sync_accounts WHERE mark = ? AND substr(id, instr(id, '|') + 1) = ?").get(mark, email));

export const wasRemoved = (db, email) => isMarked(db, email, "removed");
export const isKept = (db, email) => isMarked(db, email, "kept");

export function placesOf(db, emails) {
  const here = new Map();
  const away = [];
  for (const email of emails) {
    const accountId = accountOfEmail(db, email);
    if (accountId !== null) here.set(email, accountId);
    else away.push(email);
  }
  return { here, away };
}

export const awayOf = (db, kind, id) => Object.fromEntries(db.prepare("SELECT email, value FROM sync_away WHERE kind = ? AND id = ?").all(kind, id).map((row) => [row.email, JSON.parse(row.value)]));

export function keepAway(db, kind, id, byEmail) {
  db.prepare("DELETE FROM sync_away WHERE kind = ? AND id = ?").run(kind, id);
  for (const [email, value] of Object.entries(byEmail)) db.prepare("INSERT INTO sync_away (kind, id, email, value) VALUES (?, ?, ?, ?)").run(kind, id, email, JSON.stringify(value));
}

export const namedAway = (db, email) => (keeps(db) ? db.prepare("SELECT kind, id FROM sync_away WHERE email = ?").all(lower(email)) : []);
