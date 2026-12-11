import { fieldsHash } from "./record.js";

const save = (db, kind, id, field, value, at, mark = null) =>
  void db.prepare("INSERT OR REPLACE INTO sync_clocks (kind, id, field, hash, value, at, mark) VALUES (?, ?, ?, ?, ?, ?, ?)").run(kind, id, field, fieldsHash(value), JSON.stringify(value), at, mark);

const withValue = (row) => ({ ...row, value: JSON.parse(row.value) });

export const clocksOf = (db, kind, id) => db.prepare("SELECT field, hash, value, at, mark FROM sync_clocks WHERE kind = ? AND id = ?").all(kind, id).map(withValue);

export const clocksMarked = (db, kind, mark) => db.prepare("SELECT id, field, value FROM sync_clocks WHERE kind = ? AND mark = ?").all(kind, mark).map(withValue);

export const markClock = (db, kind, id, { field }, mark) => void db.prepare("UPDATE sync_clocks SET mark = ? WHERE kind = ? AND id = ? AND field = ?").run(mark, kind, id, field);

export const clearedByItself = (db, kind, id, { field, at }) => save(db, kind, id, field, null, at && `${at}~`);

export const markLeftSql = (kind, id) => `UPDATE sync_clocks SET hash = '' WHERE kind = '${kind}' AND id = ${id}`;

export function readClocks(db, kind, id, values, defaults, changedAt) {
  const rows = new Map(clocksOf(db, kind, id).map((row) => [row.field, row]));
  const times = {};
  for (const [field, value] of Object.entries(values)) {
    const hash = fieldsHash(value);
    const row = rows.get(field);
    if (row?.hash === hash) {
      times[field] = row.at;
      continue;
    }
    times[field] = !row && hash === fieldsHash(defaults[field]) ? "" : changedAt;
    save(db, kind, id, field, value, times[field]);
  }
  return times;
}

export function writeClocks(db, kind, id, values, times) {
  const rows = new Map(clocksOf(db, kind, id).map((row) => [row.field, row]));
  for (const [field, value] of Object.entries(values)) {
    const row = rows.get(field);
    save(db, kind, id, field, value, times?.[field] ?? "", row?.hash === fieldsHash(value) ? row.mark : "cloud");
  }
}

export function mergeByField(names) {
  return (local, remote) => {
    const fields = { t: {} };
    for (const name of names) {
      const mine = local.fields.t?.[name] ?? "";
      const theirs = remote.fields.t?.[name] ?? "";
      const keepMine = !(name in remote.fields) || mine > theirs || (mine === theirs && fieldsHash(local.fields[name]) > fieldsHash(remote.fields[name]));
      const side = keepMine ? local.fields : remote.fields;
      fields[name] = side[name];
      fields.t[name] = side.t?.[name] ?? "";
    }
    return fields;
  };
}
