import { z } from "zod";
import { tool } from "./define.js";
import { AgentError, expectedVersion, idempotencyKey, notFound, shapes } from "../schemas.js";
import { ruleOf } from "../present.js";
import { versionsOf } from "../changes.js";

export const RULE_ACTIONS = ["pin", "priority", "read", "mute", "archive", "trash", "people", "notifications", "newsletters"];

/** The accounts a rule watches: "all", or a list of account ids. */
function scopeOf(rule) {
  const scope = rule.accountScope;
  if (!scope || scope === "all") return "all";
  return Array.isArray(scope) ? scope : [scope];
}

/** A rule is shown when it applies to all accounts or to one the client may use. */
function visibleRules(call) {
  return call.store.listRules().filter((r) => {
    const scope = scopeOf(r);
    return scope === "all" || scope.some((id) => call.accountIds.has(id));
  });
}

function findRule(call, id) {
  const rule = visibleRules(call).find((r) => r.id === id);
  if (!rule) throw notFound("That rule");
  return rule;
}

/** A rule as this client sees it: of the accounts it watches, only those the client may use. */
function shownRule(call, rule, version) {
  const scope = scopeOf(rule);
  return { ...ruleOf(rule, version), accountScope: scope === "all" ? "all" : scope.filter((id) => call.accountIds.has(id)) };
}

/** A rule acts on every account it watches, so only a client allowed all of them may change it. */
function requireWholeScope(call, scope) {
  const ids = scope === "all" ? call.store.getAllAccounts().map((a) => a.id) : scope;
  if (ids.some((id) => !call.accountIds.has(id))) {
    throw new AgentError("account_not_allowed", "That rule watches accounts this client may not use. The user can change it on the AI Agents page.");
  }
}

/** A rule this client may change. */
function findOwnRule(call, id) {
  const rule = findRule(call, id);
  requireWholeScope(call, scopeOf(rule));
  return rule;
}

const ruleFields = {
  name: z.string().min(1).max(120),
  description: z.string().max(2000).default(""),
  trigger: z.string().min(1).max(2000).describe("What mail it matches, in plain words; the app's AI judges each new email against it"),
  actions: z.array(z.enum(RULE_ACTIONS)).max(9).default([]),
  accountScope: z.string().default("all").describe("all, or one account id")
};

function ruleApproval(verb, rule, call) {
  return {
    summary: `${verb} the AI rule “${rule.name}”. Rules act on future mail without asking.`,
    details: { name: rule.name, trigger: rule.trigger ?? rule.triggerSummary, actions: rule.actions, accountScope: rule.accountScope ?? "all", ...rule.id ? { ruleId: rule.id } : {} },
    targets: rule.id ? [rule.id] : []
  };
}

export function ruleTools() {
  return [
    tool({
      name: "rules_list",
      title: "List AI rules",
      description: "The AI rules (the AI Agents page): what each matches, its actions, whether it's on, and hits this week.",
      scope: "rules:read",
      input: {},
      output: { rules: z.array(shapes.rule) },
      run(_args, call) {
        const rules = visibleRules(call);
        const versions = versionsOf(call.sql, "rule", rules.map((r) => r.id));
        return { result: { rules: rules.map((r) => shownRule(call, r, versions.get(r.id) ?? 0)) }, summary: `${rules.length} rules.` };
      }
    }),
    tool({
      name: "rules_get",
      title: "Get an AI rule",
      description: "One AI rule.",
      scope: "rules:read",
      input: { ruleId: z.string() },
      output: { rule: shapes.rule },
      run(args, call) {
        const rule = findRule(call, args.ruleId);
        return { result: { rule: shownRule(call, rule, call.version("rule", rule.id)) }, summary: rule.name, targets: [rule.id] };
      }
    }),
    tool({
      name: "rules_create",
      kind: "write",
      title: "Create an AI rule",
      description: "Creates an AI rule. Needs the user's approval, since rules act on future mail without asking.",
      scope: "rules:write",
      idempotent: true,
      input: { ...ruleFields, enabled: z.boolean().default(true), idempotencyKey, approvalId: z.string().optional() },
      output: { rule: shapes.rule },
      approval(args, call) {
        requireWholeScope(call, scopeOf(args));
        return ruleApproval("Create", args, call);
      },
      async run(args, call) {
        requireWholeScope(call, scopeOf(args));
        const rule = await call.ctx.services.rules.createRule({ name: args.name, description: args.description, triggerSummary: args.trigger, actions: args.actions, accountScope: args.accountScope, enabled: args.enabled });
        return { result: { rule: shownRule(call, rule, call.version("rule", rule.id)) }, summary: "Rule created.", targets: [rule.id], activity: { message: `Created the rule ${rule.name}` } };
      }
    }),
    tool({
      name: "rules_update",
      kind: "write",
      title: "Change an AI rule",
      description: "Changes an AI rule's name, description, trigger, actions or accounts. Fields left out stay. Needs the user's approval.",
      scope: "rules:write",
      annotations: { idempotentHint: true },
      input: {
        ruleId: z.string(),
        expectedVersion,
        name: z.string().min(1).max(120).optional(),
        description: z.string().max(2000).optional(),
        trigger: z.string().min(1).max(2000).optional(),
        actions: z.array(z.enum(RULE_ACTIONS)).max(9).optional(),
        accountScope: z.string().optional(),
        approvalId: z.string().optional()
      },
      output: { rule: shapes.rule },
      approval(args, call) {
        const rule = findOwnRule(call, args.ruleId);
        call.checkVersion("rule", rule.id, args.expectedVersion);
        if (args.accountScope) requireWholeScope(call, scopeOf(args));
        return ruleApproval("Change", { ...rule, ...edited(args, rule) }, call);
      },
      async run(args, call) {
        const rule = findOwnRule(call, args.ruleId);
        if (args.accountScope) requireWholeScope(call, scopeOf(args));
        call.checkVersion("rule", rule.id, args.expectedVersion, () => shownRule(call, rule, call.version("rule", rule.id)));
        const updated = await call.ctx.services.rules.updateRule(rule.id, edited(args, rule));
        return { result: { rule: shownRule(call, updated, call.version("rule", rule.id)) }, summary: "Rule changed.", targets: [rule.id], activity: { message: `Changed the rule ${updated.name}` } };
      }
    }),
    tool({
      name: "rules_toggle",
      kind: "write",
      title: "Turn an AI rule on or off",
      description: "Turns an AI rule on or off. Turning one on needs the user's approval; turning one off doesn't.",
      scope: "rules:write",
      annotations: { idempotentHint: true },
      input: { ruleId: z.string(), enabled: z.boolean(), expectedVersion: expectedVersion.optional(), approvalId: z.string().optional() },
      output: { rule: shapes.rule },
      approval(args, call) {
        const rule = findOwnRule(call, args.ruleId);
        return args.enabled && rule.enabled === false ? ruleApproval("Turn on", rule, call) : null;
      },
      async run(args, call) {
        const rule = findOwnRule(call, args.ruleId);
        call.checkVersion("rule", rule.id, args.expectedVersion);
        await call.ctx.services.rules.toggleRule(rule.id, args.enabled);
        const now = findRule(call, rule.id);
        return { result: { rule: shownRule(call, now, call.version("rule", rule.id)) }, summary: args.enabled ? "Rule on." : "Rule off.", targets: [rule.id], activity: { message: `Turned ${args.enabled ? "on" : "off"} the rule ${rule.name}` } };
      }
    }),
    tool({
      name: "rules_delete",
      kind: "write",
      title: "Delete an AI rule",
      description: "Deletes an AI rule. Needs the user's approval.",
      scope: "rules:write",
      annotations: { destructiveHint: true },
      input: { ruleId: z.string(), expectedVersion: expectedVersion.optional(), approvalId: z.string().optional() },
      output: { deleted: z.string() },
      approval(args, call) {
        return ruleApproval("Delete", findOwnRule(call, args.ruleId), call);
      },
      async run(args, call) {
        const rule = findOwnRule(call, args.ruleId);
        call.checkVersion("rule", rule.id, args.expectedVersion);
        await call.ctx.services.rules.deleteRule(rule.id);
        return { result: { deleted: rule.id }, summary: "Rule deleted.", targets: [rule.id], activity: { message: `Deleted the rule ${rule.name}` } };
      }
    })
  ];
}

function edited(args, rule) {
  return {
    name: args.name ?? rule.name,
    description: args.description ?? rule.description ?? "",
    triggerSummary: args.trigger ?? rule.triggerSummary ?? "",
    actions: args.actions ?? rule.actions ?? [],
    accountScope: args.accountScope ?? rule.accountScope ?? "all"
  };
}
