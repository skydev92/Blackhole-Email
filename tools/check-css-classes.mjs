#!/usr/bin/env node
// The window's stylesheet is prebuilt, so a class name the build didn't see has no style. Lists the
// class names in the given .jsx files that index.css has no rule for.
// Usage: node tools/check-css-classes.mjs src/renderer/src/chunks/Foo.jsx [...]
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/renderer/src/styles/index.css", import.meta.url), "utf8");
const MARKERS = /^(group|peer)(\/|$)/;

/** Every class the stylesheet has a rule for, unescaped, so a name is matched whole. */
const known = new Set([...css.matchAll(/\.((?:\\.|[A-Za-z0-9_-])+)/g)].map((m) => m[1].replace(/\\(.)/g, "$1")));

/** The string literals in `text`, in any quotes, with template holes blanked; object keys left out. */
function literals(text) {
  const found = [];
  for (const m of text.matchAll(/"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|`((?:\\.|[^`\\])*)`/g)) {
    if (/^\s*:/.test(text.slice(m.index + m[0].length))) continue;
    found.push((m[1] ?? m[2] ?? m[3]).replace(/\$\{[^}]*\}/g, " "));
  }
  return found;
}

/** The text from `start` up to the matching close of the bracket just before it. */
function balanced(source, start) {
  let depth = 1;
  let i = start;
  for (; i < source.length && depth; i++) depth += "{([".includes(source[i]) ? 1 : "})]".includes(source[i]) ? -1 : 0;
  return source.slice(start, i - 1);
}

function classStrings(source) {
  const found = [];
  for (const m of source.matchAll(/className=(?:"([^"]*)"|'([^']*)'|\{)/g)) {
    if (m[1] !== void 0 || m[2] !== void 0) found.push(m[1] ?? m[2]);
    else found.push(...literals(balanced(source, m.index + m[0].length)));
  }
  // Class constants: `FOO_CLASS = "…"`, or a map of them, `FOO_CLASS = { ok: "…" }`.
  for (const m of source.matchAll(/[A-Z_]+_CLASS\s*=\s*(\{|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/g)) {
    found.push(...literals(m[1] === "{" ? balanced(source, m.index + m[0].length) : m[1]));
  }
  return found;
}

let missing = 0;
for (const file of process.argv.slice(2)) {
  const names = new Set(classStrings(readFileSync(file, "utf8")).flatMap((s) => s.split(/\s+/)).filter(Boolean));
  for (const name of names) {
    if (MARKERS.test(name) || /[^\x21-\x7e]/.test(name)) continue;
    if (!known.has(name)) {
      console.log(`${file}: ${name}`);
      missing++;
    }
  }
}
process.exitCode = missing ? 1 : 0;
