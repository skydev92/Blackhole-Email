import { untrusted } from "./schemas.js";
import { allDayDates, isoInZone, isZone, systemZone, wallClock, wallToInstant } from "./time.js";
import { addressesIn, findScheduledMessage } from "../../shared/mail.js";

/**
 * Turns stored records into the shapes agents get (implementation-plan.md §4). Text that came
 * from mail or invitations goes inside `content`, marked untrusted.
 */

export const BODY_CHARS = 20000;

export function calendarZone(settings) {
  return isZone(settings?.calendarTimeZone) ? settings.calendarTimeZone : systemZone();
}

const iso = (value, zone) => (value ? isoInZone(Date.parse(value), zone) : null);

function threadProvider(thread) {
  if (thread.id.startsWith("gm-thr-")) return { provider: "gmail", gmailThreadId: thread.externalThreadId ?? null };
  if (thread.id.startsWith("ms-thr-")) return { provider: "outlook", graphConversationId: thread.externalThreadId ?? null };
  if (thread.externalThreadId) return { provider: "imap", imapUid: thread.externalThreadId };
  return { provider: "local" };
}

function messageProvider(message, thread) {
  const base = { rfcMessageId: message.rfcMessageId ?? null };
  if (message.externalFolder || message.externalUidValidity) {
    return { ...base, provider: "imap", imapUid: message.externalId ?? null, imapFolder: message.externalFolder ?? null, imapUidValidity: message.externalUidValidity ?? null };
  }
  if (message.id.startsWith("gm-msg-")) return { ...base, provider: "gmail", gmailMessageId: message.externalId ?? message.id.slice(7) };
  if (message.id.startsWith("ms-msg-")) return { ...base, provider: "outlook", graphMessageId: message.externalId ?? message.id.slice(7), outlookFolder: message.outlookFolder ?? null };
  return { ...base, provider: threadProvider(thread).provider };
}


const QUIET_MAILBOXES = new Set(["trash", "spam", "sent", "drafts", "scheduled", "blocked"]);

/** Whether the conversation is waiting on the user: the last message is someone else's and it isn't filed away. */
export function waitingOnMe(thread) {
  const last = thread.messages?.at(-1);
  return Boolean(last && !last.isMe && !QUIET_MAILBOXES.has(thread.mailbox) && thread.mailbox !== "archive");
}

export function deliveryOf(thread, message) {
  if (message?.deliveryStatus === "sending" || message?.deliveryStatus === "queued" || message?.deliveryStatus === "failed") return message.deliveryStatus;
  if (thread.mailbox === "scheduled" && message && findScheduledMessage(thread)?.id === message.id) return "scheduled";
  return "sent";
}

/** `body`: whether the client may read what emails say; without it the snippet stays out. */
export function threadSummary(thread, version, zone, { body = false } = {}) {
  const messages = thread.messages ?? [];
  const last = messages.at(-1);
  return {
    id: thread.id,
    accountId: thread.accountId,
    version,
    mailbox: thread.mailbox ?? null,
    folderId: thread.folderId ?? null,
    flags: {
      isUnread: Boolean(thread.isUnread),
      isPinned: Boolean(thread.isPinned),
      isPriority: Boolean(thread.isPriority),
      isMuted: Boolean(thread.isMuted),
      isSetAside: Boolean(thread.isSetAside)
    },
    smartCategory: thread.smartCategory ?? null,
    labels: thread.labels ?? [],
    lastMessageAt: iso(thread.lastMessageAt, zone),
    messageCount: messages.length,
    hasAttachments: messages.some((m) => m.attachments?.length),
    snoozedUntil: iso(thread.snoozedUntil, zone),
    reminderAt: iso(thread.reminderAt, zone),
    scheduledSendAt: iso(thread.scheduledSendAt, zone),
    waitingOnMe: waitingOnMe(thread),
    lastFromMe: Boolean(last?.isMe),
    hasInvitation: Boolean(thread.calendarInvite),
    hasDraft: Boolean(thread.draft),
    urgency: thread.aiBrief?.urgency ?? null,
    content: untrusted({ subject: thread.subject, senderName: thread.senderName, senderEmail: thread.senderEmail, ...body ? { snippet: thread.snippet } : {} }),
    providerRef: threadProvider(thread)
  };
}

/** A file on a message. Its name is the sender's text, so it sits in `content`. */
export function attachmentOf(att, message, thread) {
  return {
    id: att.id,
    messageId: message.id,
    threadId: thread.id,
    mimeType: att.mimeType ?? null,
    sizeBytes: att.sizeBytes ?? null,
    inline: Boolean(att.contentId),
    contentId: att.contentId ?? null,
    content: untrusted({ name: att.filename ?? "attachment" })
  };
}

/** A header's raw text, display names and all, as stored: a string or a list of them. */
const rawHeader = (value) => (Array.isArray(value) ? value.join(", ") : value);

/**
 * One message. `text` is its paragraphs when the client may read bodies; bodies past `maxChars`
 * from `offset` are cut and say so. Outside `content` the addresses are bare, parsed from the
 * headers; the headers' own text, which the sender wrote, is inside it.
 */
export function messageOf(message, thread, zone, { text, html, offset = 0, maxChars = BODY_CHARS } = {}) {
  const body = text ? text.join("\n\n") : null;
  const cut = body === null ? null : body.slice(offset, offset + maxChars);
  return {
    id: message.id,
    threadId: thread.id,
    sentAt: iso(message.sentAt, zone),
    isMe: Boolean(message.isMe),
    from: { email: addressesIn(message.senderEmail)[0] ?? null },
    to: addressesIn(rawHeader(message.recipientEmail)),
    cc: addressesIn(rawHeader(message.ccEmails)),
    bcc: addressesIn(rawHeader(message.bccEmails)),
    replyTo: addressesIn(rawHeader(message.replyTo)),
    ...message.deliveryStatus ? { deliveryStatus: message.deliveryStatus } : {},
    ...message.deliveryError ? { deliveryError: message.deliveryError } : {},
    attachments: (message.attachments ?? []).map((a) => attachmentOf(a, message, thread)),
    content: untrusted({
      senderName: message.senderName,
      senderEmail: message.senderEmail,
      to: rawHeader(message.recipientEmail),
      cc: rawHeader(message.ccEmails),
      bcc: rawHeader(message.bccEmails),
      replyTo: rawHeader(message.replyTo),
      subject: message.subject,
      ...cut !== null ? { body: cut } : {},
      ...html !== void 0 ? { html } : {}
    }),
    body: body === null
      ? { included: false }
      : { included: true, offset, chars: body.length, truncated: offset + maxChars < body.length, nextOffset: offset + maxChars < body.length ? offset + maxChars : null },
    providerRef: messageProvider(message, thread)
  };
}

export function draftOf(thread, zone) {
  const d = thread.draft;
  if (!d) return null;
  return {
    threadId: thread.id,
    draftId: d.id,
    accountId: d.accountId ?? thread.accountId,
    version: d.revision ?? 0,
    replyToMessageId: d.replyToMessageId ?? null,
    to: addressesIn(rawHeader(d.to)),
    cc: addressesIn(rawHeader(d.cc)),
    bcc: addressesIn(rawHeader(d.bcc)),
    subject: d.subject ?? "",
    body: d.body ?? "",
    attachments: (d.attachments ?? []).map((a) => ({ id: a.id, name: a.filename, mimeType: a.mimeType ?? null, sizeBytes: a.sizeBytes ?? null })),
    includeSignature: d.includeSignature !== false,
    updatedAt: iso(d.updatedAt, zone)
  };
}

export function outgoingOf(thread, message, zone) {
  const status = deliveryOf(thread, message);
  return {
    threadId: thread.id,
    messageId: message?.id ?? null,
    accountId: message?.fromAccountId ?? thread.accountId,
    deliveryStatus: status,
    scheduledSendAt: iso(thread.scheduledSendAt, zone),
    failureReason: message?.deliveryError ?? null,
    to: addressesIn(message?.recipientEmail),
    subject: message?.subject ?? thread.subject ?? "",
    sentAt: iso(message?.sentAt, zone)
  };
}

export function briefOf(brief) {
  if (!brief) return null;
  return {
    urgency: brief.urgency ?? null,
    forMessageId: brief.forMessageId ?? null,
    writtenBy: brief.writtenBy ?? null,
    content: untrusted({ oneLiner: brief.oneLiner, actionItems: brief.actionItems, quickReplies: brief.quickReplies })
  };
}

const RESPONSES = { accepted: "accepted", tentative: "tentative", declined: "declined", pending: "needs_action" };

export function myResponseOf(rsvp) {
  return RESPONSES[rsvp] ?? "needs_action";
}

/**
 * When an occurrence was due to start. Synced series carry it; the app's own series name each
 * occurrence by its day (`…-2027-05-10`), which falls at the series' time of day.
 */
function originalStartOf(event, series, timeZone) {
  if (event.series?.originalStartAt) return event.series.originalStartAt;
  const day = /-(\d{4})-(\d{2})-(\d{2})$/.exec(event.id);
  if (!day || !series?.event?.startAt || event.isAllDay) return null;
  const { hour, minute } = wallClock(Date.parse(series.event.startAt), timeZone);
  return new Date(wallToInstant({ year: Number(day[1]), month: Number(day[2]), day: Number(day[3]), hour, minute }, timeZone)).toISOString();
}

export function eventOf(event, { version = 0, zone, series, accountEmail } = {}) {
  const timeZone = series?.timeZone && isZone(series.timeZone) ? series.timeZone : zone;
  const originalStartAt = event.series?.id ? originalStartOf(event, series, timeZone) : null;
  const myResponse = myResponseOf(event.rsvp ?? "accepted");
  const attendees = (event.attendees ?? []).map((a) => (a === "you" ? accountEmail ?? a : a)).filter(Boolean);
  const organizer = event.organizer ?? null;
  return {
    id: event.id,
    accountId: event.accountId,
    calendarId: event.calendarId ?? "primary",
    version,
    isAllDay: Boolean(event.isAllDay),
    ...event.isAllDay
      ? { ...allDayDates(event), start: null, end: null }
      : { start: iso(event.startAt, timeZone), end: iso(event.endAt, timeZone) },
    timeZone,
    status: myResponse === "tentative" ? "tentative" : "confirmed",
    myResponse,
    seriesId: event.series?.id ?? null,
    originalStartAt: originalStartAt ? iso(originalStartAt, timeZone) : null,
    isException: Boolean(originalStartAt && Date.parse(originalStartAt) !== Date.parse(event.startAt)),
    attendees: attendees.map((email) => ({ email, isOrganizer: Boolean(organizer && email.toLowerCase() === String(organizer).toLowerCase()) })),
    organizer,
    hasOtherAttendees: hasOtherAttendees(event, accountEmail),
    meetingUrl: event.meetingUrl ?? null,
    videoProvider: event.videoProvider ?? null,
    readOnly: Boolean(event.readOnly),
    linkedThreadId: event.linkedThreadId ?? null,
    alertMinutes: event.alertMinutes ?? [],
    content: untrusted({ title: event.title, location: event.location, description: event.notes }),
    providerRef: { iCalUid: event.iCalUid ?? null, recurrenceId: event.recurrenceId ?? null, externalEventId: event.externalEventId ?? null }
  };
}

/** Whether anyone besides the account's own address is on the event. */
export function hasOtherAttendees(event, accountEmail) {
  const me = String(accountEmail ?? "").toLowerCase();
  return (event.attendees ?? []).some((a) => a !== "you" && String(a).toLowerCase() !== me) || Boolean(event.organizer && String(event.organizer).toLowerCase() !== me);
}

export function seriesOf(series, { version = 0, zone } = {}) {
  const timeZone = isZone(series.timeZone) ? series.timeZone : zone;
  return {
    id: series.id,
    accountId: series.accountId,
    calendarId: series.calendarId ?? "primary",
    version,
    timeZone,
    rule: series.repeat ?? null,
    exceptions: (series.except ?? []).map((at) => ({ originalStartAt: iso(at, timeZone), kind: "cancelled" })),
    madeThrough: iso(series.through, timeZone),
    template: series.event ? eventOf({ ...series.event, accountId: series.accountId }, { zone: timeZone }) : null,
    providerRef: { externalEventId: series.externalEventId ?? null }
  };
}

/**
 * A repeating event synced from Google or Outlook that the app hasn't taken on: it knows only the
 * times it synced, so the rule is null. `event` is one of those times.
 */
export function providerSeriesOf(seriesId, event, { zone } = {}) {
  return {
    id: seriesId,
    accountId: event.accountId,
    calendarId: event.calendarId ?? "primary",
    version: 0,
    timeZone: zone,
    rule: null,
    exceptions: [],
    madeThrough: null,
    template: null,
    providerRef: { externalEventId: seriesId }
  };
}

export function invitationOf(thread, zone) {
  const inv = thread.calendarInvite;
  if (!inv) return null;
  return {
    threadId: thread.id,
    eventId: inv.eventId ?? null,
    method: inv.method ?? "request",
    myResponse: myResponseOf(inv.rsvp),
    isAllDay: Boolean(inv.isAllDay),
    start: iso(inv.startAt, zone),
    end: iso(inv.endAt, zone),
    recurring: Boolean(inv.recurring),
    occurrence: Boolean(inv.occurrence),
    organizer: inv.organizer ?? null,
    meetingUrl: inv.meetingUrl ?? null,
    status: inv.method === "cancel" ? "cancelled" : "confirmed",
    content: untrusted({ title: inv.title, location: inv.location, description: inv.notes, organizerName: inv.organizerName }),
    providerRef: { iCalUid: inv.uid ?? null, recurrenceId: inv.recurrenceId ?? null }
  };
}

export function offerOf(offer, zone) {
  return {
    id: offer.id,
    accountId: offer.accountId ?? null,
    company: offer.company ?? null,
    timeZone: offer.timeZone ?? zone,
    minimumMinutes: offer.minimumMinutes ?? null,
    dailyMinutes: offer.dailyMinutes ?? null,
    totalMinutes: offer.totalMinutes ?? null,
    dates: offer.dates ?? [],
    slots: (offer.slots ?? []).map((s) => ({ start: iso(s.startAt, offer.timeZone ?? zone), end: iso(s.endAt, offer.timeZone ?? zone) })),
    sentIn: offer.sentIn ? { threadId: offer.sentIn.threadId, messageId: offer.sentIn.messageId, to: offer.sentIn.to, at: iso(offer.sentIn.at, zone) } : null,
    replyThreadId: offer.replyThreadId ?? null,
    createdAt: iso(offer.createdAt, zone),
    updatedAt: iso(offer.updatedAt, zone)
  };
}

/** A contact. The name comes from what people put in their emails, so it sits in `content`. */
export function contactOf(contact, domainStatus) {
  return {
    email: contact.email,
    content: untrusted({ name: contact.name }),
    domain: contact.domain ?? null,
    isPriority: Boolean(contact.isPriority),
    status: contact.gatekeeperStatus ?? "unknown",
    domainStatus: domainStatus ?? null,
    category: contact.category ?? null,
    autoSummary: Boolean(contact.autoSummary),
    receivedCount: contact.receivedCount ?? 0,
    sentCount: contact.sentCount ?? 0,
    lastInteractionAt: contact.lastInteractionAt ?? null
  };
}

export function ruleOf(rule, version) {
  return {
    id: rule.id,
    version,
    name: rule.name ?? "",
    description: rule.description ?? "",
    trigger: rule.triggerSummary ?? "",
    actions: rule.actions ?? [],
    actionSummary: rule.actionSummary ?? "",
    accountScope: rule.accountScope ?? "all",
    enabled: rule.enabled !== false,
    hitsThisWeek: rule.hitsThisWeek ?? 0
  };
}

export function profileOf(profile, version) {
  return {
    id: profile.id,
    version,
    name: profile.name ?? "",
    accountIds: profile.accountIds ?? [],
    timeZone: profile.weather?.timezone ?? null,
    city: profile.address?.city ?? null,
    createdAt: profile.createdAt ?? null,
    updatedAt: profile.updatedAt ?? null
  };
}

export function templateOf(template, version) {
  return {
    id: template.id,
    version,
    name: template.name ?? "",
    subject: template.subject ?? "",
    body: template.body ?? "",
    placeholders: template.placeholders ?? [],
    updatedAt: template.updatedAt ?? null
  };
}

const NOTE_LABELS = ["Role", "Company", "Stage", "Interviewer", "Via"];

/** The `Role:`, `Company:`, `Stage:`, `Interviewer:` and `Via:` lines of an event note. */
export function interviewFieldsOf(noteText) {
  const found = {};
  for (const line of String(noteText ?? "").split(/\r?\n/)) {
    const m = /^\s*[-•*]?\s*(Role|Company|Stage|Interviewer|Via)\s*:\s*(.+?)\s*$/i.exec(line);
    if (m) {
      const label = NOTE_LABELS.find((l) => l.toLowerCase() === m[1].toLowerCase());
      found[label.toLowerCase()] ??= m[2];
    }
  }
  return found;
}

const INTERVIEW_WORDS = /\b(interview|phone screen|screening call|onsite|on-site|technical screen|hiring manager|recruiter (call|chat)|panel|final round|loop)\b/i;

export function looksLikeInterview(event, noteFields, linkedThread) {
  if (Object.keys(noteFields).length >= 2) return true;
  if (INTERVIEW_WORDS.test(event.title ?? "")) return true;
  return Boolean(linkedThread?.labels?.some((l) => /interview/i.test(l)));
}
