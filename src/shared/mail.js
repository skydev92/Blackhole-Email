/**
 * Mail rules the main process, the window and the agent tools share, so each works a conversation
 * out the same way. Pure functions of stored threads and messages; nothing here reads the database.
 */

/** The email waiting in a conversation scheduled for later: the user's own, not on a server yet. */
export function findScheduledMessage(thread) {
  if (!thread.scheduledSendAt) return void 0;
  return thread.messages.find((m) => m.isMe && !m.externalId && m.sentAt === thread.scheduledSendAt);
}
