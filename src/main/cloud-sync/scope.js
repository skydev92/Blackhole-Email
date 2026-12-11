import { accountOfEmail, emailOfAccount } from "./accounts.js";

const emailSql = (row) => `CASE WHEN json_valid(${row}.payload) THEN lower(trim(json_extract(${row}.payload, '$.email'))) END`;

const renameSql = (table, column, path, from, to) => `UPDATE ${table} SET ${column} = json_set(${column}, '${path}', json((
    SELECT json_group_array(CASE WHEN value = ${from} THEN ${to} ELSE value END) FROM json_each(${table}.${column}, '${path}'))))
  WHERE ${to} IS NOT NULL AND CASE WHEN json_valid(${column}) THEN EXISTS (SELECT 1 FROM json_each(${table}.${column}, '${path}') WHERE value = ${from}) END`;

export const namesOf = (db, ids) => [...new Set(ids.map((id) => emailOfAccount(db, id) ?? id))].sort();
export const accountsOf = (db, names) => names.map((name) => accountOfEmail(db, name) ?? name);

export const scopeTriggers = (table, column, path) => [
  { on: "AFTER DELETE ON accounts", run: renameSql(table, column, path, "OLD.id", emailSql("OLD")) },
  { on: "AFTER INSERT ON accounts", run: renameSql(table, column, path, emailSql("NEW"), "NEW.id") }
];
