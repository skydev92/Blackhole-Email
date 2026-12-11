import { createHash } from "node:crypto";
import { fieldsHash } from "./record.js";

const TRIGGER_PREFIX = "sync:";
const NOW_SQL = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";
const SIGNATURE_META = "kinds_signature";
const TRIGGERS_META = "triggers_signature";
const CURSOR_META = "cursor";
const scannedMeta = (kind) => `scanned:${kind}`;
const mergedMeta = (kind) => `merged:${kind}`;
const BACKUP_META = "first_merge_backup";
const RESTORED_META = "restored";

const TABLES = `
  CREATE TABLE IF NOT EXISTS sync_dirty (
    kind TEXT NOT NULL,
    id TEXT NOT NULL,
    rev INTEGER NOT NULL DEFAULT 1,
    at TEXT NOT NULL,
    PRIMARY KEY (kind, id)
  ) WITHOUT ROWID;
  CREATE TABLE IF NOT EXISTS sync_records (
    kind TEXT NOT NULL,
    id TEXT NOT NULL,
    key TEXT NOT NULL,
    version INTEGER NOT NULL,
    hash TEXT,
    deleted INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (kind, id)
  ) WITHOUT ROWID;
  CREATE UNIQUE INDEX IF NOT EXISTS sync_records_key ON sync_records (key);
  CREATE TABLE IF NOT EXISTS sync_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  ) WITHOUT ROWID;
  CREATE TABLE IF NOT EXISTS sync_waiting (
    kind TEXT NOT NULL,
    id TEXT NOT NULL,
    key TEXT NOT NULL,
    version INTEGER NOT NULL,
    data TEXT NOT NULL,
    PRIMARY KEY (kind, id)
  ) WITHOUT ROWID;
  CREATE TABLE IF NOT EXISTS sync_accounts (
    id TEXT PRIMARY KEY,
    mark TEXT,
    signed_in_at TEXT,
    seen_at TEXT
  ) WITHOUT ROWID;
  CREATE TABLE IF NOT EXISTS sync_away (
    kind TEXT NOT NULL,
    id TEXT NOT NULL,
    email TEXT NOT NULL,
    value TEXT NOT NULL,
    PRIMARY KEY (kind, id, email)
  ) WITHOUT ROWID;
  CREATE TABLE IF NOT EXISTS sync_clocks (
    kind TEXT NOT NULL,
    id TEXT NOT NULL,
    field TEXT NOT NULL,
    hash TEXT NOT NULL,
    value TEXT NOT NULL,
    at TEXT NOT NULL,
    mark TEXT,
    PRIMARY KEY (kind, id, field)
  ) WITHOUT ROWID;
`;

const markDirty = (kind, ids, guard = "1") =>
  `INSERT INTO sync_dirty (kind, id, at) SELECT '${kind}', x.id, ${NOW_SQL} FROM (${ids}) x WHERE ${guard} AND x.id IS NOT NULL
    ON CONFLICT (kind, id) DO UPDATE SET rev = rev + 1, at = excluded.at;`;

const SAVE_RECORD = `INSERT INTO sync_records (kind, id, key, version, hash, deleted) VALUES (?, ?, ?, ?, ?, ?)
  ON CONFLICT (kind, id) DO UPDATE SET key = excluded.key, version = excluded.version, hash = excluded.hash, deleted = excluded.deleted
    WHERE (key, version, hash, deleted) IS NOT (excluded.key, excluded.version, excluded.hash, excluded.deleted)`;
const PARK = `INSERT INTO sync_waiting (kind, id, key, version, data) VALUES (?, ?, ?, ?, ?)
  ON CONFLICT (kind, id) DO UPDATE SET key = excluded.key, version = excluded.version, data = excluded.data
    WHERE (key, version, data) IS NOT (excluded.key, excluded.version, excluded.data)`;

function triggersOf(kinds) {
  const triggers = [];
  for (const { kind, sources, triggers: own = [] } of kinds) {
    for (const { on, run } of own) triggers.push(`CREATE TRIGGER "${TRIGGER_PREFIX}${kind}:${on}" ${on} BEGIN ${run}; END`);
    for (const { table, id, fanOut, columns, when, changed } of sources) {
      const name = (letter) => `"${TRIGGER_PREFIX}${kind}:${table}:${letter}"`;
      const ids = (row) => (fanOut ? fanOut(row) : `SELECT ${id(row)} AS id`);
      const interesting = (row) => (when ? when(row) : "1");
      const updated = when ? `(${when("OLD")}) OR (${when("NEW")})` : "1";
      const guard = changed ? `(${changed("OLD", "NEW")})` : updated;
      triggers.push(
        `CREATE TRIGGER ${name("i")} AFTER INSERT ON ${table} BEGIN ${markDirty(kind, ids("NEW"), interesting("NEW"))} END`,
        `CREATE TRIGGER ${name("u")} AFTER UPDATE${columns ? ` OF ${columns.join(", ")}` : ""} ON ${table} BEGIN
          ${markDirty(kind, ids("NEW"), guard)}
          ${id ? markDirty(kind, `SELECT ${id("OLD")} AS id WHERE ${guard} AND ${id("OLD")} IS NOT ${id("NEW")}`, guard) : ""}
        END`,
        `CREATE TRIGGER ${name("d")} AFTER DELETE ON ${table} BEGIN ${markDirty(kind, ids("OLD"), interesting("OLD"))} END`
      );
    }
  }
  return triggers;
}

export function createTracker({ db, inTransaction }) {
  const get = (key) => db.prepare("SELECT value FROM sync_meta WHERE key = ?").get(key)?.value ?? null;
  const set = (key, value) => void db.prepare("INSERT OR REPLACE INTO sync_meta (key, value) VALUES (?, ?)").run(key, String(value));
  const hasTables = () => Boolean(db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'sync_meta'").get());

  function dropTriggers() {
    for (const { name } of db.prepare("SELECT name FROM sqlite_master WHERE type = 'trigger' AND name LIKE ?").all(`${TRIGGER_PREFIX}%`)) {
      db.exec(`DROP TRIGGER "${name}"`);
    }
  }

  function install(registry) {
    const scanned = [];
    inTransaction(() => {
      db.exec(TABLES);
      const triggers = triggersOf(registry.all);
      const signature = createHash("sha256").update(triggers.join("\n")).digest("hex");
      if (get(TRIGGERS_META) !== signature) {
        dropTriggers();
        for (const sql of triggers) db.exec(sql);
        set(TRIGGERS_META, signature);
      }
      if (get(SIGNATURE_META) !== registry.signature) {
        set(CURSOR_META, 0);
        set(SIGNATURE_META, registry.signature);
      }
      const enqueue = db.prepare(`INSERT INTO sync_dirty (kind, id, at) VALUES (?, ?, ${NOW_SQL}) ON CONFLICT (kind, id) DO NOTHING`);
      for (const kind of registry.all) {
        if (get(scannedMeta(kind.kind)) === String(kind.version)) continue;
        kind.fill?.(db);
        for (const id of kind.ids(db)) enqueue.run(kind.kind, id);
        set(scannedMeta(kind.kind), kind.version);
        scanned.push(kind.kind);
      }
    });
    return { scanned };
  }

  function reset(registry) {
    inTransaction(() => {
      db.exec("DELETE FROM sync_records; DELETE FROM sync_dirty; DELETE FROM sync_waiting; DELETE FROM sync_clocks; DELETE FROM sync_meta WHERE key LIKE 'scanned:%'");
      set(CURSOR_META, 0);
    });
    install(registry);
  }

  function uninstall() {
    inTransaction(() => {
      dropTriggers();
      db.exec("DROP TABLE IF EXISTS sync_dirty; DROP TABLE IF EXISTS sync_records; DROP TABLE IF EXISTS sync_meta; DROP TABLE IF EXISTS sync_waiting; DROP TABLE IF EXISTS sync_clocks; DROP TABLE IF EXISTS sync_accounts; DROP TABLE IF EXISTS sync_away;");
    });
  }

  const allDirty = () => new Map(db.prepare("SELECT kind, id, rev FROM sync_dirty").all().map((entry) => [`${entry.kind}\0${entry.id}`, entry]));

  function quietly(registry, run) {
    const before = allDirty();
    const result = run();
    for (const [key, { kind: name, id }] of allDirty()) {
      const kind = before.has(key) ? null : registry.get(name);
      if (!kind || kind.secret) continue;
      const local = kind.read(db, id);
      const known = api.record(name, id);
      if (local === undefined) api.clearDirty(name, id);
      else if (known) {
        api.saveRecord({ ...known, hash: local && fieldsHash(local), deleted: local === null });
        api.clearDirty(name, id);
      }
    }
    return result;
  }

  const recordOf = (row) => row && { ...row, deleted: Boolean(row.deleted) };

  const api = {
    installed: hasTables,
    quietly,
    install,
    reset,
    uninstall,
    meta: { get, set },
    cursor: () => Number(get(CURSOR_META) ?? 0),
    setCursor: (seq) => set(CURSOR_META, seq),
    dirtySpan: () => db.prepare("SELECT min(at) AS first, max(at) AS last FROM sync_dirty WHERE kind NOT IN ('ai-brief', 'ai-result', 'event-note')").get(),
    dirty: (limit) => db.prepare("SELECT kind, id, rev, at FROM sync_dirty ORDER BY kind <> 'account', kind IN ('ai-brief', 'ai-result', 'event-note'), at, kind, id LIMIT ?").all(limit),
    dirtyEntry: (kind, id) => db.prepare("SELECT kind, id, rev, at FROM sync_dirty WHERE kind = ? AND id = ?").get(kind, id) ?? null,
    touch: (kind, id) => void db.prepare(`INSERT INTO sync_dirty (kind, id, at) VALUES (?, ?, ${NOW_SQL}) ON CONFLICT (kind, id) DO UPDATE SET rev = rev + 1, at = excluded.at`).run(kind, id),
    clearDirty: (kind, id, rev = null) => void db.prepare("DELETE FROM sync_dirty WHERE kind = ? AND id = ? AND (? IS NULL OR rev = ?)").run(kind, id, rev, rev),
    record: (kind, id) => recordOf(db.prepare("SELECT kind, id, key, version, hash, deleted FROM sync_records WHERE kind = ? AND id = ?").get(kind, id)) ?? null,
    recordByKey: (key) => recordOf(db.prepare("SELECT kind, id, key, version, hash, deleted FROM sync_records WHERE key = ?").get(key)) ?? null,
    saveRecord: ({ kind, id, key, version, hash = null, deleted = false }) =>
      void db.prepare(SAVE_RECORD).run(kind, id, key, version, hash, deleted ? 1 : 0),
    park: ({ kind, id, key, version, data }) => void db.prepare(PARK).run(kind, id, key, version, data),
    parked: (kind) => db.prepare("SELECT id FROM sync_waiting WHERE kind = ? ORDER BY id").all(kind).map((row) => row.id),
    parkedRow: (kind, id) => db.prepare("SELECT kind, id, key, version, data FROM sync_waiting WHERE kind = ? AND id = ?").get(kind, id),
    isRestored: () => get(RESTORED_META) === "1",
    markRestored: (restored) => set(RESTORED_META, restored ? "1" : "0"),
    unknownToCloud: () => db.prepare("SELECT kind, id FROM sync_records WHERE version = 0").all(),
    forget: (kind, id) => void db.prepare("DELETE FROM sync_records WHERE kind = ? AND id = ?").run(kind, id),
    unpark: (kind, id) => void db.prepare("DELETE FROM sync_waiting WHERE kind = ? AND id = ?").run(kind, id),
    isMerged: (kind) => get(mergedMeta(kind.kind)) === String(kind.version),
    markMerged: (registry) => registry.all.forEach((kind) => set(mergedMeta(kind.kind), kind.version)),
    backedUp: (registry) => get(BACKUP_META) === registry.signature,
    markBackedUp: (registry) => set(BACKUP_META, registry.signature),
    countRecords: (kind) => db.prepare("SELECT count(*) AS n FROM sync_records WHERE kind = ? AND deleted = 0").get(kind).n
  };
  return api;
}
