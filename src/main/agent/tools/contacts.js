import { z } from "zod";
import { tool } from "./define.js";
import { notFound, shapes } from "../schemas.js";
import { contactOf } from "../present.js";

export const CONTACT_ACTIONS = [
  "acceptContact",
  "acceptDomain",
  "blockContact",
  "blockDomain",
  "markContactAsPrimary",
  "unmarkContactAsPrimary",
  "changeCategoryPersonal",
  "changeCategoryNotification",
  "changeCategoryNewsletters",
  "enableAutosummaryForContact",
  "disableAutosummaryForContact"
];
const BLOCKING = new Set(["blockContact", "blockDomain"]);

/**
 * Contacts are the people the client's accounts exchanged mail with. One the client's accounts
 * never wrote to or heard from is reported as not found.
 */
function knownTo(call, email) {
  if (call.store.getAllAccounts().every((a) => call.accountIds.has(a.id))) return true;
  const row = call.sql
    .prepare("SELECT 1 FROM threads WHERE account_id IN (SELECT value FROM json_each(?)) AND (lower(sender_email) = lower(?) OR instr(lower(payload), lower(?)) > 0) LIMIT 1")
    .get(JSON.stringify([...call.accountIds]), email, `"${email}`);
  return Boolean(row);
}

function shown(call, contact) {
  return contactOf(contact, call.store.getDomainPolicy?.(contact.domain) ?? null);
}

export function contactTools() {
  return [
    tool({
      name: "contacts_get",
      title: "Get a contact",
      description: "A contact by address: name, priority, accepted or blocked, category, auto-summary and how much mail went each way.",
      scope: "contacts:read",
      input: { email: z.email() },
      output: { contact: shapes.contact },
      run(args, call) {
        const contact = call.store.getContact(args.email.toLowerCase()) ?? call.store.getContact(args.email);
        if (!contact || !knownTo(call, contact.email)) throw notFound("That contact");
        return { result: { contact: shown(call, contact) }, summary: contact.name ?? contact.email };
      }
    }),
    tool({
      name: "contacts_search",
      title: "Search contacts",
      description: "Contacts whose name, address or domain contain the query, most recent first.",
      scope: "contacts:read",
      input: { query: z.string().min(1).max(200), limit: z.number().int().min(1).max(200).default(50) },
      output: { contacts: z.array(shapes.contact) },
      run(args, call) {
        const found = (call.store.listContacts(args.query) ?? []).filter((c) => knownTo(call, c.email)).slice(0, args.limit);
        return { result: { contacts: found.map((c) => shown(call, c)) }, summary: `${found.length} contacts.` };
      }
    }),
    tool({
      name: "contacts_apply_action",
      kind: "write",
      title: "Change a contact",
      description: `Applies one of the app's contact actions: ${CONTACT_ACTIONS.join(", ")}. Blocking a contact or a domain needs the user's approval.`,
      scope: "contacts:write",
      annotations: { idempotentHint: true },
      input: { email: z.email(), action: z.enum(CONTACT_ACTIONS), approvalId: z.string().optional() },
      output: { contact: shapes.contact.nullable() },
      approval(args, call) {
        if (!BLOCKING.has(args.action)) return null;
        if (!knownTo(call, args.email)) throw notFound("That contact");
        const domain = args.email.split("@").pop();
        return {
          summary: args.action === "blockDomain" ? `Block every sender at ${domain}.` : `Block ${args.email}.`,
          details: { action: args.action, email: args.email, domain },
          targets: [args.email]
        };
      },
      async run(args, call) {
        if (!knownTo(call, args.email)) throw notFound("That contact");
        await call.ctx.services.rules.contactAction(args.action, args.email);
        const contact = call.store.getContact(args.email.toLowerCase()) ?? call.store.getContact(args.email);
        return { result: { contact: contact ? shown(call, contact) : null }, summary: `${args.action} done.`, targets: [args.email], activity: { message: `${args.action} ${args.email}` } };
      }
    })
  ];
}
