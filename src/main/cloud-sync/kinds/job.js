import { randomUUID } from "node:crypto";
import { accountEmailSql, accountOfEmail, emailOfAccount } from "../accounts.js";
import { merge } from "../merge.js";

const COLUMNS = ["url", "title", "company", "location", "work_style", "clearance", "travel", "pay", "description", "notes", "hidden", "applied_at", "job_ready", "clearance_ready", "ats", "added_at", "updated_at"];

const idSql = (row) => `${row}.profile_id || '|' || CASE WHEN ${row}.account_id = '' THEN '' ELSE ${accountEmailSql(`${row}.account_id`)} END || '|' || ${row}.url_key`;

function partsOf(db, id) {
  const [profileId, email, ...rest] = id.split("|");
  const accountId = email ? accountOfEmail(db, email) : "";
  return accountId === null ? null : { profileId, accountId, urlKey: rest.join("|") };
}

const canKeep = (db, parts) => Boolean(parts) && (!parts.profileId || Boolean(db.prepare("SELECT 1 FROM profiles WHERE id = ?").get(parts.profileId)));
const rowOf = (db, parts) => db.prepare("SELECT * FROM jobs WHERE profile_id = ? AND account_id = ? AND url_key = ?").get(parts.profileId, parts.accountId, parts.urlKey);

export default {
  kind: "job",
  version: 1,
  sources: [{ table: "jobs", id: idSql }],
  ids: (db) => db.prepare("SELECT profile_id, account_id, url_key FROM jobs").all().flatMap((row) => {
    const email = row.account_id ? emailOfAccount(db, row.account_id) : "";
    return email === null ? [] : [`${row.profile_id}|${email}|${row.url_key}`];
  }),
  read: (db, id) => {
    const parts = partsOf(db, id);
    if (!parts) return undefined;
    const row = rowOf(db, parts);
    return row ? Object.fromEntries(COLUMNS.map((column) => [column, row[column]])) : null;
  },
  apply: (db, id, fields) => {
    const parts = partsOf(db, id);
    if (!canKeep(db, parts)) return false;
    const sent = COLUMNS.filter((column) => fields[column] !== undefined);
    const values = sent.map((column) => fields[column]);
    const row = rowOf(db, parts);
    if (row && sent.length) db.prepare(`UPDATE jobs SET ${sent.map((column) => `${column} = ?`).join(", ")} WHERE id = ?`).run(...values, row.id);
    if (!row) db.prepare(`INSERT INTO jobs (${["id", "profile_id", "account_id", "url_key", ...sent].join(", ")}) VALUES (?, ?, ?, ?${", ?".repeat(sent.length)})`).run(randomUUID(), parts.profileId, parts.accountId, parts.urlKey, ...values);
  },
  remove: (db, id) => {
    const parts = partsOf(db, id);
    if (parts) db.prepare("DELETE FROM jobs WHERE profile_id = ? AND account_id = ? AND url_key = ?").run(parts.profileId, parts.accountId, parts.urlKey);
  },
  ready: (db, ids) => ids.filter((id) => canKeep(db, partsOf(db, id))),
  merge: merge.newest
};
