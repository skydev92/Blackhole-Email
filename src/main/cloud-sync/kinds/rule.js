import { accountsOfEmails, emailsOfAccounts } from "../accounts.js";
import { onlyKeys, payloadKind, withoutKeys, withoutPayloadKeys } from "../payload-kind.js";

const LOCAL = ["hitsThisWeek", "aiProvider"];

export default payloadKind({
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
  write: (db, id, payload) => void db.prepare("INSERT OR REPLACE INTO automation_rules (id, payload) VALUES (?, ?)").run(id, JSON.stringify(payload))
});
