/**
 * Mail rules the main process, the window and the agent tools share, so each works a conversation
 * out the same way. Pure functions of stored threads and messages; nothing here reads the database.
 *
 * `mailbox` below is the account a reply goes from: `{ address, own }`, its address and every
 * address of the user's.
 */

const QUOTED_NAME = /"(?:[^"\\]|\\.)*"/g;
const ADDRESS = /<([^<>\s]+@[^<>\s]+)>|[^\s<>",;()[\]]+@[^\s<>",;()[\]]+/g;

/** The parts of a header's text that hold no address, such as a name typed without one. */
export function partsWithoutAddress(text) {
  return (text ?? "").replace(QUOTED_NAME, '""').split(/[,;]/).map((part) => part.trim()).filter((part) => part && !part.match(ADDRESS));
}

/** The addresses in a header's text, once each, in order; display names (commas and all) left out. */
export function addressesIn(text) {
  const seen = new Set();
  const found = [];
  for (const match of (text ?? "").replace(QUOTED_NAME, " ").matchAll(ADDRESS)) {
    const address = (match[1] ?? match[0]).replace(/\.+$/, "");
    const key = address.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    found.push(address);
  }
  return found;
}

/** A mail server's report that an email bounced, which nobody reads. */
export function isDeliveryReport(message) {
  return /^(?:mailer-daemon|postmaster|microsoftexchange[0-9a-f]{32})@/i.test(message.senderEmail.trim());
}

/** The message Reply answers when none is named: the latest someone else wrote, past bounces. */
export function messageToAnswer(messages) {
  const written = messages.filter((m) => !isDeliveryReport(m));
  const answerable = written.filter((m) => !m.deliveryStatus);
  return answerable.findLast((m) => !m.isMe) ?? answerable.at(-1) ?? written.at(-1);
}

export function writtenByMailbox(message, address) {
  const mine = address.trim().toLowerCase();
  return Boolean(message.isMe) || (mine !== "" && message.senderEmail.trim().toLowerCase() === mine);
}

/**
 * Who a reply (or, with `all`, a reply-all) to `message` goes to, as comma-joined To and Cc. A reply
 * to the user's own email goes to everyone it went to; otherwise to its Reply-To, else its sender.
 * The user's own addresses are left out unless nobody else is left.
 */
export function replyAddresses(message, mailbox, all = false) {
  const mine = new Set(mailbox.own.map((address) => address.toLowerCase()));
  const notMine = (address) => !mine.has(address.toLowerCase());
  const fromMe = writtenByMailbox(message, mailbox.address);
  const sentTo = addressesIn(message.recipientEmail);
  const copied = (message.ccEmails ?? []).flatMap((line) => addressesIn(line));
  const answered = fromMe ? sentTo : message.replyTo?.length ? message.replyTo : addressesIn(message.senderEmail);
  const to = answered.filter(notMine).length ? answered.filter(notMine) : answered;
  const taken = new Set(to.map((address) => address.toLowerCase()));
  const others = all ? (fromMe ? copied : [...sentTo, ...copied]) : [];
  const cc = addressesIn(others.join(", ")).filter((address) => notMine(address) && !taken.has(address.toLowerCase()));
  return { to: to.join(", "), cc: cc.join(", ") };
}

export function sentFromItsAddress(reply, messages, mailbox) {
  const to = addressesIn(reply.to);
  if (to.length !== 1) return [];
  const address = to[0].toLowerCase();
  return messages.filter((m) => !writtenByMailbox(m, mailbox.address) && m.senderEmail.trim().toLowerCase() === address);
}

/** Where each of these messages asks replies to go; null while any one's Reply-To is unread. */
export function whereEachAsks(messages, mailbox) {
  if (messages.some((m) => !m.replyTo)) return null;
  return [...new Set(messages.map((m) => replyAddresses(m, mailbox).to.toLowerCase()))];
}

function checkReplyAddress(reply, answered, mailbox) {
  if (reply.toTyped || !answered || writtenByMailbox(answered, mailbox.address)) return { found: "fine" };
  const to = addressesIn(reply.to);
  if (to.length !== 1 || to[0].toLowerCase() !== answered.senderEmail.trim().toLowerCase()) return { found: "fine" };
  if (isDeliveryReport(answered)) return { found: "mail-server", message: answered };
  if (!answered.replyTo) return { found: "unknown", messages: [answered] };
  const asked = replyAddresses(answered, mailbox).to;
  return asked.toLowerCase() === to[0].toLowerCase() ? { found: "fine" } : { found: "elsewhere", message: answered, to: asked };
}

/**
 * Whether a reply addressed to `reply.to` goes where the email it answers asks: fine; elsewhere
 * (its Reply-To names another address); mail-server (it answers a bounce report); unknown (the
 * Reply-To of these messages isn't read yet); or which (several emails ask for different places).
 */
export function checkReply(reply, messages, mailbox) {
  const named = reply.replyToMessageId ? messages.find((m) => m.id === reply.replyToMessageId) : void 0;
  if (named || reply.toTyped) return checkReplyAddress(reply, named, mailbox);
  const candidates = sentFromItsAddress(reply, messages, mailbox);
  const newest = candidates.at(-1);
  if (candidates.length < 2 || !newest || isDeliveryReport(newest)) return checkReplyAddress(reply, newest, mailbox);
  const unknown = candidates.filter((m) => !m.replyTo);
  if (unknown.length) return { found: "unknown", messages: unknown };
  const asks = whereEachAsks(candidates, mailbox) ?? [];
  return asks.length === 1 ? checkReplyAddress(reply, newest, mailbox) : { found: "which", messages: candidates, asks };
}

/** The email waiting in a conversation scheduled for later: the user's own, not on a server yet. */
export function findScheduledMessage(thread) {
  if (!thread.scheduledSendAt) return void 0;
  return thread.messages.find((m) => m.isMe && !m.externalId && m.sentAt === thread.scheduledSendAt);
}

/**
 * Whether a conversation shows in a mailbox of the sidebar. Pins, Set aside, Reminders and Drafts
 * are built from flags, not the stored mailbox; set-aside mail leaves the Inbox.
 */
export function inMailboxView(thread, mailbox, folderId) {
  switch (mailbox) {
    case "pins":
      return Boolean(thread.isPinned) && thread.mailbox !== "trash";
    case "set_aside":
      return Boolean(thread.isSetAside) && thread.mailbox !== "trash";
    case "reminders":
      return Boolean(thread.reminderAt) && thread.mailbox !== "trash";
    case "drafts":
      return Boolean(thread.draft) || thread.mailbox === "drafts";
    case "inbox":
      return thread.mailbox === "inbox" && !thread.isSetAside;
    case "folder":
      return thread.mailbox === "folder" && thread.folderId === folderId;
    default:
      return thread.mailbox === mailbox;
  }
}
