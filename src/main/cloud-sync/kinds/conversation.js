import { accountOfEmail, accountEmailSql, emailOfAccount, keeps } from "../accounts.js";
import { clocksOf, markClock, markLeftSql, mergeByField, readClocks, writeClocks } from "../clock.js";
import { onlyKeys, parse } from "../payload-kind.js";
import { fieldsHash } from "../record.js";

export const KIND = "conversation";
const FIELDS = ["labels", "category", "muted", "setAside", "snoozedUntil", "reminderAt", "comments", "assignment"];
const DEFAULTS = { labels: [], category: null, muted: false, setAside: false, snoozedUntil: null, reminderAt: null, comments: [], assignment: null };
const EMPTY_STATE = fieldsHash(DEFAULTS);
const DUE_FIELDS = new Set(["snoozedUntil", "reminderAt"]);
const NOT_SHOWN = new Set(["woken", "missed"]);
const SNOOZABLE = new Set(["inbox", "pins", "archive", "set_aside", "reminders", "folder"]);
const GMAIL_IDS = "gm-thr-%";
const OUTLOOK_IDS = "ms-thr-%";

export const stateOf = (thread) => ({
  labels: Array.isArray(thread.labels) ? thread.labels : [],
  category: thread.categoryChosen ? (thread.smartCategory ?? null) : null,
  muted: thread.isMuted === true,
  setAside: thread.isSetAside === true,
  snoozedUntil: thread.mailbox === "snoozed" ? (thread.snoozedUntil ?? null) : null,
  reminderAt: thread.reminderAt ?? null,
  comments: Array.isArray(thread.comments) ? thread.comments : [],
  assignment: thread.assignment ?? null
});

const same = (a, b) => fieldsHash(a) === fieldsHash(b);
const baseOf = (threadId) => (threadId.includes("~") ? threadId.slice(0, threadId.indexOf("~")) : threadId);

function stateSql(row) {
  const payload = `${row}.payload`;
  const at = (path) => `json_extract(${payload}, '${path}')`;
  return `CASE WHEN json_valid(${payload}) THEN json_array(
    COALESCE(${at("$.labels")}, '[]'),
    CASE WHEN ${at("$.categoryChosen")} THEN ${at("$.smartCategory")} ELSE '' END,
    COALESCE(${at("$.isMuted")}, 0),
    COALESCE(${at("$.isSetAside")}, 0),
    CASE WHEN ${at("$.mailbox")} = 'snoozed' THEN COALESCE(${at("$.snoozedUntil")}, '') ELSE '' END,
    COALESCE(${at("$.reminderAt")}, ''),
    COALESCE(${at("$.comments")}, '[]'),
    COALESCE(${at("$.assignment")}, '')) END`;
}

const EMPTY_SQL = "json_array('[]', '', 0, 0, '', '', '[]', '')";
const PATHS = ["$.labels", "$.categoryChosen", "$.smartCategory", "$.isMuted", "$.isSetAside", "$.mailbox", "$.snoozedUntil", "$.reminderAt", "$.comments", "$.assignment"].map((path) => `'${path}'`).join(", ");
const rawState = (row) => `json_extract(${row}.payload, ${PATHS})`;
const hasState = (row) => `(json_valid(${row}.payload) AND json_extract(${row}.payload, '$.labels[0]', '$.categoryChosen', '$.isMuted', '$.isSetAside', '$.snoozedUntil', '$.reminderAt', '$.comments[0]', '$.assignment') IS NOT '[null,null,null,null,null,null,null,null]')`;

const syncIdSql = (row) => `CASE WHEN ${row}.id LIKE '${GMAIL_IDS}' OR ${row}.id LIKE '${OUTLOOK_IDS}'
  THEN ${accountEmailSql(`${row}.account_id`)} || '|' || CASE WHEN instr(${row}.id, '~') > 0 THEN substr(${row}.id, 1, instr(${row}.id, '~') - 1) ELSE ${row}.id END END`;

export const conversationId = (db, thread) => `${emailOfAccount(db, thread.accountId)}|${baseOf(thread.id)}`;

export function threadOf(db, id) {
  const cut = id.indexOf("|");
  const accountId = cut > 0 ? accountOfEmail(db, id.slice(0, cut)) : null;
  if (!accountId) return null;
  const base = id.slice(cut + 1);
  return db.prepare("SELECT id, payload FROM threads WHERE id IN (?, ?) AND account_id = ? ORDER BY id").get(base, `${base}~${accountId}`, accountId) ?? null;
}

const hasClocks = (db, id) => Boolean(db.prepare("SELECT 1 FROM sync_clocks WHERE kind = ? AND id = ?").get(KIND, id));
const changedAt = (db, id) => db.prepare("SELECT at FROM sync_dirty WHERE kind = ? AND id = ?").get(KIND, id)?.at ?? new Date().toISOString();

const notShown = (db, id, state) => clocksOf(db, KIND, id).filter(({ field, mark }) => NOT_SHOWN.has(mark) && state[field] === null);
const valuesOf = (rows) => Object.fromEntries(rows.map(({ field, value }) => [field, value]));

function sharedState(db, id, thread) {
  const state = stateOf(thread);
  return { ...state, ...valuesOf(notShown(db, id, state)) };
}

function toProvider(next, { mailbox, folderId } = { mailbox: "inbox" }) {
  next.mailbox = mailbox;
  if (mailbox === "folder" && folderId) next.folderId = folderId;
  else delete next.folderId;
}

function withState(thread, fields, now = stateOf(thread)) {
  const next = { ...thread };
  const differs = (name) => !same(now[name], fields[name]);
  if (differs("labels")) fields.labels.length ? (next.labels = fields.labels) : delete next.labels;
  if (differs("comments")) fields.comments.length ? (next.comments = fields.comments) : delete next.comments;
  if (differs("category")) {
    if (fields.category) Object.assign(next, { smartCategory: fields.category, categoryChosen: true });
    else next.categoryChosen = false;
  }
  if (differs("muted")) next.isMuted = fields.muted;
  if (differs("setAside")) next.isSetAside = fields.setAside;
  if (differs("reminderAt")) next.reminderAt = fields.reminderAt;
  if (differs("assignment")) next.assignment = fields.assignment;
  if (differs("snoozedUntil")) {
    if (fields.snoozedUntil && (thread.mailbox === "snoozed" || SNOOZABLE.has(thread.mailbox))) {
      Object.assign(next, { mailbox: "snoozed", snoozedUntil: fields.snoozedUntil });
      delete next.folderId;
    } else if (!fields.snoozedUntil) {
      next.snoozedUntil = null;
      toProvider(next, thread.serverState);
    }
  }
  return next;
}

function save(db, row, next) {
  row.payload = JSON.stringify(next);
  db.prepare("UPDATE threads SET payload = ? WHERE id = ?").run(row.payload, row.id);
}

function putBack(db, id, row) {
  const left = clocksOf(db, KIND, id).filter(({ hash }) => hash === "");
  const thread = left.length ? parse(row.payload) : null;
  if (!thread) return;
  const now = stateOf(thread);
  const fields = { ...now };
  const times = {};
  const today = new Date().toISOString();
  const missed = valuesOf(left.filter(({ field, value }) => DUE_FIELDS.has(field) && now[field] === null && value !== null && value <= today));
  for (const { field, value, at } of left) {
    if (field in missed) {
      times[field] = at;
      continue;
    }
    if (same(now[field], DEFAULTS[field])) fields[field] = value;
    else if (Array.isArray(value)) fields[field] = [...value, ...now[field].filter((item) => !value.some((kept) => same(kept, item)))];
    times[field] = same(fields[field], value) ? at : changedAt(db, id);
  }
  const next = withState(thread, fields);
  save(db, row, next);
  writeClocks(db, KIND, id, onlyKeys({ ...stateOf(next), ...missed }, Object.keys(times)), times);
  for (const field of Object.keys(missed)) markClock(db, KIND, id, { field }, "missed");
}

const conversation = {
  kind: KIND,
  version: 1,
  sources: [
    {
      table: "threads",
      columns: ["payload"],
      id: syncIdSql,
      when: (row) => `(${hasState(row)} OR EXISTS (SELECT 1 FROM sync_clocks WHERE kind = '${KIND}' AND id = ${syncIdSql(row)}))`,
      changed: (before, after) => `${before}.payload IS NOT ${after}.payload AND json_valid(${before}.payload) AND json_valid(${after}.payload) AND ${rawState(before)} IS NOT ${rawState(after)}`
    }
  ],
  triggers: [{ on: "BEFORE INSERT ON threads", run: `${markLeftSql(KIND, syncIdSql("NEW"))} AND NOT EXISTS (SELECT 1 FROM threads WHERE id = NEW.id)` }],
  ids: (db) => {
    const emails = new Map();
    const emailOf = (accountId) => (emails.has(accountId) ? emails.get(accountId) : emails.set(accountId, emailOfAccount(db, accountId)).get(accountId));
    return db
      .prepare(`SELECT t.id, t.account_id FROM threads t WHERE (t.id LIKE '${GMAIL_IDS}' OR t.id LIKE '${OUTLOOK_IDS}') AND ${stateSql("t")} IS NOT ${EMPTY_SQL}`)
      .all()
      .flatMap((row) => (emailOf(row.account_id) ? [`${emailOf(row.account_id)}|${baseOf(row.id)}`] : []));
  },
  read: (db, id) => {
    const row = threadOf(db, id);
    if (row) putBack(db, id, row);
    const thread = row && parse(row.payload);
    if (!thread) return undefined;
    const state = sharedState(db, id, thread);
    if (fieldsHash(state) === EMPTY_STATE && !hasClocks(db, id)) return undefined;
    return { ...state, t: readClocks(db, KIND, id, state, DEFAULTS, changedAt(db, id)) };
  },
  apply: (db, id, fields) => {
    const row = threadOf(db, id);
    const thread = row && parse(row.payload);
    if (!thread) return false;
    const shown = stateOf(thread);
    const hidden = notShown(db, id, shown);
    const wanted = { ...shown, ...valuesOf(hidden), ...fields };
    const stays = hidden.filter(({ field, value }) => same(wanted[field], value));
    const settled = hidden.filter((row) => row.mark === "woken" && !stays.includes(row));
    const next = withState(thread, wanted, { ...shown, ...valuesOf([...stays, ...settled]) });
    if (settled.length && thread.mailbox === "inbox" && thread.serverState) {
      Object.assign(next, { isUnread: thread.serverState.isUnread, isPinned: thread.serverState.isPinned });
      if (next.mailbox !== "snoozed") toProvider(next, thread.serverState);
    }
    save(db, row, next);
    const after = { ...stateOf(next), ...valuesOf(stays) };
    writeClocks(db, KIND, id, onlyKeys(after, Object.keys(fields)), fields.t);
  },
  remove: () => {},
  ready: (db, ids) => {
    const accounts = new Map();
    const here = db.prepare("SELECT 1 FROM threads WHERE id IN (?, ?) AND account_id = ?");
    return ids.filter((id) => {
      const [email, base] = id.split("|");
      if (!accounts.has(email)) accounts.set(email, accountOfEmail(db, email));
      const accountId = accounts.get(email);
      return accountId && here.get(base, `${base}~${accountId}`, accountId);
    });
  },
  merge: mergeByField(FIELDS)
};

export default conversation;

function stillBlank(db, id) {
  const row = threadOf(db, id);
  return Boolean(row) && clocksOf(db, KIND, id).some(({ hash }) => hash === "") && fieldsHash(stateOf(parse(row.payload) ?? {})) === EMPTY_STATE;
}

export function keepState(db, threadIds) {
  if (!keeps(db)) return;
  const leaving = new Set(threadIds.map(baseOf));
  for (const { id } of db.prepare("SELECT id FROM sync_dirty WHERE kind = ?").all(KIND)) {
    if (leaving.has(id.slice(id.indexOf("|") + 1)) && !stillBlank(db, id)) conversation.read(db, id);
  }
}
