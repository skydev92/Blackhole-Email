/**
 * Time-zone arithmetic for agents. Instants are epoch milliseconds; zones are IANA names. The app
 * stores all-day events from local midnight to 23:59 local in the computer's own zone, so all-day
 * dates are read and written in `systemZone()`.
 */

export function systemZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function isZone(name) {
  if (typeof name !== "string" || !name) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: name });
    return true;
  } catch {
    return false;
  }
}

const partsCache = new Map();
function formatter(zone) {
  let f = partsCache.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short"
    });
    partsCache.set(zone, f);
  }
  return f;
}

const WEEKDAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** The wall clock in `zone` at instant `ms`. */
export function wallClock(ms, zone) {
  const parts = Object.fromEntries(formatter(zone).formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: WEEKDAYS[parts.weekday]
  };
}

export function offsetMinutes(ms, zone) {
  const w = wallClock(ms, zone);
  const asUtc = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second);
  return Math.round((asUtc - Math.floor(ms / 1e3) * 1e3) / 6e4);
}

/**
 * The instant a wall-clock time in `zone` names. A time skipped by a spring-forward change moves
 * forward by the gap; a time repeated in autumn takes its first (daylight) reading.
 */
export function wallToInstant({ year, month, day, hour = 0, minute = 0, second = 0 }, zone) {
  const guess = Date.UTC(year, month - 1, day, hour, minute, second);
  const before = guess - offsetMinutes(guess - 864e5, zone) * 6e4;
  const after = guess - offsetMinutes(guess + 864e5, zone) * 6e4;
  const want = { year, month, day, hour, minute };
  const matching = [before, after].filter((t) => sameWall(t, zone, want));
  return matching.length ? Math.min(...matching) : before;
}

function sameWall(ms, zone, want) {
  const w = wallClock(ms, zone);
  return w.year === want.year && w.month === want.month && w.day === want.day && w.hour === want.hour && w.minute === want.minute;
}

const pad = (n, width = 2) => String(n).padStart(width, "0");

/** `2026-03-08T09:00:00-05:00`: the instant written in `zone`'s offset. */
export function isoInZone(ms, zone) {
  if (!Number.isFinite(ms)) return null;
  const w = wallClock(ms, zone);
  const off = offsetMinutes(ms, zone);
  const sign = off < 0 ? "-" : "+";
  const abs = Math.abs(off);
  return `${w.year}-${pad(w.month)}-${pad(w.day)}T${pad(w.hour)}:${pad(w.minute)}:${pad(w.second)}${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

export function dateInZone(ms, zone) {
  const w = wallClock(ms, zone);
  return `${w.year}-${pad(w.month)}-${pad(w.day)}`;
}

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATE_TIME = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/i;

export function parseDate(text) {
  const m = DATE_ONLY.exec(text ?? "");
  if (!m) return null;
  const parts = { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  const check = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  return check.getUTCMonth() === parts.month - 1 && check.getUTCDate() === parts.day ? parts : null;
}

/**
 * Reads an instant: ISO 8601 with an offset or Z, or a local date-time without one, read in
 * `zone`. Returns epoch milliseconds, or null for text that isn't one or names a day or time that
 * doesn't exist, such as month 13 or 99:99.
 */
export function parseInstant(text, zone) {
  if (typeof text !== "string") return null;
  const m = DATE_TIME.exec(text);
  if (m) {
    const date = parseDate(m[1]);
    const [hour, minute, second] = [Number(m[2]), Number(m[3]), Number(m[4] ?? 0)];
    if (!date || hour > 23 || minute > 59 || second > 59) return null;
    if (!m[5]) return wallToInstant({ ...date, hour, minute, second }, zone);
  } else if (DATE_ONLY.test(text)) {
    const d = parseDate(text);
    return d ? wallToInstant(d, zone) : null;
  }
  const ms = Date.parse(text);
  return Number.isFinite(ms) ? ms : null;
}

export function addDays({ year, month, day }, days) {
  const d = new Date(Date.UTC(year, month - 1, day + days));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

export function formatDate({ year, month, day }) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** All-day event times the way the app stores them: first day's local midnight to 23:59 on the last. */
export function allDayStored(startDate, endDateExclusive, zone = systemZone()) {
  const first = parseDate(startDate);
  const end = parseDate(endDateExclusive ?? "") ?? addDays(first, 1);
  const startMs = wallToInstant(first, zone);
  const endMs = Math.max(wallToInstant(end, zone) - 6e4, startMs);
  return { startAt: new Date(startMs).toISOString(), endAt: new Date(endMs).toISOString() };
}

/** Date-only start and exclusive end of a stored all-day event. */
export function allDayDates(event, zone = systemZone()) {
  const startMs = Date.parse(event.startAt);
  const lastMs = Math.max(Date.parse(event.endAt) - 1, startMs);
  return { startDate: dateInZone(startMs, zone), endDate: formatDate(addDays(parseDate(dateInZone(lastMs, zone)), 1)) };
}

/**
 * An event's span in epoch ms. An all-day event covers its dates' whole days in `zone`; its dates
 * are read as stored, in the computer's zone.
 */
export function spanOf(event, zone = systemZone()) {
  if (event.isAllDay) {
    const { startDate, endDate } = allDayDates(event);
    return [wallToInstant(parseDate(startDate), zone), wallToInstant(parseDate(endDate), zone)];
  }
  return [Date.parse(event.startAt), Date.parse(event.endAt)];
}

/** Merged busy intervals, sorted, from `[start, end]` pairs. */
export function mergeIntervals(intervals) {
  const sorted = intervals.filter(([s, e]) => e > s).sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [s, e] of sorted) {
    const last = merged.at(-1);
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else merged.push([s, e]);
  }
  return merged;
}

const HHMM = /^(\d{2}):(\d{2})$/;
export function parseHourMinute(text) {
  const m = HHMM.exec(text ?? "");
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  return (hour < 24 && minute < 60) || (hour === 24 && minute === 0) ? { hour, minute } : null;
}

/**
 * Free slots of `durationMinutes` between `fromMs` and `toMs`, inside working hours in `zone`,
 * keeping `bufferMinutes` clear of busy time on both sides. Slots start on `stepMinutes` marks.
 */
export function freeSlots({ busy, fromMs, toMs, zone, durationMinutes, bufferMinutes = 0, workingHours, stepMinutes = 15, limit = 50 }) {
  const blocked = mergeIntervals(busy.map(([s, e]) => [s - bufferMinutes * 6e4, e + bufferMinutes * 6e4]));
  const slots = [];
  const days = new Set(workingHours.days);
  const startHm = parseHourMinute(workingHours.start);
  const endHm = parseHourMinute(workingHours.end);
  let day = parseDate(dateInZone(fromMs, zone));
  const lastDay = parseDate(dateInZone(toMs, zone));
  const durationMs = durationMinutes * 6e4;
  const stepMs = stepMinutes * 6e4;
  for (let guard = 0; guard < 400 && formatDate(day) <= formatDate(lastDay); guard++, day = addDays(day, 1)) {
    const weekday = new Date(Date.UTC(day.year, day.month - 1, day.day)).getUTCDay();
    if (!days.has(weekday)) continue;
    const open = Math.max(wallToInstant({ ...day, ...startHm }, zone), fromMs);
    const close = Math.min(wallToInstant({ ...day, ...endHm }, zone), toMs);
    let at = Math.ceil(open / stepMs) * stepMs;
    while (at + durationMs <= close) {
      const clash = blocked.find(([s, e]) => s < at + durationMs && e > at);
      if (clash) {
        at = Math.ceil(clash[1] / stepMs) * stepMs;
        continue;
      }
      slots.push([at, at + durationMs]);
      if (slots.length >= limit) return slots;
      at += Math.max(durationMs, stepMs);
    }
  }
  return slots;
}

/** Pairs of items whose spans overlap. `items` are `{ span: [s, e], ... }`. */
export function overlaps(items) {
  const sorted = [...items].sort((a, b) => a.span[0] - b.span[0]);
  const pairs = [];
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length && sorted[j].span[0] < sorted[i].span[1]; j++) {
      if (sorted[j].span[1] > sorted[i].span[0]) pairs.push([sorted[i], sorted[j]]);
    }
  }
  return pairs;
}
