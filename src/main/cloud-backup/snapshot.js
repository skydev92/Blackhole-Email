import { createHash } from "node:crypto";
import { FORMAT_VERSION } from "./format.js";

export const STATE_META = "cloud_backup";
export const KEY_META = "cloud_backup_key";

const DEVICE_META = new Set([
  "schema_version",
  "app_version",
  STATE_META,
  KEY_META,
  "removed_account_mail",
  "ai_sorting_run",
  "html_bodies_split",
  "message_text_split",
  "html_bodies_compressed",
  "mail_text_reread",
  "search_rows_indexed",
  "thread_summaries_filled",
  "job_folders_at"
]);

const VOLATILE_ACCOUNT_FIELDS = ["unreadCount", "syncStatus", "lastSyncedAt", "syncError", "calendarSyncedAt", "calendarSyncError"];
const VOLATILE_CONTACT_FIELDS = ["receivedCount", "sentCount", "lastInteractionAt"];

const LOCAL_ONLY_EVENT = "json_extract(payload, '$.externalEventId') IS NULL";
const LOCAL_ONLY_SERIES = "external_id IS NULL AND json_extract(payload, '$.externalEventId') IS NULL";
const SERIES_TIME_PREFIX = "evt-series-";

const TABLES = [
  { name: "accounts", order: "sort_order, rowid" },
  { name: "profiles" },
  { name: "templates" },
  { name: "automation_rules" },
  { name: "contacts" },
  { name: "domain_policies" },
  { name: "jobs" },
  { name: "applicant_details" },
  { name: "availability_offers" },
  { name: "seen_postings" },
  { name: "proxies", sealed: ["password_cipher"] },
  { name: "applicant_passwords", sealed: ["cipher"] },
  { name: "employer_credentials", sealed: ["cipher", "pending_cipher"] },
  { name: "calendar_events", where: LOCAL_ONLY_EVENT },
  { name: "calendar_series", where: LOCAL_ONLY_SERIES }
];

const isSealedMeta = (key) => /_cipher(:|$)/.test(key);
const portableMeta = (key) => !DEVICE_META.has(key);

function withoutFields(payload, fields) {
  const parsed = JSON.parse(payload);
  for (const field of fields) delete parsed[field];
  return JSON.stringify(parsed);
}

function readRows(db, { name, where, order = "rowid", sealed = [] }) {
  return db
    .prepare(`SELECT * FROM ${name}${where ? ` WHERE ${where}` : ""} ORDER BY ${order}`)
    .all()
    .map((row) => {
      const plain = { ...row };
      for (const column of sealed) delete plain[column];
      if (name === "accounts") plain.payload = withoutFields(plain.payload, VOLATILE_ACCOUNT_FIELDS);
      return plain;
    });
}

function withoutTimesOfSyncedSeries(events, series) {
  const mine = series.map((s) => `evt-${s.id}-`);
  return events.filter((event) => !event.id.startsWith(SERIES_TIME_PREFIX) || mine.some((prefix) => event.id.startsWith(prefix)));
}

/** The tables that go in a backup, as they are on this Mac without anything sealed. */
export function readTables(db) {
  const tables = {};
  for (const spec of TABLES) tables[spec.name] = readRows(db, spec);
  tables.calendar_events = withoutTimesOfSyncedSeries(tables.calendar_events, tables.calendar_series);
  tables.meta = db
    .prepare("SELECT key, value FROM meta ORDER BY rowid")
    .all()
    .filter((row) => portableMeta(row.key) && !isSealedMeta(row.key))
    .map((row) => ({ ...row }));
  return tables;
}

/** A hash of what a backup would hold apart from sign-ins and what changes with every sync. */
export function fingerprint(db) {
  const tables = readTables(db);
  tables.contacts = tables.contacts.map(({ last_interaction_at: _at, ...row }) => ({ ...row, payload: withoutFields(row.payload, VOLATILE_CONTACT_FIELDS) }));
  return createHash("sha256").update(JSON.stringify(tables)).digest("hex");
}

function unreadable(err) {
  return err?.name === "ProtectedStorageUnavailableError";
}

async function readSecrets(db, unseal, skipped) {
  const secrets = { accounts: {}, proxies: {}, applicantPasswords: {}, employerCredentials: {}, meta: {} };
  const open = async (kind, id, cipher) => {
    if (!cipher) return null;
    try {
      return await unseal(cipher);
    } catch (err) {
      if (unreadable(err)) throw err;
      skipped.push({ kind, id });
      return null;
    }
  };
  for (const row of db.prepare("SELECT account_id, cipher_text FROM account_credentials ORDER BY rowid").all()) {
    const text = await open("account", row.account_id, row.cipher_text);
    if (text === null) continue;
    try {
      secrets.accounts[row.account_id] = JSON.parse(text);
    } catch {
      skipped.push({ kind: "account", id: row.account_id });
    }
  }
  for (const row of db.prepare("SELECT id, password_cipher FROM proxies ORDER BY rowid").all()) {
    const text = await open("proxy", row.id, row.password_cipher);
    if (text !== null) secrets.proxies[row.id] = text;
  }
  for (const row of db.prepare("SELECT profile_id, account_id, cipher FROM applicant_passwords ORDER BY rowid").all()) {
    const text = await open("applicant password", row.profile_id, row.cipher);
    if (text !== null) secrets.applicantPasswords[JSON.stringify([row.profile_id, row.account_id])] = text;
  }
  for (const row of db.prepare("SELECT profile_id, account_id, site_key, cipher, pending_cipher FROM employer_credentials ORDER BY rowid").all()) {
    const cipher = await open("employer sign-in", row.site_key, row.cipher);
    const pending = await open("employer sign-in", row.site_key, row.pending_cipher);
    secrets.employerCredentials[JSON.stringify([row.profile_id, row.account_id, row.site_key])] = { cipher, pending };
  }
  for (const row of db.prepare("SELECT key, value FROM meta ORDER BY rowid").all()) {
    if (!portableMeta(row.key) || !isSealedMeta(row.key)) continue;
    const text = await open("setting", row.key, row.value);
    if (text !== null) secrets.meta[row.key] = text;
  }
  return secrets;
}

/**
 * Everything a backup holds, with the sign-ins and passwords opened by `unseal` (the Mac's
 * protected storage) so they can be sealed again under the backup key. `skipped` lists secrets
 * that couldn't be opened and so aren't in it; protected storage being away throws instead.
 */
export async function exportPayload(db, { unseal, appVersion, now = () => new Date() }) {
  const skipped = [];
  const tables = readTables(db);
  const secrets = await readSecrets(db, unseal, skipped);
  return { payload: { formatVersion: FORMAT_VERSION, createdAt: now().toISOString(), appVersion, tables, secrets }, skipped };
}

function checkPayload(payload) {
  const ok = payload && payload.formatVersion === FORMAT_VERSION && payload.tables && typeof payload.tables === "object" && payload.secrets && typeof payload.secrets === "object";
  if (!ok) throw new Error("This backup can’t be read: it was made by a different version of Blackhole Email.");
  for (const spec of TABLES) {
    if (payload.tables[spec.name] !== undefined && !Array.isArray(payload.tables[spec.name])) throw new Error("This backup can’t be read: its data is damaged.");
  }
}

function insertRows(db, table, rows) {
  if (!rows.length) return;
  const columns = new Set(db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name));
  const statements = new Map();
  for (const row of rows) {
    const names = Object.keys(row).filter((name) => columns.has(name));
    const sql = `INSERT OR REPLACE INTO ${table} (${names.join(", ")}) VALUES (${names.map(() => "?").join(", ")})`;
    if (!statements.has(sql)) statements.set(sql, db.prepare(sql));
    statements.get(sql).run(...names.map((name) => row[name]));
  }
}

function accountRow(row, now) {
  const account = JSON.parse(row.payload);
  for (const field of VOLATILE_ACCOUNT_FIELDS) delete account[field];
  return { ...row, payload: JSON.stringify({ ...account, unreadCount: 0, syncStatus: "syncing", lastSyncedAt: now }) };
}

/**
 * Replaces this Mac's backed-up data with `payload`'s, in one transaction. The sign-ins and
 * passwords are sealed with `seal` (this Mac's protected storage) first, so a failure to seal
 * changes nothing. Mail, sync cursors, the outbox and this Mac's backup settings are left alone.
 */
export async function importPayload(db, payload, { seal, inTransaction, now = () => new Date() }) {
  checkPayload(payload);
  const { tables, secrets } = payload;
  const at = now().toISOString();
  const rowsOf = (name) => (tables[name] ?? []).filter((row) => row && typeof row === "object");
  const sealed = async (text) => (text === undefined || text === null ? null : seal(String(text)));
  const accounts = rowsOf("accounts").map((row) => accountRow(row, at));
  const credentials = [];
  for (const row of accounts) {
    const secret = secrets.accounts?.[row.id];
    if (secret) credentials.push({ account_id: row.id, cipher_text: await seal(JSON.stringify(secret)) });
  }
  const proxies = [];
  for (const row of rowsOf("proxies")) proxies.push({ ...row, password_cipher: (await sealed(secrets.proxies?.[row.id])) ?? "" });
  const applicantPasswords = [];
  for (const row of rowsOf("applicant_passwords")) {
    const cipher = await sealed(secrets.applicantPasswords?.[JSON.stringify([row.profile_id, row.account_id])]);
    if (cipher !== null) applicantPasswords.push({ ...row, cipher });
  }
  const employerCredentials = [];
  for (const row of rowsOf("employer_credentials")) {
    const kept = secrets.employerCredentials?.[JSON.stringify([row.profile_id, row.account_id, row.site_key])];
    employerCredentials.push({ ...row, cipher: await sealed(kept?.cipher), pending_cipher: await sealed(kept?.pending) });
  }
  const meta = rowsOf("meta").filter((row) => portableMeta(row.key) && !isSealedMeta(row.key));
  for (const [key, value] of Object.entries(secrets.meta ?? {})) {
    if (portableMeta(key) && isSealedMeta(key)) meta.push({ key, value: await seal(value) });
  }
  const insert = {
    accounts,
    proxies,
    applicant_passwords: applicantPasswords,
    employer_credentials: employerCredentials
  };
  inTransaction(() => {
    for (const spec of TABLES) db.exec(`DELETE FROM ${spec.name}`);
    db.exec("DELETE FROM account_credentials");
    db.prepare(`DELETE FROM meta WHERE key NOT IN (${[...DEVICE_META].map(() => "?").join(", ")})`).run(...DEVICE_META);
    for (const spec of TABLES) insertRows(db, spec.name, insert[spec.name] ?? rowsOf(spec.name));
    insertRows(db, "account_credentials", credentials);
    insertRows(db, "meta", meta);
  });
  return { accounts: accounts.length };
}
