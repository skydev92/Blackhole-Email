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
