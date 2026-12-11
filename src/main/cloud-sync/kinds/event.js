import { accountOfEmail, emailOfAccount } from "../accounts.js";
import { onlyKeys, payloadKind, withoutKeys } from "../payload-kind.js";

const LOCAL = ["linkedThreadId"];
const AUTH_SQL = (row) => `COALESCE((SELECT json_extract(a.payload, '$.authMode') FROM accounts a WHERE a.id = json_extract(${row}.payload, '$.accountId')), 'oauth')`;

const appOnly = (row) => `(${row}.id >= 'evt-' AND ${row}.id < 'evt.' AND NOT (${row}.id >= 'evt-ics-' AND ${row}.id < 'evt-ics.') AND json_valid(${row}.payload)
  AND json_extract(${row}.payload, '$.externalEventId') IS NULL AND json_extract(${row}.payload, '$.series') IS NULL AND ${AUTH_SQL(row)} <> 'oauth')`;

const authMode = (db, accountId) => {
  const row = db.prepare("SELECT payload FROM accounts WHERE id = ?").get(accountId);
  try {
    return row ? JSON.parse(row.payload).authMode : "oauth";
  } catch {
    return "oauth";
  }
};

const event = payloadKind({
  kind: "event",
  table: "calendar_events",
  key: "id",
  sources: [{ table: "calendar_events", id: (row) => `${row}.id`, when: appOnly }],
  eligible: (event, db) => /^evt-/.test(event.id) && !event.id.startsWith("evt-ics-") && !event.externalEventId && !event.series && authMode(db, event.accountId) !== "oauth",
  out: (event, db) => ({ ...withoutKeys(event, [...LOCAL, "accountId"]), account: emailOfAccount(db, event.accountId) }),
  into: (fields, existing, db) => {
    const accountId = accountOfEmail(db, fields.account);
    return accountId ? { ...onlyKeys(existing, LOCAL), ...withoutKeys(fields, ["account"]), accountId } : false;
  },
  write: (db, id, payload) => void db.prepare("INSERT OR REPLACE INTO calendar_events (id, start_at, payload) VALUES (?, ?, ?)").run(id, payload.startAt, JSON.stringify(payload))
});

export default {
  ...event,
  triggers: [
    {
      on: "AFTER DELETE ON accounts",
      run: "DELETE FROM sync_dirty WHERE kind = 'event' AND id IN (SELECT id FROM calendar_events WHERE CASE WHEN json_valid(payload) THEN json_extract(payload, '$.accountId') END = OLD.id)"
    }
  ]
};
