import React from "react";
import { resolveCalendarColorSource, useAppStore, normalizeHexColor, e_ as x } from "../main.jsx";
const NO_PROFILE_GROUP_ID = "no-profile";
function groupAccountsByProfile(n, e) {
  const t = new Map();
  for (const s of e) for (const a of s.accountIds) t.has(a) || t.set(a, s.id);
  const o = e.flatMap((s) => {
      const a = n.filter((c) => t.get(c.id) === s.id);
      return a.length > 0
        ? [
            {
              id: s.id,
              profile: s,
              accounts: a,
            },
          ]
        : [];
    }),
    r = n.filter((s) => !t.has(s.id));
  return (
    r.length > 0 &&
      o.push({
        id: NO_PROFILE_GROUP_ID,
        profile: null,
        accounts: r,
      }),
    o
  );
}
function createCalendarColorResolver(n, e, t = "sub-calendar") {
  const o = new Map(n.map((a) => [a.id, a])),
    r = new Map(),
    s = (a) => {
      let c = r.get(a.accountId);
      c || ((c = new Map()), r.set(a.accountId, c));
      const i = c.get(a.calendarId);
      if (i) return i;
      const d = resolveCalendarColorSource(o.get(a.accountId), a.calendarId, e, t);
      return (c.set(a.calendarId, d), d);
    };
  return {
    level: t,
    resolve: s,
    colorOf: (a) => s(a).hex,
  };
}
function useCalendarColorResolver() {
  const n = useAppStore((o) => o.accounts),
    e = useAppStore((o) => o.profiles),
    t = useAppStore((o) => o.settings.calendarColorLevel);
  return React.useMemo(() => createCalendarColorResolver(n, e, t), [n, e, t]);
}
function getCustomEventColor(n, e) {
  return n.tone === "lavender" ? e.colorOf(n) : null;
}
const EVENT_BAR_CLASS = "cal-event shadow-[inset_3px_0_0_var(--event-bar)]",
  EVENT_HIGHLIGHT_CLASS = `${EVENT_BAR_CLASS} cal-highlight`;
function getEventColorStyle(n) {
  return {
    "--event": n,
  };
}
function getEventBaseColor(n, e) {
  return n.highlight ?? getCustomEventColor(n, e);
}
function getEventBarColor(n, e) {
  const t = getCustomEventColor(n, e);
  return {
    color: t ?? `var(--cal-${n.tone}-bar)`,
    hex: t,
  };
}
function getHighlightedEventStyle(n, e) {
  const t = {
    "--event": n,
  };
  return (e.hex ? (t["--event-line"] = e.hex) : (t["--event-bar"] = e.color), t);
}
function getEventSwatchProps(n, e) {
  const t = getEventBarColor(n, e);
  return t.hex
    ? {
        className: "cal-event-bar",
        style: getEventColorStyle(t.hex),
      }
    : {
        className: "",
        style: {
          backgroundColor: t.color,
        },
      };
}
const toneClassNames = {
    lavender:
      "cal-tone-lavender bg-(--cal-lavender-bg) text-(--cal-lavender-fg) shadow-[inset_3px_0_0_var(--cal-lavender-bar)]",
    mint: "cal-tone-mint bg-(--cal-mint-bg) text-(--cal-mint-fg) shadow-[inset_3px_0_0_var(--cal-mint-bar)]",
    coral: "cal-tone-coral bg-(--cal-coral-bg) text-(--cal-coral-fg) shadow-[inset_3px_0_0_var(--cal-coral-bar)]",
  },
  toneNames = {
    lavender: "Periwinkle",
    mint: "Mint",
    coral: "Coral",
  };
function getToneColorInfo(n, e, t, o, r = "sub-calendar", s) {
  if (e === "lavender") {
    const a = t.find((i) => i.id === n),
      c = resolveCalendarColorSource(a, s, o, r);
    if (c.hex)
      return {
        color: c.hex,
        hex: c.hex,
        name: c.ownerName ? `${c.ownerName}’s color` : toneNames[e],
      };
  }
  return {
    color: `var(--cal-${e}-bar)`,
    hex: null,
    name: toneNames[e],
  };
}
function useEventColorInfo(n, e, t) {
  const o = useAppStore((a) => a.accounts),
    r = useAppStore((a) => a.profiles),
    s = useAppStore((a) => a.settings.calendarColorLevel);
  return React.useMemo(() => getToneColorInfo(n, e, o, r, s, t), [n, e, o, r, s, t]);
}
function resolveCssColor(n) {
  const e = /^var\((--[\w-]+)\)$/.exec(n)?.[1];
  return e
    ? typeof document > "u"
      ? null
      : normalizeHexColor(getComputedStyle(document.documentElement).getPropertyValue(e))
    : normalizeHexColor(n);
}
function getEventSurfaceProps(n, e, t) {
  return n
    ? {
        className: EVENT_HIGHLIGHT_CLASS,
        style: getHighlightedEventStyle(n, e),
      }
    : e.hex
      ? {
          className: EVENT_BAR_CLASS,
          style: getEventColorStyle(e.hex),
        }
      : {
          className: toneClassNames[t],
        };
}
function getTopHighlightColors(n, e) {
  const t = new Map();
  for (const o of n) {
    if (!o.highlight || !x(o.highlight)) continue;
    const r = t.get(o.highlight) ?? {
      events: new Set(),
      latest: "",
    };
    (r.events.add(o.series?.id ?? o.id), o.startAt > r.latest && (r.latest = o.startAt), t.set(o.highlight, r));
  }
  return [...t]
    .sort(([, o], [, r]) => r.events.size - o.events.size || r.latest.localeCompare(o.latest))
    .slice(0, e)
    .map(([o]) => o);
}
function useTopHighlightColors(n) {
  const e = useAppStore((t) => t.events);
  return React.useMemo(() => getTopHighlightColors(e, n), [e, n]);
}
export {
  EVENT_HIGHLIGHT_CLASS,
  EVENT_BAR_CLASS,
  toneClassNames,
  getEventBaseColor,
  getCustomEventColor,
  groupAccountsByProfile,
  resolveCssColor,
  getEventSwatchProps,
  useTopHighlightColors,
  useEventColorInfo,
  getHighlightedEventStyle,
  getEventSurfaceProps,
  getEventBarColor,
  getEventColorStyle,
  useCalendarColorResolver,
};
