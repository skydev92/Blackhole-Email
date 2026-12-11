import { keepFrom, parse, sharedMessageId, sharedNoteId, sortedMail } from "./ai-ids.js";

export const AI_SHARED_SCHEMA = `
  CREATE TABLE IF NOT EXISTS ai_shared_results (
    id TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    mine TEXT,
    was TEXT
  ) WITHOUT ROWID;
  CREATE INDEX IF NOT EXISTS idx_ai_shared_results_was ON ai_shared_results(id) WHERE was IS NOT NULL;
  CREATE TABLE IF NOT EXISTS ai_shared_notes (
    id TEXT PRIMARY KEY,
    payload TEXT NOT NULL
  ) WITHOUT ROWID;
  CREATE TABLE IF NOT EXISTS ai_shared_briefs (
    id TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    waiting INTEGER NOT NULL DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS idx_ai_shared_briefs_waiting ON ai_shared_briefs(waiting) WHERE waiting = 1;
  CREATE TABLE IF NOT EXISTS ai_shared_waits (
    id TEXT PRIMARY KEY,
    since INTEGER NOT NULL
  ) WITHOUT ROWID;
`;

const RESULTS = "ai-result";
const NOTES = "event-note";
const CACHES = [[RESULTS, "ai_shared_results"], ["ai-brief", "ai_shared_briefs"], [NOTES, "ai_shared_notes"]];
const MOST_KEYS = 50;
const WORK_AHEAD_MS = 120_000;
const SLOW_BATCH_MS = 30_000;
const BARREN_WINDOWS = 3;
const HOLD_MS = 3 * 60_000;
const RENEW_MS = 30_000;
const BUSY_MS = 60_000;
const WAIT_MS = 10 * 60_000;
const LOOK_AGAIN_MS = [10_000, 25_000, 45_000];
const PRUNE_EVERY_MS = 10 * 60_000;
const PRUNE_ROWS = 100;
const ROOM_EVERY_MS = 30 * 60_000;
const ROOM_ROWS = 200;
const DAY_MS = 24 * 60 * 60_000;
const BRIEF_WAIT_MS = 90 * DAY_MS;
const BRIEF_NEAR_MS = 60 * 60_000;
const BRIEF_LOOK_MS = 20_000;
const BRIEFS_PER_LOOK = 100;

const withoutId = ({ id: _id, ...entry }) => entry;

const briefOf = ({ sentAt: _at, quickReplies, ...rest }, forMessageId) => ({
  oneLiner: rest.oneLiner,
  urgency: rest.urgency,
  actionItems: rest.actionItems,
  ...(quickReplies ? { quickReplies } : {}),
  forMessageId,
  writtenBy: rest.writtenBy
});

const marksOf = (thread) => ({ labels: thread?.labels ?? [], priority: Boolean(thread?.isPriority), mute: Boolean(thread?.isMuted) });

export function createAiOnce({ store, engine, kickSorting, kickNotes, changed, now = Date.now }) {
  const holds = new Map();
  const asking = new Set();
  let renewTimer = null;
  let workStartedAt = 0;
  let batchMs = null;
  let barren = 0;
  let heldSince = null;
  let seenReceived = 0;
  let waiting = false;
  let lookTimers = [];
  let topUp = null;
  let unflushed = false;
  let lookedAt = 0;
  let prunedAt = 0;
  let roomAt = 0;

  const keyOf = (kind, id) => `${kind}\0${id}`;
  const isHeld = (kind, id) => (holds.get(keyOf(kind, id)) ?? 0) > now();

  function rowsOf(table, ids) {
    const found = new Map();
    for (let from = 0; from < ids.length; from += 200) {
      const chunk = ids.slice(from, from + 200);
      const rows = store.db.prepare(`SELECT id, payload FROM ${table} WHERE id IN (${chunk.map(() => "?").join(",")})`).all(...chunk);
      for (const row of rows) {
        const value = parse(row.payload);
        if (value) found.set(row.id, value);
      }
    }
    return found;
  }

  async function negotiate(kind, ids) {
    const sync = engine();
    if (!sync) return { go: "alone" };
    const gate = sync.aiGate();
    if (gate.go !== "reserve") {
      if (gate.probe) void sync.reserve(ids.slice(0, MOST_KEYS).map((id) => sync.recordKey(kind, id))).catch(() => void 0);
      return gate;
    }
    const deal = { go: "reserve", granted: new Set(), done: new Set(), busy: new Set() };
    try {
      const byKey = new Map(ids.map((id) => [sync.recordKey(kind, id), id]));
      const keys = [...byKey.keys()];
      for (let from = 0; from < keys.length; from += MOST_KEYS) {
        const answer = await sync.reserve(keys.slice(from, from + MOST_KEYS));
        for (const name of ["granted", "done", "busy"]) for (const key of answer[name] ?? []) deal[name].add(byKey.get(key));
      }
    } catch {
      const after = sync.aiGate();
      return after.go === "reserve" ? { go: "alone" } : after;
    }
    settleWaits(kind, deal.granted);
    for (const id of deal.granted) holds.set(keyOf(kind, id), now() + HOLD_MS);
    for (const id of ids) {
      if (deal.granted.has(id) || waitsStill(kind, id)) continue;
      holds.set(keyOf(kind, id), now() + HOLD_MS);
      deal.done.delete(id);
      deal.busy.delete(id);
    }
    if (deal.done.size) sync.nudge();
    return deal;
  }

  function waitsStill(kind, id) {
    const key = keyOf(kind, id);
    store.db.prepare("INSERT OR IGNORE INTO ai_shared_waits (id, since) VALUES (?, ?)").run(key, heldSince ?? now());
    return Math.abs(now() - store.db.prepare("SELECT since FROM ai_shared_waits WHERE id = ?").get(key).since) < WAIT_MS;
  }

  function settleWaits(kind, ids) {
    const settle = store.db.prepare("DELETE FROM ai_shared_waits WHERE id = ?");
    for (const id of ids) settle.run(keyOf(kind, id));
  }

  function startAsking(kind, ids) {
    stopAsking(kind);
    for (const id of ids) if (id && isHeld(kind, id)) asking.add(keyOf(kind, id));
    if (!asking.size || renewTimer) return;
    renewTimer = setInterval(renew, RENEW_MS);
    renewTimer.unref?.();
  }

  function stopAsking(kind) {
    for (const key of [...asking]) if (key.startsWith(`${kind}\0`)) asking.delete(key);
    if (asking.size) return;
    clearInterval(renewTimer);
    renewTimer = null;
  }

  function renew() {
    const sync = engine();
    const ending = [...asking].filter((key) => holds.has(key) && holds.get(key) - now() < BUSY_MS).slice(0, MOST_KEYS);
    if (!sync || !ending.length || sync.aiGate().go !== "reserve") return;
    const byKey = new Map(ending.map((key) => [sync.recordKey(...key.split("\0")), key]));
    sync.reserve([...byKey.keys()]).then(({ granted }) => {
      for (const key of granted ?? []) if (asking.has(byKey.get(key))) holds.set(byKey.get(key), now() + HOLD_MS);
    }, () => void 0);
  }

  function countAdopted({ threads }) {
    const sorted = threads.filter((thread) => !thread.aiTriage.skipped).length;
    if (sorted) engine()?.addAiFromOthers(sorted);
    return threads.length;
  }

  function adopt(items) {
    const rows = rowsOf("ai_shared_results", items.map((item) => item.id));
    const found = items.filter((item) => rows.has(item.id));
    if (!found.length) return [];
    countAdopted(store.adoptSharedAiResults(found.map((item) => ({ threadId: item.thread.id, messageId: item.message.id, result: rows.get(item.id) }))));
    for (const item of found) holds.delete(keyOf(RESULTS, item.id));
    settleWaits(RESULTS, found.map((item) => item.id));
    return found;
  }

  function itemsOf(entries) {
    const accounts = store.accountsById();
    return entries.map((entry) => ({ ...entry, id: sharedMessageId(accounts.get(entry.thread.accountId), entry.message) }));
  }

  const windowOf = (size) => Math.min(MOST_KEYS, size * Math.max(1, Math.floor(WORK_AHEAD_MS / Math.max(1, batchMs ?? WORK_AHEAD_MS))));

  function reserveAhead(take, size, ahead) {
    if (topUp || batchMs === null || batchMs > SLOW_BATCH_MS || !engine()) return;
    const window = windowOf(size);
    const held = [...holds].filter(([key, until]) => key.startsWith(`${RESULTS}\0`) && until > now()).length;
    if (held - ahead >= window / 3) return;
    topUp = (async () => {
      const ids = itemsOf(take(window)).filter((item) => item.id && !isHeld(RESULTS, item.id)).map((item) => item.id).slice(0, MOST_KEYS);
      if (ids.length) await negotiate(RESULTS, ids);
    })()
      .catch(() => void 0)
      .finally(() => {
        topUp = null;
      });
  }

  async function arrangeEmails(batch, { take, size }) {
    if (!engine()) return { mine: batch, progress: 0 };
    const items = new Map();
    const loose = [];
    for (const item of itemsOf(batch)) item.id ? items.set(item.id, item) : loose.push(item);
    const isFree = (id) => !isHeld(RESULTS, id);
    if (topUp && [...items.keys()].some(isFree)) await topUp;
    let progress = 0;
    const adoptFrom = (list) => {
      for (const { id } of adopt(list)) {
        items.delete(id);
        progress++;
      }
    };
    adoptFrom([...items.values()]);
    let deal = null;
    let deferred = 0;
    if ([...items.keys()].some(isFree)) {
      const more = new Map(itemsOf(take(barren ? MOST_KEYS : windowOf(size))).filter((item) => item.id && !items.has(item.id)).map((item) => [item.id, item]));
      for (const { id } of adopt([...more.values()])) progress += Number(more.delete(id));
      const all = new Map([...items, ...more]);
      const ids = [...all.keys()].filter(isFree).slice(0, MOST_KEYS);
      deal = await negotiate(RESULTS, ids);
      if (deal.go === "reserve") {
        const later = ids.filter(isFree);
        for (const id of later) items.delete(id);
        store.deferAiSorting(later.map((id) => all.get(id).thread.id), now() + BUSY_MS);
        deferred = later.length;
        barren = later.length < ids.length ? 0 : barren + 1;
      }
    }
    const ready = [...items.values()].filter((item) => deal?.go === "alone" || isHeld(RESULTS, item.id));
    const mine = [...ready, ...loose].map(withoutId);
    if (!mine.length) {
      if (deferred) lookSoon();
      if (deal?.go !== "wait" && barren < BARREN_WINDOWS) return { mine, progress: progress + deferred, deferred };
      barren = 0;
      if (deal.go === "wait") {
        waiting = true;
        heldSince ??= now();
      }
      return { mine, progress, wait: deal.ms ?? BUSY_MS };
    }
    heldSince = null;
    workStartedAt = now();
    startAsking(RESULTS, ready.map((item) => item.id));
    reserveAhead(take, size, ready.length);
    return { mine, progress: progress + deferred, deferred };
  }

  const marksBefore = (batch) => engine() && new Map(batch.map(({ thread }) => [thread.id, marksOf(store.getThreadById(thread.id))]));

  function recordEmails(entries) {
    if (!engine()) return;
    stopAsking(RESULTS);
    if (!entries.length) return;
    if (workStartedAt) batchMs = now() - workStartedAt;
    const keep = store.db.prepare(
      `INSERT INTO ai_shared_results (id, payload, mine) VALUES (?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET mine = excluded.mine, was = CASE WHEN payload <> excluded.payload THEN excluded.mine ELSE was END`
    );
    const accounts = store.accountsById();
    store.inTransaction(() => {
      for (const { thread, message, result, had } of entries) {
        const id = sharedMessageId(accounts.get(thread.accountId), message);
        if (!id) continue;
        const shared = { ...result, at: message.sentAt };
        const added = { labels: result.rules.map((rule) => rule.name).filter((name) => had && !had.labels.includes(name)), priority: result.priority && had?.priority === false, mute: result.mute && had?.mute === false };
        keep.run(id, JSON.stringify(shared), JSON.stringify({ ...shared, added }));
        holds.delete(keyOf(RESULTS, id));
        settleWaits(RESULTS, [id]);
      }
    });
    unflushed = true;
  }

  function flushNow() {
    if (!unflushed) return;
    unflushed = false;
    engine()?.nudge();
  }

  function lookSoon() {
    if (lookTimers.length || !engine()) return;
    lookTimers = LOOK_AGAIN_MS.map((ms) => {
      const timer = setTimeout(() => {
        lookTimers = lookTimers.filter((one) => one !== timer);
        engine()?.nudge();
      }, ms);
      timer.unref?.();
      return timer;
    });
  }

  function giveBack(kind) {
    const sync = engine();
    stopAsking(kind);
    const mine = [...holds].filter(([key, until]) => key.startsWith(`${kind}\0`) && until > now()).map(([key]) => key.split("\0"));
    for (const key of [...holds.keys()]) if (key.startsWith(`${kind}\0`)) holds.delete(key);
    if (!sync || !mine.length) return;
    const keys = mine.map(([held, id]) => sync.recordKey(held, id));
    for (let from = 0; from < keys.length; from += MOST_KEYS) void sync.release(keys.slice(from, from + MOST_KEYS)).catch(() => void 0);
  }

  async function arrangeNotes(batch) {
    if (!engine() || !batch.length) return { mine: batch, shared: [], later: [] };
    const items = batch.map((item) => ({ item, id: sharedNoteId(store.db, item.event) }));
    const notes = rowsOf("ai_shared_notes", items.map(({ id }) => id));
    const shared = items.filter(({ id }) => notes.has(id)).map(({ item, id }) => ({ item, note: notes.get(id) }));
    const pending = items.filter(({ id }) => !notes.has(id));
    const free = [...new Set(pending.map(({ id }) => id))].filter((id) => !isHeld(NOTES, id));
    const deal = free.length ? await negotiate(NOTES, free) : null;
    const ready = pending.filter(({ id }) => deal?.go === "alone" || isHeld(NOTES, id));
    const later = pending.filter((one) => !ready.includes(one)).map(({ item }) => item);
    startAsking(NOTES, ready.map(({ id }) => id));
    if (ready.length || deal?.go !== "wait") {
      if (later.length) lookSoon();
      return { mine: ready.map(({ item }) => item), shared, later };
    }
    waiting = true;
    return { mine: [], shared, later, wait: deal.ms };
  }

  function recordNotes(notes) {
    if (!engine() || !notes.length) return;
    const keep = store.db.prepare("INSERT OR IGNORE INTO ai_shared_notes (id, payload) VALUES (?, ?)");
    store.inTransaction(() => {
      for (const { event, text, writtenBy } of notes) {
        const id = sharedNoteId(store.db, event);
        keep.run(id, JSON.stringify({ text, writtenBy, at: event.endAt }));
        holds.delete(keyOf(NOTES, id));
        settleWaits(NOTES, [id]);
      }
    });
    unflushed = true;
  }

  function reconcile() {
    const rows = store.db.prepare("SELECT id, payload, was FROM ai_shared_results WHERE was IS NOT NULL").all();
    if (!rows.length) return;
    const threadOf = new Map(sortedMail(store.db).map((row) => [row.id, row.threadId]));
    const settle = store.db.prepare("UPDATE ai_shared_results SET was = NULL WHERE id = ?");
    store.inTransaction(() => {
      for (const row of rows) {
        const [from, to] = [parse(row.was), parse(row.payload)];
        if (threadOf.has(row.id) && from && to) store.reapplySharedAiResult({ threadId: threadOf.get(row.id), from, to });
        settle.run(row.id);
      }
    });
  }

  function prune(sync) {
    if (Math.abs(now() - prunedAt) < PRUNE_EVERY_MS && !sync.needsRoom()) return;
    prunedAt = now();
    const oldest = (table, where) => `DELETE FROM ${table} WHERE id IN (SELECT c.id FROM ${table} c WHERE ${where} ORDER BY json_extract(payload, '$.at') LIMIT ?)`;
    for (const [, table] of CACHES) store.db.prepare(oldest(table, "json_extract(payload, '$.at') < ?")).run(keepFrom(now()), PRUNE_ROWS);
    store.db.prepare("DELETE FROM ai_shared_waits WHERE since < ?").run(now() - DAY_MS);
    if (!sync.needsRoom() || Math.abs(now() - roomAt) < ROOM_EVERY_MS) return;
    roomAt = now();
    let left = Math.min(ROOM_ROWS, sync.needsRoom());
    for (const [kind, table] of CACHES) {
      if (left > 0) left -= Number(store.db.prepare(oldest(table, "EXISTS (SELECT 1 FROM sync_records s WHERE s.kind = ? AND s.id = c.id AND s.deleted = 0)")).run(kind, left).changes);
    }
    sync.nudge();
  }

  function afterSync() {
    const sync = engine();
    if (!sync) return;
    try {
      prune(sync);
      const { received } = sync.status();
      const arrived = received !== seenReceived;
      seenReceived = received;
      const recovered = waiting && sync.aiGate().go !== "wait";
      if (!arrived && !recovered) return;
      waiting = false;
      reconcile();
      if (countAdopted(store.adoptQueuedSharedAiResults()) + adoptBriefs(true)) changed?.();
    } catch (err) {
      console.warn(`[ai once] couldn't use the results that arrived: ${err?.message ?? err}`);
    }
    kickSorting?.();
    kickNotes?.();
  }

  function briefKey(thread) {
    const latest = thread.messages.at(-1);
    const id = latest && sharedMessageId(store.accountsById().get(thread.accountId), latest);
    return id ? { id, latest } : null;
  }

  function sharedBrief(thread) {
    try {
      const key = engine() && briefKey(thread);
      const fields = key && rowsOf("ai_shared_briefs", [key.id]).get(key.id);
      return fields ? briefOf(fields, key.latest.id) : null;
    } catch (err) {
      console.warn(`[ai once] couldn't look for a brief from the other devices: ${err?.message ?? err}`);
      return null;
    }
  }

  function recordBrief(thread, brief, fresh = false) {
    try {
      const key = engine() && briefKey(thread);
      if (!key || key.latest.id !== brief.forMessageId) return brief;
      const { forMessageId: _for, ...fields } = brief;
      const at = new Date(now()).toISOString();
      const onConflict = fresh ? "UPDATE SET payload = excluded.payload, waiting = 0" : "NOTHING";
      store.db
        .prepare(`INSERT INTO ai_shared_briefs (id, payload) VALUES (?, ?) ON CONFLICT (id) DO ${onConflict}`)
        .run(key.id, JSON.stringify({ ...fields, sentAt: key.latest.sentAt, at, ...(fresh ? { fresh: at } : {}) }));
      engine().nudge();
      return sharedBrief(thread) ?? brief;
    } catch (err) {
      console.warn(`[ai once] couldn't keep the brief for the other devices: ${err?.message ?? err}`);
      return brief;
    }
  }

  function adoptBriefs(arrived) {
    if (!engine() || (!arrived && now() - lookedAt < BRIEF_LOOK_MS)) return 0;
    const rows = store.db.prepare("SELECT id, payload FROM ai_shared_briefs WHERE waiting = 1 ORDER BY rowid DESC LIMIT ?").all(BRIEFS_PER_LOOK);
    if (!rows.length) return 0;
    lookedAt = now();
    const byEmail = new Map([...store.accountsById().values()].map((account) => [account.email?.trim().toLowerCase(), account]));
    const near = store.db.prepare(
      `SELECT id AS threadId, json_extract(payload, '$.messages[#-1].id') AS id, json_extract(payload, '$.messages[#-1].rfcMessageId') AS rfcMessageId,
          json_extract(payload, '$.messages[#-1].senderEmail') AS senderEmail, json_extract(payload, '$.messages[#-1].sentAt') AS sentAt
        FROM threads WHERE account_id = ? AND last_message_at BETWEEN ? AND ? AND json_valid(payload)`
    );
    const settle = store.db.prepare("UPDATE ai_shared_briefs SET waiting = 0 WHERE id = ?");
    let applied = 0;
    store.inTransaction(() => {
      for (const row of rows) {
        const fields = parse(row.payload);
        const sentAt = Date.parse(fields?.sentAt ?? "");
        if (!Number.isFinite(sentAt) || sentAt < now() - BRIEF_WAIT_MS) {
          settle.run(row.id);
          continue;
        }
        const account = byEmail.get(row.id.slice(0, row.id.indexOf("|")));
        if (!account) continue;
        const span = [account.id, new Date(sentAt - BRIEF_NEAR_MS).toISOString(), new Date(sentAt + BRIEF_NEAR_MS).toISOString()];
        const latest = near.all(...span).find((one) => sharedMessageId(account, one) === row.id);
        const thread = latest && store.getThreadById(latest.threadId);
        if (!thread) continue;
        settle.run(row.id);
        const brief = briefOf(fields, thread.messages.at(-1).id);
        if (JSON.stringify(thread.aiBrief) === JSON.stringify(brief)) continue;
        store.saveThreadAiBrief(thread.id, brief);
        applied++;
      }
    });
    return applied;
  }

  function adoptShared(arrived = false) {
    if (!engine()) return;
    try {
      const results = store.getSettings().aiSorting ? 0 : countAdopted(store.adoptQueuedSharedAiResults());
      if (results + adoptBriefs(arrived)) changed?.();
    } catch (err) {
      console.warn(`[ai once] couldn't use the results that arrived: ${err?.message ?? err}`);
    }
  }

  return {
    arrangeEmails,
    arrangeNotes,
    marksBefore,
    recordEmails,
    recordNotes,
    giveBackEmails() {
      giveBack(RESULTS);
      flushNow();
    },
    giveBackNotes() {
      giveBack(NOTES);
      flushNow();
    },
    afterSync,
    adoptShared,
    sharedBrief,
    recordBrief,
    note(event) {
      const id = engine() && sharedNoteId(store.db, event);
      return id ? (rowsOf("ai_shared_notes", [id]).get(id) ?? null) : null;
    }
  };
}
