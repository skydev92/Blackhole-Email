import { accountsOfEmails, emailsOfAccounts } from "../accounts.js";
import { onlyKeys, parse, payloadKind, withoutKeys, withoutPayloadKeys } from "../payload-kind.js";
import { fieldsHash } from "../record.js";

const LOCAL = ["hitsThisWeek", "hitsWeekOf", "aiProvider"];
let starters = {};

export const useStarterRules = (rules) => {
  starters = rules;
};

const rule = payloadKind({
  kind: "rule",
  table: "automation_rules",
  key: "id",
  sources: [
    {
      table: "automation_rules",
      id: (row) => `${row}.id`,
      changed: (before, after) => `json_valid(${before}.payload) AND json_valid(${after}.payload) AND ${withoutPayloadKeys(before, LOCAL)} IS NOT ${withoutPayloadKeys(after, LOCAL)}`
    }
  ],
  out: (payload, db) => ({ ...withoutKeys(payload, LOCAL), accountScope: Array.isArray(payload.accountScope) ? emailsOfAccounts(db, payload.accountScope) : "all" }),
  into: (fields, existing, db) => {
    const scope = fields.accountScope === "all" ? "all" : accountsOfEmails(db, fields.accountScope);
    return scope === null ? false : { aiProvider: null, hitsThisWeek: 0, ...onlyKeys(existing, LOCAL), ...fields, accountScope: scope };
  },
  write: (db, id, payload) => void db.prepare("INSERT INTO automation_rules (id, payload) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET payload = excluded.payload").run(id, JSON.stringify(payload))
});

export default {
  ...rule,
  untouched: (db, id) => {
    const row = db.prepare("SELECT payload FROM automation_rules WHERE id = ?").get(id);
    return Boolean(row && starters[id]) && fieldsHash(withoutKeys(parse(row.payload) ?? {}, LOCAL)) === fieldsHash({ id, ...starters[id], accountScope: "all", enabled: true });
  }
};
