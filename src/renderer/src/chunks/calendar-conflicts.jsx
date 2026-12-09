import React from "react";
import { useAppStore, CALENDAR_CONFLICT_RULE_ID, findConflictingEventGroups } from "../main.jsx";
function useCalendarConflicts() {
  const s = useAppStore((n) => n.events),
    e = useAppStore((n) => n.accounts),
    r = useAppStore((n) => n.rules.find((t) => t.id === CALENDAR_CONFLICT_RULE_ID)?.enabled ?? false);
  return React.useMemo(() => {
    if (!r) return [];
    const n = new Set(e.filter((t) => t.calendarHidden).map((t) => t.id));
    return findConflictingEventGroups(s, n, e);
  }, [s, e, r]);
}
function collectConflictedEventIds(s) {
  return new Set(s.flatMap((e) => [e.first.id, e.second.id]));
}
export { collectConflictedEventIds, useCalendarConflicts };
