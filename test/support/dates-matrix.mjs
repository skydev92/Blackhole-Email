// Runs the unit suite once per instant, with the clock set to it, to show no test depends on
// today's date. With no instants it uses the days that broke date handling before, and now.
// Run: npm run test:dates [-- 2027-01-04T12:00:00-05:00 ...]
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const INSTANTS = [
  "2027-01-04T12:00:00-05:00",
  "2027-01-12T12:00:00-05:00",
  "2027-03-09T12:00:00-05:00",
  "2027-07-01T12:00:00-04:00",
  "2028-02-29T12:00:00-05:00",
  "2027-03-13T23:30:00-05:00",
  "2027-12-31T23:30:00-05:00",
  "now"
];
const root = fileURLToPath(new URL("../..", import.meta.url));
const failed = [];
for (const at of process.argv.length > 2 ? process.argv.slice(2) : INSTANTS) {
  const env = { ...process.env, BLACKHOLE_TEST_NOW: at === "now" ? "" : at };
  const run = spawnSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "--import", "./test/support/register.mjs", "--test", "test/*.test.mjs"], { cwd: root, env, encoding: "utf8" });
  const counts = (run.stdout.match(/^ℹ (pass|fail|todo) \d+$/gm) ?? []).map((l) => l.slice(2)).join(", ");
  console.log(`${at.padEnd(26)} ${run.status === 0 ? "ok  " : "FAIL"} ${counts}`);
  if (run.status !== 0) {
    failed.push(at);
    console.log(run.stdout.split("\n").filter((l) => /^\s*✖|Error/.test(l)).slice(0, 20).join("\n"));
  }
}
if (failed.length) {
  console.error(`The suite failed with the clock at ${failed.join(", ")}.`);
  process.exitCode = 1;
}
