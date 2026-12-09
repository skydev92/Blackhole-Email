import { readFileSync, writeFileSync } from "node:fs";
import { PNG } from "pngjs";
const [input, output, x, y, w, h, scaleArg] = process.argv.slice(2);
const src = PNG.sync.read(readFileSync(input));
const scale = Number(scaleArg ?? 1);
const out = new PNG({ width: w * scale, height: h * scale });
for (let j = 0; j < h * scale; j++) for (let i = 0; i < w * scale; i++) {
  const s = ((Number(y) + Math.floor(j / scale)) * src.width + Number(x) + Math.floor(i / scale)) * 4;
  const d = (j * w * scale + i) * 4;
  for (let k = 0; k < 4; k++) out.data[d + k] = src.data[s + k];
}
writeFileSync(output, PNG.sync.write(out));
