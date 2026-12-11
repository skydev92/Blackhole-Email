import { randomUUID } from "node:crypto";
import { BackupFormatError, backupKeyFromRecoveryKey, newBackupKey, openSnapshot, recoveryKeyOf, sealSnapshot, sha256Hex } from "./format.js";
import { GOOGLE_FOLDER_SCOPE, KeyStoreError, MICROSOFT_FOLDER_SCOPE, googleDriveKeyStore, keyDocument, onedriveKeyStore, parseKeyDocument } from "./keystore.js";
import { KEY_META, STATE_META, exportPayload, fingerprint, importPayload } from "./snapshot.js";
import { VaultConflict, VaultError, createVaultClient, saysNoSync } from "./vault-client.js";
import { hostAccounts } from "../cloud-sync/accounts.js";
import { createSyncEngine } from "../cloud-sync/engine.js";
import { KINDS, createKindRegistry } from "../cloud-sync/kinds.js";
import { RecordFormatError, openRecord, recordKeys } from "../cloud-sync/record.js";
import { onSignOutOfAll } from "../cloud-sync/removal.js";
import { openSecrets } from "../cloud-sync/secrets.js";
import { createTracker } from "../cloud-sync/tracker.js";

export { GOOGLE_FOLDER_SCOPE, MICROSOFT_FOLDER_SCOPE };

const SETTLE_MS = 2 * 60_000;
const DAY_MS = 24 * 60 * 60_000;
const RETRY_MS = 10 * 60_000;
const DEVICES_FRESH_MS = 30_000;
const RESTORE_HOLD_MS = 15 * 60_000;
const RESTORE_SYNC_MS = 30_000;

const FAMILY = { gmail: "google", outlook: "microsoft" };
const NEEDS_MAIN = "Cloud backup needs a Google or Microsoft account as your main account. Choose one in Settings, then try again.";
const NEEDS_RECOVERY_KEY = "A backup of this account already exists and this device doesn’t have its key. Enter the recovery key from your other device to join it.";
const NOT_BACKUP_DEVICE = "Only the backup device makes backups. Make this the backup device first.";
const SKIPPED_LABEL = { proxy: "proxy password", "applicant password": "applicant password", "employer sign-in": "employer sign-in", setting: "saved key" };
const NOT_EMPTY = "A restore starts from an empty Blackhole Email. Remove your accounts first, or use this Mac as it is.";

const initialState = () => ({
  enabled: false,
  state: "off",
  role: "owner",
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
  lastFingerprint: null,
  lastSentSha256: null,
  firstMerge: null,
  restored: false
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
  let devices = { list: null, latest: null, at: 0 };
  let settling = null;
  let signingIn = false;
  let sync = null;
  let starting = null;
  const accountChanges = [];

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

  function backupFlag(device, state) {
    if (device.current) return state.role === "owner";
    const sameName = (devices.list ?? []).filter((other) => other.name === device.name);
    return state.role === "member" && sameName.length === 1 && device.name === devices.latest?.deviceName;
  }

  function syncOf(state) {
    const engine = sync?.engine.status();
    const signedOut = !state.enabled || state.lastErrorStatus === 401;
    return {
      state: signedOut ? "signed-out" : (engine?.state ?? "idle"),
      lastSyncedAt: engine?.lastSyncedAt ?? null,
      aiFromOthers: engine?.aiFromOthers ?? 0,
      devices: state.enabled && devices.list ? devices.list.map((device) => ({ ...device, backup: backupFlag(device, state) })) : [],
      role: state.role,
      firstMerge: state.firstMerge ?? null,
      error: signedOut ? null : (engine?.error ?? null)
    };
  }

  function statusOf(state) {
    return {
      sync: syncOf(state),
      state: state.state,
      enabled: state.enabled,
      email: state.email,
      provider: state.provider,
      keyLocation: state.keyLocation,
      lastBackupAt: (state.role === "member" && devices.latest?.createdAt) || state.lastBackupAt,
      lastSizeBytes: state.lastSizeBytes,
      ...(state.enabled && devices.list ? { devices: devices.list } : {}),
      ...(state.lastError ? { lastError: state.lastError } : {}),
      recoveryKeyAvailable: Boolean(db.prepare("SELECT 1 FROM meta WHERE key = ?").get(KEY_META))
    };
  }

  async function deviceClient(state, link = { up: true }) {
    const sendWhileUp = async (...request) => {
      const answer = link.up && (await send(...request));
      if (!link.up) throw new Error("Cloud sync was turned off.");
      return answer;
    };
    return createVaultClient({ baseUrl: vaultBase, send: sendWhileUp, deviceToken: await unseal(state.deviceToken) });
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

  async function enable({ recoveryKey } = {}) {
    const state = readState();
    if (state.enabled) return statusOf(state);
    if (held) throw new Error("Finish or wait out the restore first.");
    if (signingIn) throw new Error("Cloud backup is already being turned on.");
    signingIn = true;
    try {
      return await turnOn(state, recoveryKey);
    } finally {
      signingIn = false;
    }
  }

  async function someRecord(client) {
    try {
      const { records, last } = await client.records({ after: 0, limit: 50 });
      return last > 0 ? (records.find((record) => record.data) ?? {}) : null;
    } catch (err) {
      if (saysNoSync(err, false)) return null;
      throw err;
    }
  }

  async function opensVault(client, vaultId, key) {
    const downloaded = await client.download();
    const record = downloaded ? null : await someRecord(client);
    try {
      if (downloaded) openSnapshot(downloaded.bytes, key, { vaultId, snapshotVersion: downloaded.version });
      else if (record?.data) openRecord(recordKeys(key), { vaultId, ...record }, Buffer.from(record.data, "base64"));
      return true;
    } catch (err) {
      if ((err instanceof BackupFormatError || err instanceof RecordFormatError) && err.code === "wrong-key") return false;
      throw err;
    }
  }

  async function keyFor(client, enrolled, { state, folder, recoveryKey }) {
    const used = Boolean(enrolled.latest || (await someRecord(client)));
    const fits = async (key) => key && (!used || (await opensVault(client, enrolled.vaultId, key)));
    const saved = state.vaultId === enrolled.vaultId ? await readKey() : null;
    if (saved && (state.lastVersion || (await fits(saved)))) return { key: saved };
    const kept = await keyFromFolder(folder, enrolled.vaultId);
    if (await fits(kept)) return { key: kept };
    if (!used) return { key: newBackupKey(), made: true };
    if (!recoveryKey) return { key: null };
    const entered = backupKeyFromRecoveryKey(recoveryKey);
    if (!(await fits(entered))) throw new Error("That key doesn’t open this backup.");
    return { key: entered };
  }

  async function keyFits(state, client, key) {
    return Boolean(state.lastVersion) || opensVault(client, state.vaultId, key);
  }

  async function leaveForRecoveryKey(state, client) {
    stopSync();
    db.prepare("DELETE FROM meta WHERE key = ?").run(KEY_META);
    await client.removeDevice(state.deviceId).catch(() => void 0);
    return saveState({ ...initialState(), clientDeviceId: state.clientDeviceId, lastError: NEEDS_RECOVERY_KEY });
  }

  async function joinBackup(state, client, key, latest, patch = {}) {
    if (!(await keyFits(state, client, key))) return leaveForRecoveryKey(state, client);
    return saveState({ state: "on", role: "member", lastVersion: latest?.version ?? state.lastVersion, lastBackupAt: latest?.createdAt ?? state.lastBackupAt, lastError: null, lastErrorStatus: null, ...patch });
  }

  async function turnOn(state, recoveryKey) {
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
    let key;
    let made;
    try {
      ({ key, made } = await keyFor(client, enrolled, { state, folder, recoveryKey }));
    } catch (err) {
      await client.removeDevice(enrolled.deviceId).catch(() => void 0);
      throw err;
    }
    if (!key) {
      await client.removeDevice(enrolled.deviceId).catch(() => void 0);
      return { ...statusOf(state), needsRecoveryKey: true, lastError: NEEDS_RECOVERY_KEY };
    }
    const keepInFolder = async () => {
      if (!folder) return "recovery-only";
      try {
        await folder.write(keyDocument({ vaultId: enrolled.vaultId, key, createdAt: now().toISOString() }));
        return folderName(enrolled.provider);
      } catch (err) {
        if (!made && !(err instanceof KeyStoreError)) throw err;
        return "recovery-only";
      }
    };
    const keyLocation = made ? "recovery-only" : await keepInFolder();
    await saveKey(key);
    const ours = state.role === "owner" && state.vaultId === enrolled.vaultId && state.lastVersion === enrolled.latest?.version;
    const joining = Boolean(enrolled.latest) && !ours;
    saveState({
      enabled: true,
      state: "on",
      role: joining ? "member" : "owner",
      vaultId: enrolled.vaultId,
      deviceId: enrolled.deviceId,
      deviceToken: await seal(enrolled.deviceToken),
      provider: enrolled.provider,
      email: enrolled.email,
      keyLocation,
      lastVersion: enrolled.latest?.version ?? 0,
      lastBackupAt: joining ? enrolled.latest.createdAt : state.lastBackupAt,
      lastError: null,
      lastErrorStatus: null,
      lastFingerprint: null
    });
    if (joining) {
      await startSync();
      return statusOf(readState());
    }
    const backedUp = await backupNow();
    if (!readState().enabled) return { ...backedUp, needsRecoveryKey: true };
    if (made) saveState({ keyLocation: await keepInFolder() });
    await startSync();
    return statusOf(readState());
  }

  async function sentBefore(state, client) {
    if (!state.lastSentSha256) return null;
    const stored = await client.download();
    return stored?.sha256 === state.lastSentSha256 && stored.version === state.lastVersion + 1 ? stored : null;
  }

  async function runBackup() {
    const state = readState();
    const attempted = now().toISOString();
    if (state.role === "member") return statusOf(state);
    try {
      const key = await readKey();
      if (!key) throw new Error("This Mac no longer has the backup key. Turn cloud backup off and on again.");
      const client = await deviceClient(state);
      const before = fingerprint(db);
      const { payload, skipped } = await exportPayload(db, { unseal, appVersion, now });
      refuseUnreadableAccounts(skipped);
      const version = state.lastVersion + 1;
      const file = sealSnapshot({ payload, backupKey: key, vaultId: state.vaultId, snapshotVersion: version, createdAt: payload.createdAt });
      if (!readState().enabled) return statusOf(readState());
      writeState({ lastSentSha256: sha256Hex(file) });
      let made;
      try {
        made = await client.upload(file, state.lastVersion);
      } catch (err) {
        if (!(err instanceof VaultConflict)) throw err;
        const ours = await sentBefore(state, client);
        if (ours) return statusOf(saveState({ state: "on", lastVersion: ours.version, lastBackupAt: err.latest?.createdAt ?? state.lastBackupAt, lastSizeBytes: ours.bytes.length, lastError: null, lastErrorStatus: null, lastAttemptAt: attempted }));
        return statusOf(await joinBackup(state, client, key, err.latest, { lastAttemptAt: attempted }));
      }
      if (!readState().enabled) return statusOf(saveState({ lastVersion: made.version }));
      if (made.version !== version) throw new Error("Blackhole cloud numbered the backup differently than expected, so it can’t be opened later. Try again.");
      saveState({ state: "on", lastVersion: version, lastBackupAt: payload.createdAt, lastSizeBytes: file.length, lastError: warningFor(skipped), lastErrorStatus: null, lastAttemptAt: attempted, lastFingerprint: before });
    } catch (err) {
      if (readState().enabled) saveState({ state: "error", lastError: err.message, lastErrorStatus: err instanceof VaultError ? err.status : null, lastAttemptAt: attempted });
    }
    return statusOf(readState());
  }

  async function backupNow() {
    const state = readState();
    if (!state.enabled) throw new Error("Cloud backup is off.");
    if (state.role === "member") throw new Error(NOT_BACKUP_DEVICE);
    return exclusive(runBackup);
  }

  async function tick() {
    if (readState().enabled && !sync) await startSync().catch(() => void 0);
    const state = readState();
    if (!state.enabled || state.role === "member" || working || state.lastErrorStatus === 401) return;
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
    return makeBackupDevice();
  }

  async function makeBackupDevice() {
    const state = readState();
    if (!state.enabled) throw new Error("Cloud backup is off.");
    const client = await deviceClient(state);
    const { latest } = await client.meta();
    if (latest && !(await keyFits(state, client, await readKey()))) return statusOf(await leaveForRecoveryKey(state, client));
    saveState({ state: "on", role: "owner", lastVersion: latest?.version ?? 0, lastError: null, lastErrorStatus: null, lastFingerprint: null });
    const made = await backupNow();
    if (readState().role !== "owner") throw new Error("Another device made a backup at the same moment, so it stays the backup device.");
    return made;
  }

  async function removeDevice(id) {
    const state = readState();
    if (!state.enabled) throw new Error("Cloud backup is off.");
    if (id === state.deviceId) throw new Error("This device can’t remove itself here. Turn cloud sync off instead.");
    await (await deviceClient(state)).removeDevice(id);
    devices = { list: null, latest: null, at: 0 };
    return status({ refresh: true });
  }

  async function joinFromConflict(state, key) {
    const client = await deviceClient(state);
    return joinBackup(state, client, key, (await client.meta()).latest);
  }

  function trackerFor(state, registry) {
    const tracker = createTracker({ db, inTransaction: (run) => store.inTransaction(run) });
    if (tracker.installed() && tracker.meta.get("vault_id") !== state.vaultId) tracker.uninstall();
    tracker.install(registry);
    tracker.meta.set("vault_id", state.vaultId);
    return tracker;
  }

  async function backUpBeforeFirstMerge() {
    const backupFile = await deps.backupDatabase();
    saveState({ firstMerge: { at: now().toISOString(), backupFile } });
  }

  function dismissFirstMerge() {
    return statusOf(saveState({ firstMerge: null }));
  }

  async function startSync() {
    if (sync || starting) return starting;
    starting = (async () => {
      let state = readState();
      if (!state.enabled || state.lastErrorStatus === 401) return;
      const key = await readKey();
      if (!key) return;
      if (state.state === "conflict") state = await joinFromConflict(state, key);
      if (!state.enabled || !state.lastVersion) return;
      openSecrets(db, { seal, unseal });
      if (store.accountsForSync) hostAccounts(db, { ...store.accountsForSync(), note: (what, accountId) => accountChanges.push({ what, accountId }) });
      const registry = createKindRegistry(deps.kinds ?? KINDS);
      const tracker = trackerFor(state, registry);
      const link = { up: true };
      const engine = createSyncEngine({
        db,
        inTransaction: (run) => store.inTransaction(run),
        tracker,
        registry,
        client: await deviceClient(state, link),
        keys: recordKeys(key),
        vaultId: state.vaultId,
        deviceId: state.deviceId,
        now,
        onChange: () => deps.onChange?.(statusOf(readState())),
        onApplied: () => deps.onApplied?.(accountChanges.splice(0)),
        onFirstMerge: deps.backupDatabase ? backUpBeforeFirstMerge : undefined,
        onSignedOut: (err) => saveState({ state: "error", lastError: err.message, lastErrorStatus: 401 })
      });
      if (state.restored) await engine.adoptRestored(() => writeState({ restored: false }));
      if (readState().deviceToken !== state.deviceToken) return;
      sync = { engine, link };
      engine.start();
    })().finally(() => {
      starting = null;
    });
    return starting;
  }

  function stopSync() {
    if (!sync) return;
    sync.engine.stop();
    sync.link.up = false;
    sync = null;
  }

  function forgetSync() {
    const tracker = createTracker({ db, inTransaction: (run) => store.inTransaction(run) });
    if (tracker.installed()) tracker.uninstall();
  }

  async function syncNow() {
    const state = readState();
    if (!state.enabled) throw new Error("Cloud sync is off.");
    if (!state.lastVersion && state.role === "owner" && !working) await exclusive(runBackup);
    await startSync();
    await sync?.engine.run({ asked: true });
    devices = { ...devices, at: 0 };
    return status({ refresh: true });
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
    stopSync();
    if (deleteCloudCopy) {
      db.prepare("DELETE FROM meta WHERE key = ?").run(KEY_META);
      forgetSync();
    }
    saveOff(state, { deleteCloudCopy });
    return statusOf(readState());
  }

  function saveOff(state, { deleteCloudCopy }) {
    saveState({ ...initialState(), clientDeviceId: state.clientDeviceId, ...(deleteCloudCopy ? {} : { vaultId: state.vaultId, provider: state.provider, email: state.email, keyLocation: state.keyLocation, lastVersion: state.lastVersion, role: state.role }) });
    devices = { list: null, latest: null, at: 0 };
  }

  function turnOffAtOnce() {
    const state = readState();
    if (!state.enabled) return;
    stopSync();
    saveOff(state, { deleteCloudCopy: false });
    void deviceClient(state).then((client) => client.removeDevice(state.deviceId)).catch(() => void 0);
  }

  async function status({ refresh = false } = {}) {
    const state = readState();
    if (refresh && state.enabled && now().getTime() - devices.at > DEVICES_FRESH_MS) {
      try {
        const meta = await (await deviceClient(state)).meta();
        devices = { list: meta.devices ?? [], latest: meta.latest ?? null, at: now().getTime() };
      } catch (err) {
        devices = { ...devices, at: now().getTime() };
        if (err instanceof VaultError && err.status === 401 && readState().enabled) saveState({ state: "error", lastError: err.message, lastErrorStatus: 401 });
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
        forgetSync();
        db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run(KEY_META, keyCipher);
        next = writeState({
          enabled: true,
          state: "on",
          role: "member",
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
          lastFingerprint: fingerprint(db),
          restored: true
        });
      }
    });
    release();
    deps.onChange?.(statusOf(next));
    await Promise.race([startSync().then(() => sync?.engine.run()), new Promise((resolve) => setTimeout(resolve, RESTORE_SYNC_MS).unref?.())]).catch(() => void 0);
    deps.startFirstSyncs();
    return statusOf(readState());
  }

  onSignOutOfAll(db, turnOffAtOnce);

  return {
    status,
    enable,
    backupNow,
    showRecoveryKey,
    resolveConflict,
    disable,
    restoreStart,
    restoreWithKey,
    restoreFinish,
    tick,
    stop: discard,
    start: () => startSync().catch(() => void 0),
    syncNow,
    dismissFirstMerge,
    removeDevice,
    makeBackupDevice,
    syncEngine: () => sync?.engine ?? null
  };
}
