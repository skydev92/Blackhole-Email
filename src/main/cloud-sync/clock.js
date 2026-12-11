import { fieldsHash } from "./record.js";

const save = (db, kind, id, field, hash, at) => void db.prepare("INSERT OR REPLACE INTO sync_clocks (kind, id, field, hash, at) VALUES (?, ?, ?, ?, ?)").run(kind, id, field, hash, at);

export function readClocks(db, kind, id, values, defaults, changedAt) {
  const rows = new Map(db.prepare("SELECT field, hash, at FROM sync_clocks WHERE kind = ? AND id = ?").all(kind, id).map((row) => [row.field, row]));
  const times = {};
  for (const [field, value] of Object.entries(values)) {
    const hash = fieldsHash(value);
    const row = rows.get(field);
    if (row?.hash === hash) {
      times[field] = row.at;
      continue;
    }
    times[field] = !row && hash === fieldsHash(defaults[field]) ? "" : changedAt;
    save(db, kind, id, field, hash, times[field]);
  }
  return times;
}

export function writeClocks(db, kind, id, values, times) {
  for (const [field, value] of Object.entries(values)) save(db, kind, id, field, fieldsHash(value), times?.[field] ?? "");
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
