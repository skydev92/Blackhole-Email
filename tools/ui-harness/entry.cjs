const { app } = require("electron");
const { resolve } = require("node:path");

const dataDir = process.env.CC_HARNESS_DATA;
const outDir = process.env.CC_HARNESS_OUT;
if (!dataDir || !outDir) {
  console.error("CC_HARNESS_DATA and CC_HARNESS_OUT must be set");
  process.exit(2);
}
app.setPath("appData", resolve(dataDir));
require(resolve(outDir, "main/index.js"));
