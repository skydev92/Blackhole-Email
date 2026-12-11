import { createHash } from "node:crypto";
import aiResult from "./kinds/ai-result.js";
import eventNote from "./kinds/event-note.js";

const KIND_NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const SQL_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;
const KIND_FUNCTIONS = ["ids", "read", "apply", "remove", "merge"];

export const KINDS = [aiResult, eventNote];

export const merge = {
  firstWins: (_local, remote) => remote.fields,
  newest: (local, remote) => (local.at > remote.at ? local.fields : remote.fields)
};

function checkSource(kind, source) {
  const where = `The sync kind “${kind}”`;
  if (!SQL_NAME.test(source?.table ?? "")) throw new Error(`${where} has a source without a table name.`);
  if (typeof source.id !== "function") throw new Error(`${where} needs an id function on its ${source.table} source.`);
  if (source.columns && !source.columns.every((column) => SQL_NAME.test(column))) throw new Error(`${where} lists a column of ${source.table} that isn’t a plain name.`);
}

export function defineKind(definition) {
  const { kind, version, sources } = definition;
  if (!KIND_NAME.test(kind ?? "")) throw new Error(`“${kind}” isn’t a name a sync kind can have.`);
  if (!Number.isInteger(version) || version < 1) throw new Error(`The sync kind “${kind}” needs a version of 1 or more.`);
  if (!Array.isArray(sources) || !sources.length) throw new Error(`The sync kind “${kind}” needs at least one source table.`);
  sources.forEach((source) => checkSource(kind, source));
  for (const name of KIND_FUNCTIONS) {
    if (typeof definition[name] !== "function") throw new Error(`The sync kind “${kind}” needs a ${name} function.`);
  }
  return Object.freeze({ ...definition });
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
