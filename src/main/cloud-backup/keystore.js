import { KEY_BYTES } from "./format.js";

export const KEY_FILE = "blackhole-email-backup-key.json";
export const GOOGLE_FOLDER_SCOPE = "https://www.googleapis.com/auth/drive.appdata";
export const MICROSOFT_FOLDER_SCOPE = "Files.ReadWrite.AppFolder";

export class KeyStoreError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "KeyStoreError";
    this.status = status;
  }
}

export function keyDocument({ vaultId, key, createdAt }) {
  return { v: 1, vaultId, key: key.toString("base64"), createdAt };
}

export function parseKeyDocument(doc) {
  const key = typeof doc?.key === "string" ? Buffer.from(doc.key, "base64") : null;
  if (doc?.v !== 1 || typeof doc.vaultId !== "string" || !key || key.length !== KEY_BYTES) {
    throw new KeyStoreError(0, "The backup key saved in your account isn’t one this version of Blackhole Email can read.");
  }
  return { vaultId: doc.vaultId, key, createdAt: doc.createdAt };
}

async function checked(res, what) {
  if (res.ok) return res;
  const denied = res.status === 401 || res.status === 403;
  throw new KeyStoreError(res.status, denied ? `Blackhole Email wasn’t allowed to ${what} in your account’s app folder.` : `Couldn’t ${what} in your account’s app folder (${res.status}).`);
}

/** The backup key file in the hidden Google Drive app data folder. */
export function googleDriveKeyStore({ accessToken, send = fetch, driveUrl = "https://www.googleapis.com" }) {
  const headers = { authorization: `Bearer ${accessToken}` };
  const timeout = () => AbortSignal.timeout(30_000);
  async function find() {
    const query = new URLSearchParams({ spaces: "appDataFolder", q: `name='${KEY_FILE}' and trashed=false`, fields: "files(id)", pageSize: "10" });
    const res = await checked(await send(`${driveUrl}/drive/v3/files?${query}`, { headers, signal: timeout() }), "look for the backup key");
    return (await res.json()).files?.[0]?.id ?? null;
  }
  return {
    async read() {
      const id = await find();
      if (!id) return null;
      const res = await checked(await send(`${driveUrl}/drive/v3/files/${id}?alt=media`, { headers, signal: timeout() }), "read the backup key");
      return res.json();
    },
    async write(doc) {
      const id = await find();
      if (id) {
        await checked(await send(`${driveUrl}/upload/drive/v3/files/${id}?uploadType=media`, { method: "PATCH", headers: { ...headers, "content-type": "application/json" }, body: JSON.stringify(doc), signal: timeout() }), "save the backup key");
        return;
      }
      const boundary = `bhe-${Date.now().toString(36)}`;
      const body = [
        `--${boundary}`,
        "Content-Type: application/json; charset=UTF-8",
        "",
        JSON.stringify({ name: KEY_FILE, parents: ["appDataFolder"] }),
        `--${boundary}`,
        "Content-Type: application/json",
        "",
        JSON.stringify(doc),
        `--${boundary}--`
      ].join("\r\n");
      await checked(await send(`${driveUrl}/upload/drive/v3/files?uploadType=multipart&fields=id`, { method: "POST", headers: { ...headers, "content-type": `multipart/related; boundary=${boundary}` }, body, signal: timeout() }), "save the backup key");
    },
    async remove() {
      const id = await find();
      if (id) await checked(await send(`${driveUrl}/drive/v3/files/${id}`, { method: "DELETE", headers, signal: timeout() }), "remove the backup key");
    }
  };
}

/** The backup key file in a personal Microsoft account's OneDrive app folder. */
export function onedriveKeyStore({ accessToken, send = fetch, graphUrl = "https://graph.microsoft.com/v1.0" }) {
  const headers = { authorization: `Bearer ${accessToken}` };
  const file = `${graphUrl}/me/drive/special/approot:/${KEY_FILE}`;
  const timeout = () => AbortSignal.timeout(30_000);
  return {
    async read() {
      const res = await send(`${file}:/content`, { headers, signal: timeout() });
      if (res.status === 404) return null;
      return (await checked(res, "read the backup key")).json();
    },
    async write(doc) {
      await checked(await send(`${file}:/content`, { method: "PUT", headers: { ...headers, "content-type": "application/json" }, body: JSON.stringify(doc), signal: timeout() }), "save the backup key");
    },
    async remove() {
      const res = await send(file, { method: "DELETE", headers, signal: timeout() });
      if (res.status !== 404) await checked(res, "remove the backup key");
    }
  };
}
