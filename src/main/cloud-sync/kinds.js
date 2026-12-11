import { createHash } from "node:crypto";
import { merge } from "./merge.js";
import account from "./kinds/account.js";
import aiBrief from "./kinds/ai-brief.js";
import aiResult from "./kinds/ai-result.js";
import applicantDetails from "./kinds/applicant-details.js";
import applicantPassword from "./kinds/applicant-password.js";
import contact from "./kinds/contact.js";
import conversation from "./kinds/conversation.js";
import employerSignIn from "./kinds/employer-sign-in.js";
import event from "./kinds/event.js";
import eventNote from "./kinds/event-note.js";
import job from "./kinds/job.js";
import profile from "./kinds/profile.js";
import proxy from "./kinds/proxy.js";
import rule from "./kinds/rule.js";
import savedKey from "./kinds/saved-key.js";
import setting from "./kinds/setting.js";
import signIn from "./kinds/sign-in.js";
import template from "./kinds/template.js";

export { merge };

const KIND_NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const SQL_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;
const CACHES = new Set(["ai-brief", "ai-result", "event-note"]);
const KIND_FUNCTIONS = ["ids", "read", "apply", "remove", "merge"];
const OPTIONAL_FUNCTIONS = ["ready", "untouched"];

export const KINDS = [account, aiBrief, aiResult, applicantDetails, applicantPassword, contact, conversation, employerSignIn, event, eventNote, job, profile, proxy, rule, savedKey, setting, signIn, template];

function checkSource(kind, source) {
  const where = `The sync kind “${kind}”`;
  if (!SQL_NAME.test(source?.table ?? "")) throw new Error(`${where} has a source without a table name.`);
  if (typeof source.id !== "function" && typeof source.fanOut !== "function") throw new Error(`${where} needs an id function on its ${source.table} source.`);
  for (const name of ["when", "changed"]) {
    if (source[name] !== undefined && typeof source[name] !== "function") throw new Error(`${where} has a ${name} on its ${source.table} source that isn’t a function.`);
  }
  if (source.columns && !source.columns.every((column) => SQL_NAME.test(column))) throw new Error(`${where} lists a column of ${source.table} that isn’t a plain name.`);
}

export function defineKind(definition) {
  const { kind, version, sources } = definition;
  if (!KIND_NAME.test(kind ?? "")) throw new Error(`“${kind}” isn’t a name a sync kind can have.`);
  if (!Number.isInteger(version) || version < 1) throw new Error(`The sync kind “${kind}” needs a version of 1 or more.`);
  if (!Array.isArray(sources) || !sources.length) throw new Error(`The sync kind “${kind}” needs at least one source table.`);
  sources.forEach((source) => checkSource(kind, source));
  for (const { on, run } of definition.triggers ?? []) {
    if (!/^(BEFORE|AFTER) (INSERT|UPDATE|DELETE) ON [a-z_]+$/.test(on) || typeof run !== "string") throw new Error(`The sync kind “${kind}” has a trigger that isn’t one.`);
  }
  for (const name of KIND_FUNCTIONS) {
    if (typeof definition[name] !== "function") throw new Error(`The sync kind “${kind}” needs a ${name} function.`);
  }
  for (const name of OPTIONAL_FUNCTIONS) {
    if (definition[name] !== undefined && typeof definition[name] !== "function") throw new Error(`The sync kind “${kind}” has a ${name} that isn’t a function.`);
  }
  return Object.freeze({ ...definition, cache: CACHES.has(kind) });
}

export function createKindRegistry(kinds = KINDS) {
  const byName = new Map();
  for (const definition of kinds) {
    const kind = defineKind(definition);
    if (byName.has(kind.kind)) throw new Error(`The sync kind “${kind.kind}” is defined twice.`);
    byName.set(kind.kind, kind);
  }
  const all = [...byName.values()];
  const signature = createHash("sha256").update(all.map((kind) => `${kind.kind}:${kind.version}`).sort().join(",")).digest("hex");
  return { all, get: (name) => byName.get(name), signature };
}
