import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const [expectedDir, actualDir, diffDir, limitArg] = process.argv.slice(2);
if (!expectedDir || !actualDir || !diffDir) {
  console.error("usage: node tools/ui-harness/compare.mjs <expected-shots> <actual-shots> <diff-dir> [max-changed-pixels]");
  process.exit(2);
}
const limit = Number(limitArg ?? 0);
mkdirSync(diffDir, { recursive: true });

const names = readdirSync(expectedDir).filter((f) => f.endsWith(".png")).sort();
if (names.length === 0) {
  console.log("INCONCLUSIVE: no expected screenshots");
  process.exit(2);
}
let failed = 0;
for (const name of names) {
  const actualPath = join(actualDir, name);
  if (!existsSync(actualPath)) {
    console.log(`FAIL  ${name}: missing in ${actualDir}`);
    failed += 1;
    continue;
  }
  const a = PNG.sync.read(readFileSync(join(expectedDir, name)));
  const b = PNG.sync.read(readFileSync(actualPath));
  if (a.width !== b.width || a.height !== b.height) {
    console.log(`FAIL  ${name}: size ${a.width}x${a.height} vs ${b.width}x${b.height}`);
    failed += 1;
    continue;
  }
  const diff = new PNG({ width: a.width, height: a.height });
  const changed = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
  const verdict = changed <= limit ? "PASS" : "FAIL";
  if (changed > 0) writeFileSync(join(diffDir, name), PNG.sync.write(diff));
  console.log(`${verdict}  ${name}: ${changed} changed pixels`);
  if (verdict === "FAIL") failed += 1;
}
const extra = readdirSync(actualDir).filter((f) => f.endsWith(".png") && !names.includes(f));
for (const name of extra) console.log(`NOTE  ${name}: only in ${actualDir}`);
process.exit(failed ? 1 : 0);
