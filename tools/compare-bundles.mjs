import { readFileSync } from "node:fs";
import { minify } from "terser";

const args = process.argv.slice(2);
const compress = args.includes("--compress");
const [expectedPath, actualPath] = args.filter((a) => !a.startsWith("--"));
if (!expectedPath || !actualPath) {
  console.error("usage: node tools/compare-bundles.mjs <original.js> <rebuilt.js>");
  process.exit(2);
}

const UNUSED_HELPERS = /var __create = Object\.create;[\s\S]*?\n\)\);\n/;

const normalize = async (path) => {
  const source = readFileSync(path, "utf8")
    .replace(UNUSED_HELPERS, "")
    .replace(/require\("\.\/([\w.-]+?)-[\w-]{8}\.js"\)/g, 'require("./$1-HASH.js")');
  const result = await minify(source, {
    module: true,
    compress: compress ? { passes: 2, unused: false, sequences: true, hoist_props: false } : false,
    mangle: { toplevel: true },
    format: { comments: false, beautify: true, semicolons: false }
  });
  return result.code.split("\n");
};

const [expected, actual] = await Promise.all([normalize(expectedPath), normalize(actualPath)]);
const length = Math.max(expected.length, actual.length);
for (let i = 0; i < length; i += 1) {
  if (expected[i] !== actual[i]) {
    console.log(`DIFFERENT at normalized line ${i + 1} of ${expected.length} / ${actual.length}`);
    for (let j = Math.max(0, i - 3); j < Math.min(length, i + 4); j += 1) {
      console.log(`  ${j === i ? ">" : " "} original: ${(expected[j] ?? "").slice(0, 200)}`);
      console.log(`  ${j === i ? ">" : " "} rebuilt : ${(actual[j] ?? "").slice(0, 200)}`);
    }
    process.exit(1);
  }
}
console.log(`SAME after renaming locals: ${expected.length} normalized lines`);
