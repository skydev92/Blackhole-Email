import { fieldsHash } from "../record.js";
import { merge } from "../merge.js";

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
  "customReplyPrompts",
  "defaultSignatureEnabled",
  "hideTaggedPostings",
  "holidayCountries",
  "holidayKinds",
  "jobCardColors",
  "jobCards",
  "jobClean",
  "jobCleanAfterDetails",
  "jobDetailsRemoveClosed",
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
  "craigslistAccountIds",
  "defaultFromAccountId",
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
  "mainAccountId",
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
  ids: (db) => {
    const all = saved(db);
    return SYNCED_SETTINGS.filter((key) => key in all && !isDefault(key, all[key]));
  },
  read: (db, id) => {
    const all = saved(db);
    if (!SYNCED.has(id) || !(id in all)) return undefined;
    return isDefault(id, all[id]) && !syncedBefore(db, id) ? undefined : { value: all[id] };
  },
  apply: (db, id, fields) => {
    if (!SYNCED.has(id) || !("value" in fields)) return;
    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run(META_KEY, JSON.stringify({ ...saved(db), [id]: fields.value }));
  },
  remove: () => {},
  merge: merge.newest
};
