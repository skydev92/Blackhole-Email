import { merge } from "../merge.js";
import { hasSecrets, plainSecret, sealedSecret } from "../secrets.js";

const MAIN = "main";
const proxies = (db) => db.prepare("SELECT id, main FROM proxies").all();
const syncedBefore = (db) => Boolean(db.prepare("SELECT 1 FROM sync_records WHERE kind = 'proxy' AND id = ?").get(MAIN));

function readMain(db) {
  const all = proxies(db);
  const id = all.find((row) => row.main === 1)?.id ?? null;
  return all.length && (id || syncedBefore(db)) ? { id } : undefined;
}

function applyMain(db, { id }) {
  if (id && !proxies(db).some((row) => row.id === id)) return false;
  db.prepare("UPDATE proxies SET main = (id IS ?)").run(id);
}

export default {
  kind: "proxy",
  version: 1,
  secret: true,
  sources: [{ table: "proxies", fanOut: (row) => `SELECT ${row}.id AS id UNION SELECT '${MAIN}'`, columns: ["host", "port", "username", "password_cipher", "main"] }],
  ids: (db) => (hasSecrets(db) ? [...proxies(db).map((row) => row.id), ...(readMain(db) ? [MAIN] : [])] : []),
  ciphers: (db) => db.prepare("SELECT password_cipher FROM proxies").all().map((row) => row.password_cipher),
  secrets: (fields) => [fields.password],
  read: (db, id) => {
    if (!hasSecrets(db)) return undefined;
    if (id === MAIN) return readMain(db);
    const row = db.prepare("SELECT host, port, username, password_cipher FROM proxies WHERE id = ?").get(id);
    if (!row) return null;
    const password = plainSecret(db, row.password_cipher);
    return password === null ? undefined : { host: row.host, port: row.port, username: row.username, password };
  },
  apply: (db, id, fields) => {
    if (!hasSecrets(db)) return false;
    if (id === MAIN) return applyMain(db, fields);
    db.prepare(
      `INSERT INTO proxies (id, host, port, username, password_cipher) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET host = excluded.host, port = excluded.port, username = excluded.username, password_cipher = excluded.password_cipher, checked = NULL`
    ).run(id, fields.host, fields.port, fields.username, sealedSecret(db, fields.password));
  },
  remove: (db, id) => void db.prepare("DELETE FROM proxies WHERE id = ?").run(id),
  merge: merge.newest
};
