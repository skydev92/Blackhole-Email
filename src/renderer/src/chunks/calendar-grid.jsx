const MINUTES_PER_DAY = 1440;
function getHourLabelTopPx(t, a, n, e) {
  const o = (t / 60) * e;
  return (a / 60) * e > n.top && o < n.top + n.height ? null : Math.max(0, (Math.floor(t / 60) - 1) * e);
}
function getDayBounds(t) {
  return {
    midnight: new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime(),
    nextMidnight: new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1).getTime(),
  };
}
function overlapsDayBounds(t, a, { midnight, nextMidnight }) {
  const o = Date.parse(t),
    s = Math.max(Date.parse(a), o + 1);
  return o < nextMidnight && s > midnight;
}
function overlapsDay(t, a, n) {
  return overlapsDayBounds(t, a, getDayBounds(n));
}
function getDayMinuteRange(t, a, n) {
  const { midnight, nextMidnight } = getDayBounds(n),
    s = new Date(t),
    r = new Date(a),
    u = s.getTime() <= midnight ? 0 : s.getHours() * 60 + s.getMinutes(),
    M = r.getTime() >= nextMidnight ? MINUTES_PER_DAY : r.getHours() * 60 + r.getMinutes();
  return {
    startMin: u,
    endMin: Math.max(u, M),
  };
}
function clipSpanToDay(t, a) {
  const n = (a - t.dayIndex) * MINUTES_PER_DAY,
    e = Math.max(0, t.startMin - n),
    o = Math.min(MINUTES_PER_DAY, t.endMin - n);
  return o <= e
    ? null
    : {
        startMin: e,
        endMin: o,
        startsHere: t.startMin >= n,
        endsHere: t.endMin <= n + MINUTES_PER_DAY,
      };
}
function groupEventsByDay(t, a) {
  const n = a.map(getDayBounds),
    e = a.map(() => []);
  for (const o of t) for (let s = 0; s < n.length; s++) overlapsDayBounds(o.startAt, o.endAt, n[s]) && e[s].push(o);
  return e;
}
export { groupEventsByDay, getHourLabelTopPx, overlapsDay, getDayMinuteRange, clipSpanToDay };
