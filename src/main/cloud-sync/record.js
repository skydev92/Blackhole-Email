import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes } from "node:crypto";

export const MOST_RECORD_BYTES = 64 * 1024;

const IV_BYTES = 12;
const TAG_BYTES = 16;
const PAD_BYTES = 256;
const LENGTH_BYTES = 4;

export class RecordFormatError extends Error {
  constructor(code, message, options) {
    super(message, options);
    this.name = "RecordFormatError";
    this.code = code;
  }
}

export function recordKeys(backupKey) {
  const derive = (info) => Buffer.from(hkdfSync("sha256", backupKey, Buffer.alloc(0), info, 32));
  return { idKey: derive("BHER1 record key"), dataKey: derive("BHER1 record data") };
}

export function recordKey({ idKey }, kind, id) {
  return createHmac("sha256", idKey).update(`${kind}\0${id}`).digest("base64url");
}

const aadOf = (vaultId, key, version) => Buffer.from(`BHER1|${vaultId}|${key}|${version}`);

export function sealRecord(keys, { vaultId, version, kind, id, at, by, fields }) {
  const key = recordKey(keys, kind, id);
  const json = Buffer.from(JSON.stringify({ kind, id, at, by, fields }));
  const padded = Buffer.alloc(Math.ceil((json.length + LENGTH_BYTES) / PAD_BYTES) * PAD_BYTES);
  padded.writeUInt32BE(json.length);
  json.copy(padded, LENGTH_BYTES);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", keys.dataKey, iv);
  cipher.setAAD(aadOf(vaultId, key, version));
  const data = Buffer.concat([iv, cipher.update(padded), cipher.final(), cipher.getAuthTag()]);
  if (data.length > MOST_RECORD_BYTES) throw new RecordFormatError("too-large", `${kind} ${id} is bigger than a record can be.`);
  return { key, data };
}

export function openRecord(keys, { vaultId, key, version }, data) {
  if (!Buffer.isBuffer(data) || data.length < IV_BYTES + TAG_BYTES + PAD_BYTES) throw new RecordFormatError("bad-record", "The record is too short to open.");
  let padded;
  try {
    const decipher = createDecipheriv("aes-256-gcm", keys.dataKey, data.subarray(0, IV_BYTES));
    decipher.setAAD(aadOf(vaultId, key, version));
    decipher.setAuthTag(data.subarray(data.length - TAG_BYTES));
    padded = Buffer.concat([decipher.update(data.subarray(IV_BYTES, data.length - TAG_BYTES)), decipher.final()]);
  } catch (err) {
    throw new RecordFormatError("wrong-key", "The record doesn’t open with this key, this vault or this version.", { cause: err });
  }
  let content;
  try {
    content = JSON.parse(padded.subarray(LENGTH_BYTES, LENGTH_BYTES + padded.readUInt32BE(0)).toString("utf8"));
  } catch (err) {
    throw new RecordFormatError("bad-record", "The record’s content can’t be read.", { cause: err });
  }
  if (typeof content?.kind !== "string" || typeof content.id !== "string" || !content.fields || typeof content.fields !== "object") {
    throw new RecordFormatError("bad-record", "The record’s content can’t be read.");
  }
  if (recordKey(keys, content.kind, content.id) !== key) throw new RecordFormatError("wrong-key", "The record belongs under another key.");
  return content;
}

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((name) => [name, canonical(value[name])]));
  return value;
}

export const fieldsHash = (fields) => createHash("sha256").update(JSON.stringify(canonical(fields))).digest("hex");

export const secretHash = ({ idKey }, fields) => createHmac("sha256", idKey).update(`hash\0${fieldsHash(fields)}`).digest("hex");
