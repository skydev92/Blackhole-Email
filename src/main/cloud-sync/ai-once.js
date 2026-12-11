export const AI_SHARED_SCHEMA = `
  CREATE TABLE IF NOT EXISTS ai_shared_results (
    id TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    was TEXT
  ) WITHOUT ROWID;
  CREATE INDEX IF NOT EXISTS idx_ai_shared_results_was ON ai_shared_results(id) WHERE was IS NOT NULL;
  CREATE TABLE IF NOT EXISTS ai_shared_notes (
    id TEXT PRIMARY KEY,
    payload TEXT NOT NULL
  ) WITHOUT ROWID;
`;

const PROVIDER_MESSAGE = /^(gm|ms)-msg-/;

export function sharedMessageId(account, message) {
  const email = account?.email?.trim().toLowerCase();
  if (!email || !message) return null;
  if (PROVIDER_MESSAGE.test(message.id ?? "")) return `${email}|${message.id}`;
  return message.rfcMessageId ? `${email}|${message.rfcMessageId}` : null;
}
