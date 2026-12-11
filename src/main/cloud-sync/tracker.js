import { createHash } from "node:crypto";

const TRIGGER_PREFIX = "sync:";
const NOW_SQL = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";
const SIGNATURE_META = "kinds_signature";
const TRIGGERS_META = "triggers_signature";
const CURSOR_META = "cursor";
const scannedMeta = (kind) => `scanned:${kind}`;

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
`;

const markDirty = (kind, id) =>
  `INSERT INTO sync_dirty (kind, id, at) VALUES ('${kind}', ${id}, ${NOW_SQL}) ON CONFLICT (kind, id) DO UPDATE SET rev = rev + 1, at = excluded.at;`;

function triggersOf(kinds) {
  const triggers = [];
  for (const { kind, sources } of kinds) {
    for (const { table, id, columns } of sources) {
      const name = (letter) => `"${TRIGGER_PREFIX}${kind}:${table}:${letter}"`;
      triggers.push(
        `CREATE TRIGGER ${name("i")} AFTER INSERT ON ${table} BEGIN ${markDirty(kind, id("NEW"))} END`,
        `CREATE TRIGGER ${name("u")} AFTER UPDATE${columns ? ` OF ${columns.join(", ")}` : ""} ON ${table} BEGIN
          ${markDirty(kind, id("NEW"))}
          INSERT INTO sync_dirty (kind, id, at) SELECT '${kind}', ${id("OLD")}, ${NOW_SQL} WHERE ${id("OLD")} IS NOT ${id("NEW")}
            ON CONFLICT (kind, id) DO UPDATE SET rev = rev + 1, at = excluded.at;
        END`,
        `CREATE TRIGGER ${name("d")} AFTER DELETE ON ${table} BEGIN ${markDirty(kind, id("OLD"))} END`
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
        for (const id of kind.ids(db)) enqueue.run(kind.kind, id);
        set(scannedMeta(kind.kind), kind.version);
        scanned.push(kind.kind);
      }
    });
    return { scanned };
  }

  function reset(registry) {
    inTransaction(() => {
      db.exec("DELETE FROM sync_records; DELETE FROM sync_dirty; DELETE FROM sync_meta WHERE key LIKE 'scanned:%'");
      set(CURSOR_META, 0);
    });
    install(registry);
  }

  function uninstall() {
    inTransaction(() => {
      dropTriggers();
      db.exec("DROP TABLE IF EXISTS sync_dirty; DROP TABLE IF EXISTS sync_records; DROP TABLE IF EXISTS sync_meta;");
    });
  }

  const recordOf = (row) => row && { ...row, deleted: Boolean(row.deleted) };

  return {
    installed: hasTables,
    install,
    reset,
    uninstall,
    meta: { get, set },
    cursor: () => Number(get(CURSOR_META) ?? 0),
    setCursor: (seq) => set(CURSOR_META, seq),
    dirtySpan: () => db.prepare("SELECT min(at) AS first, max(at) AS last FROM sync_dirty").get(),
    dirty: (limit) => db.prepare("SELECT kind, id, rev, at FROM sync_dirty ORDER BY at, kind, id LIMIT ?").all(limit),
    dirtyEntry: (kind, id) => db.prepare("SELECT kind, id, rev, at FROM sync_dirty WHERE kind = ? AND id = ?").get(kind, id) ?? null,
    touch: (kind, id) => void db.prepare(`INSERT INTO sync_dirty (kind, id, at) VALUES (?, ?, ${NOW_SQL}) ON CONFLICT (kind, id) DO UPDATE SET rev = rev + 1, at = excluded.at`).run(kind, id),
    clearDirty: (kind, id, rev = null) => void db.prepare("DELETE FROM sync_dirty WHERE kind = ? AND id = ? AND (? IS NULL OR rev = ?)").run(kind, id, rev, rev),
    record: (kind, id) => recordOf(db.prepare("SELECT kind, id, key, version, hash, deleted FROM sync_records WHERE kind = ? AND id = ?").get(kind, id)) ?? null,
    recordByKey: (key) => recordOf(db.prepare("SELECT kind, id, key, version, hash, deleted FROM sync_records WHERE key = ?").get(key)) ?? null,
    saveRecord: ({ kind, id, key, version, hash = null, deleted = false }) =>
      void db.prepare("INSERT OR REPLACE INTO sync_records (kind, id, key, version, hash, deleted) VALUES (?, ?, ?, ?, ?, ?)").run(kind, id, key, version, hash, deleted ? 1 : 0),
    countRecords: (kind) => db.prepare("SELECT count(*) AS n FROM sync_records WHERE kind = ? AND deleted = 0").get(kind).n
  };
}
