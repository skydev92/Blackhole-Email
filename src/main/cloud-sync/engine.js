import { VaultError, saysNoSync } from "../cloud-backup/vault-client.js";
import { RecordFormatError, fieldsHash, openRecord, recordKey, sealRecord, secretHash } from "./record.js";
import { SecretNotReady, readySecrets } from "./secrets.js";
import { downloaded } from "./waking.js";

const PAGE_RECORDS = 500;
const SLICE_RECORDS = 100;
const READ_RECORDS = 25;
const UPLOAD_RECORDS = 200;
const UPLOAD_BYTES = 700 * 1024;
const MOST_ROUNDS = 50;
const MOST_CONFLICTS_PER_ITEM = 3;
const MOST_DELETE_GUARD_RECORDS = 5;
const SETTLE_MS = 5_000;
const MOST_SETTLE_MS = 60_000;
const POLL_MS = 5_000;
const SYNC_EVERY_MS = 60_000;
const OFFLINE_RETRY_MS = 60_000;
const UNSUPPORTED_RETRY_MS = 30 * 60_000;
const FULL_RETRY_MS = 30 * 60_000;
const STUCK_RETRY_MS = 60_000;
const AI_WAIT_MS = 10 * 60_000;
const MOST_SECRET_TRIES = 3;
const SERVER_HAS_SYNC = "server_has_sync";
const LAST_SYNCED = "last_synced_at";
const AI_FROM_OTHERS = "ai_from_others";
const DELETED = { deleted: true };

const bytesOf = (text) => Buffer.from(text, "base64");
const isDeleted = (fields) => fields.deleted === true && Object.keys(fields).length === 1;
const breathe = () => new Promise(setImmediate);
const progressed = (sent, before) => sent.progress > before;

export function createSyncEngine({ db, inTransaction, tracker, registry, client, keys, vaultId, deviceId, now = () => new Date(), onChange, onApplied, onFirstMerge, onSignedOut }) {
  let running = null;
  let timer = null;
  let stopped = false;
  let state = "idle";
  let error = null;
  let serverWorked = tracker.meta.get(SERVER_HAS_SYNC) === "1";
  let downSince = null;
  let lastSyncedAt = tracker.meta.get(LAST_SYNCED);
  let lastRunAt = 0;
  let retryAt = 0;
  let uploadsAt = 0;
  let fullUntil = 0;
  let limitedUntil = 0;
  let answered = false;
  let again = false;
  let received = 0;
  const firstAnswer = [];
  const unanswered = new Map();
  let fullMessage = null;
  const at = () => now().getTime();
  const secretKinds = registry.all.filter((kind) => kind.secret);
  const hashOf = (kind, fields) => (kind.secret ? secretHash(keys, kind.identity ? kind.identity(fields) : fields) : fieldsHash(fields));
  const open = ({ key, version, data }) => openRecord(keys, { vaultId, key, version }, bytesOf(data ?? ""));

  function secretsIn(wire) {
    if (wire.deleted) return [];
    try {
      const { kind, fields } = open(wire);
      return isDeleted(fields) ? [] : (registry.get(kind)?.secrets?.(fields) ?? []);
    } catch (err) {
      if (!(err instanceof RecordFormatError)) throw err;
      return [];
    }
  }

  function goOn() {
    if (stopped) throw new Error("Cloud sync was turned off.");
  }

  async function withSecrets(records, run) {
    goOn();
    if (!secretKinds.length) return run();
    const texts = records.flatMap(secretsIn);
    for (let tries = 1; ; tries++) {
      await readySecrets(db, secretKinds.flatMap((kind) => kind.ciphers(db)), texts);
      goOn();
      try {
        return run();
      } catch (err) {
        if (!(err instanceof SecretNotReady) || tries === MOST_SECRET_TRIES) throw err;
      }
    }
  }

  function setState(next, message = null) {
    if (state === next && error === message) return;
    state = next;
    error = message;
    onChange?.();
  }

  function receiveDelete(kind, id, key, version, found) {
    tracker.unpark(kind.kind, id);
    const local = kind.read(db, id);
    const synced = tracker.record(kind.kind, id);
    const localHash = local == null ? null : hashOf(kind, local);
    const edited = local != null && localHash !== synced?.hash && !kind.untouched?.(db, id);
    const kept = edited && !synced && !tracker.isMerged(kind);
    tracker.saveRecord({ kind: kind.kind, id, key, version, hash: kept ? localHash : null, deleted: true });
    if (edited && !kept) return tracker.touch(kind.kind, id);
    if (!kept) {
      kind.remove(db, id);
      if (local != null) found.applied++;
    }
    tracker.clearDirty(kind.kind, id);
  }

  function receiveWireDelete(wire, known, found) {
    if (!known) return;
    if (known.deleted) return tracker.saveRecord({ ...known, version: wire.version });
    const kind = registry.get(known.kind);
    if (kind?.cache) return receiveDelete(kind, known.id, known.key, wire.version, found);
    tracker.saveRecord({ ...known, version: wire.version, hash: null });
    if (kind?.read(db, known.id) != null) tracker.touch(known.kind, known.id);
  }

  function write(kind, id, fields) {
    const apply = () => kind.apply(db, id, fields, { joining: !tracker.isMerged(kind) });
    return kind.quiet ? tracker.quietly(registry, apply) : apply();
  }

  function integrate(kind, content, { key, version, data }, found) {
    if (isDeleted(content.fields)) return receiveDelete(kind, content.id, key, version, found);
    const local = kind.read(db, content.id);
    const synced = tracker.record(kind.kind, content.id);
    const remoteHash = hashOf(kind, content.fields);
    const localHash = local == null ? null : hashOf(kind, local);
    const pending = local != null && (!synced || synced.deleted || localHash !== synced.hash);
    let result = content.fields;
    if (pending && localHash !== remoteHash) {
      const entry = tracker.dirtyEntry(kind.kind, content.id);
      result = tracker.isMerged(kind) ? kind.merge({ fields: local, at: entry?.at ?? "", by: deviceId }, { fields: content.fields, at: content.at, by: content.by }) : content.fields;
    }
    const resultHash = hashOf(kind, result);
    if (resultHash !== localHash && write(kind, content.id, result) === false) {
      tracker.park({ kind: kind.kind, id: content.id, key, version, data });
      tracker.saveRecord({ kind: kind.kind, id: content.id, key, version, hash: localHash });
      return;
    }
    tracker.unpark(kind.kind, content.id);
    if (resultHash !== localHash) found.applied++;
    const after = kind.read(db, content.id);
    const sendBack = resultHash !== remoteHash;
    tracker.saveRecord({ kind: kind.kind, id: content.id, key, version, hash: sendBack || after == null ? remoteHash : hashOf(kind, after) });
    tracker.clearDirty(kind.kind, content.id);
    if (sendBack) tracker.touch(kind.kind, content.id);
  }

  function receive(wire, found) {
    const known = tracker.recordByKey(wire.key);
    if (known && known.version >= wire.version) return;
    if (wire.deleted) return receiveWireDelete(wire, known, found);
    let content;
    try {
      content = open(wire);
    } catch (err) {
      if (!(err instanceof RecordFormatError)) throw err;
      found.unreadable++;
      return;
    }
    const kind = registry.get(content.kind);
    if (kind) integrate(kind, content, wire, found);
  }

  function parkFailed(wire) {
    if (wire.deleted) return;
    const { kind, id } = open(wire);
    tracker.park({ kind, id, key: wire.key, version: wire.version, data: wire.data });
  }

  function each(records, found, run, onFail) {
    for (const wire of records) {
      db.exec("SAVEPOINT sync_record");
      try {
        run(wire);
        db.exec("RELEASE sync_record");
      } catch (err) {
        db.exec("ROLLBACK TO sync_record");
        db.exec("RELEASE sync_record");
        if (err instanceof SecretNotReady) throw err;
        found.failed.push(err.message);
        onFail?.(wire);
      }
    }
  }

  async function inSlices(items, run, size = SLICE_RECORDS) {
    let from = 0;
    while (from + size < items.length) {
      await run(items.slice(from, (from += size)), false);
      await breathe();
    }
    await run(items.slice(from), true);
  }

  async function retryParked(found) {
    for (const kind of registry.all) {
      await inSlices(tracker.parked(kind.kind), async (ids) => {
        goOn();
        const rows = (kind.ready?.(db, ids) ?? ids).map((id) => tracker.parkedRow(kind.kind, id));
        if (rows.length) await withSecrets(rows, () => inTransaction(() => each(rows, found, (row) => integrate(kind, open(row), row, found))));
      });
    }
  }

  function receiveAll(records, found, { cursor = null } = {}) {
    return withSecrets(records, () => inTransaction(() => {
      each(records, found, (wire) => receive(wire, found), parkFailed);
      if (cursor !== null) tracker.setCursor(cursor);
    }));
  }

  async function backUpBeforeFirstMerge() {
    const waiting = registry.all.filter((kind) => !tracker.isMerged(kind));
    if (!onFirstMerge || !waiting.length || tracker.backedUp(registry)) return;
    if (waiting.some((kind) => kind.ids(db).length)) await onFirstMerge({ kinds: waiting.map((kind) => kind.kind) });
    goOn();
    tracker.markBackedUp(registry);
  }

  async function download(found) {
    let restarted = false;
    for (;;) {
      const after = tracker.cursor();
      const page = await client.records({ after, limit: PAGE_RECORDS });
      goOn();
      const last = Math.max(0, Number(page.last) || 0);
      if (last < after && !restarted) {
        restarted = true;
        tracker.reset(registry);
        unanswered.clear();
        continue;
      }
      if (page.records.length) await backUpBeforeFirstMerge();
      await inSlices(page.records, (records, done) => receiveAll(records, found, done ? { cursor: last } : {}));
      found.received += page.records.length;
      received += page.records.length;
      if (!page.more || last <= after) return;
    }
  }

  function prepareUpload(batch, sent) {
    const items = [];
    const deletesAllowed = new Map();
    const mayDelete = (kind) => {
      if (!deletesAllowed.has(kind.kind)) deletesAllowed.set(kind.kind, !(kind.ids(db).length === 0 && tracker.countRecords(kind.kind) > MOST_DELETE_GUARD_RECORDS));
      return deletesAllowed.get(kind.kind);
    };
    for (const entry of batch) {
      const kind = registry.get(entry.kind);
      const local = kind?.read(db, entry.id);
      const synced = tracker.record(entry.kind, entry.id);
      const drop = () => tracker.clearDirty(entry.kind, entry.id, entry.rev);
      const gone = local === null;
      if (local === undefined || (gone && (!synced || synced.deleted || !mayDelete(kind)))) drop();
      else if (gone && kind.cache) items.push({ entry, key: synced.key, base: synced.version, wireDelete: true, deleted: true, hash: null });
      else if (!gone && synced?.hash === hashOf(kind, local)) drop();
      else if (!synced && kind.untouched?.(db, entry.id)) {
        tracker.saveRecord({ kind: entry.kind, id: entry.id, key: recordKey(keys, entry.kind, entry.id), version: 0, hash: hashOf(kind, local) });
        drop();
      }
      else {
        const base = synced?.version ?? 0;
        const hash = gone ? null : hashOf(kind, local);
        const again = [...unanswered.values()].find((item) => item.entry.kind === entry.kind && item.entry.id === entry.id && item.base === base && item.hash === hash);
        if (again) {
          items.push({ ...again, entry });
          continue;
        }
        try {
          const sealed = sealRecord(keys, { vaultId, version: base + 1, kind: entry.kind, id: entry.id, at: entry.at, by: deviceId, fields: gone ? DELETED : local });
          const item = { entry, key: synced?.key ?? sealed.key, base, wireDelete: false, deleted: gone, data: sealed.data.toString("base64"), hash };
          unanswered.set(item.key, item);
          items.push(item);
        } catch (err) {
          if (!(err instanceof RecordFormatError)) throw err;
          sent.rejected.push(`${entry.kind} ${entry.id}: ${err.message}`);
          drop();
        }
      }
    }
    return items;
  }

  async function settle(item, result, found, sent, conflicts) {
    const { kind, id, rev } = item.entry;
    if (result?.status === "stored") {
      tracker.saveRecord({ kind, id, key: item.key, version: result.version, hash: item.hash, deleted: item.deleted });
      tracker.clearDirty(kind, id, rev);
      unanswered.delete(item.key);
      sent.stored++;
      sent.progress++;
    } else if (result?.status === "conflict") {
      const attempts = (conflicts.get(item.key) ?? 0) + 1;
      conflicts.set(item.key, attempts);
      if (result.current) await receiveAll([result.current], found);
      if (!result.current) tracker.saveRecord({ kind, id, key: item.key, version: 0 });
      else if (result.current.deleted && !tracker.record(kind, id)) tracker.saveRecord({ kind, id, key: item.key, version: result.current.version, hash: registry.get(kind).cache ? item.hash : null, deleted: true });
      unanswered.delete(item.key);
      sent.progress++;
      if (attempts >= MOST_CONFLICTS_PER_ITEM) sent.stuck = true;
    } else if (result?.status === "rejected") {
      unanswered.delete(item.key);
      sent.rejected.push(`${kind} ${id}: ${result.reason ?? "refused"}`);
      tracker.clearDirty(kind, id, rev);
      sent.progress++;
    }
  }

  async function upload(found, sent) {
    const conflicts = new Map();
    for (let round = 0; round < MOST_ROUNDS && !sent.stuck; round++) {
      const batch = tracker.dirty(UPLOAD_RECORDS);
      if (!batch.length) return;
      const before = sent.progress;
      const items = [];
      await inSlices(batch, async (entries) => items.push(...(await withSecrets([], () => inTransaction(() => prepareUpload(entries, sent))))), READ_RECORDS);
      await breathe();
      let size = 0;
      let chunk = [];
      const flush = async () => {
        if (!chunk.length) return;
        const { results } = await client.postRecords(chunk.map(({ key, base, wireDelete, data }) => ({ key, base, deleted: wireDelete, ...(data ? { data } : {}) })));
        goOn();
        if ((results ?? []).some((result) => result.status === "conflict")) await backUpBeforeFirstMerge();
        const byKey = new Map((results ?? []).map((result) => [result.key, result]));
        for (const item of chunk) await settle(item, byKey.get(item.key), found, sent, conflicts);
        chunk = [];
        size = 0;
      };
      for (const item of items) {
        if (chunk.length && size + (item.data?.length ?? 0) > UPLOAD_BYTES) await flush();
        chunk.push(item);
        size += item.data?.length ?? 0;
      }
      await flush();
      if (items.length && !progressed(sent, before)) sent.stuck = true;
      if (!items.length && batch.length < UPLOAD_RECORDS) return;
    }
  }

  function succeeded(found, sent) {
    serverWorked = true;
    downSince = null;
    tracker.meta.set(SERVER_HAS_SYNC, "1");
    lastSyncedAt = now().toISOString();
    tracker.meta.set(LAST_SYNCED, lastSyncedAt);
    if (sent.stuck) uploadsAt = at() + STUCK_RETRY_MS;
    const problems = [found.unreadable && `${found.unreadable} synced items couldn’t be opened on this device`, found.failed.length && `${found.failed.length} synced items couldn’t be applied`, sent.rejected.length && `${sent.rejected.length} items couldn’t be sent`].filter(Boolean);
    const full = at() < fullUntil;
    setState(full ? "full" : "idle", full ? fullMessage : problems.length ? `${problems.join("; ")}.` : null);
  }

  function failed(err) {
    if (!(err instanceof VaultError)) return setState("idle", err.message);
    if (saysNoSync(err, serverWorked || lastSyncedAt !== null)) {
      serverWorked = false;
      downSince = null;
      tracker.meta.set(SERVER_HAS_SYNC, "0");
      retryAt = at() + UNSUPPORTED_RETRY_MS;
      return setState("unsupported");
    }
    if (err.status === 401) {
      stopped = true;
      setState("signed-out", err.message);
      return onSignedOut?.(err);
    }
    if (err.status === 429) {
      retryAt = at() + (err.retryAfter ?? 60) * 1000;
      limitedUntil = retryAt;
    } else {
      retryAt = at() + OFFLINE_RETRY_MS;
      if (serverWorked) downSince ??= at();
    }
    setState("offline", err.message);
  }

  const holdAiMs = () => (serverWorked && downSince !== null ? Math.max(0, AI_WAIT_MS - (at() - downSince)) : 0);

  async function viaServer(call) {
    try {
      const answer = await call();
      serverWorked = true;
      downSince = null;
      tracker.meta.set(SERVER_HAS_SYNC, "1");
      return answer;
    } catch (err) {
      failed(err);
      throw err;
    }
  }

  async function uploadUnlessFull(found, sent) {
    try {
      await upload(found, sent);
    } catch (err) {
      if (!(err instanceof VaultError && err.status === 413 && err.code === "VAULT_FULL")) throw err;
      fullUntil = at() + FULL_RETRY_MS;
      fullMessage = err.message;
    }
  }

  function adoptRestored(alongside) {
    return withSecrets([], () => inTransaction(() => {
      for (const kind of registry.all) {
        for (const id of kind.ids(db)) {
          const local = kind.read(db, id);
          if (local != null) tracker.saveRecord({ kind: kind.kind, id, key: recordKey(keys, kind.kind, id), version: 0, hash: hashOf(kind, local) });
          tracker.clearDirty(kind.kind, id);
        }
      }
      tracker.markMerged(registry);
      tracker.markRestored(true);
      alongside();
    }));
  }

  function sendWhatCloudLacks() {
    if (!tracker.isRestored()) return;
    inTransaction(() => {
      for (const { kind, id } of tracker.unknownToCloud()) {
        tracker.forget(kind, id);
        tracker.touch(kind, id);
      }
      tracker.markRestored(false);
    });
  }

  async function cycle() {
    lastRunAt = at();
    const found = { received: 0, applied: 0, unreadable: 0, failed: [] };
    const sent = { stored: 0, progress: 0, rejected: [], stuck: false };
    setState("syncing");
    try {
      try {
        await download(found);
        await retryParked(found);
        downloaded(db, lastRunAt);
        sendWhatCloudLacks();
        if (at() >= fullUntil) await uploadUnlessFull(found, sent);
      } finally {
        if (found.applied) onApplied?.();
      }
      goOn();
      tracker.markMerged(registry);
      succeeded(found, sent);
    } catch (err) {
      if (stopped) setState("idle");
      else failed(err);
    }
    answered = true;
    for (const resolve of firstAnswer.splice(0)) resolve();
    return { received: found.received, sent: sent.stored, rejected: sent.rejected.length, state, error };
  }

  function run() {
    if (stopped) return Promise.resolve({ state, error });
    running ??= cycle().finally(() => {
      running = null;
      if (again && !stopped) {
        again = false;
        void run();
      }
    });
    return running;
  }

  function due() {
    if (stopped || running || at() < retryAt) return false;
    const span = at() >= uploadsAt ? tracker.dirtySpan() : null;
    if (span?.first && (Date.parse(span.last) <= at() - SETTLE_MS || Date.parse(span.first) <= at() - MOST_SETTLE_MS)) return true;
    return at() - lastRunAt >= SYNC_EVERY_MS;
  }

  async function tick() {
    if (due()) await run();
  }

  return {
    run,
    tick,
    adoptRestored,
    start() {
      stopped = false;
      void run();
      timer ??= setInterval(() => void tick().catch(() => void 0), POLL_MS);
      timer.unref?.();
    },
    stop() {
      stopped = true;
      clearInterval(timer);
      timer = null;
    },
    holdAiMs,
    aiGate() {
      if (stopped || state === "unsupported" || state === "signed-out") return { go: "alone" };
      if (!serverWorked) return { go: answered ? "alone" : "unknown" };
      const wait = Math.max(holdAiMs(), limitedUntil - at());
      return wait > 0 ? { go: "wait", ms: wait } : { go: "reserve" };
    },
    firstAnswer: (maxMs) => (answered ? Promise.resolve() : new Promise((resolve) => {
      const timer = setTimeout(resolve, maxMs);
      timer.unref?.();
      firstAnswer.push(() => {
        clearTimeout(timer);
        resolve();
      });
    })),
    recordKey: (kind, id) => recordKey(keys, kind, id),
    reserve: (keysToReserve) => viaServer(() => client.reserve(keysToReserve)),
    release: (keysToRelease) => viaServer(() => client.release(keysToRelease)),
    nudge() {
      if (stopped || at() < retryAt) return;
      if (running) again = true;
      else void run();
    },
    addAiFromOthers: (count) => tracker.meta.set(AI_FROM_OTHERS, Number(tracker.meta.get(AI_FROM_OTHERS) ?? 0) + count),
    status: () => ({ state, lastSyncedAt, error, received, aiFromOthers: Number(tracker.meta.get(AI_FROM_OTHERS) ?? 0) })
  };
}
