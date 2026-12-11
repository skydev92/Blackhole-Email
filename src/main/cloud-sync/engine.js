import { VaultError } from "../cloud-backup/vault-client.js";
import { RecordFormatError, fieldsHash, openRecord, recordKey, sealRecord } from "./record.js";

const PAGE_RECORDS = 500;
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
const SERVER_HAS_SYNC = "server_has_sync";
const LAST_SYNCED = "last_synced_at";
const AI_FROM_OTHERS = "ai_from_others";

const NO_SYNC_STATUSES = new Set([404, 503]);
const bytesOf = (text) => Buffer.from(text, "base64");
const progressed = (sent, before) => sent.progress > before;

export function createSyncEngine({ db, inTransaction, tracker, registry, client, keys, vaultId, deviceId, now = () => new Date(), onChange, onSignedOut }) {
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

  function setState(next, message = null) {
    if (state === next && error === message) return;
    state = next;
    error = message;
    onChange?.();
  }

  function receiveDeleted(wire, known) {
    if (!known || known.deleted) {
      if (known) tracker.saveRecord({ ...known, version: wire.version });
      return;
    }
    const kind = registry.get(known.kind);
    const local = kind?.read(db, known.id);
    const edited = local != null && fieldsHash(local) !== known.hash;
    tracker.saveRecord({ kind: known.kind, id: known.id, key: known.key, version: wire.version, deleted: true });
    if (edited) return tracker.touch(known.kind, known.id);
    kind?.remove(db, known.id);
    tracker.clearDirty(known.kind, known.id);
  }

  function receive(wire, found) {
    const known = tracker.recordByKey(wire.key);
    if (known && known.version >= wire.version) return;
    if (wire.deleted) return receiveDeleted(wire, known);
    let content;
    try {
      content = openRecord(keys, { vaultId, key: wire.key, version: wire.version }, bytesOf(wire.data ?? ""));
    } catch (err) {
      if (!(err instanceof RecordFormatError)) throw err;
      found.unreadable++;
      return;
    }
    const kind = registry.get(content.kind);
    if (!kind) return;
    const local = kind.read(db, content.id);
    const synced = tracker.record(kind.kind, content.id);
    const remoteHash = fieldsHash(content.fields);
    const localHash = local == null ? null : fieldsHash(local);
    const pending = local != null && (!synced || synced.deleted || localHash !== synced.hash);
    let result = content.fields;
    if (pending && localHash !== remoteHash) {
      const entry = tracker.dirtyEntry(kind.kind, content.id);
      result = kind.merge({ fields: local, at: entry?.at ?? "", by: deviceId }, { fields: content.fields, at: content.at, by: content.by });
    }
    if (fieldsHash(result) !== localHash) kind.apply(db, content.id, result);
    const after = kind.read(db, content.id);
    const sendBack = fieldsHash(result) !== remoteHash;
    tracker.saveRecord({ kind: kind.kind, id: content.id, key: wire.key, version: wire.version, hash: sendBack || after == null ? remoteHash : fieldsHash(after) });
    tracker.clearDirty(kind.kind, content.id);
    if (sendBack) tracker.touch(kind.kind, content.id);
  }

  function receiveAll(records, found, { cursor = null } = {}) {
    inTransaction(() => {
      for (const wire of records) {
        db.exec("SAVEPOINT sync_record");
        try {
          receive(wire, found);
          db.exec("RELEASE sync_record");
        } catch (err) {
          db.exec("ROLLBACK TO sync_record");
          db.exec("RELEASE sync_record");
          found.failed.push(err.message);
        }
      }
      if (cursor !== null) tracker.setCursor(cursor);
    });
  }

  async function download(found) {
    for (;;) {
      const after = tracker.cursor();
      const page = await client.records({ after, limit: PAGE_RECORDS });
      if (page.last < after) {
        tracker.reset(registry);
        unanswered.clear();
        continue;
      }
      receiveAll(page.records, found, { cursor: page.last });
      found.received += page.records.length;
      received += page.records.length;
      if (!page.more || page.last <= after) return;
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
      if (local === undefined) drop();
      else if (local === null) {
        if (!synced || synced.deleted || !mayDelete(kind)) drop();
        else items.push({ entry, key: synced.key, base: synced.version, deleted: true, hash: null });
      } else if (synced && !synced.deleted && synced.hash === fieldsHash(local)) drop();
      else {
        const base = synced?.version ?? 0;
        const hash = fieldsHash(local);
        const again = [...unanswered.values()].find((item) => item.entry.kind === entry.kind && item.entry.id === entry.id && item.base === base && item.hash === hash);
        if (again) {
          items.push({ ...again, entry });
          continue;
        }
        try {
          const sealed = sealRecord(keys, { vaultId, version: base + 1, kind: entry.kind, id: entry.id, at: entry.at, by: deviceId, fields: local });
          const item = { entry, key: synced?.key ?? sealed.key, base, deleted: false, data: sealed.data.toString("base64"), hash };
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

  function settle(item, result, found, sent, conflicts) {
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
      if (result.current) receiveAll([result.current], found);
      else tracker.saveRecord({ kind, id, key: item.key, version: 0 });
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
      const items = prepareUpload(batch, sent);
      let size = 0;
      let chunk = [];
      const flush = async () => {
        if (!chunk.length) return;
        const { results } = await client.postRecords(chunk.map(({ key, base, deleted, data }) => ({ key, base, deleted, ...(data ? { data } : {}) })));
        const byKey = new Map((results ?? []).map((result) => [result.key, result]));
        for (const item of chunk) settle(item, byKey.get(item.key), found, sent, conflicts);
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
    if (NO_SYNC_STATUSES.has(err.status)) {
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

  async function cycle() {
    lastRunAt = at();
    const found = { received: 0, unreadable: 0, failed: [] };
    const sent = { stored: 0, progress: 0, rejected: [], stuck: false };
    setState("syncing");
    try {
      await download(found);
      if (at() >= fullUntil) await uploadUnlessFull(found, sent);
      succeeded(found, sent);
    } catch (err) {
      failed(err);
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
