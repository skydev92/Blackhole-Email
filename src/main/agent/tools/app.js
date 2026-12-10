import { z } from "zod";
import { tool } from "./define.js";
import { AgentError, limitSchema, shapes } from "../schemas.js";
import { readChanges } from "../changes.js";
import { isoInZone } from "../time.js";

const SAFE_SETTINGS = ["calendarTimeZone", "calendarOtherZones", "defaultSignatureEnabled", "aiSorting", "eventNotes", "senderLogos", "keepMailDays"];

/** The app itself: what this client may do, settings it may read, approvals and the change journal. */
export function appTools(ctx, registry) {
  return [
    tool({
      name: "app_get_info",
      title: "About the app and this client",
      description: "Edition, version, MCP protocol revision, this client's granted scopes and allowed accounts, and which tools this edition lacks. Call it first.",
      scope: null,
      input: {},
      output: {
        app: z.looseObject({ name: z.string(), edition: z.string(), version: z.string() }),
        client: z.looseObject({ id: z.string(), name: z.string(), scopes: z.array(z.string()), accountIds: z.array(z.string()) }),
        unavailableTools: z.array(z.string()),
        approvalsNeededFor: z.array(z.string())
      },
      run(_args, call) {
        const all = registry();
        return {
          result: {
            app: { name: ctx.edition.name, edition: ctx.edition.kind, version: ctx.appVersion, protocolVersion: ctx.protocolVersion, timeZone: call.zone },
            client: {
              id: call.client.id,
              name: call.client.name,
              scopes: [...call.scopes],
              accountIds: [...call.accountIds],
              sendPolicy: call.client.policy ?? { autoSend: "off", domains: [] },
              attachmentFolders: call.client.attachmentFolders ?? []
            },
            unavailableTools: all.filter((t) => t.edition && t.edition !== ctx.edition.kind).map((t) => t.name),
            approvalsNeededFor: all.filter((t) => t.approval && (!t.edition || t.edition === ctx.edition.kind)).map((t) => t.name)
          },
          summary: `${ctx.edition.name} ${ctx.appVersion}, ${ctx.edition.kind} edition.`
        };
      }
    }),
    tool({
      name: "settings_get",
      title: "Read settings",
      description: "Settings agents may read: calendar time zone, other zones, working hours, signature default, AI sorting and event notes. Never keys or sign-ins. Agents can't change settings.",
      scope: null,
      input: {},
      output: { settings: z.looseObject({ timeZone: z.string(), workingHours: z.looseObject({}) }) },
      run(_args, call) {
        const picked = Object.fromEntries(SAFE_SETTINGS.filter((k) => call.settings[k] !== void 0).map((k) => [k, call.settings[k]]));
        return { result: { settings: { ...picked, timeZone: call.zone, workingHours: ctx.workingHours() } }, summary: `Time zone ${call.zone}.` };
      }
    }),
    tool({
      name: "approvals_get",
      title: "Check an approval",
      description: "The status of an approval request: pending (the user hasn't answered), approved (repeat the original call with approvalId), denied, used or expired. Approvals last 15 minutes and cover one action.",
      scope: null,
      input: { approvalId: z.string() },
      output: { approval: shapes.approval },
      run(args, call) {
        const approval = ctx.approvals.get(args.approvalId, call.client.id);
        if (!approval) throw new AgentError("not_found", "That approval wasn’t found for this client.");
        const { clientId: _c, ...shown } = approval;
        return { result: { approval: shown }, summary: `Approval ${approval.status}.`, targets: [approval.id] };
      }
    }),
    tool({
      name: "changes_get",
      title: "Read the change journal",
      description: "Changes to conversations, events and series since a cursor (seq), oldest first, from every source: the user, sync, AI rules and agents. A rescheduled event shows its old and new times in before and after. Start with since 0, or sinceTime for a time window; pass the returned nextSince next time. Kept 90 days.",
      scope: ["mail:read", "calendar:read"],
      input: {
        since: z.number().int().min(0).default(0).describe("The last seq you saw"),
        sinceTime: z.iso.datetime({ offset: true }).optional().describe("Only changes at or after this time"),
        entities: z.array(z.enum(["thread", "event", "series"])).optional(),
        ids: z.array(z.string()).max(200).optional(),
        limit: limitSchema
      },
      output: { changes: z.array(shapes.change), nextSince: z.number(), more: z.boolean() },
      run(args, call) {
        const visible = [...call.hasScope("mail:read") ? ["thread"] : [], ...call.hasScope("calendar:read") ? ["event", "series"] : []];
        const entities = (args.entities ?? visible).filter((e) => visible.includes(e));
        const { changes, more } = readChanges(call.sql, {
          since: args.since,
          limit: args.limit,
          accountIds: call.accountIds,
          entities,
          ids: args.ids,
          fromAt: args.sinceTime ? new Date(args.sinceTime).toISOString() : void 0
        });
        const local = (v) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v) ? isoInZone(Date.parse(v), call.zone) : v);
        const shown = changes.map((c) => ({
          ...c,
          at: local(c.at),
          before: c.before && Object.fromEntries(Object.entries(c.before).map(([k, v]) => [k, local(v)])),
          after: c.after && Object.fromEntries(Object.entries(c.after).map(([k, v]) => [k, local(v)]))
        }));
        return { result: { changes: shown, nextSince: changes.at(-1)?.seq ?? args.since, more }, summary: `${changes.length} changes.` };
      }
    }),
    tool({
      name: "accounts_list",
      title: "List accounts",
      description: "The accounts this client may use: id, address, name, provider, profiles, access level, and sync state.",
      scope: ["mail:read", "calendar:read"],
      input: {},
      output: { accounts: z.array(shapes.account) },
      run(_args, call) {
        const profiles = call.store.listProfiles();
        const accounts = call.accounts.map((a) => ({
          id: a.id,
          email: a.email,
          displayName: a.displayName ?? null,
          provider: a.authMode === "demo" ? "demo" : a.provider,
          profileIds: profiles.filter((p) => p.accountIds?.includes(a.id)).map((p) => p.id),
          accessLevel: a.accessLevel ?? "send",
          syncStatus: a.syncStatus ?? null,
          syncError: a.syncError ?? null,
          lastSyncedAt: a.lastSyncedAt ? isoInZone(Date.parse(a.lastSyncedAt), call.zone) : null,
          needsSignIn: Boolean(a.needsSignIn),
          calendars: (a.calendars ?? []).map((c) => ({ id: c.id, name: c.name, isPrimary: Boolean(c.isPrimary), canEdit: c.canEdit !== false }))
        }));
        return { result: { accounts }, summary: `${accounts.length} accounts.` };
      }
    }),
    tool({
      name: "accounts_sync",
      kind: "write",
      title: "Sync an account now",
      description: "Asks an allowed account to fetch new mail and calendar changes now. Changes nothing itself.",
      scope: ["mail:read", "calendar:read"],
      annotations: { idempotentHint: true, openWorldHint: true },
      input: { accountId: z.string() },
      output: { accountId: z.string(), syncStatus: z.string().nullable(), lastSyncedAt: z.string().nullable() },
      async run(args, call) {
        call.requireAccount(args.accountId);
        await ctx.services.accounts.syncAccount(args.accountId);
        const account = call.store.getAccountById(args.accountId);
        return { result: { accountId: args.accountId, syncStatus: account?.syncStatus ?? null, lastSyncedAt: account?.lastSyncedAt ? isoInZone(Date.parse(account.lastSyncedAt), call.zone) : null }, summary: `Synced: ${account?.syncStatus ?? "unknown"}.`, targets: [args.accountId] };
      }
    })
  ];
}
