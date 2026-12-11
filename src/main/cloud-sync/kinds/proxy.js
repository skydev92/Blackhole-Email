import { merge } from "../merge.js";
import { hasSecrets, plainSecret, sealedSecret } from "../secrets.js";

export default {
  kind: "proxy",
  version: 1,
  secret: true,
  sources: [{ table: "proxies", id: (row) => `${row}.id`, columns: ["host", "port", "username", "password_cipher", "main"] }],
  ids: (db) => (hasSecrets(db) ? db.prepare("SELECT id FROM proxies").all().map((row) => row.id) : []),
  ciphers: (db) => db.prepare("SELECT password_cipher FROM proxies").all().map((row) => row.password_cipher),
  secrets: (fields) => [fields.password],
  read: (db, id) => {
    if (!hasSecrets(db)) return undefined;
    const row = db.prepare("SELECT host, port, username, password_cipher, main FROM proxies WHERE id = ?").get(id);
    if (!row) return null;
    const password = plainSecret(db, row.password_cipher);
    return password === null ? undefined : { host: row.host, port: row.port, username: row.username, password, main: row.main === 1 };
  },
  apply: (db, id, fields) => {
    if (!hasSecrets(db)) return false;
    if (fields.main) db.prepare("UPDATE proxies SET main = 0 WHERE id <> ?").run(id);
    db.prepare(
      `INSERT INTO proxies (id, host, port, username, password_cipher, main) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET host = excluded.host, port = excluded.port, username = excluded.username, password_cipher = excluded.password_cipher, main = excluded.main, checked = NULL`
    ).run(id, fields.host, fields.port, fields.username, sealedSecret(db, fields.password), fields.main ? 1 : 0);
  },
  remove: (db, id) => void db.prepare("DELETE FROM proxies WHERE id = ?").run(id),
  merge: merge.newest
};
