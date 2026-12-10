// Dates for tests, computed from now and read in New York, so the suite passes on any day. A day is
// "YYYY-MM-DD"; adding days to one is calendar arithmetic, whatever the clock changes.

export const NY = "America/New_York";

/** The wall-clock date and time of an instant in a zone, as YYYY-MM-DDTHH:MM:SS. */
export function wallIn(zone, ms) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(ms);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;
}

/** The day an instant falls on in New York. */
export const dayOf = (ms = Date.now()) => wallIn(NY, ms).slice(0, 10);

export function addDays(day, n) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** 0 for Sunday to 6 for Saturday. */
export const weekdayOf = (day) => new Date(`${day}T12:00:00Z`).getUTCDay();

/** The first day on or after `day` that is `weekday`. */
export const onOrAfter = (day, weekday) => addDays(day, (weekday - weekdayOf(day) + 7) % 7);

/** Minutes the zone is ahead of UTC at an instant. */
function offsetMinutes(ms, zone) {
  const whole = Math.floor(ms / 1e3) * 1e3;
  return Math.round((Date.parse(`${wallIn(zone, whole)}Z`) - whole) / 6e4);
}

const offsetText = (minutes) => `${minutes < 0 ? "-" : "+"}${String(Math.floor(Math.abs(minutes) / 60)).padStart(2, "0")}:${String(Math.abs(minutes) % 60).padStart(2, "0")}`;

/** The instant of a wall-clock time that exists in the zone. */
export function instant(day, time = "00:00", zone = NY) {
  const asUtc = Date.parse(`${day}T${time}:00Z`);
  const first = asUtc - offsetMinutes(asUtc, zone) * 6e4;
  return asUtc - offsetMinutes(first, zone) * 6e4;
}

/** A wall-clock time with the zone's offset that day, as the app writes it: 2027-03-08T09:00:00-05:00. */
export const zoned = (day, time, zone = NY) => `${day}T${time}:00${offsetText(offsetMinutes(instant(day, time, zone), zone))}`;

/**
 * Monday of a week clear of the demo data, which sits in the current week: three weeks from today
 * at the earliest, plus `weeks`. Give each test its own week so their events never meet.
 */
export const freeWeek = (weeks = 0) => addDays(onOrAfter(addDays(dayOf(), 21), 1), 7 * weeks);

/** The first day, at least `minDays` ahead, on which New York's clocks go "forward" or "back". */
export function nextClockChange(direction, minDays = 21) {
  let day = addDays(dayOf(), minDays);
  for (let i = 0; i < 400; i++, day = addDays(day, 1)) {
    const before = offsetMinutes(instant(addDays(day, -1), "12:00"), NY);
    const after = offsetMinutes(instant(day, "12:00"), NY);
    if (direction === "forward" ? after > before : after < before) return day;
  }
  throw new Error(`New York's clocks don't go ${direction} within a year.`);
}
