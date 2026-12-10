import { z } from "zod";
import { tool } from "./define.js";
import { AgentError, expectedVersion, notFound, shapes } from "../schemas.js";
import { profileOf, templateOf } from "../present.js";
import { versionsOf } from "../changes.js";

function visibleProfiles(call) {
  return call.store.listProfiles().filter((p) => (p.accountIds ?? []).length === 0 || p.accountIds.some((id) => call.accountIds.has(id)));
}

/** A profile as this client sees it: only the accounts it may use. */
function shownProfile(call, profile, version) {
  return { ...profileOf(profile, version), accountIds: (profile.accountIds ?? []).filter((id) => call.accountIds.has(id)) };
}

function listTemplates(call) {
  return call.sql.prepare("SELECT payload FROM templates ORDER BY updated_at DESC").all().map((r) => JSON.parse(r.payload));
}

/** Profiles, templates and signatures: what agents compose with. Deleting a profile stays with the user. */
export function profileTools() {
  return [
    tool({
      name: "profiles_list",
      title: "List profiles",
      description: "Profiles (people the app groups accounts under) that include an account this client may use, with only those accounts listed.",
      scope: "profiles:read",
      input: {},
      output: { profiles: z.array(shapes.profile) },
      run(_args, call) {
        const profiles = visibleProfiles(call);
        const versions = versionsOf(call.sql, "profile", profiles.map((p) => p.id));
        return {
          result: { profiles: profiles.map((p) => shownProfile(call, p, versions.get(p.id) ?? 0)) },
          summary: `${profiles.length} profiles.`
        };
      }
    }),
    tool({
      name: "profiles_get",
      title: "Get a profile",
      description: "One profile and the allowed accounts it groups.",
      scope: "profiles:read",
      input: { profileId: z.string() },
      output: { profile: shapes.profile },
      run(args, call) {
        const profile = visibleProfiles(call).find((p) => p.id === args.profileId);
        if (!profile) throw notFound("That profile");
        return { result: { profile: shownProfile(call, profile, call.version("profile", profile.id)) }, summary: profile.name, targets: [profile.id] };
      }
    }),
    tool({
      name: "profiles_save",
      kind: "write",
      title: "Change a profile",
      description: "Renames a profile, or moves allowed accounts in or out of it. Accounts this client can't see keep their place. Profiles are created and deleted in the app.",
      scope: "profiles:write",
      annotations: { idempotentHint: true },
      input: { profileId: z.string(), expectedVersion, name: z.string().min(1).max(120).optional(), accountIds: z.array(z.string()).max(50).optional() },
      output: { profile: shapes.profile },
      async run(args, call) {
        const profile = visibleProfiles(call).find((p) => p.id === args.profileId);
        if (!profile) throw notFound("That profile");
        call.checkVersion("profile", profile.id, args.expectedVersion, () => shownProfile(call, profile, call.version("profile", profile.id)));
        let accountIds = profile.accountIds ?? [];
        if (args.accountIds) {
          for (const id of args.accountIds) call.requireAccount(id);
          accountIds = [...accountIds.filter((id) => !call.accountIds.has(id)), ...args.accountIds];
        }
        const saved = await call.ctx.services.profiles.saveProfile({ ...profile, name: args.name ?? profile.name, accountIds });
        return { result: { profile: shownProfile(call, saved, call.version("profile", saved.id)) }, summary: "Profile saved.", targets: [profile.id], activity: { message: `Changed the profile ${saved.name}` } };
      }
    }),
    tool({
      name: "signatures_list",
      title: "List signatures",
      description: "Each allowed account's signature, and whether signatures are added by default.",
      scope: "mail:read",
      input: {},
      output: { defaultSignatureEnabled: z.boolean(), signatures: z.array(z.looseObject({ accountId: z.string(), signature: z.string() })) },
      run(_args, call) {
        return {
          result: { defaultSignatureEnabled: call.settings.defaultSignatureEnabled !== false, signatures: call.accounts.map((a) => ({ accountId: a.id, email: a.email, signature: a.signature ?? "" })) },
          summary: `${call.accounts.length} signatures.`
        };
      }
    }),
    tool({
      name: "templates_list",
      title: "List templates",
      description: "Email templates with their {{placeholders}}.",
      scope: "mail:read",
      input: {},
      output: { templates: z.array(shapes.template) },
      run(_args, call) {
        const templates = listTemplates(call);
        const versions = versionsOf(call.sql, "template", templates.map((t) => t.id));
        return { result: { templates: templates.map((t) => templateOf(t, versions.get(t.id) ?? 0)) }, summary: `${templates.length} templates.` };
      }
    }),
    tool({
      name: "templates_get",
      title: "Get a template",
      description: "One template.",
      scope: "mail:read",
      input: { templateId: z.string() },
      output: { template: shapes.template },
      run(args, call) {
        const template = listTemplates(call).find((t) => t.id === args.templateId);
        if (!template) throw notFound("That template");
        return { result: { template: templateOf(template, call.version("template", template.id)) }, summary: template.name, targets: [template.id] };
      }
    }),
    tool({
      name: "templates_save",
      kind: "write",
      title: "Save a template",
      description: "Creates a template, or changes one with templateId and expectedVersion. Placeholders are written {{Name}}.",
      scope: "mail:draft",
      input: { templateId: z.string().optional(), expectedVersion: expectedVersion.optional(), name: z.string().min(1).max(200), subject: z.string().max(998).default(""), body: z.string().max(100000) },
      output: { template: shapes.template },
      async run(args, call) {
        if (args.templateId) {
          const current = listTemplates(call).find((t) => t.id === args.templateId);
          if (!current) throw notFound("That template");
          call.checkVersion("template", current.id, args.expectedVersion, () => templateOf(current, call.version("template", current.id)));
        } else if (args.expectedVersion !== void 0) {
          throw new AgentError("invalid_input", "expectedVersion goes with templateId.");
        }
        const saved = await call.ctx.services.rules.saveTemplate({ ...args.templateId ? { id: args.templateId } : {}, name: args.name, subject: args.subject, body: args.body });
        return { result: { template: templateOf(saved, call.version("template", saved.id)) }, summary: "Template saved.", targets: [saved.id], activity: { message: `Saved the template ${saved.name}` } };
      }
    }),
    tool({
      name: "templates_delete",
      kind: "write",
      title: "Delete a template",
      description: "Deletes a template.",
      scope: "mail:draft",
      annotations: { destructiveHint: true, idempotentHint: true },
      input: { templateId: z.string(), expectedVersion: expectedVersion.optional() },
      output: { deleted: z.string() },
      async run(args, call) {
        const current = listTemplates(call).find((t) => t.id === args.templateId);
        if (!current) throw notFound("That template");
        call.checkVersion("template", current.id, args.expectedVersion);
        await call.ctx.services.rules.deleteTemplate(current.id);
        return { result: { deleted: current.id }, summary: "Template deleted.", targets: [current.id], activity: { message: `Deleted the template ${current.name}` } };
      }
    })
  ];
}
