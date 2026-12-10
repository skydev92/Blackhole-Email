import { createHash, randomUUID } from "node:crypto";
import { readFile, realpath, stat } from "node:fs/promises";
import { basename, extname, sep } from "node:path";
import { z } from "zod";
import { tool, UNTRUSTED_HINT } from "./define.js";
import { AgentError, agentErrorFrom, approvalIdSchema, canonicalJson, idempotencyKey, notFound, expectedVersion, shapes } from "../schemas.js";
import { draftOf, outgoingOf } from "../present.js";
import { parseAddresses, sendAllowedByPolicy } from "../approvals.js";
import { addressesIn, checkReply, isDeliveryReport, messageToAnswer, partsWithoutAddress, replyAddresses, writtenByMailbox } from "../../../shared/mail.js";

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MIME = { pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", txt: "text/plain", csv: "text/csv", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", zip: "application/zip", ics: "text/calendar", md: "text/markdown", html: "text/html", json: "application/json" };

const addressList = z.array(z.string().min(3).max(320)).max(100);

const attachmentInput = z.union([
  z.object({ threadId: z.string(), messageId: z.string(), attachmentId: z.string() }).strict().describe("A file from a message the client may read"),
  z.object({ path: z.string().min(2).max(1000) }).strict().describe("An absolute path inside a folder the user allowed for this client")
]);

const composeFields = {
  to: addressList.default([]),
  cc: addressList.default([]),
  bcc: addressList.default([]),
  subject: z.string().max(998).optional(),
  body: z.string().max(200000).default("").describe("Plain text"),
  templateId: z.string().optional().describe("Fills subject and body from a template (templates_list)"),
  templateValues: z.record(z.string(), z.string().max(2000)).optional().describe("Values for the template's {{placeholders}}"),
  includeSignature: z.boolean().optional().describe("Add the account's signature; the app's default when left out"),
  attachments: z.array(attachmentInput).max(20).default([])
};

/** Files to attach, as the app's compose window carries them, each checked against what the client may read. */
async function filesFor(specs, call) {
  const files = [];
  for (const spec of specs) {
    if (spec.path) {
      files.push(await fileFromFolder(spec.path, call));
      continue;
    }
    if (!call.hasScope("mail:read:body")) call.requireScope("mail:read:body");
    const thread = call.thread(spec.threadId);
    const message = thread.messages.find((m) => m.id === spec.messageId);
    const att = message?.attachments?.find((a) => a.id === spec.attachmentId);
    if (!att) throw notFound("That attachment");
    const content = await call.ctx.services.mail.attachmentContent(thread.id, message.id, att);
    if (!content) throw new AgentError("provider_error", `“${att.filename}” isn’t kept on this computer and couldn’t be downloaded.`);
    files.push({ id: `att-${randomUUID()}`, filename: att.filename, mimeType: att.mimeType ?? "application/octet-stream", sizeBytes: Buffer.byteLength(content, "base64"), contentBase64: content });
  }
  return files;
}

async function fileFromFolder(path, call) {
  const folders = call.client.attachmentFolders ?? [];
  if (folders.length === 0) throw new AgentError("forbidden_scope", "The user hasn’t allowed this client to attach files from any folder. They can add one in Settings → AI Agent Integrations.");
  let real;
  try {
    real = await realpath(path);
  } catch {
    throw notFound("That file");
  }
  const inside = await Promise.all(folders.map(async (f) => {
    const root = await realpath(f).catch(() => null);
    return root && (real === root || real.startsWith(root.endsWith(sep) ? root : root + sep));
  }));
  if (!inside.some(Boolean)) throw new AgentError("forbidden_scope", "That file isn’t inside a folder the user allowed for this client.");
  const info = await stat(real);
  if (!info.isFile()) throw new AgentError("invalid_input", "That path isn’t a file.");
  if (info.size > MAX_FILE_BYTES) throw new AgentError("invalid_input", `“${basename(real)}” is larger than 25 MB, too big to send by email.`);
  const bytes = await readFile(real);
  return { id: `att-${randomUUID()}`, filename: basename(real), mimeType: MIME[extname(real).slice(1).toLowerCase()] ?? "application/octet-stream", sizeBytes: bytes.length, contentBase64: bytes.toString("base64") };
}

function fillTemplate(call, templateId, values = {}) {
  const tpl = call.store.listTemplates?.().find((t) => t.id === templateId) ?? readTemplate(call, templateId);
  if (!tpl) throw notFound("That template");
  const fill = (text) => String(text ?? "").replace(/\{\{\s*([^}]+?)\s*\}\}/g, (whole, key) => values[key] ?? whole);
  return { subject: fill(tpl.subject), body: fill(tpl.body) };
}

export function readTemplate(call, id) {
  const row = call.sql.prepare("SELECT payload FROM templates WHERE id = ?").get(id);
  return row ? JSON.parse(row.payload) : null;
}

const joined = (list) => (list.length ? list.join(", ") : void 0);

/** The account a reply in this conversation goes from, and every address of the user's. */
function mailboxOf(call, thread) {
  return { address: call.store.getAccountById(thread.accountId)?.email ?? "", own: call.store.getAllAccounts().map((a) => a.email) };
}

/**
 * Who a reply and a reply-all to a message go to, as the window's Reply button works them out:
 * the message named, or the latest someone else wrote past bounce reports; its Reply-To, read from
 * the provider when not known yet; everyone a message of the user's own went to; and the user's
 * own addresses left out of Cc. A bounce report gets no recipients: say who the reply is for.
 */
export async function replyRecipients(call, thread, messageId) {
  const message = messageId ? thread.messages.find((m) => m.id === messageId) : messageToAnswer(thread.messages);
  if (!message) throw notFound("That message");
  const mailbox = mailboxOf(call, thread);
  let replyTo = message.replyTo;
  if (!replyTo && !writtenByMailbox(message, mailbox.address)) replyTo = (await call.ctx.services.mail.replyTo(thread.id, message.id).catch(() => null)) ?? void 0;
  if (isDeliveryReport(message)) return { message, reply: { to: [] }, replyAll: { to: [], cc: [] } };
  const reply = replyAddresses({ ...message, replyTo }, mailbox, false);
  const all = replyAddresses({ ...message, replyTo }, mailbox, true);
  return { message, reply: { to: addressesIn(reply.to) }, replyAll: { to: addressesIn(all.to), cc: addressesIn(all.cc) } };
}

/**
 * Checks a reply's To against where the email it answers asks replies to go, as the window does
 * before sending: refused when that email asks for another address or is a bounce report. A To the
 * user typed in the window (`typed`) passes, as it does there; the agent's replyToSender (`toSender`)
 * lets a reply go to the sender in place of the address asked for. Returns whether the To was
 * confirmed, since one that couldn't be checked is checked again when a scheduled reply comes due,
 * and, for a reply that goes to the sender in place of that address, where the email asked.
 */
async function replyGoesWhereAsked(call, thread, mail, { typed = false, toSender = false }) {
  const mailbox = mailboxOf(call, thread);
  const reply = { to: mail.to.join(", "), replyToMessageId: mail.replyToMessageId };
  let check = checkReply(reply, thread.messages, mailbox);
  if (check.found === "unknown") {
    for (const message of check.messages) await call.ctx.services.mail.replyTo(thread.id, message.id).catch(() => null);
    check = checkReply(reply, call.store.getThreadById(thread.id)?.messages ?? [], mailbox);
  }
  if (check.found === "elsewhere") {
    if (typed || toSender) return { toConfirmed: true, askedTo: addressesIn(check.to) };
    throw new AgentError("invalid_input", `That email asks for replies to go to ${check.to}, not ${mail.to[0]}. Address the reply to ${check.to}, or pass replyToSender: true to answer ${mail.to[0]} privately.`, { replyTo: addressesIn(check.to) });
  }
  if (typed) return { toConfirmed: true };
  if (check.found === "mail-server") throw new AgentError("invalid_input", "That reply goes to a mail server’s report that an email bounced, which nobody reads. Address it to the person it’s for.");
  return { toConfirmed: check.found === "fine" };
}

/** A draft's recipients as typed in the window. A part that isn't an address is refused, never dropped. */
function draftRecipients(text) {
  const unreadable = partsWithoutAddress(text);
  if (unreadable.length) throw new AgentError("invalid_input", `The draft’s recipients include text that isn’t an email address: ${unreadable.slice(0, 5).join(", ")}. Fix the draft first.`);
  return parseAddresses(addressesIn(text));
}

/** The mail an approval shows and a send carries, worked out once from the arguments. */
async function outgoingFrom(args, call) {
  if (args.draftThreadId) {
    const thread = call.thread(args.draftThreadId);
    const draft = thread.draft;
    if (!draft) throw notFound("That draft");
    if (args.expectedVersion !== void 0 && (draft.revision ?? 0) !== args.expectedVersion) {
      throw new AgentError("version_conflict", `The draft changed since you read it (version ${args.expectedVersion}, now ${draft.revision ?? 0}).`, { id: thread.id, currentVersion: draft.revision ?? 0, current: draftOf(thread, call.zone) });
    }
    const accountId = draft.accountId ?? thread.accountId;
    call.requireAccount(accountId, "The draft’s sender");
    const mail = {
      accountId,
      to: draftRecipients(draft.to),
      cc: draftRecipients(draft.cc),
      bcc: draftRecipients(draft.bcc),
      subject: draft.subject ?? "",
      body: draft.body ?? "",
      attachments: await call.ctx.services.mail.filesToSend(draft.attachments ?? [], thread.id, accountId).catch((err) => {
        throw refusal(err);
      }),
      includeSignature: draft.includeSignature,
      replyToThreadId: thread.id,
      replyToMessageId: draft.replyToMessageId,
      availabilityOfferId: draft.availabilityOfferId,
      fromDraft: draft.revision ?? 0,
      replyToSender: Boolean(draft.toTyped)
    };
    if (args.replyToSender) throw new AgentError("invalid_input", "A draft keeps its own choice of recipient. Make the reply draft with replyToSender to send it to the sender.");
    return { ...mail, ...await replyGoesWhereAsked(call, thread, mail, { typed: mail.replyToSender }) };
  }
  if (!args.accountId) throw new AgentError("invalid_input", "Give accountId (the sender) or draftThreadId.");
  call.requireAccount(args.accountId, "The sender");
  const template = args.templateId ? fillTemplate(call, args.templateId, args.templateValues) : null;
  const thread = args.replyToThreadId ? call.thread(args.replyToThreadId) : null;
  if (args.replyToMessageId && !thread?.messages.some((m) => m.id === args.replyToMessageId)) throw notFound("That message");
  if (args.replyToSender && !thread) throw new AgentError("invalid_input", "replyToSender is for replies: give replyToThreadId.");
  const mail = {
    accountId: args.accountId,
    to: parseAddresses(args.to),
    cc: parseAddresses(args.cc),
    bcc: parseAddresses(args.bcc),
    subject: args.subject ?? template?.subject ?? "",
    body: args.body || template?.body || "",
    attachments: await filesFor(args.attachments ?? [], call),
    includeSignature: args.includeSignature,
    replyToThreadId: thread?.id,
    replyToMessageId: args.replyToMessageId,
    // Not sent from a draft: a draft the user is writing on the conversation stays as it is.
    fromDraft: null,
    template,
    replyToSender: Boolean(args.replyToSender)
  };
  return { ...mail, ...thread ? await replyGoesWhereAsked(call, thread, mail, { toSender: mail.replyToSender }) : { toConfirmed: true } };
}

const sha256 = (data) => createHash("sha256").update(data).digest("hex");

/**
 * What an approval locks: a SHA-256 over who the mail is from and to, its words, each file's name
 * and bytes, the template it was filled from, and when it goes. A retry whose fingerprint differs
 * isn't covered by the approval.
 */
function fingerprintOf(mail, call, scheduledSendAt) {
  const addresses = (list) => list.map((a) => a.toLowerCase()).sort();
  return sha256(canonicalJson({
    from: { accountId: mail.accountId, email: call.accountEmail(mail.accountId)?.toLowerCase() ?? null },
    to: addresses(mail.to),
    cc: addresses(mail.cc),
    bcc: addresses(mail.bcc),
    subject: mail.subject,
    body: mail.body,
    html: mail.html ?? null,
    attachments: mail.attachments.map((a) => ({
      name: a.filename,
      sha256: a.contentBase64 ? sha256(Buffer.from(a.contentBase64, "base64")) : sha256(canonicalJson({ id: a.id, sizeBytes: a.sizeBytes ?? null, localPath: a.localPath ?? null }))
    })),
    includeSignature: mail.includeSignature ?? null,
    template: mail.template ? { subject: mail.template.subject, body: mail.template.body } : null,
    replyToThreadId: mail.replyToThreadId ?? null,
    replyToMessageId: mail.replyToMessageId ?? null,
    scheduledSendAt: scheduledSendAt ?? null,
    ...mail.replyToSender ? { replyToSender: true, askedTo: mail.askedTo ?? null } : {}
  }));
}

/**
 * The approval a send needs, or null when the client's send policy allows it. A reply sent to its
 * sender in place of the address the email asks replies to go to always asks the user.
 */
function sendApproval(args, call, mail, when) {
  const recipients = [...mail.to, ...mail.cc, ...mail.bcc];
  if (recipients.length === 0) throw new AgentError("invalid_input", "Add at least one recipient.");
  const privately = mail.askedTo?.length > 0;
  if (!privately && sendAllowedByPolicy(call.client, recipients, call.ownAddresses())) return null;
  const others = [...mail.cc, ...mail.bcc];
  const to = privately
    ? `privately to ${mail.to.join(", ")}, the sender, not to ${mail.askedTo.join(", ")} where the email asks replies to go${others.length ? ` (also to ${others.join(", ")})` : ""}`
    : `to ${recipients.slice(0, 3).join(", ")}${recipients.length > 3 ? ` and ${recipients.length - 3} more` : ""}`;
  return {
    summary: `${when ? `Schedule an email for ${when}` : "Send an email"} from ${call.accountEmail(mail.accountId)} ${to}: “${mail.subject || "(no subject)"}”.`,
    details: {
      from: call.accountEmail(mail.accountId),
      to: mail.to,
      cc: mail.cc,
      bcc: mail.bcc,
      subject: mail.subject,
      body: mail.body,
      attachments: mail.attachments.map((a) => ({ name: a.filename, sizeBytes: a.sizeBytes })),
      includeSignature: mail.includeSignature ?? null,
      ...mail.replyToThreadId ? { replyToThreadId: mail.replyToThreadId } : {},
      ...privately ? { privateToSender: true, replyToAsked: mail.askedTo } : {},
      ...when ? { scheduledSendAt: when } : {}
    },
    targets: [mail.replyToThreadId].filter(Boolean),
    fingerprint: fingerprintOf(mail, call, when)
  };
}

/** The app refusing a send: retrying the same call can't change its answer. */
function refusal(err) {
  const error = agentErrorFrom(err);
  return error.code === "provider_error" ? new AgentError("invalid_input", error.message) : error;
}

async function send(mail, call, scheduledSendAt) {
  const thread = await call.ctx.services.mail.sendMail({
    accountId: mail.accountId,
    to: mail.to.join(", "),
    cc: joined(mail.cc),
    bcc: joined(mail.bcc),
    subject: mail.subject,
    body: mail.body,
    attachments: mail.attachments,
    includeSignature: mail.includeSignature,
    replyToThreadId: mail.replyToThreadId,
    replyToMessageId: mail.replyToMessageId,
    availabilityOfferId: mail.availabilityOfferId,
    ...mail.fromDraft !== void 0 ? { fromDraft: mail.fromDraft } : {},
    toConfirmed: mail.toConfirmed,
    scheduledSendAt: scheduledSendAt ?? null
  }).catch((err) => {
    throw refusal(err);
  });
  const message = thread.messages.at(-1);
  const out = outgoingOf(thread, message, call.zone);
  const undoable = out.deliveryStatus === "sending";
  const undoToken = undoable ? call.ctx.undo.add(call.client.id, `Send “${mail.subject}”`, () => takeBack(call, thread.id, message.id), "send") : null;
  return {
    result: { ...out, undoableUntil: undoable ? new Date(Date.now() + call.ctx.undoSendMs).toISOString() : null },
    summary: scheduledSendAt ? `Scheduled for ${out.scheduledSendAt}.` : undoable ? `Sending; it can be undone for ${Math.round(call.ctx.undoSendMs / 1000)} seconds with mail_undo_send.` : `Status: ${out.deliveryStatus}.`,
    targets: [thread.id, message?.id],
    activity: { message: scheduledSendAt ? `Scheduled “${mail.subject}”` : `Sent “${mail.subject}”`, ...undoable ? { send: true, undoToken } : {} }
  };
}

const replyToSender = z
  .boolean()
  .optional()
  .describe("For a reply: send it to the email's sender, privately, even when the email asks replies to go elsewhere (Reply-To, such as a mailing list). Such a send always needs the user's approval.");

const sendOutput = { ...shapes.outgoing.shape, undoableUntil: z.string().nullable() };

const sendFields = {
  accountId: z.string().optional().describe("The sending account"),
  ...composeFields,
  replyToThreadId: z.string().optional(),
  replyToMessageId: z.string().optional(),
  replyToSender
};

export function composeTools() {
  return [
    tool({
      name: "mail_create_draft",
      kind: "write",
      title: "Create a draft",
      description: `Creates a draft that appears in the app's Drafts: a new email, or a reply, reply-all or forward of a message. For replies the draft is kept on the conversation, recipients and subject default from the reply context, and a conversation holds one draft. Nothing is sent.${UNTRUSTED_HINT}`,
      scope: "mail:draft",
      idempotent: true,
      input: {
        mode: z.enum(["new", "reply", "reply_all", "forward"]).default("new"),
        accountId: z.string().optional().describe("The sender; for replies the conversation's account by default"),
        threadId: z.string().optional().describe("For reply, reply_all and forward"),
        messageId: z.string().optional().describe("The message replied to or forwarded; the last one by default"),
        ...composeFields,
        replyToSender: replyToSender.describe("For mode reply: address the draft to the email's sender, privately, even when the email asks replies to go elsewhere (Reply-To, such as a mailing list). Its send always needs the user's approval."),
        idempotencyKey
      },
      output: { draft: shapes.draft },
      async run(args, call) {
        const template = args.templateId ? fillTemplate(call, args.templateId, args.templateValues) : null;
        let base = { accountId: args.accountId, subject: args.subject ?? template?.subject ?? "", body: args.body || template?.body || "", to: args.to, cc: args.cc };
        let threadId;
        let replyToMessageId;
        let extraFiles = [];
        if (args.replyToSender && args.mode !== "reply") throw new AgentError("invalid_input", "replyToSender is for mode reply.");
        if (args.mode !== "new") {
          if (!args.threadId) throw new AgentError("invalid_input", "Give threadId for a reply or forward.");
          const thread = call.thread(args.threadId);
          const message = args.messageId ? thread.messages.find((m) => m.id === args.messageId) : args.mode === "forward" ? thread.messages.at(-1) : messageToAnswer(thread.messages);
          if (!message) throw notFound("That message");
          base.accountId ??= thread.accountId;
          const subject = String(thread.subject ?? "");
          if (args.mode === "forward") {
            if (!call.hasScope("mail:read:body")) call.requireScope("mail:read:body");
            const text = (call.store.getThreadText(thread.id)[message.id] ?? []).join("\n\n");
            base.subject = args.subject ?? (/^fwd?:/i.test(subject) ? subject : `Fwd: ${subject}`);
            base.body = `${base.body}\n\n---------- Forwarded message ----------\nFrom: ${message.senderName ?? ""} <${message.senderEmail ?? ""}>\nDate: ${message.sentAt}\nSubject: ${subject}\n\n${text}`;
            extraFiles = (message.attachments ?? []).map((a) => ({ threadId: thread.id, messageId: message.id, attachmentId: a.id }));
          } else {
            if (thread.draft) throw new AgentError("invalid_input", "That conversation already has a draft. Change it with mail_update_draft.", { draft: draftOf(thread, call.zone) });
            if (args.replyToSender && isDeliveryReport(message)) throw new AgentError("invalid_input", "That email is a mail server’s report that an email bounced, which nobody reads. Reply to the person it’s for.");
            threadId = thread.id;
            replyToMessageId = message.id;
            const { reply, replyAll } = await replyRecipients(call, thread, message.id);
            if (!args.to.length) base.to = args.replyToSender ? addressesIn(message.senderEmail) : args.mode === "reply_all" ? replyAll.to : reply.to;
            if (!args.cc.length && args.mode === "reply_all") base.cc = replyAll.cc;
            base.subject = args.subject ?? template?.subject ?? (/^re:/i.test(subject) ? subject : `Re: ${subject}`);
          }
        }
        if (!base.accountId) throw new AgentError("invalid_input", "Give accountId, the sending account.");
        call.requireAccount(base.accountId, "The sender");
        const to = parseAddresses(base.to);
        const cc = parseAddresses(base.cc);
        const bcc = parseAddresses(args.bcc);
        const attachments = await filesFor([...extraFiles, ...args.attachments], call);
        const saved = await call.ctx.services.mail.saveDraft({
          ...threadId ? { threadId } : {},
          accountId: base.accountId,
          ...replyToMessageId ? { replyToMessageId } : {},
          to: to.join(", "),
          // Kept as the window keeps a To the user typed: a later send doesn't refuse it.
          ...args.replyToSender ? { toTyped: true } : {},
          cc: joined(cc),
          bcc: joined(bcc),
          subject: base.subject,
          body: base.body,
          attachments,
          includeSignature: args.includeSignature ?? call.settings.defaultSignatureEnabled !== false
        });
        const thread = call.store.getThreadById(saved.id) ?? saved;
        return { result: { draft: draftOf(thread, call.zone) }, summary: `Draft saved in ${thread.id}.`, targets: [thread.id], activity: { message: `Wrote a draft: “${base.subject}”` } };
      }
    }),
    tool({
      name: "mail_update_draft",
      kind: "write",
      title: "Change a draft",
      description: "Changes a draft's recipients, subject, body, signature or attachments. Fields left out stay. expectedVersion is the draft's version from mail_get_thread or mail_create_draft.",
      scope: "mail:draft",
      annotations: { idempotentHint: true },
      input: {
        threadId: z.string(),
        expectedVersion,
        to: addressList.optional(),
        cc: addressList.optional(),
        bcc: addressList.optional(),
        subject: z.string().max(998).optional(),
        body: z.string().max(200000).optional(),
        includeSignature: z.boolean().optional(),
        attachments: z.array(attachmentInput).max(20).optional().describe("Replaces the attachments when given"),
        keepAttachmentIds: z.array(z.string()).optional().describe("Existing draft attachments to keep alongside new ones")
      },
      output: { draft: shapes.draft },
      async run(args, call) {
        const thread = call.thread(args.threadId);
        const draft = thread.draft;
        if (!draft) throw notFound("That draft");
        if ((draft.revision ?? 0) !== args.expectedVersion) {
          throw new AgentError("version_conflict", `The draft changed since you read it (version ${args.expectedVersion}, now ${draft.revision ?? 0}).`, { id: thread.id, currentVersion: draft.revision ?? 0, current: draftOf(thread, call.zone) });
        }
        const accountId = draft.accountId ?? thread.accountId;
        call.requireAccount(accountId, "The draft’s sender");
        const kept = call.store.draftFiles(thread);
        const attachments = args.attachments ? [...kept.filter((a) => args.keepAttachmentIds?.includes(a.id)), ...await filesFor(args.attachments, call)] : draft.attachments ?? [];
        const saved = await call.ctx.services.mail.saveDraft({
          threadId: thread.id,
          accountId,
          ...draft.replyToMessageId ? { replyToMessageId: draft.replyToMessageId } : {},
          ...draft.availabilityOfferId ? { availabilityOfferId: draft.availabilityOfferId } : {},
          to: args.to ? parseAddresses(args.to).join(", ") : draft.to,
          ...draft.toTyped && !args.to ? { toTyped: true } : {},
          cc: args.cc ? joined(parseAddresses(args.cc)) : draft.cc,
          bcc: args.bcc ? joined(parseAddresses(args.bcc)) : draft.bcc,
          subject: args.subject ?? draft.subject,
          body: args.body ?? draft.body,
          attachments,
          includeSignature: args.includeSignature ?? draft.includeSignature
        });
        const after = call.store.getThreadById(saved.id) ?? saved;
        return { result: { draft: draftOf(after, call.zone) }, summary: "Draft saved.", targets: [thread.id], activity: { message: "Changed a draft" } };
      }
    }),
    tool({
      name: "mail_delete_draft",
      kind: "write",
      title: "Delete a draft",
      description: "Deletes a draft. A new-email draft goes with its conversation; a reply draft leaves the conversation.",
      scope: "mail:draft",
      annotations: { destructiveHint: true, idempotentHint: true },
      input: { threadId: z.string(), expectedVersion: expectedVersion.optional() },
      output: { threadId: z.string(), deleted: z.boolean() },
      async run(args, call) {
        const thread = call.thread(args.threadId);
        if (!thread.draft) return { result: { threadId: thread.id, deleted: false }, summary: "There was no draft.", targets: [thread.id] };
        if (args.expectedVersion !== void 0 && (thread.draft.revision ?? 0) !== args.expectedVersion) {
          throw new AgentError("version_conflict", "The draft changed since you read it.", { id: thread.id, currentVersion: thread.draft.revision ?? 0 });
        }
        await call.ctx.services.mail.deleteDraft(thread.id);
        return { result: { threadId: thread.id, deleted: true }, summary: "Draft deleted.", targets: [thread.id], activity: { message: "Deleted a draft" } };
      }
    }),
    tool({
      name: "mail_send_draft",
      kind: "send",
      title: "Send a draft",
      description: "Sends a draft as it stands. Needs the user's approval in Blackhole Email unless this client's send policy allows it: the first call returns approval_required with an approvalId; after the user approves, call again with approvalId. idempotencyKey makes a retried call send once. The send is held for 10 seconds, during which mail_undo_send takes it back.",
      scope: "mail:send",
      idempotent: true,
      input: { threadId: z.string(), expectedVersion: expectedVersion.optional(), idempotencyKey, approvalId: approvalIdSchema },
      output: sendOutput,
      async approval(args, call) {
        call.outgoing = await outgoingFrom({ draftThreadId: args.threadId, expectedVersion: args.expectedVersion }, call);
        return sendApproval(args, call, call.outgoing);
      },
      async run(args, call) {
        return send(call.outgoing ?? await outgoingFrom({ draftThreadId: args.threadId, expectedVersion: args.expectedVersion }, call), call);
      }
    }),
    tool({
      name: "mail_send_email",
      kind: "send",
      title: "Send an email",
      description: "Sends a new email or a reply (replyToThreadId, replyToMessageId) from an allowed account. Needs the user's approval unless this client's send policy allows it; repeat the call with approvalId once approved. idempotencyKey makes a retried call send once. Held 10 seconds for mail_undo_send.",
      scope: "mail:send",
      idempotent: true,
      input: { ...sendFields, idempotencyKey, approvalId: approvalIdSchema },
      output: sendOutput,
      async approval(args, call) {
        call.outgoing = await outgoingFrom(args, call);
        return sendApproval(args, call, call.outgoing);
      },
      async run(args, call) {
        return send(call.outgoing ?? await outgoingFrom(args, call), call);
      }
    }),
    tool({
      name: "mail_schedule_send",
      kind: "send",
      title: "Schedule an email",
      description: "Schedules a draft (draftThreadId) or a new email for a future time. Needs approval as sending does. mail_cancel_scheduled takes it back before it goes.",
      scope: "mail:send",
      idempotent: true,
      input: {
        draftThreadId: z.string().optional(),
        expectedVersion: expectedVersion.optional(),
        ...sendFields,
        scheduledSendAt: z.iso.datetime({ offset: true }).describe("When to send, ISO 8601 with offset; must be in the future"),
        idempotencyKey,
        approvalId: approvalIdSchema
      },
      output: sendOutput,
      async approval(args, call) {
        // Asked a minute ahead; the approved retry only has to come before the time.
        if (!args.approvalId && Date.parse(args.scheduledSendAt) <= Date.now() + 6e4) throw new AgentError("invalid_input", "Schedule at least a minute ahead.");
        call.outgoing = await outgoingFrom(args, call);
        return sendApproval(args, call, call.outgoing, args.scheduledSendAt);
      },
      async run(args, call) {
        if (Date.parse(args.scheduledSendAt) <= Date.now()) throw new AgentError("invalid_input", "That time has passed.");
        return send(call.outgoing ?? await outgoingFrom(args, call), call, new Date(args.scheduledSendAt).toISOString());
      }
    }),
    tool({
      name: "mail_undo_send",
      kind: "write",
      title: "Undo a send",
      description: "Takes back an email still held for undo (deliveryStatus sending, within 10 seconds of sending). Its words come back as a draft on the conversation.",
      scope: "mail:send",
      input: { threadId: z.string(), messageId: z.string() },
      output: { undone: z.boolean(), threadId: z.string() },
      async run(args, call) {
        const thread = call.thread(args.threadId);
        const res = await takeBack(call, thread.id, args.messageId);
        return { result: { undone: res.undone, threadId: thread.id }, summary: res.undone ? "Taken back; kept as a draft." : "Too late: it already went.", targets: [thread.id, args.messageId], activity: res.undone ? { message: "Took back an email" } : void 0 };
      }
    }),
    tool({
      name: "mail_cancel_scheduled",
      kind: "write",
      title: "Cancel a scheduled email",
      description: "Takes back the email scheduled for later in a conversation before it goes. Its words are kept as a draft. messageId, when given, must be the scheduled email's.",
      scope: "mail:send",
      input: { threadId: z.string(), messageId: z.string().optional().describe("The scheduled email's id; the conversation's scheduled email if left out") },
      output: { cancelled: z.boolean(), threadId: z.string(), draftThreadId: z.string().nullable() },
      async run(args, call) {
        const thread = call.thread(args.threadId);
        const texts = call.store.getThreadText(thread.id);
        const removed = await call.ctx.services.mail.cancelScheduled(thread.id, args.messageId);
        if (!removed) return { result: { cancelled: false, threadId: thread.id, draftThreadId: null }, summary: "Nothing scheduled there now.", targets: [thread.id] };
        const draftThreadId = await keepAsDraft(call, thread, removed, texts[removed.id], call.store.withKeptFiles?.([{ ...thread, messages: [removed] }])?.[0]?.messages[0].attachments ?? removed.attachments);
        return { result: { cancelled: true, threadId: thread.id, draftThreadId }, summary: "Cancelled; kept as a draft.", targets: [thread.id], activity: { message: "Cancelled a scheduled email" } };
      }
    }),
    tool({
      name: "mail_retry_send",
      kind: "send",
      title: "Retry a failed send",
      description: "Tries a failed email again (deliveryStatus failed). It was approved when first sent.",
      scope: "mail:send",
      input: { threadId: z.string(), messageId: z.string() },
      output: sendOutput,
      async run(args, call) {
        const thread = call.thread(args.threadId);
        const message = thread.messages.find((m) => m.id === args.messageId);
        if (!message) throw notFound("That message");
        if (message.deliveryStatus !== "failed") throw new AgentError("invalid_input", "That email hasn’t failed.");
        const updated = await call.ctx.services.mail.retrySend(thread.id, message.id);
        const now = updated ?? call.store.getThreadById(thread.id);
        const out = outgoingOf(now, now.messages.find((m) => m.id === message.id), call.zone);
        return { result: { ...out, undoableUntil: null }, summary: `Status: ${out.deliveryStatus}.`, targets: [thread.id, message.id], activity: { message: "Retried a failed email" } };
      }
    }),
    tool({
      name: "mail_ai_assist",
      // Changes nothing here, but spends the user's AI provider: limited as a write, not a read.
      kind: "write",
      title: "AI writing help",
      description: `Runs the app's own compose assist (the user's AI provider) on text and returns the result without changing any draft. mode names the job, such as "improve", "shorten", "formal", "friendly", "reply" or "summarize_thread"; prompt gives free instructions. With threadId the conversation's messages go to the AI, so that needs mail:read:body.${UNTRUSTED_HINT}`,
      scope: "mail:draft",
      annotations: { readOnlyHint: true, openWorldHint: true, idempotentHint: false },
      input: {
        text: z.string().max(50000).default(""),
        mode: z.string().max(40).optional(),
        prompt: z.string().max(4000).optional(),
        threadId: z.string().optional().describe("A conversation to answer, for context; needs mail:read:body")
      },
      output: { text: z.string() },
      async run(args, call) {
        if (args.threadId) {
          call.requireScope("mail:read:body");
          call.thread(args.threadId);
        }
        const result = await call.ctx.services.ai.composeAssist({
          threadId: args.threadId,
          draftBody: args.text,
          mode: args.mode ?? (args.prompt ? "custom" : "improve"),
          ...args.prompt ? { customInstruction: args.prompt } : {}
        });
        if (result?.error) throw new AgentError("provider_error", result.error);
        const text = result?.text ?? "";
        return { result: { text }, summary: "Suggested text (not saved)." };
      }
    })
  ];
}

/** Undoes a send still held for undo, keeping its words as a draft on the conversation. */
async function takeBack(call, threadId, messageId) {
  const thread = call.store.getThreadById(threadId);
  const message = thread?.messages.find((m) => m.id === messageId);
  const words = call.store.getThreadText(threadId)[messageId];
  const res = await call.ctx.services.mail.undoSend(threadId, messageId);
  if (res.undone && thread && message) await keepAsDraft(call, thread, message, words, res.attachments);
  return res;
}

/** Puts a taken-back email's words in a draft, so nothing the user approved is lost. */
async function keepAsDraft(call, thread, message, words, attachments) {
  const after = call.store.getThreadById(thread.id);
  const saved = await call.ctx.services.mail.saveDraft({
    ...after && !after.draft ? { threadId: after.id } : {},
    accountId: message.fromAccountId ?? thread.accountId,
    // Its To was settled when it was sent, as one typed in the window is: a reply that went to the
    // sender in place of a list still asks the user again, and doesn't get refused.
    ...message.replyToMessageId ? { replyToMessageId: message.replyToMessageId, toTyped: true } : {},
    to: message.recipientEmail ?? "",
    cc: (message.ccEmails ?? []).join(", ") || void 0,
    bcc: (message.bccEmails ?? []).join(", ") || void 0,
    subject: message.subject ?? thread.subject ?? "",
    body: (words ?? message.bodyParagraphs ?? []).join("\n\n"),
    attachments: attachments ?? [],
    // The words come back without the signature; it goes on again when the draft is sent.
    includeSignature: Boolean(message.signatureLines?.length)
  });
  return saved?.id ?? null;
}
