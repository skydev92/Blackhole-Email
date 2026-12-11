export const AI_SHARED_SCHEMA = `
  CREATE TABLE IF NOT EXISTS ai_shared_results (
    id TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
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
`;

const RESULTS = "ai-result";
const NOTES = "event-note";
const MOST_KEYS = 50;
const WINDOW_BATCHES = 8;
const FIRST_ANSWER_MS = 8_000;
const HOLD_MS = 3 * 60_000;
const BUSY_MS = 60_000;
const ALONE_MS = 60_000;
const FLUSH_MS = 30_000;
const LOOK_AGAIN_MS = [15_000, 30_000];
const DAY_MS = 24 * 60 * 60_000;
const BRIEF_WAIT_MS = 90 * DAY_MS;
const BRIEF_NEAR_MS = 60 * 60_000;
const BRIEF_LOOK_MS = 20_000;
const BRIEFS_PER_LOOK = 100;
const PROVIDER_MESSAGE = /^(gm|ms)-msg-/;

export function sharedMessageId(account, message) {
  const email = account?.email?.trim().toLowerCase();
  if (!email || !message) return null;
  if (PROVIDER_MESSAGE.test(message.id ?? "")) return `${email}|${message.id}`;
  return message.rfcMessageId ? `${email}|${message.rfcMessageId}` : null;
}

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const withoutId = ({ id: _id, ...entry }) => entry;

const briefOf = ({ sentAt: _at, quickReplies, ...rest }, forMessageId) => ({
  oneLiner: rest.oneLiner,
  urgency: rest.urgency,
  actionItems: rest.actionItems,
  ...(quickReplies ? { quickReplies } : {}),
  forMessageId,
  writtenBy: rest.writtenBy
});

export function createAiOnce({ store, engine, kickSorting, kickNotes, changed, now = Date.now }) {
  const holds = new Map();
  const resting = new Map();
  let aloneUntil = 0;
  let flushTimer = null;
  let flushedAt = 0;
  let seenReceived = 0;
  let waiting = false;
  let lookTimers = [];
  let topUp = null;
  let unflushed = false;
  let lookedAt = 0;

  const keyOf = (kind, id) => `${kind}\0${id}`;
  const isHeld = (kind, id) => (holds.get(keyOf(kind, id)) ?? 0) > now();
  const isResting = (kind, id) => (resting.get(keyOf(kind, id)) ?? 0) > now();
  const isFree = (kind, id) => !isHeld(kind, id) && !isResting(kind, id);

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
    let gate = sync.aiGate();
    if (gate.go === "unknown") {
      await sync.firstAnswer(FIRST_ANSWER_MS);
      gate = sync.aiGate();
      if (gate.go === "unknown") return { go: "alone" };
    }
    if (gate.go !== "reserve") return gate;
    if (now() < aloneUntil) return { go: "alone" };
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
      if (after.go !== "reserve") return after;
      aloneUntil = now() + ALONE_MS;
      return { go: "alone" };
    }
    for (const id of deal.granted) holds.set(keyOf(kind, id), now() + HOLD_MS);
    for (const id of deal.busy) resting.set(keyOf(kind, id), now() + BUSY_MS);
    return deal;
  }

  async function fetchDone(ids, stillMissing) {
    const sync = engine();
    for (let round = 0; round < 2 && sync && stillMissing().length; round++) await sync.run();
    return stillMissing();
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
    return found;
  }

  function itemsOf(entries) {
    const accounts = store.accountsById();
    return entries.map((entry) => ({ ...entry, id: sharedMessageId(accounts.get(entry.thread.accountId), entry.message) }));
  }

  function reserveAhead(take, size, ahead) {
    const window = Math.min(MOST_KEYS, WINDOW_BATCHES * size);
    const held = [...holds].filter(([key, until]) => key.startsWith(`${RESULTS}\0`) && until > now()).length;
    if (topUp || held - ahead >= window / 2 || !engine()) return;
    topUp = (async () => {
      const ids = itemsOf(take(window)).filter((item) => item.id && isFree(RESULTS, item.id)).map((item) => item.id).slice(0, MOST_KEYS);
      if (ids.length) await negotiate(RESULTS, ids);
    })()
      .catch(() => void 0)
      .finally(() => {
        topUp = null;
      });
  }

  async function arrangeEmails(batch, { take, size }) {
    if (!engine()) return { mine: batch, progress: 0 };
    const items = itemsOf(batch);
    if (topUp && items.some((item) => item.id && isFree(RESULTS, item.id))) await topUp;
    const loose = items.filter((item) => !item.id);
    const adopted = new Set();
    const adoptFrom = (list) => {
      for (const item of adopt(list.filter((one) => one.id && !adopted.has(one.id)))) adopted.add(item.id);
    };
    adoptFrom(items);
    const unsettled = () => items.filter((item) => item.id && !adopted.has(item.id));
    const later = new Set();
    if (unsettled().some((item) => isFree(RESULTS, item.id))) {
      const windowItems = itemsOf(take(Math.min(MOST_KEYS, WINDOW_BATCHES * size)));
      adoptFrom(windowItems);
      const byId = new Map([...items, ...windowItems].filter((item) => item.id && !adopted.has(item.id)).map((item) => [item.id, item]));
      const ids = [...byId.keys()].filter((id) => isFree(RESULTS, id)).slice(0, MOST_KEYS);
      const deal = await negotiate(RESULTS, ids);
      if (deal.go === "wait") {
        waiting = true;
        return { mine: [], progress: adopted.size, wait: deal.ms };
      }
      if (deal.go === "alone") return { mine: [...unsettled(), ...loose].map(withoutId), progress: adopted.size };
      const unfetched = () => {
        adoptFrom([...deal.done].filter((id) => byId.has(id)).map((id) => byId.get(id)));
        return [...deal.done].filter((id) => !adopted.has(id));
      };
      if (deal.done.size) for (const id of await fetchDone([...deal.done], unfetched)) deal.busy.add(id);
      for (const id of deal.busy) if (byId.has(id)) later.add(byId.get(id));
      for (const item of unsettled()) if (!isHeld(RESULTS, item.id)) later.add(item);
      if (later.size) {
        lookSoon();
        store.deferAiSorting([...later].map((item) => item.thread.id), now() + BUSY_MS);
        for (const item of later) resting.set(keyOf(RESULTS, item.id), now() + BUSY_MS);
      }
    }
    const mine = [...unsettled().filter((item) => isHeld(RESULTS, item.id) && !later.has(item)), ...loose].map(withoutId);
    if (mine.length) reserveAhead(take, size, mine.length);
    return { mine, progress: adopted.size + later.size, deferred: later.size };
  }

  function recordEmails(entries) {
    if (!engine() || !entries.length) return;
    const keep = store.db.prepare(
      `INSERT INTO ai_shared_results (id, payload) VALUES (?, ?)
         ON CONFLICT (id) DO UPDATE SET was = CASE WHEN payload <> excluded.payload THEN excluded.payload ELSE was END`
    );
    const accounts = store.accountsById();
    store.inTransaction(() => {
      for (const { thread, message, result } of entries) {
        const id = sharedMessageId(accounts.get(thread.accountId), message);
        if (!id) continue;
        keep.run(id, JSON.stringify(result));
        holds.delete(keyOf(RESULTS, id));
      }
    });
    flushSoon();
  }

  function flushSoon() {
    if (!engine()) return;
    unflushed = true;
    if (flushTimer) return;
    flushTimer = setTimeout(() => {
      flushTimer = null;
      flushedAt = now();
      unflushed = false;
      engine()?.nudge();
    }, Math.max(0, flushedAt + FLUSH_MS - now()));
    flushTimer.unref?.();
  }

  function flushNow() {
    if (!unflushed) return;
    clearTimeout(flushTimer);
    flushTimer = null;
    flushedAt = now();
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
    const mine = [...holds].filter(([key, until]) => key.startsWith(`${kind}\0`) && until > now()).map(([key]) => key.split("\0"));
    for (const key of [...holds.keys()]) if (key.startsWith(`${kind}\0`)) holds.delete(key);
    if (!sync || !mine.length) return;
    const keys = mine.map(([held, id]) => sync.recordKey(held, id));
    for (let from = 0; from < keys.length; from += MOST_KEYS) void sync.release(keys.slice(from, from + MOST_KEYS)).catch(() => void 0);
  }

  async function arrangeNotes(batch) {
    if (!engine() || !batch.length) return { mine: batch, shared: [], later: [] };
    const ready = (bases) => rowsOf("ai_shared_notes", bases);
    const known = ready(batch.map((item) => item.basis));
    const shared = batch.filter((item) => known.has(item.basis)).map((item) => ({ item, note: known.get(item.basis) }));
    const pending = batch.filter((item) => !known.has(item.basis));
    if (!pending.length) return { mine: [], shared, later: [] };
    const deal = await negotiate(NOTES, [...new Set(pending.map((item) => item.basis))].filter((basis) => !isResting(NOTES, basis)));
    if (deal.go === "wait") {
      waiting = true;
      return { mine: [], shared, later: pending, wait: deal.ms };
    }
    if (deal.go === "alone") return { mine: pending, shared, later: [] };
    const missing = () => [...deal.done].filter((basis) => !ready([basis]).has(basis));
    if (deal.done.size) await fetchDone([...deal.done], missing);
    const filled = ready([...deal.done]);
    const mine = [];
    const later = [];
    for (const item of pending) {
      if (filled.has(item.basis)) shared.push({ item, note: filled.get(item.basis) });
      else if (isHeld(NOTES, item.basis)) mine.push(item);
      else later.push(item);
    }
    if (later.length) lookSoon();
    return { mine, shared, later };
  }

  function recordNotes(notes) {
    if (!engine() || !notes.length) return;
    const keep = store.db.prepare("INSERT OR IGNORE INTO ai_shared_notes (id, payload) VALUES (?, ?)");
    store.inTransaction(() => {
      for (const { basis, text, writtenBy } of notes) {
        keep.run(basis, JSON.stringify({ text, writtenBy }));
        holds.delete(keyOf(NOTES, basis));
      }
    });
    flushSoon();
  }

  function reconcile() {
    const rows = store.db.prepare("SELECT id, payload, was FROM ai_shared_results WHERE was IS NOT NULL").all();
    if (!rows.length) return;
    const parts = new Map(rows.map((row) => [row.id.slice(row.id.indexOf("|") + 1), row]));
    const threadOf = new Map();
    const provider = [...parts.keys()].filter((part) => PROVIDER_MESSAGE.test(part));
    const rfc = [...parts.keys()].filter((part) => !PROVIDER_MESSAGE.test(part));
    const marks = (list) => list.map(() => "?").join(",");
    for (let from = 0; from < provider.length; from += 200) {
      const chunk = provider.slice(from, from + 200);
      for (const row of store.db.prepare(`SELECT id, json_extract(payload, '$.aiTriage.messageId') AS message FROM threads WHERE message IN (${marks(chunk)})`).all(...chunk)) threadOf.set(row.message, row.id);
    }
    for (let from = 0; from < rfc.length; from += 200) {
      const chunk = rfc.slice(from, from + 200);
      for (const row of store.db.prepare(
        `SELECT t.id, json_extract(m.value, '$.rfcMessageId') AS rfc FROM threads t, json_each(t.payload, '$.messages') m
           WHERE rfc IN (${marks(chunk)}) AND json_extract(t.payload, '$.aiTriage.messageId') = json_extract(m.value, '$.id')`
      ).all(...chunk)) threadOf.set(row.rfc, row.id);
    }
    store.inTransaction(() => {
      for (const [part, row] of parts) {
        const [from, to] = [parse(row.was), parse(row.payload)];
        if (threadOf.has(part) && from && to) store.reapplySharedAiResult({ threadId: threadOf.get(part), from, to });
        store.db.prepare("UPDATE ai_shared_results SET was = NULL WHERE id = ?").run(row.id);
      }
    });
  }

  function afterSync() {
    const sync = engine();
    if (!sync) return;
    try {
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

  function recordBrief(thread, brief) {
    try {
      const key = engine() && briefKey(thread);
      if (!key || key.latest.id !== brief.forMessageId) return brief;
      const { forMessageId: _for, ...fields } = brief;
      store.db.prepare("INSERT INTO ai_shared_briefs (id, payload) VALUES (?, ?) ON CONFLICT (id) DO NOTHING").run(key.id, JSON.stringify({ ...fields, sentAt: key.latest.sentAt }));
      flushSoon();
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
      `SELECT id FROM threads WHERE account_id = ? AND last_message_at BETWEEN ? AND ?
         AND CASE WHEN json_valid(payload) THEN json_extract(payload, '$.messages[#-1].id') = ? OR json_extract(payload, '$.messages[#-1].rfcMessageId') = ? END`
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
        const part = row.id.slice(row.id.indexOf("|") + 1);
        const thread = near.all(...span, part, part).map((one) => store.getThreadById(one.id)).find((one) => one && sharedMessageId(account, one.messages.at(-1)) === row.id);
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
    note: (basis) => (engine() ? (rowsOf("ai_shared_notes", [basis]).get(basis) ?? null) : null)
  };
}
