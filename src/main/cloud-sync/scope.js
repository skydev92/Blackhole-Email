import { accountOfEmail, emailOfAccount } from "./accounts.js";

const emailSql = (row) => `CASE WHEN json_valid(${row}.payload) THEN lower(trim(json_extract(${row}.payload, '$.email'))) END`;

const renameSql = (table, column, path, from, to) => `UPDATE ${table} SET ${column} = json_set(${column}, '${path}', json((
    SELECT json_group_array(CASE WHEN value = ${from} THEN ${to} ELSE value END) FROM json_each(${table}.${column}, '${path}'))))
  WHERE ${to} IS NOT NULL AND CASE WHEN json_valid(${column}) THEN EXISTS (SELECT 1 FROM json_each(${table}.${column}, '${path}') WHERE value = ${from}) END`;

export const namesOf = (db, ids) => [...new Set(ids.map((id) => emailOfAccount(db, id) ?? id))].sort();
export const accountsOf = (db, names) => names.map((name) => accountOfEmail(db, name) ?? name);

export const RULE_SCOPE = ["automation_rules", "payload", "$.accountScope"];
export const CRAIGSLIST_SCOPE = ["meta", "value", "$.craigslistAccountIds"];

export const scopeTriggers = (scope) => [
  { on: "AFTER DELETE ON accounts", run: renameSql(...scope, "OLD.id", emailSql("OLD")) }
];

export function nameInScopes(db, email, id) {
  for (const scope of [RULE_SCOPE, CRAIGSLIST_SCOPE]) db.prepare(renameSql(...scope, ":email", ":id")).run({ email, id });
}
