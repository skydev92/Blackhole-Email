import { merge } from "./merge.js";

export const parse = (payload) => {
  try {
    return JSON.parse(payload);
  } catch {
    return null;
  }
};

export function payloadKind({ kind, table, key, sources, eligible = () => true, absent = null, out, into, write, remove, merge: how = merge.newest }) {
  const rowOf = (db, id) => db.prepare(`SELECT payload FROM ${table} WHERE ${key} = ?`).get(id);
  return {
    kind,
    version: 1,
    sources,
    ids: (db) => db.prepare(`SELECT ${key} AS id, payload FROM ${table}`).all().flatMap((row) => {
      const payload = parse(row.payload);
      return payload && eligible(payload, db) ? [row.id] : [];
    }),
    read: (db, id) => {
      const row = rowOf(db, id);
      if (!row) return absent;
      const payload = parse(row.payload);
      return payload && eligible(payload, db) ? out(payload, db, id) : undefined;
    },
    apply: (db, id, fields) => {
      const row = rowOf(db, id);
      const payload = into(fields, row ? parse(row.payload) : null, db, id);
      if (!payload) return false;
      write(db, id, payload);
    },
    remove: remove ?? ((db, id) => void db.prepare(`DELETE FROM ${table} WHERE ${key} = ?`).run(id)),
    merge: how
  };
}

export const onlyKeys = (value, names) => Object.fromEntries(Object.entries(value ?? {}).filter(([name]) => names.includes(name)));
export const withoutKeys = (value, names) => Object.fromEntries(Object.entries(value).filter(([name]) => !names.includes(name)));
export const withoutPayloadKeys = (row, names) => names.reduce((sql, name) => `json_remove(${sql}, '$.${name}')`, `${row}.payload`);
