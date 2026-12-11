import { awayOf, emailOfAccount, emailsOfAccounts, keepAway, placesOf } from "../accounts.js";
import { onlyKeys, payloadKind, withoutKeys, withoutPayloadKeys } from "../payload-kind.js";

const KIND = "profile";
const LOCAL = ["weather", "exportFolder"];

const emailKeys = (db, byId) => Object.fromEntries(Object.entries(byId ?? {}).flatMap(([id, value]) => (emailOfAccount(db, id) ? [[emailOfAccount(db, id), value]] : [])));

export default payloadKind({
  kind: KIND,
  table: "profiles",
  key: "id",
  sources: [
    {
      table: "profiles",
      id: (row) => `${row}.id`,
      changed: (before, after) => `json_valid(${before}.payload) AND json_valid(${after}.payload) AND ${withoutPayloadKeys(before, LOCAL)} IS NOT ${withoutPayloadKeys(after, LOCAL)}`
    }
  ],
  out: (payload, db, id) => {
    const { accountIds, mailboxTailorApply, ...rest } = withoutKeys(payload, LOCAL);
    const away = Object.entries(awayOf(db, KIND, id));
    const emails = [...emailsOfAccounts(db, accountIds ?? []), ...away.flatMap(([email, { listed }]) => (listed ? [email] : []))];
    const awayTailor = away.flatMap(([email, kept]) => ("tailor" in kept ? [[email, kept.tailor]] : []));
    return { ...rest, accountIds: [...new Set(emails)].sort(), ...(mailboxTailorApply || awayTailor.length ? { mailboxTailorApply: { ...emailKeys(db, mailboxTailorApply), ...Object.fromEntries(awayTailor) } } : {}) };
  },
  into: (fields, existing, db, id) => {
    const { accountIds = [], mailboxTailorApply, ...rest } = fields;
    const places = placesOf(db, new Set([...accountIds, ...Object.keys(mailboxTailorApply ?? {})]));
    if (!places) return false;
    const { here, away } = places;
    const tailorOf = (email) => (mailboxTailorApply && email in mailboxTailorApply ? { tailor: mailboxTailorApply[email] } : {});
    keepAway(db, KIND, id, Object.fromEntries(away.map((email) => [email, { listed: accountIds.includes(email), ...tailorOf(email) }])));
    const tailor = Object.entries(mailboxTailorApply ?? {}).filter(([email]) => here.has(email)).map(([email, value]) => [here.get(email), value]);
    return { ...(existing ? onlyKeys(existing, LOCAL) : { weather: null }), ...rest, accountIds: accountIds.flatMap((email) => here.get(email) ?? []), ...(mailboxTailorApply ? { mailboxTailorApply: Object.fromEntries(tailor) } : {}) };
  },
  write: (db, id, payload) => void db.prepare("INSERT OR REPLACE INTO profiles (id, created_at, payload) VALUES (?, ?, ?)").run(id, payload.createdAt ?? new Date().toISOString(), JSON.stringify(payload))
});
