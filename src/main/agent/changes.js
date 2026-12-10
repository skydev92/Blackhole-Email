import { AsyncLocalStorage } from "node:async_hooks";

/**
 * Who is changing the data right now: "user" inside the window's IPC handlers, "agent:<clientId>"
 * inside an agent's tool call, "rule" inside AI sorting, and "sync" for everything else (sync,
 * timers, the outbox). The change-journal triggers read it through `agent_change_source()`.
 */
const changeSource = new AsyncLocalStorage();

export function runAs(source, work) {
  return changeSource.run(source, work);
}

export function currentSource() {
  return changeSource.getStore() ?? "sync";
}

export const JOURNAL_DAYS = 90;
const IDEMPOTENCY_HOURS = 24;

/** The tables agents need, made once by the migration "adding the tables for AI agents". */
export function createAgentTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS agent_versions (
      entity TEXT NOT NULL,
      id TEXT NOT NULL,
      version INTEGER NOT NULL,
      PRIMARY KEY (entity, id)
    );
    CREATE TABLE IF NOT EXISTS agent_changes (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      at TEXT NOT NULL,
      entity TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      account_id TEXT,
      kind TEXT NOT NULL,
      before TEXT,
      after TEXT,
      source TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS agent_changes_at ON agent_changes (at);
    CREATE INDEX IF NOT EXISTS agent_changes_entity ON agent_changes (entity, entity_id);
    CREATE TABLE IF NOT EXISTS agent_idempotency (
      client_id TEXT NOT NULL,
      tool TEXT NOT NULL,
      key TEXT NOT NULL,
      result TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (client_id, tool, key)
    );
    CREATE TABLE IF NOT EXISTS agent_clients (
      id TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      secret_cipher TEXT
    );
    CREATE TABLE IF NOT EXISTS agent_tokens (
      hash TEXT PRIMARY KEY,
      client_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      scopes TEXT NOT NULL,
      resource TEXT,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS agent_tokens_client ON agent_tokens (client_id);
    CREATE TABLE IF NOT EXISTS agent_approvals (
      id TEXT PRIMARY KEY,
      client_id TEXT NOT NULL,
      tool TEXT NOT NULL,
      args_hash TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS agent_audit (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      at TEXT NOT NULL,
      client_id TEXT NOT NULL,
      tool TEXT NOT NULL,
      scope TEXT,
      targets TEXT NOT NULL,
      result TEXT NOT NULL,
      approval_id TEXT
    );
    CREATE INDEX IF NOT EXISTS agent_audit_at ON agent_audit (at);
  `);
}

/**
 * What the journal keeps of each record: the fields agents filter and act on, never bodies or
 * other text from a message. `p` is the payload column expression.
 */
const PROJECTIONS = {
  thread: (p) => `json_object(
    'mailbox', json_extract(${p}, '$.mailbox'),
    'folderId', json_extract(${p}, '$.folderId'),
    'isUnread', json_extract(${p}, '$.isUnread'),
    'isPinned', json_extract(${p}, '$.isPinned'),
    'isPriority', json_extract(${p}, '$.isPriority'),
    'isMuted', json_extract(${p}, '$.isMuted'),
    'isSetAside', json_extract(${p}, '$.isSetAside'),
    'snoozedUntil', json_extract(${p}, '$.snoozedUntil'),
    'reminderAt', json_extract(${p}, '$.reminderAt'),
    'scheduledSendAt', json_extract(${p}, '$.scheduledSendAt'),
    'smartCategory', json_extract(${p}, '$.smartCategory'),
    'labels', json(coalesce(json_extract(${p}, '$.labels'), '[]')),
    'messageCount', json_array_length(${p}, '$.messages'),
    'lastMessageId', json_extract(${p}, '$.messages[#-1].id'),
    'lastIsMe', json_extract(${p}, '$.messages[#-1].isMe'),
    'deliveryStatus', json_extract(${p}, '$.messages[#-1].deliveryStatus'),
    'draftRevision', json_extract(${p}, '$.draft.revision'),
    'rsvp', json_extract(${p}, '$.calendarInvite.rsvp')
  )`,
  event: (p) => `json_object(
    'startAt', json_extract(${p}, '$.startAt'),
    'endAt', json_extract(${p}, '$.endAt'),
    'isAllDay', json_extract(${p}, '$.isAllDay'),
    'rsvp', json_extract(${p}, '$.rsvp'),
    'attendees', json(coalesce(json_extract(${p}, '$.attendees'), '[]')),
    'seriesId', json_extract(${p}, '$.series.id'),
    'calendarId', json_extract(${p}, '$.calendarId'),
    'readOnly', json_extract(${p}, '$.readOnly')
  )`,
  series: (p) => `json_object(
    'repeat', json(coalesce(json_extract(${p}, '$.repeat'), 'null')),
    'timeZone', json_extract(${p}, '$.timeZone'),
    'except', json(coalesce(json_extract(${p}, '$.except'), '[]')),
    'startAt', json_extract(${p}, '$.event.startAt'),
    'endAt', json_extract(${p}, '$.event.endAt')
  )`
};

/** Tables whose records carry a version; those with a projection are journalled too. */
const TRACKED = [
  { table: "threads", entity: "thread", account: (r) => `${r}.account_id` },
  { table: "calendar_events", entity: "event", account: (r) => `json_extract(${r}.payload, '$.accountId')` },
  { table: "calendar_series", entity: "series", account: (r) => `${r}.account_id` },
  { table: "automation_rules", entity: "rule" },
  { table: "profiles", entity: "profile" },
  { table: "templates", entity: "template" }
];

const NOW = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";

/**
 * Temporary triggers on this connection that keep versions and the change journal for every write,
 * whatever makes it. `INSERT OR REPLACE` deletes the old row without firing delete triggers, so a
 * BEFORE INSERT trigger keeps the old payload and the AFTER INSERT trigger compares against it.
 *
 * A record deleted and put back under the same id in one change, as the app does with the times of
 * a repeating event it changes whole, is one update: its version goes on rising, and its journal
 * row says what changed instead of a delete and a create. One change is one synchronous run of the
 * app's code, which `agent_batch()` numbers; a version is kept when its record is deleted, so a
 * record put back later still never repeats a version.
 */
export function installChangeTracking(db) {
  db.function("agent_change_source", { deterministic: false, varargs: false }, () => currentSource());
  let batch = 0;
  let batchOpen = false;
  db.function("agent_batch", { deterministic: false, varargs: false }, () => {
    if (!batchOpen) {
      batchOpen = true;
      batch++;
      queueMicrotask(() => {
        batchOpen = false;
      });
    }
    return batch;
  });
  db.exec(`
    CREATE TEMP TABLE IF NOT EXISTS agent_pre (entity TEXT NOT NULL, id TEXT NOT NULL, payload TEXT, PRIMARY KEY (entity, id));
    CREATE TEMP TABLE IF NOT EXISTS agent_gone (entity TEXT NOT NULL, id TEXT NOT NULL, payload TEXT, seq INTEGER, batch INTEGER NOT NULL, PRIMARY KEY (entity, id));
    CREATE INDEX IF NOT EXISTS temp.agent_gone_batch ON agent_gone (batch);
  `);
  for (const { table, entity, account } of TRACKED) {
    const project = PROJECTIONS[entity];
    const pre = `(SELECT payload FROM temp.agent_pre WHERE entity = '${entity}' AND id = NEW.id)`;
    const gone = (what) => `(SELECT ${what} FROM temp.agent_gone WHERE entity = '${entity}' AND id = NEW.id AND batch = agent_batch())`;
    const was = `coalesce(${pre}, ${gone("payload")})`;
    const journal = (kind, before, after, row, when) => project ? `INSERT INTO main.agent_changes (at, entity, entity_id, account_id, kind, before, after, source)
        SELECT ${NOW}, '${entity}', ${row}.id, ${account(row)}, ${kind}, ${before}, ${after}, agent_change_source() WHERE ${when};` : "";
    db.exec(`
      CREATE TEMP TRIGGER IF NOT EXISTS agent_${entity}_pre BEFORE INSERT ON main.${table} BEGIN
        DELETE FROM temp.agent_pre WHERE entity = '${entity}' AND id = NEW.id;
        INSERT INTO temp.agent_pre (entity, id, payload) SELECT '${entity}', NEW.id, payload FROM main.${table} WHERE id = NEW.id;
      END;
      CREATE TEMP TRIGGER IF NOT EXISTS agent_${entity}_inserted AFTER INSERT ON main.${table}
      WHEN ${pre} IS NOT NEW.payload OR ${gone("1")} IS NOT NULL BEGIN
        DELETE FROM main.agent_changes WHERE seq = ${gone("seq")};
        INSERT INTO main.agent_versions (entity, id, version) SELECT '${entity}', NEW.id, 1 WHERE ${was} IS NOT NEW.payload
          ON CONFLICT (entity, id) DO UPDATE SET version = version + 1;
        ${journal(
          `CASE WHEN ${was} IS NULL THEN 'create' ELSE 'update' END`,
          project ? `CASE WHEN ${was} IS NULL THEN NULL ELSE ${project(was)} END` : "NULL",
          project ? project("NEW.payload") : "NULL",
          "NEW",
          project ? `${was} IS NULL OR ${project(was)} IS NOT ${project("NEW.payload")}` : "1"
        )}
        DELETE FROM temp.agent_pre WHERE entity = '${entity}' AND id = NEW.id;
        DELETE FROM temp.agent_gone WHERE entity = '${entity}' AND id = NEW.id;
      END;
      CREATE TEMP TRIGGER IF NOT EXISTS agent_${entity}_updated AFTER UPDATE OF payload ON main.${table}
      WHEN OLD.payload IS NOT NEW.payload BEGIN
        INSERT INTO main.agent_versions (entity, id, version) VALUES ('${entity}', NEW.id, 1)
          ON CONFLICT (entity, id) DO UPDATE SET version = version + 1;
        ${journal("'update'", project ? project("OLD.payload") : "NULL", project ? project("NEW.payload") : "NULL", "NEW",
          project ? `${project("OLD.payload")} IS NOT ${project("NEW.payload")}` : "1")}
      END;
      CREATE TEMP TRIGGER IF NOT EXISTS agent_${entity}_deleted AFTER DELETE ON main.${table} BEGIN
        DELETE FROM temp.agent_gone WHERE batch < agent_batch();
        ${journal("'delete'", project ? project("OLD.payload") : "NULL", "NULL", "OLD", "1")}
        INSERT OR REPLACE INTO temp.agent_gone (entity, id, payload, seq, batch)
          VALUES ('${entity}', OLD.id, OLD.payload, ${project ? `(SELECT max(seq) FROM main.agent_changes WHERE entity = '${entity}' AND entity_id = OLD.id)` : "NULL"}, agent_batch());
      END;
    `);
  }
}

/** A record's version: 0 until its first change after tracking began. */
export function versionOf(db, entity, id) {
  return db.prepare("SELECT version FROM agent_versions WHERE entity = ? AND id = ?").get(entity, id)?.version ?? 0;
}

export function versionsOf(db, entity, ids) {
  if (ids.length === 0) return new Map();
  const rows = db.prepare("SELECT id, version FROM agent_versions WHERE entity = ? AND id IN (SELECT value FROM json_each(?))").all(entity, JSON.stringify(ids));
  return new Map(rows.map((r) => [r.id, r.version]));
}

const EVENT_TIME_FIELDS = new Set(["startAt", "endAt", "isAllDay"]);

/** The fields that differ, and a kind more telling than create/update/delete. */
export function describeChange(entity, kind, before, after) {
  if (kind !== "update" || !before || !after) {
    return { fields: Object.keys(after ?? before ?? {}), kind };
  }
  const fields = Object.keys(after).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]));
  const changed = new Set(fields);
  let detail = "update";
  if (entity === "thread") {
    if ((after.messageCount ?? 0) > (before.messageCount ?? 0)) detail = after.lastIsMe ? "sent" : "message_added";
    else if (changed.has("deliveryStatus")) detail = after.deliveryStatus === "failed" ? "send_failed" : after.deliveryStatus == null ? "sent" : "delivery";
    else if (changed.has("mailbox") || changed.has("folderId")) detail = "moved";
    else if (changed.has("rsvp")) detail = "rsvp";
    else if (changed.has("draftRevision")) detail = "draft";
  } else if (entity === "event") {
    if (fields.some((f) => EVENT_TIME_FIELDS.has(f))) detail = "rescheduled";
    else if (changed.has("rsvp")) detail = "rsvp";
    else if (changed.has("attendees")) detail = "attendees";
  } else if (entity === "series") {
    if (changed.has("except")) detail = "occurrence_cancelled";
    else if (changed.has("startAt") || changed.has("endAt") || changed.has("repeat")) detail = "rescheduled";
  }
  return { fields, kind: detail };
}

/**
 * Journal rows after `since` (a seq), oldest first, for the accounts given only. `ids` narrows to
 * records; `entities` to kinds of record. `newest` takes the latest `limit` rows instead of the earliest.
 */
export function readChanges(db, { since = 0, limit = 50, accountIds, entities, ids, fromAt, newest = false } = {}) {
  const where = ["seq > ?", "account_id IN (SELECT value FROM json_each(?))"];
  const params = [since, JSON.stringify([...accountIds])];
  if (entities?.length) {
    where.push("entity IN (SELECT value FROM json_each(?))");
    params.push(JSON.stringify(entities));
  }
  if (ids?.length) {
    where.push("entity_id IN (SELECT value FROM json_each(?))");
    params.push(JSON.stringify(ids));
  }
  if (fromAt) {
    where.push("at >= ?");
    params.push(fromAt);
  }
  const rows = db.prepare(`SELECT * FROM agent_changes WHERE ${where.join(" AND ")} ORDER BY seq ${newest ? "DESC" : "ASC"} LIMIT ?`).all(...params, limit + 1);
  const more = rows.length > limit;
  const kept = rows.slice(0, limit);
  if (newest) kept.reverse();
  return {
    changes: kept.map((r) => {
      const before = r.before ? JSON.parse(r.before) : null;
      const after = r.after ? JSON.parse(r.after) : null;
      const { fields, kind } = describeChange(r.entity, r.kind, before, after);
      return { seq: r.seq, at: r.at, entity: r.entity, id: r.entity_id, accountId: r.account_id, kind, fields, before, after, source: r.source };
    }),
    more
  };
}

export function latestChangeSeq(db) {
  return db.prepare("SELECT max(seq) AS seq FROM agent_changes").get()?.seq ?? 0;
}

const idempotencyCut = (now) => new Date(now - IDEMPOTENCY_HOURS * 36e5).toISOString();

/**
 * The result a call with this idempotency key returned in the last 24 hours, with the hash of the
 * arguments it ran with; null when there is none. Rows written before the hash was kept have
 * argsHash null.
 */
export function rememberedResult(db, clientId, tool, key, now = Date.now()) {
  const row = db.prepare("SELECT result FROM agent_idempotency WHERE client_id = ? AND tool = ? AND key = ? AND created_at >= ?").get(clientId, tool, key, idempotencyCut(now));
  if (!row) return null;
  const stored = JSON.parse(row.result);
  return stored?.argsHash !== void 0 && stored.outcome ? stored : { argsHash: null, outcome: stored };
}

export function rememberResult(db, clientId, tool, key, argsHash, outcome) {
  db.prepare("INSERT OR REPLACE INTO agent_idempotency (client_id, tool, key, result, created_at) VALUES (?, ?, ?, ?, ?)").run(
    clientId,
    tool,
    key,
    JSON.stringify({ argsHash, outcome }),
    new Date().toISOString()
  );
}

/**
 * Drops journal and audit rows past 90 days, idempotency keys past 24 hours, spent approvals and
 * tokens, and the versions of records that are gone and have left nothing in the journal.
 */
export function pruneAgentData(db, now = Date.now()) {
  const journalCut = new Date(now - JOURNAL_DAYS * 864e5).toISOString();
  db.prepare("DELETE FROM agent_changes WHERE at < ?").run(journalCut);
  for (const { table, entity } of TRACKED) {
    db.prepare(
      `DELETE FROM agent_versions WHERE entity = ? AND id NOT IN (SELECT id FROM ${table})
         AND NOT EXISTS (SELECT 1 FROM agent_changes c WHERE c.entity = agent_versions.entity AND c.entity_id = agent_versions.id)`
    ).run(entity);
  }
  db.prepare("DELETE FROM agent_audit WHERE at < ?").run(journalCut);
  db.prepare("DELETE FROM agent_idempotency WHERE created_at < ?").run(idempotencyCut(now));
  db.prepare("DELETE FROM agent_approvals WHERE expires_at < ?").run(new Date(now - 864e5).toISOString());
  db.prepare("DELETE FROM agent_tokens WHERE expires_at < ?").run(now);
}
