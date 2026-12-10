import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";

export const FORMAT_VERSION = 1;
export const KEY_BYTES = 32;

const MAGIC = Buffer.from("BHEV1");
const ALGORITHM = "A256GCM";
const IV_BYTES = 12;
const TAG_BYTES = 16;
const MOST_HEADER_BYTES = 4096;
const MOST_PAYLOAD_BYTES = 200 * 1024 * 1024;

export class BackupFormatError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "BackupFormatError";
    this.code = code;
  }
}

export function newBackupKey() {
  return randomBytes(KEY_BYTES);
}

function checkKey(key) {
  if (!Buffer.isBuffer(key) || key.length !== KEY_BYTES) throw new BackupFormatError("bad-key", "The backup key must be 32 bytes.");
}

function dataAad(vaultId, snapshotVersion) {
  return Buffer.from(`BHEV1|${vaultId}|${snapshotVersion}`);
}

function keyAad(vaultId, snapshotVersion) {
  return Buffer.from(`BHEV1|${vaultId}|${snapshotVersion}|dek`);
}

function encrypt(key, plain, aad) {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(aad);
  const body = Buffer.concat([cipher.update(plain), cipher.final()]);
  return { iv, body, tag: cipher.getAuthTag() };
}

function decrypt(key, iv, body, tag, aad) {
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAAD(aad);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(body), decipher.final()]);
}

/**
 * `payload` as the bytes of a snapshot file: BHEV1, a 4-byte header length, the header JSON, then
 * the gzipped payload encrypted with a fresh data key, which the header carries under `backupKey`.
 */
export function sealSnapshot({ payload, backupKey, vaultId, snapshotVersion, createdAt }) {
  checkKey(backupKey);
  const dataKey = randomBytes(KEY_BYTES);
  const data = encrypt(dataKey, gzipSync(Buffer.from(JSON.stringify(payload))), dataAad(vaultId, snapshotVersion));
  const wrapped = encrypt(backupKey, dataKey, keyAad(vaultId, snapshotVersion));
  const header = Buffer.from(
    JSON.stringify({
      v: FORMAT_VERSION,
      vaultId,
      snapshotVersion,
      createdAt,
      alg: ALGORITHM,
      dek: Buffer.concat([wrapped.iv, wrapped.body, wrapped.tag]).toString("base64"),
      iv: data.iv.toString("base64"),
      tag: data.tag.toString("base64")
    })
  );
  const length = Buffer.alloc(4);
  length.writeUInt32BE(header.length);
  return Buffer.concat([MAGIC, length, header, data.body]);
}

function base64Of(value, bytes, what) {
  const buf = typeof value === "string" ? Buffer.from(value, "base64") : null;
  if (!buf || buf.length !== bytes || buf.toString("base64") !== value) throw new BackupFormatError("not-a-backup", `The backup’s ${what} isn’t valid.`);
  return buf;
}

export function readSnapshotHeader(bytes) {
  const file = Buffer.from(bytes);
  if (file.length < MAGIC.length + 4 || !file.subarray(0, MAGIC.length).equals(MAGIC)) {
    throw new BackupFormatError("not-a-backup", "That isn’t a Blackhole Email backup.");
  }
  const headerLength = file.readUInt32BE(MAGIC.length);
  const start = MAGIC.length + 4;
  if (headerLength > MOST_HEADER_BYTES || start + headerLength > file.length) {
    throw new BackupFormatError("not-a-backup", "The backup’s header can’t be read.");
  }
  let header;
  try {
    header = JSON.parse(file.subarray(start, start + headerLength).toString("utf8"));
  } catch {
    throw new BackupFormatError("not-a-backup", "The backup’s header can’t be read.");
  }
  if (!header || typeof header !== "object") throw new BackupFormatError("not-a-backup", "The backup’s header can’t be read.");
  if (header.v !== FORMAT_VERSION || header.alg !== ALGORITHM) {
    throw new BackupFormatError("unsupported-version", "This backup was made by a newer version of Blackhole Email. Update the app to restore it.");
  }
  if (typeof header.vaultId !== "string" || !Number.isInteger(header.snapshotVersion) || typeof header.createdAt !== "string") {
    throw new BackupFormatError("not-a-backup", "The backup’s header can’t be read.");
  }
  return { header, body: file.subarray(start + headerLength) };
}

/**
 * The payload of a snapshot file. It must be the vault `vaultId` (and, when given, the version
 * `snapshotVersion`): the header's own claims are checked against what the caller expects, and
 * both are part of what the encryption authenticates, so a file moved between vaults or versions
 * doesn't open.
 */
export function openSnapshot(bytes, backupKey, { vaultId, snapshotVersion }) {
  checkKey(backupKey);
  const { header, body } = readSnapshotHeader(bytes);
  if (header.vaultId !== vaultId) throw new BackupFormatError("wrong-vault", "This backup belongs to another vault.");
  if (snapshotVersion !== void 0 && header.snapshotVersion !== snapshotVersion) {
    throw new BackupFormatError("wrong-version", "This backup isn’t the version the server said it is.");
  }
  const wrapped = base64Of(header.dek, IV_BYTES + KEY_BYTES + TAG_BYTES, "key");
  const iv = base64Of(header.iv, IV_BYTES, "iv");
  const tag = base64Of(header.tag, TAG_BYTES, "tag");
  try {
    const dataKey = decrypt(
      backupKey,
      wrapped.subarray(0, IV_BYTES),
      wrapped.subarray(IV_BYTES, IV_BYTES + KEY_BYTES),
      wrapped.subarray(IV_BYTES + KEY_BYTES),
      keyAad(header.vaultId, header.snapshotVersion)
    );
    const packed = decrypt(dataKey, iv, body, tag, dataAad(header.vaultId, header.snapshotVersion));
    const payload = JSON.parse(gunzipSync(packed, { maxOutputLength: MOST_PAYLOAD_BYTES }).toString("utf8"));
    if (payload?.createdAt !== header.createdAt) throw new Error("The header was changed.");
    return payload;
  } catch (err) {
    if (err instanceof BackupFormatError) throw err;
    throw new BackupFormatError("wrong-key", "The backup key doesn’t open this backup, or the backup was changed.");
  }
}

export function sha256Hex(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const GROUP = 4;
const CHECK_CHARS = 4;

export const RECOVERY_KEY_NOTE =
  "The recovery key is your backup key written in groups of four letters and digits, with a last group that checks for typing mistakes. Keep it somewhere safe, such as a password manager or a printout. Anyone with it can read your backup, and without it a backup can’t be restored on a work or school Microsoft account or if the app folder is lost.";

function base32Of(bytes) {
  let out = "";
  let bits = 0;
  let value = 0;
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

function checkOf(bytes) {
  return base32Of(createHash("sha256").update("BHEV1-recovery").update(bytes).digest().subarray(0, 3)).slice(0, CHECK_CHARS);
}

export function recoveryKeyOf(backupKey) {
  checkKey(backupKey);
  const chars = base32Of(backupKey) + checkOf(backupKey);
  return chars.match(new RegExp(`.{1,${GROUP}}`, "g")).join("-");
}

export function backupKeyFromRecoveryKey(text) {
  const chars = String(text ?? "")
    .toUpperCase()
    .replace(/[\s-]+/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  const keyChars = Math.ceil((KEY_BYTES * 8) / 5);
  const invalid = new BackupFormatError("bad-recovery-key", "That isn’t the recovery key. Check it for typing mistakes and try again.");
  if (chars.length !== keyChars + CHECK_CHARS || [...chars].some((c) => !ALPHABET.includes(c))) throw invalid;
  const bytes = [];
  let bits = 0;
  let value = 0;
  for (const c of chars.slice(0, keyChars)) {
    value = (value << 5) | ALPHABET.indexOf(c);
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  const key = Buffer.from(bytes);
  if (key.length !== KEY_BYTES || (value & ((1 << bits) - 1)) !== 0 || checkOf(key) !== chars.slice(keyChars)) throw invalid;
  return key;
}
