// electron-builder signing hook for the Windows build (win.signtoolOptions.sign).
// Signs every file with the signing certificate by running an external
// scripts/sign-windows.mjs, which wraps signtool.
// Set BLACKHOLE_SIGNING_PFX in electron-builder.env. Override the defaults with
// BLACKHOLE_SIGN_SCRIPT, BLACKHOLE_SIGNING_PASSWORD_FILE and BLACKHOLE_TIMESTAMP_URL.
const { spawnSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const { homedir } = require("node:os");
const { join } = require("node:path");

const dir = join(homedir(), ".blackhole-signing");
const script = process.env.BLACKHOLE_SIGN_SCRIPT || "D:/Claude/Blackhole/Blackhole.Tauri/scripts/sign-windows.mjs";
const pfx = process.env.BLACKHOLE_SIGNING_PFX;
const passwordFile = process.env.BLACKHOLE_SIGNING_PASSWORD_FILE || join(dir, "p12-password.txt");

exports.default = async function sign(configuration) {
  if (!pfx) throw new Error("BLACKHOLE_SIGNING_PFX is not set: add it to electron-builder.env");
  const result = spawnSync(process.execPath, [script, configuration.path], {
    stdio: "inherit",
    env: {
      ...process.env,
      BLACKHOLE_SIGNING_PFX: pfx,
      // The password file ends in a CR that belongs to the password: do not trim it.
      BLACKHOLE_SIGNING_PASSWORD: readFileSync(passwordFile, "utf8"),
      BLACKHOLE_TIMESTAMP_URL: process.env.BLACKHOLE_TIMESTAMP_URL || "http://timestamp.digicert.com",
      // The certificate is self-signed, so Windows does not trust it.
      BLACKHOLE_ALLOW_UNTRUSTED_SIGNING: "1"
    }
  });
  if (result.status !== 0) throw new Error(`Signing failed for ${configuration.path}`);
};
