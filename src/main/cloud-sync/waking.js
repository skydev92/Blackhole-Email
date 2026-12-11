import { STATE_META } from "../cloud-backup/snapshot.js";
import { clearedByItself, clocksMarked, clocksOf, markClock } from "./clock.js";
import { KIND, conversationId, stateOf, threadOf } from "./kinds/conversation.js";
import { parse } from "./payload-kind.js";
import { fieldsHash } from "./record.js";
import { createTracker } from "./tracker.js";

const WAIT_MS = 10 * 60_000;
const SLEPT_MS = 60_000;
const SERVER_HAS_SYNC = "server_has_sync";

const watches = new WeakMap();

const watchFrom = (db, since) => {
  const watch = { since, downloadBegan: 0, asked: since };
  watches.set(db, watch);
  return watch;
};

export const waitForDownload = (db) => void watchFrom(db, Date.now());

export function downloaded(db, began) {
  const watch = watches.get(db) ?? watchFrom(db, began);
  if (began >= watch.since) watch.downloadBegan = began;
}

function watchOf(db) {
  const now = Date.now();
  let watch = watches.get(db);
  if (!watch || now - watch.asked > SLEPT_MS) watch = watchFrom(db, now);
  watch.asked = now;
  return watch;
}

const backupState = (db) => parse(db.prepare("SELECT value FROM meta WHERE key = ?").get(STATE_META)?.value ?? null);

function syncs(state, tracker) {
  return Boolean(state?.enabled && state.lastVersion) && !(tracker.installed() && tracker.meta.get(SERVER_HAS_SYNC) === "0");
}

export function wakingOf(db) {
  const now = Date.now();
  const tracker = createTracker({ db });
  const tracked = tracker.installed();
  const state = backupState(db);
  const signedOut = state?.lastErrorStatus === 401;
  const watch = syncs(state, tracker) ? watchOf(db) : null;
  const known = new Date(watch ? watch.downloadBegan : now).toISOString();
  const alone = watch !== null && now - Math.max(watch.since, watch.downloadBegan) >= WAIT_MS;
  const clockOf = (id, field) => (tracked ? clocksOf(db, KIND, id).find((row) => row.field === field) : undefined);
  const setHere = (clock, value) => clock?.hash !== fieldsHash(value) || clock.mark === null;

  return {
    mayWake: (thread, field) => thread[field] <= known || alone || (signedOut && setHere(clockOf(conversationId(db, thread), field), thread[field])),
    wakeEverywhere(thread, field) {
      const id = conversationId(db, thread);
      const clock = clockOf(id, field);
      if (clock?.hash !== fieldsHash(thread[field])) return true;
      const everywhere = thread[field] <= known || clock.mark === null;
      if (everywhere) clearedByItself(db, KIND, id, clock);
      else markClock(db, KIND, id, clock, "woken");
      return everywhere;
    },
    nowTellable() {
      if (!tracked) return [];
      return clocksMarked(db, KIND, "woken").flatMap(({ id, field, value }) => {
        const thread = value <= known ? parse(threadOf(db, id)?.payload ?? null) : null;
        if (!thread || stateOf(thread)[field] !== null) return [];
        clearedByItself(db, KIND, id, clockOf(id, field));
        tracker.touch(KIND, id);
        if (thread.mailbox !== "inbox") return [];
        return field === "snoozedUntil"
          ? [{ thread: { ...thread, mailbox: "snoozed" }, patch: { mailbox: "inbox", isUnread: thread.isUnread } }]
          : [{ thread, patch: { mailbox: "inbox", isUnread: thread.isUnread, isPinned: thread.isPinned } }];
      });
    }
  };
}
