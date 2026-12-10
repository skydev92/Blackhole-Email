import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { tool, UNTRUSTED_HINT } from "./define.js";
import { AgentError, cursorSchema, encodeCursor, decodeCursor, idList, limitSchema, notFound, shapes, untrusted, expectedVersion } from "../schemas.js";
import { BODY_CHARS, attachmentOf, briefOf, draftOf, invitationOf, messageOf, outgoingOf, threadSummary } from "../present.js";
import { versionsOf } from "../changes.js";
import { sanitizeHtml } from "../sanitize.js";

const BUILTIN = ["inbox", "pins", "drafts", "sent", "scheduled", "set_aside", "snoozed", "reminders", "trash", "spam", "archive", "blocked"];
const CATEGORIES = ["priority", "people", "notifications", "newsletters"];
const INLINE_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024;

export const SEARCH_SYNTAX = `Query syntax (the app's own search box): plain words match subject, sender and body by prefix.
Operators: from:<name or address>, to:<address> (To and Cc), cc:<address>, subject:<words>, filename:<name>, label:<name>,
profile:<id|name|unassigned>, account:<id|email>[,…], in:active (leaves out trash and spam), is:unread|read|pinned|starred|priority,
has:attachment, category:personal|notification|newsletter, newer_than:today|<N>d|<N>w|<N>m|<N>y. Anything else is searched as a word.`;

/** Summaries of stored threads, page by page, newest first, filtered in SQL. */
function listThreads(call, filters, { limit, cursor }) {
  const where = ["account_id IN (SELECT value FROM json_each(?))"];
  const params = [JSON.stringify([...call.accountIds].filter((id) => !filters.accountId || id === filters.accountId))];
  const add = (clause, ...values) => {
    where.push(clause);
    params.push(...values);
  };
  if (filters.accountId && !call.accountIds.has(filters.accountId)) throw new AgentError("account_not_allowed", "That account isn’t one this client may use.");
  if (filters.mailbox) add("mailbox = ?", filters.mailbox);
  if (filters.folderId) add("json_extract(payload, '$.folderId') = ?", filters.folderId);
  if (filters.category) add("json_extract(payload, '$.smartCategory') = ?", filters.category);
  if (filters.label) add("EXISTS (SELECT 1 FROM json_each(payload, '$.labels') WHERE lower(value) = lower(?))", filters.label);
  for (const [key, path] of [["unread", "isUnread"], ["pinned", "isPinned"], ["priority", "isPriority"]]) {
    if (filters[key] !== void 0) add(`coalesce(json_extract(payload, '$.${path}'), 0) = ?`, filters[key] ? 1 : 0);
  }
  // A message's files, not a draft's.
  if (filters.hasAttachments !== void 0) add("EXISTS (SELECT 1 FROM json_each(payload, '$.messages') m WHERE json_array_length(m.value, '$.attachments') > 0) = ?", filters.hasAttachments ? 1 : 0);
  if (filters.from) add("(lower(sender_email) LIKE ? OR lower(json_extract(payload, '$.senderName')) LIKE ?)", `%${filters.from.toLowerCase()}%`, `%${filters.from.toLowerCase()}%`);
  if (filters.to) add("EXISTS (SELECT 1 FROM json_each(payload, '$.messages') WHERE lower(json_extract(value, '$.recipientEmail')) LIKE ?)", `%${filters.to.toLowerCase()}%`);
  if (filters.after) add("last_message_at >= ?", new Date(filters.after).toISOString());
  if (filters.before) add("last_message_at < ?", new Date(filters.before).toISOString());
  if (filters.snoozed !== void 0) add(filters.snoozed ? "snoozed_until IS NOT NULL" : "snoozed_until IS NULL");
  if (filters.hasReminder !== void 0) add(filters.hasReminder ? "reminder_at IS NOT NULL" : "reminder_at IS NULL");
  if (filters.reminderBefore) add("reminder_at IS NOT NULL AND reminder_at < ?", new Date(filters.reminderBefore).toISOString());
  if (filters.waitingOnMe !== void 0) {
    add(
      `(coalesce(json_extract(payload, '$.messages[#-1].isMe'), 0) = 0 AND coalesce(mailbox, '') NOT IN ('trash','spam','sent','drafts','scheduled','blocked','archive','snoozed') AND snoozed_until IS NULL AND coalesce(json_extract(payload, '$.smartCategory'), '') NOT IN ('notifications','newsletters')) = ?`,
      filters.waitingOnMe ? 1 : 0
    );
  }
  const offset = decodeCursor(cursor, filters);
  const rows = call.sql
    .prepare(`SELECT id, payload FROM threads WHERE ${where.join(" AND ")} ORDER BY last_message_at DESC, id LIMIT ? OFFSET ?`)
    .all(...params, limit + 1, offset);
  const threads = rows.slice(0, limit).map((r) => ({ ...JSON.parse(r.payload), id: r.id }));
  const versions = versionsOf(call.sql, "thread", threads.map((t) => t.id));
  return {
    threads: threads.map((t) => threadSummary(t, versions.get(t.id) ?? 0, call.zone)),
    nextCursor: rows.length > limit ? encodeCursor(offset + limit, filters) : null
  };
}

function findMessage(thread, messageId) {
  const message = thread.messages.find((m) => m.id === messageId);
  if (!message) throw notFound("That message");
  return message;
}

const threadFilters = {
  accountId: z.string().optional(),
  mailbox: z.enum([...BUILTIN, "folder"]).optional(),
  folderId: z.string().optional(),
  category: z.enum(CATEGORIES).optional(),
  label: z.string().max(200).optional(),
  unread: z.boolean().optional(),
  pinned: z.boolean().optional(),
  priority: z.boolean().optional(),
  hasAttachments: z.boolean().optional(),
  from: z.string().max(320).optional().describe("Part of the sender's name or address"),
  to: z.string().max(320).optional().describe("Part of a recipient address"),
  after: z.iso.datetime({ offset: true }).optional().describe("Last message at or after, ISO 8601 with offset"),
  before: z.iso.datetime({ offset: true }).optional(),
  snoozed: z.boolean().optional(),
  hasReminder: z.boolean().optional(),
  reminderBefore: z.iso.datetime({ offset: true }).optional().describe("Reminder set before this time"),
  waitingOnMe: z.boolean().optional().describe("Last message is from a person (not a notification or newsletter) and the thread isn't filed away or snoozed")
};


export function mailReadTools(ctx) {
  return [
    tool({
      name: "mail_list_mailboxes",
      title: "List mailboxes",
      description: "Built-in mailboxes and custom folders for each allowed account, with unread and total counts.",
      scope: "mail:read",
      input: { accountId: z.string().optional() },
      output: { mailboxes: z.array(shapes.mailbox) },
      run(args, call) {
        const ids = [...call.accountIds].filter((id) => !args.accountId || id === args.accountId);
        if (args.accountId && ids.length === 0) throw new AgentError("account_not_allowed", "That account isn’t one this client may use.");
        const counts = call.sql
          .prepare(
            `SELECT account_id, mailbox, json_extract(payload, '$.folderId') AS folder_id, count(*) AS total, sum(coalesce(json_extract(payload, '$.isUnread'), 0)) AS unread
             FROM threads WHERE account_id IN (SELECT value FROM json_each(?)) GROUP BY account_id, mailbox, folder_id`
          )
          .all(JSON.stringify(ids));
        const folders = call.store.listMailFolders().filter((f) => ids.includes(f.accountId));
        const mailboxes = ids.flatMap((accountId) => {
          const mine = counts.filter((c) => c.account_id === accountId);
          const count = (pred) => mine.filter(pred).reduce((a, c) => ({ total: a.total + c.total, unread: a.unread + (c.unread ?? 0) }), { total: 0, unread: 0 });
          return [
            ...BUILTIN.map((name) => ({ accountId, id: name, kind: "builtin", name, ...count((c) => c.mailbox === name) })),
            ...folders.filter((f) => f.accountId === accountId).map((f) => ({
              accountId,
              id: f.id,
              kind: "folder",
              name: f.name,
              parentId: f.parentId ?? null,
              providerRef: { externalId: f.externalId ?? null },
              ...count((c) => c.mailbox === "folder" && c.folder_id === f.id)
            }))
          ];
        });
        return { result: { mailboxes }, summary: `${mailboxes.length} mailboxes.` };
      }
    }),
    tool({
      name: "mail_list_threads",
      title: "List conversations",
      description: `Conversations newest first, filtered by account, mailbox, folder, category, label, flags, sender, recipient, dates, snooze and reminders. Paginated.${UNTRUSTED_HINT}`,
      scope: "mail:read",
      input: { ...threadFilters, limit: limitSchema, cursor: cursorSchema },
      output: { threads: z.array(shapes.threadSummary), nextCursor: z.string().nullable() },
      run(args, call) {
        const { limit, cursor, ...filters } = args;
        const listed = listThreads(call, filters, { limit, cursor });
        return { result: listed, summary: `${listed.threads.length} conversations${listed.nextCursor ? " (more with nextCursor)" : ""}.` };
      }
    }),
    tool({
      name: "mail_search",
      title: "Search mail",
      description: `Searches mail the way the app's search box does, newest first. ${SEARCH_SYNTAX}${UNTRUSTED_HINT}`,
      scope: "mail:read",
      input: { query: z.string().min(1).max(500), limit: limitSchema, cursor: cursorSchema },
      output: { threads: z.array(shapes.threadSummary), nextCursor: z.string().nullable() },
      async run(args, call) {
        const ids = await call.ctx.services.mail.search(args.query);
        const filters = { query: args.query };
        const offset = decodeCursor(args.cursor, filters);
        const found = call.store.getThreadsByIds(ids).filter((t) => call.accountIds.has(t.accountId));
        found.sort((a, b) => String(b.lastMessageAt).localeCompare(String(a.lastMessageAt)));
        const slice = found.slice(offset, offset + args.limit);
        const versions = versionsOf(call.sql, "thread", slice.map((t) => t.id));
        return {
          result: {
            threads: slice.map((t) => threadSummary(t, versions.get(t.id) ?? 0, call.zone)),
            nextCursor: offset + args.limit < found.length ? encodeCursor(offset + args.limit, filters) : null
          },
          summary: `${found.length} conversations match.`
        };
      }
    }),
    tool({
      name: "mail_get_thread",
      title: "Get a conversation",
      description: `A conversation with its messages (plain text when the client has mail:read:body), attachments, labels, flags, private notes, assignment, AI brief, linked invitation and draft. Bodies are cut at maxBodyChars each; use mail_get_message with bodyOffset for the rest.${UNTRUSTED_HINT}`,
      scope: "mail:read",
      input: { threadId: z.string(), maxBodyChars: z.number().int().min(0).max(100000).default(BODY_CHARS) },
      output: {
        thread: shapes.threadSummary,
        messages: z.array(shapes.message),
        comments: z.array(z.looseObject({ id: z.string() })),
        assignment: z.looseObject({}).nullable(),
        brief: z.looseObject({}).nullable(),
        invitation: shapes.invitation.nullable(),
        draft: shapes.draft.nullable()
      },
      run(args, call) {
        const thread = call.thread(args.threadId);
        const withBody = call.hasScope("mail:read:body");
        const texts = withBody ? call.store.getThreadText(thread.id) : {};
        return {
          result: {
            thread: threadSummary(thread, call.version("thread", thread.id), call.zone),
            messages: thread.messages.map((m) => messageOf(m, thread, call.zone, withBody ? { text: texts[m.id] ?? m.bodyParagraphs ?? [], maxChars: args.maxBodyChars } : {})),
            comments: (thread.comments ?? []).map((c) => ({ id: c.id, authorName: c.authorName ?? null, createdAt: c.createdAt ?? null, body: c.body ?? "" })),
            assignment: thread.assignment ?? null,
            brief: briefOf(thread.aiBrief),
            invitation: invitationOf(thread, call.zone),
            draft: draftOf(thread, call.zone)
          },
          summary: `${thread.messages.length} messages.${withBody ? "" : " Bodies left out: the client lacks mail:read:body."}`,
          targets: [thread.id]
        };
      }
    }),
    tool({
      name: "mail_get_message",
      title: "Get a message",
      description: `One message's plain text from bodyOffset, and optionally its HTML, sanitized with scripts, forms and remote images removed.${UNTRUSTED_HINT}`,
      scope: "mail:read:body",
      input: {
        threadId: z.string(),
        messageId: z.string(),
        includeHtml: z.boolean().default(false),
        bodyOffset: z.number().int().min(0).default(0),
        maxBodyChars: z.number().int().min(1).max(100000).default(BODY_CHARS)
      },
      output: { message: shapes.message },
      run(args, call) {
        const thread = call.thread(args.threadId);
        const message = findMessage(thread, args.messageId);
        const text = call.store.getThreadText(thread.id)[message.id] ?? [];
        const html = args.includeHtml ? sanitizeHtml(call.store.getThreadHtml(thread.id)[message.id] ?? "", args.maxBodyChars * 4) : void 0;
        return {
          result: { message: messageOf(message, thread, call.zone, { text, html, offset: args.bodyOffset, maxChars: args.maxBodyChars }) },
          summary: "One message.",
          targets: [thread.id, message.id]
        };
      }
    }),
    tool({
      name: "mail_get_attachment",
      title: "Get an attachment",
      description: `An attachment's content: base64 when it is ${INLINE_ATTACHMENT_BYTES / 1048576} MB or less (maxBytes), otherwise a file:// path in the app's agent-exports folder. Files over 25 MB are refused.${UNTRUSTED_HINT}`,
      scope: "mail:read:body",
      input: { threadId: z.string(), messageId: z.string(), attachmentId: z.string(), maxBytes: z.number().int().min(1).max(INLINE_ATTACHMENT_BYTES).default(INLINE_ATTACHMENT_BYTES) },
      output: { attachment: shapes.attachment, contentBase64: z.string().nullable(), fileUrl: z.string().nullable() },
      async run(args, call) {
        const thread = call.thread(args.threadId);
        const message = findMessage(thread, args.messageId);
        const att = (message.attachments ?? []).find((a) => a.id === args.attachmentId);
        if (!att) throw notFound("That attachment");
        if ((att.sizeBytes ?? 0) > MAX_ATTACHMENT_BYTES) throw new AgentError("invalid_input", "That file is over 25 MB, the most agents can fetch.");
        const base64 = await call.ctx.services.mail.attachmentContent(thread.id, message.id, att);
        if (!base64) throw new AgentError("provider_error", `“${att.filename}” isn’t kept on this computer and couldn’t be downloaded.`);
        const bytes = Buffer.from(base64, "base64");
        if (bytes.length > MAX_ATTACHMENT_BYTES) throw new AgentError("invalid_input", "That file is over 25 MB, the most agents can fetch.");
        const info = attachmentOf(att, message, thread);
        if (bytes.length <= args.maxBytes) return { result: { attachment: info, contentBase64: base64, fileUrl: null }, summary: `${bytes.length} bytes.`, targets: [thread.id] };
        const folder = join(call.ctx.paths.exports, call.client.id);
        await mkdir(folder, { recursive: true });
        const path = join(folder, `${att.id.replace(/[^\w.-]/g, "_")}-${String(att.filename ?? "file").replace(/[^\w.-]/g, "_")}`);
        await writeFile(path, bytes);
        return { result: { attachment: info, contentBase64: null, fileUrl: `file://${path}` }, summary: `Saved ${bytes.length} bytes to the agent-exports folder.`, targets: [thread.id] };
      }
    }),
    tool({
      name: "mail_get_reply_context",
      title: "Get reply context",
      description: `Who a reply and a reply-all would go to, the subject to use, and the quoted text, as the app's reply button works them out.${UNTRUSTED_HINT}`,
      scope: "mail:read:body",
      input: { threadId: z.string(), messageId: z.string().optional().describe("The message to answer; the last one if left out") },
      output: { threadId: z.string(), messageId: z.string(), accountId: z.string(), reply: z.looseObject({ to: z.array(z.string()) }), replyAll: z.looseObject({ to: z.array(z.string()), cc: z.array(z.string()) }), content: z.looseObject({ untrusted: z.literal(true) }) },
      async run(args, call) {
        const thread = call.thread(args.threadId);
        const message = args.messageId ? findMessage(thread, args.messageId) : thread.messages.at(-1);
        if (!message) throw notFound("That message");
        const replyTo = await call.ctx.services.mail.replyTo(thread.id, message.id);
        const me = call.accountEmail(thread.accountId)?.toLowerCase();
        const fromAddr = (replyTo?.length ? replyTo : [message.isMe ? String(message.recipientEmail ?? "").split(",")[0] : message.senderEmail]).map((a) => String(a).trim()).filter(Boolean);
        const others = [...String(message.recipientEmail ?? "").split(","), ...(message.ccEmails ?? [])].map((a) => a.trim()).filter((a) => a && a.toLowerCase() !== me && !fromAddr.includes(a));
        const text = (call.store.getThreadText(thread.id)[message.id] ?? []).join("\n\n");
        const subject = /^re:/i.test(thread.subject ?? "") ? thread.subject : `Re: ${thread.subject ?? ""}`;
        return {
          result: {
            threadId: thread.id,
            messageId: message.id,
            accountId: thread.accountId,
            reply: { to: fromAddr },
            replyAll: { to: fromAddr, cc: [...new Set(others)] },
            content: untrusted({ subject, quotedText: text.slice(0, BODY_CHARS), senderName: message.senderName, sentAt: message.sentAt })
          },
          summary: `Reply goes to ${fromAddr.join(", ")}.`,
          targets: [thread.id, message.id]
        };
      }
    }),
    tool({
      name: "mail_get_brief",
      title: "Get the AI brief",
      description: `The stored AI brief of a conversation: one line, urgency (urgent, timely, calm) and action items. Null when none was written.${UNTRUSTED_HINT}`,
      scope: "mail:read",
      input: { threadId: z.string() },
      output: { threadId: z.string(), brief: z.looseObject({}).nullable() },
      run(args, call) {
        const thread = call.thread(args.threadId);
        return { result: { threadId: thread.id, brief: briefOf(thread.aiBrief) }, summary: thread.aiBrief ? "Brief found." : "No brief yet.", targets: [thread.id] };
      }
    }),
    tool({
      name: "mail_generate_brief",
      kind: "write",
      title: "Write an AI brief",
      description: `Asks the app's own AI provider to write a conversation's brief, and returns it. Uses the user's AI provider and its usage.${UNTRUSTED_HINT}`,
      scope: "mail:read:body",
      annotations: { openWorldHint: true, idempotentHint: true },
      input: { threadId: z.string() },
      output: { threadId: z.string(), brief: z.looseObject({}).nullable() },
      async run(args, call) {
        const thread = call.thread(args.threadId);
        const written = await call.ctx.services.ai.threadBrief(thread.id);
        if (written?.error) throw new AgentError("provider_error", written.error);
        if (!written?.thread) throw new AgentError("provider_error", "The AI didn’t write this brief: it was busy with others. Try again in a moment.");
        return { result: { threadId: thread.id, brief: briefOf(written.thread.aiBrief) }, summary: "Brief written.", targets: [thread.id] };
      }
    }),
    tool({
      name: "mail_list_outbox",
      title: "List outgoing mail",
      description: "Mail held for undo (sending), scheduled, waiting to retry (queued), and failed, with the failure reason. sending means the message can still be undone for a few seconds.",
      scope: "mail:read",
      input: { status: z.enum(["sending", "scheduled", "queued", "failed"]).optional(), limit: limitSchema, cursor: cursorSchema },
      output: { outgoing: z.array(shapes.outgoing), nextCursor: z.string().nullable() },
      run(args, call) {
        const rows = call.sql
          .prepare(
            `SELECT id, payload FROM threads WHERE account_id IN (SELECT value FROM json_each(?))
               AND (mailbox = 'scheduled' OR EXISTS (SELECT 1 FROM json_each(payload, '$.messages') m WHERE json_extract(m.value, '$.deliveryStatus') IN ('sending','queued','failed')))
             ORDER BY last_message_at DESC, id`
          )
          .all(JSON.stringify([...call.accountIds]));
        // Every outgoing message, not only each conversation's last: a newer one doesn't hide a failure.
        const items = rows
          .flatMap((r) => {
            const thread = { ...JSON.parse(r.payload), id: r.id };
            return thread.messages.map((m) => outgoingOf(thread, m, call.zone));
          })
          .filter((o) => (args.status ? o.deliveryStatus === args.status : o.deliveryStatus !== "sent"));
        const filters = { status: args.status };
        const offset = decodeCursor(args.cursor, filters);
        return {
          result: { outgoing: items.slice(offset, offset + args.limit), nextCursor: offset + args.limit < items.length ? encodeCursor(offset + args.limit, filters) : null },
          summary: `${items.length} outgoing.`
        };
      }
    })
  ];
}

/**
 * The reversible changes to conversations. Each is the window's update-threads with one patch,
 * keeps what it replaced so the window's undo banner can put it back, and checks versions first.
 */
function organize(name, title, description, patchOf, extraInput = {}, verb) {
  return tool({
    name,
    kind: "write",
    title,
    description: `${description} Takes up to 200 thread ids. expectedVersions (thread id to version) refuses the change if any of them changed since you read it.`,
    scope: "mail:organize",
    annotations: { idempotentHint: true, openWorldHint: true },
    input: { threadIds: idList("Conversation"), expectedVersions: z.record(z.string(), expectedVersion).optional(), ...extraInput },
    output: { threads: z.array(z.looseObject({ id: z.string(), version: z.number() })), undoToken: z.string() },
    async run(args, call) {
      const threads = call.threads(args.threadIds);
      for (const [id, version] of Object.entries(args.expectedVersions ?? {})) {
        if (!args.threadIds.includes(id)) continue;
        call.checkVersion("thread", id, version, () => threadSummary(call.store.getThreadById(id), call.version("thread", id), call.zone));
      }
      const patch = patchOf(args, call);
      const ids = threads.map((t) => t.id);
      const before = await call.ctx.services.mail.storedThreadFields(ids, Object.keys(patch));
      await call.ctx.services.mail.updateThreads(ids, patch);
      const undoToken = call.ctx.undo.add(call.client.id, `${title} (${ids.length})`, async () => {
        for (const [id, fields] of Object.entries(before)) await call.ctx.services.mail.updateThread(id, fields);
      });
      const versions = versionsOf(call.sql, "thread", ids);
      const count = ids.length === 1 ? "1 conversation" : `${ids.length} conversations`;
      return {
        result: { threads: ids.map((id) => ({ id, version: versions.get(id) ?? 0 })), undoToken },
        summary: `${verb ?? title}: ${count}.`,
        targets: ids,
        activity: { message: `${verb ?? title} ${count}`, undoToken }
      };
    }
  });
}

const when = (what) => z.iso.datetime({ offset: true }).describe(`${what}, ISO 8601 with offset`);

export function mailOrganizeTools(ctx) {
  return [
    organize("mail_mark_read", "Mark read", "Marks conversations read.", () => ({ isUnread: false }), {}, "Marked read"),
    organize("mail_mark_unread", "Mark unread", "Marks conversations unread.", () => ({ isUnread: true }), {}, "Marked unread"),
    organize("mail_pin", "Pin", "Pins conversations.", () => ({ isPinned: true }), {}, "Pinned"),
    organize("mail_unpin", "Unpin", "Unpins conversations.", () => ({ isPinned: false }), {}, "Unpinned"),
    organize("mail_set_priority", "Set priority", "Marks conversations as priority, or not.", (a) => ({ isPriority: a.priority }), { priority: z.boolean().default(true) }, "Changed priority of"),
    organize("mail_mute", "Mute", "Mutes conversations, or unmutes them with muted false.", (a) => ({ isMuted: a.muted }), { muted: z.boolean().default(true) }, "Muted"),
    organize("mail_set_aside", "Set aside", "Sets conversations aside, or brings them back with setAside false.", (a) => ({ isSetAside: a.setAside }), { setAside: z.boolean().default(true) }, "Set aside"),
    organize("mail_archive", "Archive", "Archives conversations (marks them done).", () => ({ mailbox: "archive" }), {}, "Archived"),
    organize("mail_move_to_inbox", "Move to inbox", "Moves conversations back to the inbox.", () => ({ mailbox: "inbox", folderId: null }), {}, "Moved to inbox"),
    organize("mail_move_to_trash", "Move to trash", "Moves conversations to the trash and unpins them, as the window does. They can be brought back until the trash is emptied.", () => ({ mailbox: "trash", isPinned: false }), {}, "Moved to trash"),
    organize("mail_mark_spam", "Mark as spam", "Moves conversations to spam.", () => ({ mailbox: "spam" }), {}, "Marked as spam"),
    organize("mail_move_to_folder", "Move to folder", "Moves conversations into a custom folder of their account (see mail_list_mailboxes).", (a, call) => {
      const folder = call.store.listMailFolders().find((f) => f.id === a.folderId && call.accountIds.has(f.accountId));
      if (!folder) throw notFound("That folder");
      return { mailbox: "folder", folderId: folder.id };
    }, { folderId: z.string() }, "Moved to folder"),
    organize("mail_set_labels", "Set labels", "Replaces the conversations' labels with this list.", (a) => ({ labels: a.labels }), { labels: z.array(z.string().min(1).max(100)).max(50) }, "Labelled"),
    organize("mail_set_category", "Set category", "Files conversations under a category: priority, people, notifications or newsletters.", (a) => ({ smartCategory: a.category }), { category: z.enum(CATEGORIES) }, "Recategorized"),
    organize("mail_snooze", "Snooze", "Snoozes conversations until a time; they come back to the inbox then.", (a) => {
      if (Date.parse(a.until) <= Date.now()) throw new AgentError("invalid_input", "Snooze until a time in the future.");
      return { mailbox: "snoozed", snoozedUntil: new Date(a.until).toISOString() };
    }, { until: when("When they come back") }, "Snoozed"),
    organize("mail_unsnooze", "Unsnooze", "Brings snoozed conversations back to the inbox now.", () => ({ mailbox: "inbox", snoozedUntil: null }), {}, "Unsnoozed"),
    organize("mail_set_reminder", "Set reminder", "Sets a follow-up reminder on conversations.", (a) => ({ reminderAt: new Date(a.at).toISOString() }), { at: when("When to remind") }, "Set a reminder on"),
    organize("mail_clear_reminder", "Clear reminder", "Clears follow-up reminders.", () => ({ reminderAt: null }), {}, "Cleared the reminder on"),
    tool({
      name: "mail_undo",
      kind: "write",
      title: "Undo an organizing change",
      description: "Puts conversations back as they were before an organizing change this client made, with the undoToken it returned. Tokens last 10 minutes.",
      scope: "mail:organize",
      annotations: { openWorldHint: true },
      input: { undoToken: z.string().max(100) },
      output: { undone: z.string() },
      async run(args, call) {
        const label = await call.ctx.undo.run(call.client.id, args.undoToken, "mail");
        return { result: { undone: label }, summary: `Undone: ${label}.`, activity: { message: `Undid ${label}` } };
      }
    }),
    tool({
      name: "mail_add_comment",
      kind: "write",
      title: "Add a private note",
      description: "Adds a private note to a conversation. Notes stay in the app and are never sent.",
      scope: "mail:organize",
      input: { threadId: z.string(), body: z.string().min(1).max(5000), expectedVersion: expectedVersion.optional() },
      output: { threadId: z.string(), version: z.number(), commentId: z.string().nullable() },
      async run(args, call) {
        const thread = call.thread(args.threadId);
        call.checkVersion("thread", thread.id, args.expectedVersion);
        await call.ctx.services.mail.addComment(thread.id, args.body);
        const after = call.store.getThreadById(thread.id);
        return {
          result: { threadId: thread.id, version: call.version("thread", thread.id), commentId: after?.comments?.at(-1)?.id ?? null },
          summary: "Note added.",
          targets: [thread.id],
          activity: { message: "Added a private note" }
        };
      }
    }),
    tool({
      name: "mail_assign",
      kind: "write",
      title: "Assign",
      description: "Assigns a conversation to someone by email, with an optional note, or clears the assignment with assigneeEmail null.",
      scope: "mail:organize",
      annotations: { idempotentHint: true },
      input: { threadId: z.string(), assigneeEmail: z.email().nullable(), note: z.string().max(1000).optional(), expectedVersion: expectedVersion.optional() },
      output: { threadId: z.string(), version: z.number() },
      async run(args, call) {
        const thread = call.thread(args.threadId);
        call.checkVersion("thread", thread.id, args.expectedVersion);
        await call.ctx.services.mail.assignThread(thread.id, args.assigneeEmail ? { assigneeEmail: args.assigneeEmail, ...args.note ? { note: args.note } : {} } : null);
        return { result: { threadId: thread.id, version: call.version("thread", thread.id) }, summary: "Assigned.", targets: [thread.id], activity: { message: "Assigned a conversation" } };
      }
    }),
    tool({
      name: "mail_create_folder",
      kind: "write",
      title: "Create folder",
      description: "Creates a custom folder in an account, also on the provider.",
      scope: "mail:organize",
      annotations: { openWorldHint: true },
      input: { accountId: z.string(), name: z.string().min(1).max(200), parentId: z.string().optional() },
      output: { folder: z.looseObject({ id: z.string() }) },
      async run(args, call) {
        call.requireAccount(args.accountId);
        const made = await call.ctx.services.mail.createFolder(args.accountId, args.parentId ?? null, args.name);
        return { result: { folder: { id: made?.id ?? String(made), accountId: args.accountId, name: args.name } }, summary: "Folder created.", targets: [made?.id], activity: { message: `Created the folder ${args.name}` } };
      }
    }),
    tool({
      name: "mail_rename_folder",
      kind: "write",
      title: "Rename folder",
      description: "Renames a custom folder, also on the provider.",
      scope: "mail:organize",
      annotations: { openWorldHint: true, idempotentHint: true },
      input: { folderId: z.string(), name: z.string().min(1).max(200) },
      output: { folder: z.looseObject({ id: z.string() }) },
      async run(args, call) {
        const folder = call.store.listMailFolders().find((f) => f.id === args.folderId && call.accountIds.has(f.accountId));
        if (!folder) throw notFound("That folder");
        // An IMAP folder's id follows its path, so a rename gives it a new one.
        const renamed = await call.ctx.services.mail.renameFolder(folder.id, args.name);
        const id = renamed?.id ?? folder.id;
        return { result: { folder: { id, name: renamed?.name ?? args.name } }, summary: "Folder renamed.", targets: [id], activity: { message: `Renamed a folder to ${args.name}` } };
      }
    }),
    tool({
      name: "mail_delete_folder",
      kind: "write",
      title: "Delete folder",
      description: "Deletes a custom folder, also on the provider. Its conversations move as the app moves them. Needs the user's approval every time.",
      scope: "mail:organize",
      annotations: { destructiveHint: true, openWorldHint: true },
      input: { folderId: z.string(), approvalId: z.string().optional() },
      output: { deleted: z.string() },
      approval(args, call) {
        const folder = call.store.listMailFolders().find((f) => f.id === args.folderId && call.accountIds.has(f.accountId));
        if (!folder) throw notFound("That folder");
        const count = call.sql.prepare("SELECT count(*) AS n FROM threads WHERE mailbox = 'folder' AND json_extract(payload, '$.folderId') = ?").get(folder.id).n;
        return { summary: `Delete the folder “${folder.name}” (${count} conversations in it) from ${call.accountEmail(folder.accountId)}.`, details: { folderId: folder.id, name: folder.name, accountId: folder.accountId, conversations: count }, targets: [folder.id] };
      },
      async run(args, call) {
        await call.ctx.services.mail.deleteFolder(args.folderId);
        return { result: { deleted: args.folderId }, summary: "Folder deleted.", targets: [args.folderId], activity: { message: "Deleted a folder" } };
      }
    }),
    tool({
      name: "mail_delete_forever",
      kind: "write",
      title: "Delete forever",
      description: "Deletes conversations for good, here and on the provider. Cannot be undone. Needs the mail:delete scope and the user's approval every time.",
      scope: "mail:delete",
      annotations: { destructiveHint: true, openWorldHint: true },
      input: { threadIds: idList("Conversation"), approvalId: z.string().optional() },
      output: { deleted: z.array(z.string()), needsReconnect: z.array(z.string()), heldByAccess: z.array(z.string()) },
      approval(args, call) {
        const threads = call.threads(args.threadIds);
        return {
          summary: `Delete ${threads.length === 1 ? "1 conversation" : `${threads.length} conversations`} forever. This can’t be undone.`,
          details: { conversations: threads.slice(0, 50).map((t) => ({ id: t.id, account: call.accountEmail(t.accountId), subject: t.subject, from: t.senderEmail, lastMessageAt: t.lastMessageAt })) },
          targets: threads.map((t) => t.id)
        };
      },
      async run(args, call) {
        const ids = call.threads(args.threadIds).map((t) => t.id);
        const result = await call.ctx.services.mail.deleteForever(ids);
        return { result, summary: `Deleted ${result.deleted.length} forever.`, targets: ids, activity: { message: `Deleted ${result.deleted.length} conversations forever` } };
      }
    })
  ];
}

