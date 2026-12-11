import { merge } from "../merge.js";
import { hasSecrets, plainSecret, sealedSecret } from "../secrets.js";

const CLIENT_OF = { google_sign_in_key_cipher: "google_sign_in_client_id", microsoft_sign_in_app_cipher: "microsoft_sign_in_client_id" };
const KEYS = ["google_maps_api_key_cipher", ...Object.keys(CLIENT_OF)];

const isKeySql = (row) => `(${row}.key GLOB 'ai_api_key_cipher:*' OR ${row}.key IN (${KEYS.map((key) => `'${key}'`).join(", ")}))`;
const valueOf = (db, key) => db.prepare("SELECT value FROM meta WHERE key = ?").get(key)?.value;
const save = (db, key, value) => void db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run(key, value);
const drop = (db, key) => void db.prepare("DELETE FROM meta WHERE key = ?").run(key);
const saved = (db) => db.prepare(`SELECT key, value FROM meta m WHERE ${isKeySql("m")}`).all();

export default {
  kind: "saved-key",
  version: 1,
  secret: true,
  sources: [{ table: "meta", id: (row) => `${row}.key`, when: isKeySql }],
  ids: (db) => (hasSecrets(db) ? saved(db).map((row) => row.key) : []),
  ciphers: (db) => saved(db).map((row) => row.value),
  secrets: (fields) => [fields.value],
  read: (db, key) => {
    if (!hasSecrets(db)) return undefined;
    const cipher = valueOf(db, key);
    if (cipher === undefined) return null;
    const value = plainSecret(db, cipher);
    return value === null ? undefined : { value, ...(CLIENT_OF[key] ? { clientId: valueOf(db, CLIENT_OF[key]) ?? "" } : {}) };
  },
  apply: (db, key, fields) => {
    if (!hasSecrets(db)) return false;
    save(db, key, sealedSecret(db, fields.value));
    if (CLIENT_OF[key]) save(db, CLIENT_OF[key], fields.clientId);
  },
  remove: (db, key) => {
    drop(db, key);
    if (CLIENT_OF[key]) drop(db, CLIENT_OF[key]);
  },
  merge: merge.newest
};
