import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const [beforeDir, afterDir, ...flags] = process.argv.slice(2);
if (!beforeDir || !afterDir) {
  console.error("usage: node tools/compare-builds.mjs <before-renderer-dir> <after-renderer-dir> [--compress]");
  process.exit(2);
}
const list = (dir) => readdirSync(join(dir, "assets")).filter((f) => f.endsWith(".js")).map((f) => ({ f, stem: f.replace(/-[\w-]{8}\.js$/, ""), size: statSync(join(dir, "assets", f)).size }));
const before = list(beforeDir);
const after = list(afterDir);
let failed = 0;
for (const b of before) {
  const cands = after.filter((a) => a.stem === b.stem);
  const a = cands.sort((x, y) => Math.abs(x.size - b.size) - Math.abs(y.size - b.size))[0];
  if (!a) { console.log(`MISSING ${b.stem}`); failed += 1; continue; }
  try {
    const out = execFileSync("node", ["--max-old-space-size=8192", "tools/compare-bundles.mjs", join(beforeDir, "assets", b.f), join(afterDir, "assets", a.f), ...flags], { encoding: "utf8" });
    console.log(`SAME     ${b.stem}: ${out.trim()}`);
  } catch (e) {
    failed += 1;
    console.log(`DIFFERS  ${b.stem}:\n${String(e.stdout).split("\n").slice(0, 16).map((l) => "    " + l).join("\n")}`);
  }
}
for (const a of after) if (!before.some((b) => b.stem === a.stem)) console.log(`NEW      ${a.stem}`);
process.exit(failed ? 1 : 0);
