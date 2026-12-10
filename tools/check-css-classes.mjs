#!/usr/bin/env node
// The window's stylesheet is prebuilt, so a class name the build didn't see has no style. Lists the
// class names in the given .jsx files that index.css has no rule for.
// Usage: node tools/check-css-classes.mjs src/renderer/src/chunks/Foo.jsx [...]
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/renderer/src/styles/index.css", import.meta.url), "utf8");
const escape = (name) => name.replace(/[^A-Za-z0-9_-]/g, (c) => `\\${c}`);
const MARKERS = /^(group|peer)(\/|$)/;

function classStrings(source) {
  const found = [];
  const literals = (text) => {
    for (const m of text.matchAll(/"([^"]*)"|`([^`]*)`/g)) found.push((m[1] ?? m[2]).replace(/\$\{[^}]*\}/g, " "));
  };
  for (const m of source.matchAll(/className=("([^"]*)"|\{)/g)) {
    if (m[2] !== void 0) {
      found.push(m[2]);
      continue;
    }
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    for (; i < source.length && depth; i++) depth += source[i] === "{" ? 1 : source[i] === "}" ? -1 : 0;
    literals(source.slice(start, i - 1));
  }
  for (const m of source.matchAll(/[A-Z_]+_CLASS\s*=\s*\n?\s*("[^"]*")/g)) literals(m[1]);
  return found;
}

let missing = 0;
for (const file of process.argv.slice(2)) {
  const names = new Set(classStrings(readFileSync(file, "utf8")).flatMap((s) => s.split(/\s+/)).filter(Boolean));
  for (const name of names) {
    if (MARKERS.test(name) || /[^\x21-\x7e]/.test(name)) continue;
    if (!css.includes(`.${escape(name)}`)) {
      console.log(`${file}: ${name}`);
      missing++;
    }
  }
}
process.exitCode = missing ? 1 : 0;
