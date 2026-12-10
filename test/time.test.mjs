import { test } from "node:test";
import assert from "node:assert/strict";
import { allDayDates, allDayStored, freeSlots, isoInZone, mergeIntervals, overlaps, parseInstant, wallToInstant } from "../src/main/agent/time.js";

const NY = "America/New_York";

test("wall-clock times across daylight saving changes", () => {
  assert.equal(isoInZone(wallToInstant({ year: 2027, month: 3, day: 14, hour: 1, minute: 30 }, NY), NY), "2027-03-14T01:30:00-05:00");
  assert.equal(isoInZone(wallToInstant({ year: 2027, month: 3, day: 14, hour: 2, minute: 30 }, NY), NY), "2027-03-14T03:30:00-04:00");
  assert.equal(isoInZone(wallToInstant({ year: 2027, month: 11, day: 7, hour: 1, minute: 30 }, NY), NY), "2027-11-07T01:30:00-04:00", "the repeated hour takes its first reading");
  assert.equal(isoInZone(wallToInstant({ year: 2027, month: 11, day: 7, hour: 3, minute: 0 }, NY), NY), "2027-11-07T03:00:00-05:00");
  assert.equal(isoInZone(Date.parse("2027-07-01T12:00:00Z"), "Asia/Kolkata"), "2027-07-01T17:30:00+05:30");
});

test("parseInstant reads offsets as given and local times in the zone", () => {
  assert.equal(parseInstant("2027-01-01T09:00:00+09:00", NY), Date.parse("2027-01-01T00:00:00Z"));
  assert.equal(parseInstant("2027-01-01T09:00:00", NY), Date.parse("2027-01-01T14:00:00Z"));
  assert.equal(parseInstant("2027-07-01", NY), Date.parse("2027-07-01T04:00:00Z"));
  assert.equal(parseInstant("next tuesday", NY), null);
});

test("all-day events round-trip as dates with an exclusive end, across a clock change", () => {
  const stored = allDayStored("2027-03-13", "2027-03-16", NY);
  assert.deepEqual(allDayDates(stored, NY), { startDate: "2027-03-13", endDate: "2027-03-16" });
  assert.deepEqual(allDayDates(allDayStored("2027-12-31", undefined, NY), NY), { startDate: "2027-12-31", endDate: "2028-01-01" });
});

test("intervals merge and overlaps pair up", () => {
  assert.deepEqual(mergeIntervals([[5, 8], [1, 3], [2, 4], [8, 9], [10, 10]]), [[1, 4], [5, 9]]);
  const pairs = overlaps([{ id: "a", span: [0, 10] }, { id: "b", span: [5, 15] }, { id: "c", span: [10, 20] }]);
  assert.deepEqual(pairs.map(([x, y]) => x.id + y.id), ["ab", "bc"]);
});

test("free slots respect working hours, buffers and the zone's clock change", () => {
  const at = (s) => Date.parse(s);
  const slots = freeSlots({
    busy: [[at("2027-03-15T10:30:00-04:00"), at("2027-03-15T11:00:00-04:00")]],
    fromMs: at("2027-03-12T00:00:00-05:00"),
    toMs: at("2027-03-16T00:00:00-04:00"),
    zone: NY,
    durationMinutes: 60,
    bufferMinutes: 15,
    workingHours: { days: [1, 5], start: "09:00", end: "12:00" }
  }).map(([s]) => isoInZone(s, NY));
  // Monday's meeting with its 15-minute buffer blocks 10:15 to 11:15, leaving 9:00 to 10:00.
  assert.deepEqual(slots, ["2027-03-12T09:00:00-05:00", "2027-03-12T10:00:00-05:00", "2027-03-12T11:00:00-05:00", "2027-03-15T09:00:00-04:00"]);
});
