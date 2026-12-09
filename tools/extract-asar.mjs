import { openSync, readSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const [archive, outDir, prefix = ""] = process.argv.slice(2);
if (!archive || !outDir) {
  console.error("usage: node tools/extract-asar.mjs <app.asar> <out-dir> [path-prefix]");
  process.exit(2);
}

const fd = openSync(archive, "r");
const read = (position, length) => {
  const buf = Buffer.alloc(length);
  readSync(fd, buf, 0, length, position);
  return buf;
};
const headerSize = read(4, 4).readUInt32LE(0);
const header = read(8, headerSize);
const jsonLength = header.readUInt32LE(4);
const tree = JSON.parse(header.subarray(8, 8 + jsonLength).toString("utf8"));
const base = 8 + headerSize;

let count = 0;
const walk = (node, path) => {
  for (const [name, entry] of Object.entries(node.files ?? {})) {
    const p = path ? `${path}/${name}` : name;
    if (entry.files) walk(entry, p);
    else if (!entry.unpacked && p.startsWith(prefix)) {
      const dest = join(outDir, p);
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, read(base + Number(entry.offset), entry.size));
      count += 1;
    }
  }
};
walk(tree, "");
console.log(`extracted ${count} files to ${outDir}`);
