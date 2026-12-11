import { accountOfEmail, emailOfAccount } from "../accounts.js";
import { fieldsHash } from "../record.js";
import { merge } from "../merge.js";
import { accountsOf, namesOf, scopeTriggers } from "../scope.js";

const KIND = "setting";
const META_KEY = "app_settings";

export const SYNCED_SETTINGS = [
  "acceptedSenders",
  "applyWriterPrompt",
  "blockRemoteImages",
  "blockedSenders",
  "calendarColorLevel",
  "calendarMultiZone",
  "calendarOtherZones",
  "calendarShowAvailability",
  "craigslistAccountIds",
  "customReplyPrompts",
  "defaultFromAccountId",
  "defaultSignatureEnabled",
  "hideTaggedPostings",
  "holidayCountries",
  "holidayKinds",
  "jobCardColors",
  "jobCards",
  "jobClean",
  "jobCleanAfterDetails",
  "jobDetailsRemoveClosed",
  "mainAccountId",
  "resumeStyle",
  "resumeStyleRandom",
  "senderLogos",
  "shortcuts"
];

export const DEVICE_SETTINGS = [
  "aiApiKeysSaved",
  "aiEffort",
  "aiFast",
  "aiModel",
  "aiProvider",
  "aiSorting",
  "aiSortingProvider",
  "applyAgentEnabled",
  "applyAgentProvider",
  "applyDraftModel",
  "applyNotice",
  "applyWriterProvider",
  "appIconBadge",
  "atsProvider",
  "autoUpdate",
  "calendarTimeZone",
  "chatgptAccount",
  "closeAction",
  "codeNotificationAccounts",
  "codeNotificationKinds",
  "codeNotifications",
  "eventNotes",
  "googleClientId",
  "googleClientSecret",
  "googleMapsKeySource",
  "googleSignInClientId",
  "hasAiApiKey",
  "hasGoogleMapsApiKey",
  "jobDetailsAtATime",
  "jobDetailsDelaySeconds",
  "jobDetailsProvider",
  "keepMailDays",
  "lastUsedFromAccountId",
  "mailNotificationAccounts",
  "mailNotifications",
  "microsoftClientId",
  "notifications",
  "ollamaOptions",
  "ollamaUrl",
  "queueMaxSeconds",
  "queueMinSeconds",
  "reminderNotificationAccounts",
  "reminderNotifications",
  "resumeDelaySeconds",
  "resumeReplyMinutes",
  "resumesAtATime",
  "textScale"
];

const ACCOUNT_SETTINGS = new Set(["craigslistAccountIds", "defaultFromAccountId", "mainAccountId"]);
const SYNCED = new Set(SYNCED_SETTINGS);
const KEYS_SQL = SYNCED_SETTINGS.map((key) => `'${key}'`).join(", ");
let defaults = {};

export const useSettingDefaults = (value) => {
  defaults = value ?? {};
};

function saved(db) {
  try {
    return JSON.parse(db.prepare("SELECT value FROM meta WHERE key = ?").get(META_KEY)?.value ?? "{}") ?? {};
  } catch {
    return {};
  }
}

const isDefault = (key, value) => key in defaults && fieldsHash(value) === fieldsHash(defaults[key]);
function portable(db, id, value) {
  if (!ACCOUNT_SETTINGS.has(id)) return value;
  if (!value) return id === "mainAccountId" ? null : value;
  return Array.isArray(value) ? namesOf(db, value) : emailOfAccount(db, value);
}

function local(db, id, value) {
  if (!ACCOUNT_SETTINGS.has(id) || !value) return value;
  return Array.isArray(value) ? accountsOf(db, value) : accountOfEmail(db, value);
}

const syncedBefore = (db, id) => Boolean(db.prepare("SELECT 1 FROM sync_records WHERE kind = ? AND id = ?").get(KIND, id));

export default {
  kind: KIND,
  version: 1,
  sources: [
    {
      table: "meta",
      when: (row) => `${row}.key = '${META_KEY}'`,
      fanOut: (row) => `SELECT j.key AS id FROM json_each(CASE WHEN ${row}.key = '${META_KEY}' AND json_valid(${row}.value) THEN ${row}.value ELSE '{}' END) j WHERE j.key IN (${KEYS_SQL})`
    }
  ],
  triggers: scopeTriggers("meta", "value", "$.craigslistAccountIds"),
  ids: (db) => {
    const all = saved(db);
    return SYNCED_SETTINGS.filter((key) => key in all && !isDefault(key, all[key]));
  },
  read: (db, id) => {
    const all = saved(db);
    if (!SYNCED.has(id) || !(id in all)) return undefined;
    if (isDefault(id, all[id]) && !syncedBefore(db, id)) return undefined;
    const value = portable(db, id, all[id]);
    return value === null && ACCOUNT_SETTINGS.has(id) ? undefined : { value };
  },
  apply: (db, id, fields) => {
    if (!SYNCED.has(id) || !("value" in fields)) return;
    const value = local(db, id, fields.value);
    if (value === null && ACCOUNT_SETTINGS.has(id)) return false;
    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run(META_KEY, JSON.stringify({ ...saved(db), [id]: value }));
  },
  remove: () => {},
  merge: merge.newest
};
