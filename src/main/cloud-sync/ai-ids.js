import { createHash } from "node:crypto";
import { emailOfAccount } from "./accounts.js";

const DAY_MS = 24 * 60 * 60_000;
const KEEP_MS = 92 * DAY_MS;
const ASKING = 1;
const PROVIDER_MESSAGE = /^(gm|ms)-msg-/;
const PROVIDER_THREAD = /^(gm|ms)-thr-/;
const TRIAGE_MESSAGE = "json_extract(t.payload, '$.aiTriage.messageId')";

export const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const lower = (text) => String(text ?? "").trim().toLowerCase();

export const keepFrom = (now = Date.now()) => new Date(now - KEEP_MS).toISOString();

export function sharedMessageId(account, message) {
  const email = lower(account?.email);
  if (!email || !message) return null;
  if (PROVIDER_MESSAGE.test(message.id ?? "")) return `${email}|${message.id}`;
  return message.rfcMessageId ? `${email}|${message.rfcMessageId}|${lower(message.senderEmail)}|${message.sentAt}` : null;
}

function linkedTo(db, threadId) {
  if (!threadId) return "";
  if (PROVIDER_THREAD.test(threadId)) return threadId.split("~")[0];
  return db.prepare("SELECT json_extract(payload, '$.messages[0].rfcMessageId') AS rfc FROM threads WHERE id = ?").get(threadId)?.rfc ?? "";
}

function noteId(event, owner, linked) {
  const said = [
    ASKING,
    owner,
    event.title.trim(),
    event.notes?.trim() ?? "",
    event.location?.trim() ?? "",
    lower(event.organizer),
    event.attendees.map(lower).sort(),
    linked
  ];
  return createHash("sha256").update(JSON.stringify(said)).digest("base64url").slice(0, 24);
}

export const eventBriefBasis = (event) => noteId(event, event.accountId, event.linkedThreadId ?? "");

export const sharedNoteId = (db, event) => noteId(event, emailOfAccount(db, event.accountId), linkedTo(db, event.linkedThreadId));

export function sortedMail(db) {
  const accounts = new Map(db.prepare("SELECT id, payload FROM accounts").all().map((row) => [row.id, parse(row.payload)]));
  const rows = db.prepare(
    `SELECT t.id AS threadId, t.account_id AS account, json_extract(t.payload, '$.aiTriage.skipped') AS skipped,
        json_extract(t.payload, '$.smartCategory') AS category, json_extract(t.payload, '$.categoryChosen') AS chosen, json_extract(t.payload, '$.labels') AS labels,
        json_extract(t.payload, '$.isPriority') AS priority, json_extract(t.payload, '$.isMuted') AS muted, lower(json_extract(t.payload, '$.senderEmail')) AS sender,
        (SELECT json_object('id', json_extract(m.value, '$.id'), 'rfcMessageId', json_extract(m.value, '$.rfcMessageId'), 'senderEmail', json_extract(m.value, '$.senderEmail'), 'sentAt', json_extract(m.value, '$.sentAt'))
          FROM json_each(t.payload, '$.messages') m WHERE json_extract(m.value, '$.id') = ${TRIAGE_MESSAGE}) AS message
      FROM threads t WHERE json_valid(t.payload) AND ${TRIAGE_MESSAGE} IS NOT NULL`
  );
  return rows.all().flatMap((row) => {
    const message = parse(row.message);
    const id = sharedMessageId(accounts.get(row.account), message);
    return id ? [{ ...row, id, sentAt: message.sentAt }] : [];
  });
}

export const isKnown = (db, kind) => {
  const known = db.prepare("SELECT 1 FROM sync_records WHERE kind = ? AND id = ?");
  return (id) => Boolean(known.get(kind, id));
};
