import { randomUUID } from "node:crypto";
import { BackupFormatError, backupKeyFromRecoveryKey, newBackupKey, openSnapshot, recoveryKeyOf, sealSnapshot } from "./format.js";
import { GOOGLE_FOLDER_SCOPE, KeyStoreError, MICROSOFT_FOLDER_SCOPE, googleDriveKeyStore, keyDocument, onedriveKeyStore, parseKeyDocument } from "./keystore.js";
import { KEY_META, STATE_META, exportPayload, fingerprint, importPayload } from "./snapshot.js";
import { VaultConflict, VaultError, createVaultClient } from "./vault-client.js";

export { GOOGLE_FOLDER_SCOPE, MICROSOFT_FOLDER_SCOPE };

const SETTLE_MS = 2 * 60_000;
const DAY_MS = 24 * 60 * 60_000;
const RETRY_MS = 10 * 60_000;
const DEVICES_FRESH_MS = 30_000;
const RESTORE_HOLD_MS = 15 * 60_000;

const FAMILY = { gmail: "google", outlook: "microsoft" };
const NEEDS_MAIN = "Cloud backup needs a Google or Microsoft account as your main account. Choose one in Settings, then try again.";
const FOREIGN_BACKUP = "A cloud backup made on another Mac already exists for this account. Keep this Mac’s data to replace it, or stop cloud backup on this Mac.";
const SKIPPED_LABEL = { proxy: "proxy password", "applicant password": "applicant password", "employer sign-in": "employer sign-in", setting: "saved key" };
const NOT_EMPTY = "A restore starts from an empty Blackhole Email. Remove your accounts first, or use this Mac as it is.";

const initialState = () => ({
  enabled: false,
  state: "off",
  clientDeviceId: randomUUID(),
  vaultId: null,
  deviceId: null,
  deviceToken: null,
  provider: null,
  email: null,
  keyLocation: null,
  lastVersion: 0,
  lastBackupAt: null,
  lastSizeBytes: null,
  lastError: null,
  lastErrorStatus: null,
  lastAttemptAt: null,
  lastFingerprint: null
});

const sameAddress = (a, b) => typeof a === "string" && typeof b === "string" && a.toLowerCase() === b.toLowerCase();
const signInAddresses = (claims) => [claims.email, claims.preferred_username].filter((address) => typeof address === "string" && address);

function claimsOf(idToken) {
  try {
    return JSON.parse(Buffer.from(String(idToken).split(".")[1], "base64url").toString("utf8"));
  } catch {
    return {};
  }
}

export function createCloudBackup(deps) {
  const { store, seal, unseal, send = fetch, vaultBase, appVersion, platform, deviceName, endpoints = {}, now = () => new Date() } = deps;
  const db = store.db;
  let working = null;
  let held = null;
  let devices = { list: null, at: 0 };
  let settling = null;
  let signingIn = false;

  function readState() {
    const row = db.prepare("SELECT value FROM meta WHERE key = ?").get(STATE_META);
    try {
      if (row) return { ...initialState(), ...JSON.parse(row.value) };
    } catch {
    }
    const fresh = initialState();
    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run(STATE_META, JSON.stringify(fresh));
    return fresh;
  }

  function writeState(patch) {
    const next = { ...readState(), ...patch };
    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run(STATE_META, JSON.stringify(next));
    return next;
  }

  function saveState(patch) {
    const next = writeState(patch);
    deps.onChange?.(statusOf(next));
    return next;
  }

  async function readKey() {
    const row = db.prepare("SELECT value FROM meta WHERE key = ?").get(KEY_META);
    if (!row) return null;
    try {
      return Buffer.from(await unseal(row.value), "base64");
    } catch {
      return null;
    }
  }

  async function saveKey(key) {
    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run(KEY_META, await seal(key.toString("base64")));
  }

  function statusOf(state) {
    return {
      state: state.state,
      enabled: state.enabled,
      email: state.email,
      provider: state.provider,
      keyLocation: state.keyLocation,
      lastBackupAt: state.lastBackupAt,
      lastSizeBytes: state.lastSizeBytes,
      ...(state.enabled && devices.list ? { devices: devices.list } : {}),
      ...(state.lastError ? { lastError: state.lastError } : {}),
      recoveryKeyAvailable: Boolean(db.prepare("SELECT 1 FROM meta WHERE key = ?").get(KEY_META))
    };
  }

  async function deviceClient(state) {
    return createVaultClient({ baseUrl: vaultBase, send, deviceToken: await unseal(state.deviceToken) });
  }

  function accountName(id) {
    const row = db.prepare("SELECT payload FROM accounts WHERE id = ?").get(id);
    try {
      return JSON.parse(row.payload).email ?? id;
    } catch {
      return id;
    }
  }

  function refuseUnreadableAccounts(skipped) {
    const accounts = [...new Set(skipped.filter((item) => item.kind === "account").map((item) => accountName(item.id)))];
    if (!accounts.length) return;
    const those = accounts.length > 1 ? "those accounts" : "that account";
    throw new Error(`Cloud backup stopped because the sign-in for ${accounts.join(", ")} can’t be read on this Mac. Sign in to ${those} again in Settings, then back up again.`);
  }

  function warningFor(skipped) {
    const labels = [...new Set(skipped.map((item) => SKIPPED_LABEL[item.kind] ?? item.kind))];
    return labels.length ? `Backed up, but some saved items couldn’t be read on this Mac and aren’t in the backup (${labels.join(", ")}).` : null;
  }

  const deviceInfo = (state) => ({ clientDeviceId: state.clientDeviceId, name: deviceName, platform, appVersion });

  function folderStore(provider, session) {
    if (!session.folderGranted) return null;
    if (provider === "google") return googleDriveKeyStore({ accessToken: session.accessToken, send, driveUrl: endpoints.driveUrl });
    if (provider === "microsoft-personal") return onedriveKeyStore({ accessToken: session.accessToken, send, graphUrl: endpoints.graphUrl });
    return null;
  }

  const folderName = (provider) => (provider === "google" ? "google-appdata" : "onedrive-approot");

  async function keyFromFolder(folder, vaultId) {
    if (!folder) return null;
    try {
      const doc = await folder.read();
      const found = doc ? parseKeyDocument(doc) : null;
      return found && found.vaultId === vaultId ? found.key : null;
    } catch (err) {
      if (!(err instanceof KeyStoreError)) {
        throw new Error("Couldn’t reach your account’s app folder to look for the backup key. Check your connection and try again.", { cause: err });
      }
      if (err.status === 0 || err.status === 404) return null;
      throw err;
    }
  }

  function exclusive(run) {
    if (working) throw new Error("Cloud backup is busy. Try again in a moment.");
    const started = run().finally(() => {
      working = null;
    });
    working = started;
    return started;
  }

  async function enable() {
    const state = readState();
    if (state.enabled) return statusOf(state);
    if (held) throw new Error("Finish or wait out the restore first.");
    if (signingIn) throw new Error("Cloud backup is already being turned on.");
    signingIn = true;
    try {
      return await turnOn(state);
    } finally {
      signingIn = false;
    }
  }

  async function turnOn(state) {
    const main = deps.mainAccount();
    const family = main && FAMILY[main.provider];
    if (!family) throw new Error(NEEDS_MAIN);
    const anon = createVaultClient({ baseUrl: vaultBase, send });
    const { nonce } = await anon.challenge();
    const session = await deps.signIn({ provider: family, nonce, loginHint: main.email });
    const claims = claimsOf(session.idToken);
    const wrongAccount = new Error(`Sign in with ${main.email}, your main account, to turn on cloud backup.`);
    const addresses = signInAddresses(claims);
    if (addresses.length && !addresses.some((address) => sameAddress(address, main.email))) throw wrongAccount;
    const enrolled = await anon.enroll({ idToken: session.idToken, nonce, create: true, device: deviceInfo(state) });
    const client = createVaultClient({ baseUrl: vaultBase, send, deviceToken: enrolled.deviceToken });
    if (![...addresses, enrolled.email].some((address) => sameAddress(address, main.email))) {
      await client.removeDevice(enrolled.deviceId).catch(() => void 0);
      throw wrongAccount;
    }
    const folder = folderStore(enrolled.provider, session);
    let key = state.vaultId === enrolled.vaultId ? await readKey() : null;
    try {
      key ??= await keyFromFolder(folder, enrolled.vaultId);
    } catch (err) {
      await client.removeDevice(enrolled.deviceId).catch(() => void 0);
      throw err;
    }
    if (!key && enrolled.latest) {
      await client.removeDevice(enrolled.deviceId).catch(() => void 0);
      throw new Error(`A backup of ${enrolled.email} already exists and this Mac doesn’t have its key. Restore it on an empty Mac with “Restore from Blackhole cloud”, or delete the cloud copy first.`);
    }
    key ??= newBackupKey();
    let keyLocation = "recovery-only";
    if (folder) {
      try {
        await folder.write(keyDocument({ vaultId: enrolled.vaultId, key, createdAt: now().toISOString() }));
        keyLocation = folderName(enrolled.provider);
      } catch (err) {
        if (!(err instanceof KeyStoreError)) throw err;
      }
    }
    await saveKey(key);
    const ours = state.vaultId === enrolled.vaultId && state.lastVersion === enrolled.latest?.version;
    const foreign = Boolean(enrolled.latest) && !ours;
    saveState({
      enabled: true,
      state: foreign ? "conflict" : "on",
      vaultId: enrolled.vaultId,
      deviceId: enrolled.deviceId,
      deviceToken: await seal(enrolled.deviceToken),
      provider: enrolled.provider,
      email: enrolled.email,
      keyLocation,
      lastVersion: foreign ? 0 : (enrolled.latest?.version ?? 0),
      lastError: foreign ? FOREIGN_BACKUP : null,
      lastErrorStatus: null,
      lastFingerprint: null
    });
    return foreign ? statusOf(readState()) : backupNow();
  }

  async function runBackup() {
    const state = readState();
    const attempted = now().toISOString();
    try {
      const key = await readKey();
      if (!key) throw new Error("This Mac no longer has the backup key. Turn cloud backup off and on again.");
      const client = await deviceClient(state);
      const before = fingerprint(db);
      const { payload, skipped } = await exportPayload(db, { unseal, appVersion, now });
      refuseUnreadableAccounts(skipped);
      const version = state.lastVersion + 1;
      const file = sealSnapshot({ payload, backupKey: key, vaultId: state.vaultId, snapshotVersion: version, createdAt: payload.createdAt });
      const made = await client.upload(file, state.lastVersion);
      if (made.version !== version) throw new Error("Blackhole cloud numbered the backup differently than expected, so it can’t be opened later. Try again.");
      saveState({ state: "on", lastVersion: version, lastBackupAt: payload.createdAt, lastSizeBytes: file.length, lastError: warningFor(skipped), lastErrorStatus: null, lastAttemptAt: attempted, lastFingerprint: before });
    } catch (err) {
      const conflict = err instanceof VaultConflict;
      saveState({
        state: conflict ? "conflict" : "error",
        lastError: conflict ? "Another Mac has made a newer backup. Choose which Mac keeps backing up." : err.message,
        lastErrorStatus: err instanceof VaultError ? err.status : null,
        lastAttemptAt: attempted
      });
    }
    return statusOf(readState());
  }

  async function backupNow() {
    const state = readState();
    if (!state.enabled) throw new Error("Cloud backup is off.");
    return exclusive(runBackup);
  }

  async function tick() {
    const state = readState();
    if (!state.enabled || state.state === "conflict" || working || state.lastErrorStatus === 401) return;
    const at = now().getTime();
    if (state.state === "error" && at - Date.parse(state.lastAttemptAt ?? 0) < RETRY_MS) return;
    const current = fingerprint(db);
    const dueDaily = at - Date.parse(state.lastBackupAt ?? 0) >= DAY_MS;
    if (current === state.lastFingerprint) settling = null;
    else if (settling?.fingerprint !== current) settling = { fingerprint: current, since: at };
    if (!(settling && at - settling.since >= SETTLE_MS) && !dueDaily) return;
    settling = null;
    await exclusive(runBackup).catch(() => void 0);
  }

  async function resolveConflict(choice) {
    if (choice === "stop") return disable({ deleteCloudCopy: false });
    if (choice !== "keep-this-mac") throw new Error("Choose “keep-this-mac” or “stop”.");
    const state = readState();
    if (!state.enabled) throw new Error("Cloud backup is off.");
    const latest = (await (await deviceClient(state)).meta()).latest;
    saveState({ state: "on", lastVersion: latest?.version ?? 0, lastError: null, lastErrorStatus: null });
    return backupNow();
  }

  async function disable(options) {
    if (!readState().enabled) return statusOf(readState());
    return exclusive(() => runDisable(options));
  }

  async function runDisable({ deleteCloudCopy = false } = {}) {
    const state = readState();
    const client = await deviceClient(state);
    if (deleteCloudCopy) await client.removeVault();
    else await client.removeDevice(state.deviceId).catch(() => void 0);
    if (deleteCloudCopy) db.prepare("DELETE FROM meta WHERE key = ?").run(KEY_META);
    saveState({ ...initialState(), clientDeviceId: state.clientDeviceId, ...(deleteCloudCopy ? {} : { vaultId: state.vaultId, provider: state.provider, email: state.email, keyLocation: state.keyLocation, lastVersion: state.lastVersion }) });
    devices = { list: null, at: 0 };
    return statusOf(readState());
  }

  async function status({ refresh = false } = {}) {
    const state = readState();
    if (refresh && state.enabled && now().getTime() - devices.at > DEVICES_FRESH_MS) {
      try {
        devices = { list: (await (await deviceClient(state)).meta()).devices ?? [], at: now().getTime() };
      } catch (err) {
        devices = { list: devices.list, at: now().getTime() };
        if (err instanceof VaultError && err.status === 401) saveState({ state: "error", lastError: err.message, lastErrorStatus: 401 });
      }
    }
    return statusOf(readState());
  }

  async function showRecoveryKey() {
    const key = await readKey();
    if (!key) throw new Error("This Mac doesn’t have a backup key. Turn on cloud backup first.");
    return recoveryKeyOf(key);
  }

  function release() {
    if (held) clearTimeout(held.timer);
    held = null;
  }

  async function discard() {
    const unused = held;
    release();
    if (unused) await unused.client.removeDevice(unused.enrolled.deviceId).catch(() => void 0);
  }

  function expire() {
    if (!working) void discard();
  }

  async function openHeld(key, keyLocation) {
    const { enrolled, client } = held;
    const downloaded = await client.download();
    if (!downloaded) throw new Error("That account’s cloud backup is empty.");
    let payload;
    try {
      payload = openSnapshot(downloaded.bytes, key, { vaultId: enrolled.vaultId, snapshotVersion: downloaded.version });
    } catch (err) {
      if (err instanceof BackupFormatError && err.code === "wrong-key") throw new Error("That key doesn’t open this backup.", { cause: err });
      throw err;
    }
    held.ready = { payload, key, keyLocation, version: downloaded.version, size: downloaded.bytes.length };
    return {
      needsRecoveryKey: false,
      ready: true,
      email: enrolled.email,
      provider: enrolled.provider,
      version: downloaded.version,
      createdAt: payload.createdAt,
      mailboxes: (payload.tables?.accounts ?? []).map((row) => JSON.parse(row.payload).email)
    };
  }

  async function restoreStart({ provider }) {
    if (!["google", "microsoft"].includes(provider)) throw new Error("Choose Google or Microsoft.");
    if (deps.hasRealAccounts()) throw new Error(NOT_EMPTY);
    if (readState().enabled) throw new Error("Cloud backup is already on for this Mac.");
    await discard();
    const state = readState();
    const anon = createVaultClient({ baseUrl: vaultBase, send });
    const { nonce } = await anon.challenge();
    const session = await deps.signIn({ provider, nonce });
    let enrolled;
    try {
      enrolled = await anon.enroll({ idToken: session.idToken, nonce, create: false, device: deviceInfo(state) });
    } catch (err) {
      if (err instanceof VaultError && err.code === "VAULT_NOT_FOUND") throw new Error("There’s no Blackhole cloud backup for that account.", { cause: err });
      throw err;
    }
    const client = createVaultClient({ baseUrl: vaultBase, send, deviceToken: enrolled.deviceToken });
    if (!enrolled.latest) {
      await client.removeDevice(enrolled.deviceId).catch(() => void 0);
      throw new Error("That account has a cloud backup vault, but nothing has been backed up to it yet.");
    }
    held = { enrolled, client, timer: setTimeout(expire, RESTORE_HOLD_MS) };
    held.timer.unref?.();
    const key = await keyFromFolder(folderStore(enrolled.provider, session), enrolled.vaultId);
    if (!key) return { needsRecoveryKey: true, ready: false, email: enrolled.email, provider: enrolled.provider };
    return openHeld(key, folderName(enrolled.provider));
  }

  async function restoreWithKey({ recoveryKey }) {
    if (!held) throw new Error("Start the restore first.");
    return openHeld(backupKeyFromRecoveryKey(recoveryKey), "recovery-only");
  }

  async function restoreFinish() {
    if (!held?.ready) throw new Error("Start the restore first.");
    return exclusive(runRestoreFinish);
  }

  async function runRestoreFinish() {
    if (!held?.ready) throw new Error("Start the restore first.");
    if (deps.hasRealAccounts()) throw new Error(NOT_EMPTY);
    const { enrolled, ready } = held;
    const keyCipher = await seal(ready.key.toString("base64"));
    const deviceToken = await seal(enrolled.deviceToken);
    let next;
    await importPayload(db, ready.payload, {
      seal,
      inTransaction: (fn) => store.inTransaction(fn),
      now,
      alongside: () => {
        db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run(KEY_META, keyCipher);
        next = writeState({
          enabled: true,
          state: "on",
          vaultId: enrolled.vaultId,
          deviceId: enrolled.deviceId,
          deviceToken,
          provider: enrolled.provider,
          email: enrolled.email,
          keyLocation: ready.keyLocation,
          lastVersion: ready.version,
          lastBackupAt: ready.payload.createdAt,
          lastSizeBytes: ready.size,
          lastError: null,
          lastErrorStatus: null,
          lastFingerprint: fingerprint(db)
        });
      }
    });
    release();
    deps.onChange?.(statusOf(next));
    deps.startFirstSyncs();
    return statusOf(readState());
  }

  return { status, enable, backupNow, showRecoveryKey, resolveConflict, disable, restoreStart, restoreWithKey, restoreFinish, tick, stop: discard };
}
