// Calendar rules shared by the main process and the agent tools: calendars an account hides,
// calendar ids, time zones, and the days a repeating event falls on. Pure: no database, no Electron.
export function primaryCalendarIdOf(account) {
  return account?.calendars?.find((c) => c.isPrimary)?.id;
}
export function isEventHiddenByAccount(event, account) {
  if (!account) return false;
  if (account.calendarHidden) return true;
  if (account.hiddenCalendarIds?.length) {
    const calId = event.calendarId ?? primaryCalendarIdOf(account);
    return Boolean(calId && account.hiddenCalendarIds.includes(calId));
  }
  return false;
}
export function allDayTimes(first, last = first) {
  const start = new Date(first.getFullYear(), first.getMonth(), first.getDate()).getTime();
  const end = new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1).getTime();
  return { startAt: new Date(start).toISOString(), endAt: new Date(Math.max(end - 6e4, start)).toISOString() };
}
function allDayLastDay(event) {
  const last = new Date(Math.max(Date.parse(event.endAt) - 1, Date.parse(event.startAt)));
  return new Date(last.getFullYear(), last.getMonth(), last.getDate());
}
export function systemTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
export function isTimeZone(name) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: name });
    return true;
  } catch {
    return false;
  }
}
const clockFormats = /* @__PURE__ */ new Map();
function readZoneClock(instant, timeZone) {
  let format = clockFormats.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric"
    });
    clockFormats.set(timeZone, format);
  }
  const fields = {};
  for (const part of format.formatToParts(instant)) {
    if (part.type !== "literal") fields[part.type] = Number(part.value);
  }
  return {
    year: fields.year,
    month: fields.month,
    day: fields.day,
    hour: fields.hour % 24,
    minute: fields.minute,
    second: fields.second
  };
}
export function zoneOffsetMs(instant, timeZone) {
  const c = readZoneClock(instant, timeZone);
  const wholeSecond = Math.floor(instant / 1e3) * 1e3;
  return Date.UTC(c.year, c.month - 1, c.day, c.hour, c.minute, c.second) - wholeSecond;
}
export function toZoneClock(instant, timeZone) {
  const c = readZoneClock(instant, timeZone);
  const ms = (instant % 1e3 + 1e3) % 1e3;
  return new Date(c.year, c.month - 1, c.day, c.hour, c.minute, c.second, ms);
}
export function zoneClockInstant(reading, timeZone) {
  const { year, month, day: day2, hour, minute, second = 0, millisecond = 0 } = reading;
  const asUtc = Date.UTC(year, month - 1, day2, hour, minute, second, millisecond);
  const first = asUtc - zoneOffsetMs(asUtc, timeZone);
  return asUtc - zoneOffsetMs(first, timeZone);
}
export const DAY_MS = 864e5;
const FREQS = ["daily", "weekly", "monthly", "yearly"];
const FURTHEST_YEARS = 200;
export const MOST_REPEAT_TIMES = 999;
export const MOST_REPEAT_INTERVAL = 99;
export function calendarDayOf(date) {
  return { year: date.getFullYear(), month: date.getMonth(), day: date.getDate() };
}
export function calendarDayKey({ year, month, day: day2 }) {
  return `${String(year).padStart(4, "0")}-${String(month + 1).padStart(2, "0")}-${String(day2).padStart(2, "0")}`;
}
export function calendarDayFromKey(key2) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key2);
  if (!match) return null;
  const day2 = dayAt(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return calendarDayKey(day2) === key2 ? day2 : null;
}
export function msOf({ year, month, day: day2 }) {
  return Date.UTC(year, month, day2);
}
function dayAt(ms) {
  const date = new Date(ms);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth(), day: date.getUTCDate() };
}
export function addCalendarDays(day2, days) {
  return dayAt(msOf(day2) + days * DAY_MS);
}
export function weekdayOf(day2) {
  return new Date(msOf(day2)).getUTCDay();
}
export function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}
export function compareDays(a, b) {
  return msOf(a) - msOf(b);
}
export function weekdaysOf(repeat, first) {
  const days = [...new Set(repeat.weekdays ?? [])].filter((d) => Number.isInteger(d) && d >= 0 && d <= 6).sort();
  return days.length ? days : [weekdayOf(first)];
}
export function nthWeekdayOf(year, month, weekday, nth) {
  if (nth === -1) {
    const last = daysInMonth(year, month);
    return last - (weekdayOf({ year, month, day: last }) - weekday + 7) % 7;
  }
  return 1 + (weekday - weekdayOf({ year, month, day: 1 }) + 7) % 7 + (nth - 1) * 7;
}
function* patternDays(repeat, first) {
  const interval = Math.max(1, Math.floor(repeat.interval));
  const lastYear = first.year + FURTHEST_YEARS;
  if (repeat.freq === "daily") {
    for (let at = first; at.year <= lastYear; at = addCalendarDays(at, interval)) yield at;
  } else if (repeat.freq === "weekly") {
    const days = weekdaysOf(repeat, first);
    const sunday = addCalendarDays(first, -weekdayOf(first));
    for (let weeks = 0; ; weeks += interval) {
      const start = addCalendarDays(sunday, weeks * 7);
      if (start.year > lastYear) return;
      for (const weekday of days) {
        const day2 = addCalendarDays(start, weekday);
        if (compareDays(day2, first) >= 0) yield day2;
      }
    }
  } else if (repeat.freq === "monthly") {
    for (let months = first.month; ; months += interval) {
      const year = first.year + Math.floor(months / 12);
      const month = months % 12;
      if (year > lastYear) return;
      const day2 = repeat.monthWeek ? nthWeekdayOf(year, month, weekdayOf(first), repeat.monthWeek) : first.day;
      if (day2 > daysInMonth(year, month)) continue;
      const at = { year, month, day: day2 };
      if (compareDays(at, first) >= 0) yield at;
    }
  } else {
    for (let year = first.year; year <= lastYear; year += interval) {
      if (first.day <= daysInMonth(year, first.month)) yield { year, month: first.month, day: first.day };
    }
  }
}
export function* repeatDays(repeat, first) {
  const until = repeat.until ? calendarDayFromKey(repeat.until) : null;
  let times = 0;
  for (const day2 of patternDays(repeat, first)) {
    if (until && compareDays(day2, until) > 0) return;
    if (repeat.count && times >= repeat.count) return;
    times++;
    yield day2;
  }
}
export function repeatOf(value) {
  if (!value || typeof value !== "object") return void 0;
  const v = value;
  const freq = FREQS.find((one) => one === v.freq);
  if (!freq) return void 0;
  const interval = Number.isInteger(v.interval) ? Math.min(MOST_REPEAT_INTERVAL, Math.max(1, v.interval)) : 1;
  const weekdays = Array.isArray(v.weekdays) ? [...new Set(v.weekdays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort() : [];
  const monthWeek = [1, 2, 3, 4, -1].find((one) => one === v.monthWeek);
  const until = typeof v.until === "string" && calendarDayFromKey(v.until) ? v.until : void 0;
  const count = Number.isInteger(v.count) ? Math.min(MOST_REPEAT_TIMES, Math.max(1, v.count)) : void 0;
  return {
    freq,
    interval,
    ...freq === "weekly" && weekdays.length ? { weekdays } : {},
    ...freq === "monthly" && monthWeek ? { monthWeek } : {},
    ...until ? { until } : count ? { count } : {}
  };
}
export const MOST_SERIES_TIMES = 500;
export const SERIES_ID_PREFIX = "series-";
export const SERIES_TIME_ID_PREFIX = `evt-${SERIES_ID_PREFIX}`;
export function seriesDayOf(series, startAt) {
  const start = Date.parse(startAt);
  return calendarDayOf(series.event.isAllDay ? new Date(start) : toZoneClock(start, series.timeZone));
}
export function seriesFirstDay(series) {
  return seriesDayOf(series, series.event.startAt);
}
export function seriesTimeIdOn(series, day2) {
  return `${SERIES_TIME_ID_PREFIX}${series.id.slice(SERIES_ID_PREFIX.length)}-${calendarDayKey(day2)}`;
}
export function seriesTimeOn(series, day2) {
  const { event, timeZone } = series;
  const start = Date.parse(event.startAt);
  if (event.isAllDay) {
    const days = Math.round((allDayLastDay(event).getTime() - new Date(start).setHours(0, 0, 0, 0)) / DAY_MS);
    return allDayTimes(
      new Date(day2.year, day2.month, day2.day),
      new Date(day2.year, day2.month, day2.day + Math.max(0, days))
    );
  }
  const clock2 = toZoneClock(start, timeZone);
  const at = zoneClockInstant(
    { year: day2.year, month: day2.month + 1, day: day2.day, hour: clock2.getHours(), minute: clock2.getMinutes() },
    timeZone
  );
  return { startAt: new Date(at).toISOString(), endAt: new Date(at + Date.parse(event.endAt) - start).toISOString() };
}
export function seriesTimes(series, after, untilMs, limit = MOST_SERIES_TIMES) {
  const times = [];
  const except = new Set(series.except);
  for (const day2 of repeatDays(series.repeat, seriesFirstDay(series))) {
    const when2 = seriesTimeOn(series, day2);
    if (Date.parse(when2.startAt) > untilMs) break;
    if (after && when2.startAt <= after || except.has(when2.startAt)) continue;
    times.push({
      ...series.event,
      id: seriesTimeIdOn(series, day2),
      ...when2,
      series: { id: series.id, repeat: series.repeat }
    });
    if (times.length >= limit) break;
  }
  return times;
}
/** A repeating event as made from the create input, before its times are. */
export function seriesDraftOf(input, repeat, event) {
  return {
    id: event.id,
    accountId: input.accountId,
    ...input.calendarId ? { calendarId: input.calendarId } : {},
    event,
    repeat,
    timeZone: input.timeZone && isTimeZone(input.timeZone) ? input.timeZone : systemTimeZone(),
    except: [],
    through: ""
  };
}
export function firstSeriesTime(draft) {
  return seriesTimes(draft, null, Number.POSITIVE_INFINITY, 1)[0] ?? null;
}
/** Whether a create input's repeat falls on a day; one that never does makes a single event instead. */
export function repeatFallsOnADay(input) {
  const repeat = repeatOf(input.repeat);
  const event = { id: `${SERIES_ID_PREFIX}draft`, startAt: input.startAt, endAt: input.endAt, isAllDay: input.isAllDay };
  return Boolean(repeat && firstSeriesTime(seriesDraftOf(input, repeat, event)));
}
export function normalizeCalendarScope(calendarId, primaryCalendarId) {
  if (!calendarId || calendarId === "primary" || primaryCalendarId && calendarId === primaryCalendarId) {
    return "";
  }
  return calendarId;
}
