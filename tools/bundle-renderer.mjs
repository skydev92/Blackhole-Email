import { build } from "vite";
import { resolve, join } from "node:path";
import { readdirSync, renameSync } from "node:fs";

const [rendererRoot, outDir] = process.argv.slice(2);
if (!rendererRoot || !outDir) {
  console.error("usage: node tools/bundle-renderer.mjs <renderer-root-with-index.html> <out-dir>");
  process.exit(2);
}
await build({
  configFile: false,
  logLevel: "error",
  root: resolve(rendererRoot),
  base: "./",
  esbuild: { jsx: "automatic" },
  build: {
    outDir: resolve(outDir),
    emptyOutDir: true,
    minify: "esbuild",
    modulePreload: false,
    rollupOptions: { input: resolve(rendererRoot, "index.html"), output: { inlineDynamicImports: true } },
    onwarn() {}
  }
});
const js = readdirSync(join(outDir, "assets")).filter((f) => f.endsWith(".js"));
if (js.length !== 1) throw new Error(`expected one JS file, got ${js.join(", ")}`);
renameSync(join(outDir, "assets", js[0]), join(outDir, "bundle.js"));
console.log(`bundled ${rendererRoot} -> ${join(outDir, "bundle.js")}`);
