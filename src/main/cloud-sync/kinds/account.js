import { accountHost, mailboxKey, mailboxKeySql, mailboxSql, mailboxes, mailboxesOf, markOf, setMark } from "../accounts.js";
import { merge } from "../merge.js";
import { onlyKeys, withoutKeys } from "../payload-kind.js";

const KIND = "account";
const IDENTITY = ["authMode", "email", "provider"];
const SHARED = ["accessLevel", "addedAt", "aiSortFrom", "avatarHex", "calendarColor", "calendarColors", "calendarHidden", "displayName", "hiddenCalendarIds", "initial", "signature"];
const CONNECTORS = { gmail: "google", outlook: "ms" };

const field = (row, name) => `json_extract(${row}.payload, '$.${name}')`;
const syncedBefore = (db, key) => Boolean(db.prepare("SELECT 1 FROM sync_records WHERE kind = ? AND id = ?").get(KIND, key));
const unsentMail = (db, accountId) => Boolean(db.prepare("SELECT 1 FROM outbox_queue WHERE account_id = ? AND kind = 'send_mail'").get(accountId));

function accessHere(db, account, fields) {
  const held = account.accessLevel && account.accessLevel !== "send" && unsentMail(db, account.id);
  return held ? { accessLevel: account.accessLevel } : {};
}

function change(db, host, account, fields) {
  const next = { ...withoutKeys(account, SHARED), ...onlyKeys(fields, SHARED), ...accessHere(db, account, fields) };
  db.prepare("UPDATE accounts SET payload = ? WHERE id = ?").run(JSON.stringify(next), account.id);
  if (next.aiSortFrom !== account.aiSortFrom) host.note("sort", account.id);
}

function add(host, fields) {
  const connector = fields.authMode === "imap" ? "imap" : CONNECTORS[fields.provider];
  if (!connector) return;
  host.add({ ...onlyKeys(fields, [...IDENTITY, ...SHARED]), id: host.newId(connector, fields.email), unreadCount: 0, syncStatus: "error", lastSyncedAt: new Date().toISOString(), needsSignIn: true });
}

function removeHere(db, host, key, accounts, { joining, mark }) {
  if (!accounts.length) return mark ? undefined : setMark(db, key, "left");
  const main = host.mainId();
  if (joining || accounts.some((account) => account.id === main)) return setMark(db, key, "kept");
  setMark(db, key, "left");
  for (const { id } of accounts) {
    host.remove(id);
    host.note("removed", id);
  }
}

export default {
  kind: KIND,
  version: 1,
  quiet: true,
  sources: [
    {
      table: "accounts",
      id: mailboxKeySql,
      columns: ["payload"],
      when: mailboxSql,
      changed: (before, after) => `${mailboxSql(after)} AND (NOT ${mailboxSql(before)} OR ${[...IDENTITY, ...SHARED].map((name) => `${field(before, name)} IS NOT ${field(after, name)}`).join(" OR ")})`
    },
    { table: "sync_accounts", id: (row) => `${row}.id`, columns: ["mark"], changed: (before, after) => `${before}.mark IS NOT ${after}.mark` }
  ],
  ids: (db) => (accountHost(db) ? mailboxes(db).map(mailboxKey) : []),
  read: (db, key) => {
    if (!accountHost(db)) return undefined;
    const [account] = mailboxesOf(db, key);
    const mark = markOf(db, key);
    if (account) return mark === "kept" ? undefined : { ...onlyKeys(account, [...IDENTITY, ...SHARED]), email: key.slice(key.indexOf("|") + 1) };
    return mark === "removed" && syncedBefore(db, key) ? { removed: true } : undefined;
  },
  apply: (db, key, fields, { joining = false } = {}) => {
    const host = accountHost(db);
    if (!host) return false;
    const accounts = mailboxesOf(db, key);
    const mark = markOf(db, key);
    if (fields.removed) return mark === "kept" ? undefined : removeHere(db, host, key, accounts, { joining, mark });
    if (mark === "gone") return;
    if (mark) setMark(db, key, null);
    if (accounts.length) change(db, host, accounts[0], fields);
    else add(host, fields);
  },
  remove: () => {},
  merge: merge.newest
};
