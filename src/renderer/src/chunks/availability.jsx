import { ChevronLeft, ChevronRight, RotateCcw, X as X2 } from "lucide-react";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import { useShallow } from "zustand/shallow";
import {
  minimumBlockMinuteOptions,
  dailyMinuteOptions,
  totalMinuteOptions,
  Select,
  SelectTrigger,
  SelectValue,
  AppSelectContent,
  AppSelectGroup,
  AppSelectItem,
  formatDurationMinutes,
  useDayChangeTimestamp,
  aq as te,
  formatDateKey,
  ad as ae,
  sumEventMinutes,
  getTimeZoneAbbreviation,
  formatTimeRangeAcrossDays,
  b8 as Y,
  memoizeLastResult,
  parseTimeZone,
  getLocalTimeZone,
  applyTimeZoneToDate,
  findFreeGaps,
  useAppStore,
  getPublicHolidayDates,
  collectBusyIntervals,
  proposeAvailabilitySlots,
  useCalendarTimeZone,
  resolveComposeFromAccount,
  mergeSlots,
} from "../main.jsx";
const FIELD_CLASS = "field h-9 w-full rounded-lg bg-card px-3 text-xs",
  LABEL_CLASS = "text-xs font-medium text-muted-foreground",
  ICON_BUTTON_CLASS =
    "flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer disabled:cursor-default disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  availabilityLimitFields = [
    {
      key: "minimumMinutes",
      label: "Shortest block",
      choices: minimumBlockMinuteOptions,
    },
    {
      key: "dailyMinutes",
      label: "Most in one day",
      choices: dailyMinuteOptions,
    },
    {
      key: "totalMinutes",
      label: "Total",
      choices: totalMinuteOptions,
    },
  ],
  weekdayInitials = ["S", "M", "T", "W", "T", "F", "S"];
function AvailabilityLimitFields({ idPrefix, ask, onChange }) {
  return availabilityLimitFields.map(({ key, label: i, choices }) => {
    const c = ask[key],
      l = choices.includes(c) ? choices : [...choices, c].toSorted((o, h) => o - h);
    return (
      <div key={key} className="flex items-center justify-between gap-3">
        <label htmlFor={`${idPrefix}-${key}`} className={LABEL_CLASS}>
          {i}
        </label>
        <Select
          value={String(c)}
          onValueChange={(o) =>
            onChange({
              [key]: Number(o),
            })
          }
        >
          <SelectTrigger id={`${idPrefix}-${key}`} size="sm" className="w-28">
            {<SelectValue />}
          </SelectTrigger>
          <AppSelectContent align="end">
            <AppSelectGroup>
              {l.map((o) => (
                <AppSelectItem key={o} value={String(o)}>
                  {formatDurationMinutes(o)}
                </AppSelectItem>
              ))}
            </AppSelectGroup>
          </AppSelectContent>
        </Select>
      </div>
    );
  });
}
function AvailabilityDatePicker({ zone, chosen, onChange }) {
  const [a, i] = React.useState(0),
    d = useDayChangeTimestamp(zone),
    c = React.useMemo(() => te(d, zone), [d, zone]),
    l = formatDateKey(c),
    o = new Date(c.getFullYear(), c.getMonth() + a, 1),
    h = Array.from(
      {
        length: 42,
      },
      (g, f) => new Date(o.getFullYear(), o.getMonth(), 1 - o.getDay() + f),
    ),
    x = new Set(chosen),
    y = new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className={LABEL_CLASS}>Dates</span>
        <span className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            disabled={a === 0}
            onClick={() => i((g) => g - 1)}
            className={ICON_BUTTON_CLASS}
          >
            {<ChevronLeft aria-hidden="true" className="size-3.5" />}
          </button>
          <span className="min-w-20 text-center text-[11px] font-semibold text-foreground">
            {new Intl.DateTimeFormat(undefined, {
              month: "short",
              year: "numeric",
            }).format(o)}
          </span>
          <button type="button" aria-label="Next month" onClick={() => i((g) => g + 1)} className={ICON_BUTTON_CLASS}>
            {<ChevronRight aria-hidden="true" className="size-3.5" />}
          </button>
        </span>
      </div>
      <div aria-hidden="true" className="grid grid-cols-7 text-center text-[10px] font-medium text-muted-foreground">
        {weekdayInitials.map((g, f) => (
          <span key={f}>{g}</span>
        ))}
      </div>
      <div role="group" aria-label="Dates to offer" className="grid grid-cols-7 gap-y-0.5">
        {h.map((g) => {
          const f = formatDateKey(g),
            D = x.has(f);
          return (
            <button
              key={f}
              type="button"
              disabled={f < l}
              aria-pressed={D}
              aria-label={y.format(g)}
              onClick={() => onChange(D ? chosen.filter((O) => O !== f) : [...chosen, f].toSorted())}
              className={ae(
                "mx-auto flex size-7 items-center justify-center rounded-md text-[11px] tabular-nums cursor-pointer disabled:cursor-default disabled:text-muted-foreground/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                D
                  ? "bg-(--cal-offer-bar) font-semibold text-(--cal-offer-ink)"
                  : g.getMonth() === o.getMonth()
                    ? "text-foreground hover:bg-accent"
                    : "text-muted-foreground/60 hover:bg-accent",
                f === l && !D && "ring-1 ring-inset ring-primary/50",
              )}
            >
              {g.getDate()}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span>{chosen.length ? `${chosen.length} chosen` : "None chosen: any weekday from tomorrow"}</span>
        {chosen.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="rounded font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
function OfferedSlotsList({ slots, zone, recipientZone, totalMinutes, handPicked, emptyHint, onRemove, onSuggestAgain }) {
  const l = sumEventMinutes(slots),
    o = new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: zone,
    });
  return (
    <>
      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="tabular-nums">
          {formatDurationMinutes(l)}
          {" offered · "}
          {getTimeZoneAbbreviation(zone)}
        </span>
        {handPicked && (
          <button
            type="button"
            onClick={onSuggestAgain}
            className="inline-flex items-center gap-1 rounded font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {<RotateCcw aria-hidden="true" className="size-3" />}
            Suggest again
          </button>
        )}
      </div>
      {slots.length === 0 ? (
        <p className="text-[11px] text-muted-foreground">{emptyHint}</p>
      ) : (
        <ul aria-label="Times offered" className="flex flex-col gap-1">
          {slots.map((h, x) => {
            const y = o.format(Date.parse(h.startAt)),
              g = x === 0 || o.format(Date.parse(slots[x - 1].startAt)) !== y,
              f = formatTimeRangeAcrossDays(Y(h.startAt, zone).toISOString(), Y(h.endAt, zone).toISOString());
            return (
              <li key={h.startAt} className="flex flex-col">
                {g && <span className="pt-1 text-[11px] font-semibold text-foreground">{y}</span>}
                <span className="flex items-center justify-between gap-2 rounded-md bg-primary/10 py-1 pr-1 pl-2 text-xs text-primary tabular-nums">
                  <span>
                    {f}
                    {recipientZone && recipientZone !== zone && (
                      <span className="text-muted-foreground">
                        {" · "}
                        {formatTimeRangeAcrossDays(Y(h.startAt, recipientZone).toISOString(), Y(h.endAt, recipientZone).toISOString())} {getTimeZoneAbbreviation(recipientZone)}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${y}, ${f}`}
                    onClick={() => onRemove(x)}
                    className="flex size-5 items-center justify-center rounded text-current/70 hover:bg-current/10 hover:text-current cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {<X2 aria-hidden="true" className="size-3" />}
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {!handPicked && slots.length > 0 && l < totalMinutes && (
        <p className="text-[11px] text-muted-foreground">
          {"Only "}
          {formatDurationMinutes(l)}
          {" of "}
          {formatDurationMinutes(totalMinutes)}
          {" is free on these days."}
        </p>
      )}
    </>
  );
}
const defaultAvailabilityAsk = {
    minimumMinutes: 60,
    dailyMinutes: 120,
    totalMinutes: 360,
  },
  selectCalendarInviteThreads = memoizeLastResult((e) => e.filter((n) => n.calendarInvite));
function findProfileForAccount(e, n) {
  return e.find((r) => r.accountIds.includes(n));
}
function resolveProfileZone(e, n) {
  return parseTimeZone(e?.weather?.timezone) ?? n ?? getLocalTimeZone();
}
function listOfferedDays(e) {
  const { day, lastDay } = e;
  if (!e.wholeDay || !lastDay) return [day];
  const a = [];
  for (let i = day; i <= lastDay; i = new Date(i.getFullYear(), i.getMonth(), i.getDate() + 1)) a.push(i);
  return a;
}
function zonedMinuteToTimestamp(e, n, r) {
  return applyTimeZoneToDate(new Date(e.getFullYear(), e.getMonth(), e.getDate(), 0, n), r).getTime();
}
function listFreeWindows(e, n, r, a, i, d) {
  const c = {
    start: Math.max(d, zonedMinuteToTimestamp(e, n, i)),
    end: zonedMinuteToTimestamp(e, r, i),
  };
  return c.end <= c.start
    ? []
    : findFreeGaps(c, a).map((l) => ({
        startAt: new Date(l.start).toISOString(),
        endAt: new Date(l.end).toISOString(),
      }));
}
function getFreeWindowsForOffer(e, n) {
  return e.wholeDay
    ? n.freeOnDays(listOfferedDays(e).map(formatDateKey))
    : listFreeWindows(e.day, e.startMin, e.endMin, n.taken, n.calendarZone, n.now);
}
function getNoFreeTimeMessage(e, n, r) {
  const a = listOfferedDays(e).length > 1;
  return zonedMinuteToTimestamp(e.lastDay ?? e.day, e.wholeDay ? 1440 : e.endMin, n) <= r
    ? e.wholeDay
      ? a
        ? "Those days have gone by."
        : "That day has gone by."
      : "That time has gone by."
    : e.wholeDay
      ? a
        ? "Nothing’s free those days."
        : "Nothing’s free that day."
      : "That time is taken by a meeting or another company’s availability.";
}
function useAvailabilityPlanner() {
  const e = useAppStore((o) => o.events),
    n = useAppStore(useShallow((o) => selectCalendarInviteThreads(o.threads))),
    r = useAppStore((o) => o.availabilityOffers),
    a = useAppStore((o) => o.holidayYears),
    i = useAppStore((o) => o.settings.holidayCountries),
    d = React.useMemo(() => getPublicHolidayDates(Object.values(a).flat(), i), [a, i]),
    c = React.useCallback((o) => collectBusyIntervals(e, n, r, o), [e, n, r]),
    l = React.useCallback(
      (o, { zone, dates, exceptOfferId }) =>
        proposeAvailabilitySlots(o, c(exceptOfferId), {
          now: Date.now(),
          zone,
          dates,
          daysOff: d,
        }),
      [c, d],
    );
  return {
    taken: c,
    suggest: l,
  };
}
function useAvailabilityEditor() {
  const e = useAppStore((t) => t.accounts),
    n = useAppStore((t) => t.profiles),
    r = useAppStore((t) => t.settings),
    a = useAppStore((t) => t.availabilityDraft),
    i = useAppStore((t) => t.editAvailability),
    d = useAppStore((t) => t.changeAvailability),
    c = useAppStore((t) => t.showUndoBanner),
    l = useCalendarTimeZone(),
    { taken, suggest } = useAvailabilityPlanner(),
    x = React.useCallback(() => {
      const t = resolveComposeFromAccount(e, r)?.id ?? "";
      return {
        accountId: t,
        zone: resolveProfileZone(findProfileForAccount(n, t), l),
      };
    }, [e, r, n, l]),
    y = (t) => {
      if (t) {
        i({
          ...t,
          handPicked: true,
        });
        return;
      }
      const { accountId, zone } = x();
      i({
        accountId,
        company: "",
        ...defaultAvailabilityAsk,
        timeZone: zone,
        dates: [],
        slots: suggest(defaultAvailabilityAsk, {
          zone,
          dates: [],
        }),
        handPicked: false,
      });
    },
    g = React.useCallback((t, u, m) => listFreeWindows(t, u, m, taken(a?.id), l, Date.now()), [taken, a?.id, l]),
    f = (t, u, m, v) => {
      if (!a) return null;
      const j = Date.now(),
        S = listFreeWindows(t, u, m, taken(a.id), l, j);
      if (S.length === 0)
        return (
          c(
            getNoFreeTimeMessage(
              {
                day: t,
                endMin: m,
                wholeDay: false,
              },
              l,
              j,
            ).replace(/\.$/, ""),
          ),
          null
        );
      const E = mergeSlots([...v, ...S]);
      d({
        slots: E,
        handPicked: true,
      });
      const L = zonedMinuteToTimestamp(t, u, l),
        K = zonedMinuteToTimestamp(t, m, l) - Math.max(j, L),
        I = L < j,
        Z = S.reduce((A, P) => A + Date.parse(P.endAt) - Date.parse(P.startAt), 0) < K;
      (I || Z) &&
        c(
          I && Z
            ? "Left out the parts that are taken or gone by"
            : I
              ? "Left out the part that’s gone by"
              : "Left out the part that’s taken",
        );
      const R = Date.parse(S[0].startAt);
      return E.find((A) => Date.parse(A.startAt) <= R && R < Date.parse(A.endAt)) ?? null;
    },
    D = (t, u, m) => {
      a && f(t, u, m, a.slots);
    },
    O = (t, u, m, v) =>
      a
        ? f(
            u,
            m,
            v,
            a.slots.filter((j) => j.startAt !== t),
          )
        : null,
    _ = (t) => {
      if (!a || t.length === 0) return;
      const u = suggest(a, {
        zone: a.timeZone,
        dates: t.map(formatDateKey),
        exceptOfferId: a.id,
      }).filter((m) => !a.slots.some((v) => v.startAt === m.startAt));
      if (u.length === 0) {
        c(t.length > 1 ? "No free time those days" : "No free time that day");
        return;
      }
      d({
        slots: mergeSlots([...a.slots, ...u]),
        handPicked: true,
      });
    },
    z = React.useCallback(
      (t) =>
        getFreeWindowsForOffer(t, {
          taken: taken(),
          calendarZone: l,
          now: Date.now(),
          freeOnDays: (u) =>
            suggest(defaultAvailabilityAsk, {
              zone: x().zone,
              dates: u,
            }),
        }),
      [taken, suggest, x, l],
    );
  return {
    open: y,
    addTime: D,
    addDays: _,
    moveTime: O,
    freeIn: g,
    offerOf: z,
    startWith: (t, u) => {
      const { accountId, zone } = x();
      i({
        accountId,
        company: u.trim(),
        ...defaultAvailabilityAsk,
        timeZone: zone,
        dates: t.wholeDay ? listOfferedDays(t).map(formatDateKey) : [],
        slots: mergeSlots(z(t)),
        handPicked: !t.wholeDay,
      });
    },
  };
}
const GRID_FIRST_MINUTE = 0,
  GRID_LAST_MINUTE = 24 * 60,
  GRID_STEP = 30,
  GRID_ROW_PX = 16,
  GRID_DAYS = 7;
const addDays = (day, n) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + n);
/** Today as a local date for its day in `zone`, the shape zonedMinuteToTimestamp takes. */
function todayIn(zone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date()).map((p) => [p.type, p.value]),
  );
  return new Date(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
}
const mondayOf = (day) => addDays(day, -((day.getDay() + 6) % 7));
/**
 * A work week, 8 AM to 7 PM in `zone`: busy time in grey, offered times in the accent. Dragging
 * down a day offers that time, minus anything busy or past; clicking an offered time removes it.
 */
/** The same busy time collectBusyIntervals counts, with a name for each block. */
function useNamedBusy() {
  const events = useAppStore((o) => o.events),
    invites = useAppStore(useShallow((o) => selectCalendarInviteThreads(o.threads))),
    offers = useAppStore((o) => o.availabilityOffers);
  return React.useMemo(
    () =>
      [
        ...events.filter((e) => !e.isAllDay && !e.readOnly && e.rsvp !== "declined").map((e) => ({ ...e, label: e.title || "Busy" })),
        ...invites.flatMap((t) => {
          const c = t.calendarInvite;
          return c && !c.isAllDay && c.method !== "cancel" && c.rsvp !== "declined" && t.mailbox !== "trash" && t.mailbox !== "spam"
            ? [{ ...c, label: c.title || t.subject || "Invitation" }]
            : [];
        }),
        ...offers.flatMap((o) => o.slots.map((s) => ({ ...s, label: o.company ? `Offered to ${o.company}` : "Offered" }))),
      ]
        .map((b) => ({ start: Date.parse(b.startAt), end: Date.parse(b.endAt), label: b.label }))
        .filter((b) => b.end > b.start)
        .toSorted((a, b) => a.start - b.start),
    [events, invites, offers],
  );
}
function AvailabilityWeekGrid({ zone, slots, onChange }) {
  const sortedBusy = useNamedBusy(),
    [week, setWeek] = React.useState(() => mondayOf(todayIn(zone))),
    [drag, setDrag] = React.useState(null),
    scroller = React.useRef(null),
    days = Array.from({ length: GRID_DAYS }, (_, i) => addDays(week, i)),
    now = Date.now(),
    at = (day, minute) => zonedMinuteToTimestamp(day, minute, zone),
    rows = (GRID_LAST_MINUTE - GRID_FIRST_MINUTE) / GRID_STEP,
    minuteAt = (e) => {
      const row = Math.floor((e.clientY - e.currentTarget.getBoundingClientRect().top) / GRID_ROW_PX);
      return GRID_FIRST_MINUTE + Math.min(rows - 1, Math.max(0, row)) * GRID_STEP;
    },
    /** The part of [start, end) on this day's grid, as top and height in pixels. */
    place = (day, start, end) => {
      const top = at(day, GRID_FIRST_MINUTE),
        bottom = at(day, GRID_LAST_MINUTE),
        from = Math.max(start, top),
        to = Math.min(end, bottom);
      if (to <= from) return null;
      // Clock minutes, not elapsed time, so rows stay on their labels on a clock-change day.
      const px = (ms) => {
        if (ms >= bottom) return ((GRID_LAST_MINUTE - GRID_FIRST_MINUTE) / GRID_STEP) * GRID_ROW_PX;
        const clock = Y(new Date(ms).toISOString(), zone);
        return ((clock.getHours() * 60 + clock.getMinutes() - GRID_FIRST_MINUTE) / GRID_STEP) * GRID_ROW_PX;
      };
      return { top: px(from), height: Math.max(px(to) - px(from), 3) };
    },
    finish = () => {
      if (!drag) return;
      const first = Math.min(drag.from, drag.to),
        last = Math.max(drag.from, drag.to) + GRID_STEP,
        span = { start: Math.max(now, at(drag.day, first)), end: at(drag.day, last) };
      setDrag(null);
      if (span.end <= span.start) return;
      const free = findFreeGaps(span, sortedBusy).map((g) => ({ startAt: new Date(g.start).toISOString(), endAt: new Date(g.end).toISOString() }));
      if (free.length) onChange(mergeSlots([...slots, ...free]));
    },
    weekLabel = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }),
    dayLabel = new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric" }),
    hourLabel = (minute) => new Intl.DateTimeFormat(undefined, { hour: "numeric" }).format(new Date(2000, 0, 1, 0, minute)),
    rangeLabel = (slot) => formatTimeRangeAcrossDays(Y(slot.startAt, zone).toISOString(), Y(slot.endAt, zone).toISOString()),
    columns = { gridTemplateColumns: `2.5rem repeat(${GRID_DAYS}, 1fr)` };
  React.useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = ((7 * 60) / GRID_STEP) * GRID_ROW_PX;
  }, []);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className={LABEL_CLASS}>
          Drag to offer times · {getTimeZoneAbbreviation(zone)}
        </span>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <button type="button" aria-label="Previous week" onClick={() => setWeek(addDays(week, -7))} className="pressable rounded p-1 hover:bg-secondary hover:text-foreground cursor-pointer">
            <ChevronLeft aria-hidden="true" className="size-3.5" />
          </button>
          <span className="tabular-nums">
            {weekLabel.format(days[0])} – {weekLabel.format(days[GRID_DAYS - 1])}
          </span>
          <button type="button" aria-label="Next week" onClick={() => setWeek(addDays(week, 7))} className="pressable rounded p-1 hover:bg-secondary hover:text-foreground cursor-pointer">
            <ChevronRight aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      </div>
      <div className="grid text-muted-foreground" style={{ ...columns, fontSize: 10.5 }}>
        <span />
        {days.map((day) => (
          <span key={day.getTime()} className="text-center">
            {dayLabel.format(day)}
          </span>
        ))}
      </div>
      <div ref={scroller} className="grid select-none rounded-lg border border-border bg-card" style={{ ...columns, maxHeight: 22 * GRID_ROW_PX, overflowY: "auto" }}>
        <div className="relative" style={{ height: rows * GRID_ROW_PX, fontSize: 10 }}>
          {Array.from({ length: rows / 2 }, (_, i) => (
            <span key={i} className="absolute right-1 text-muted-foreground" style={{ top: i * 2 * GRID_ROW_PX }}>
              {hourLabel(GRID_FIRST_MINUTE + i * 60)}
            </span>
          ))}
        </div>
        {days.map((day) => {
          const past = place(day, at(day, GRID_FIRST_MINUTE), now),
            picking = drag && drag.day.getTime() === day.getTime() ? place(day, at(day, Math.min(drag.from, drag.to)), at(day, Math.max(drag.from, drag.to) + GRID_STEP)) : null;
          return (
            <div
              key={day.getTime()}
              role="presentation"
              className="relative touch-none border-l border-border"
              style={{
                height: rows * GRID_ROW_PX,
                cursor: "crosshair",
                backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${2 * GRID_ROW_PX - 1}px, var(--border) ${2 * GRID_ROW_PX - 1}px ${2 * GRID_ROW_PX}px)`,
              }}
              onPointerDown={(e) => {
                // Keeps the drag when the pointer leaves the column; a pen or touch may not allow it.
                if (e.currentTarget.hasPointerCapture?.(e.pointerId) === false) {
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {}
                }
                const minute = minuteAt(e);
                setDrag({ day, from: minute, to: minute });
              }}
              onPointerMove={(e) => drag && drag.day.getTime() === day.getTime() && setDrag({ ...drag, to: minuteAt(e) })}
              onPointerUp={finish}
              onPointerCancel={() => setDrag(null)}
            >
              {past && <div className="pointer-events-none absolute inset-x-0" style={{ ...past, background: "repeating-linear-gradient(135deg, color-mix(in oklab, var(--muted-foreground) 14%, transparent) 0 4px, transparent 4px 8px)" }} />}
              {sortedBusy.map((b, i) => {
                const box = place(day, b.start, b.end);
                return (
                  box && (
                    <div key={i} title={b.label} className="pointer-events-none absolute inset-x-1 overflow-hidden rounded border-l border-border px-1 text-foreground" style={{ ...box, fontSize: 10, background: "color-mix(in oklab, var(--muted-foreground) 28%, transparent)" }}>
                      {box.height >= GRID_ROW_PX - 4 ? b.label : null}
                    </div>
                  )
                );
              })}
              {slots.map((slot) => {
                const box = place(day, Date.parse(slot.startAt), Date.parse(slot.endAt));
                return (
                  box && (
                    <button
                      key={slot.startAt}
                      type="button"
                      title="Remove this time"
                      aria-label={`Remove ${rangeLabel(slot)}`}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => onChange(slots.filter((s) => s !== slot))}
                      className="absolute inset-x-1 overflow-hidden rounded border border-primary/50 bg-primary/15 px-1 text-left text-primary cursor-pointer"
                      style={{ ...box, fontSize: 10 }}
                    >
                      {rangeLabel(slot)}
                    </button>
                  )
                );
              })}
              {picking && <div className="pointer-events-none absolute inset-x-1 rounded border border-dashed border-primary/50 bg-primary/15" style={picking} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
export {
  AvailabilityWeekGrid,
  AvailabilityLimitFields,
  defaultAvailabilityAsk,
  LABEL_CLASS,
  OfferedSlotsList,
  resolveProfileZone,
  FIELD_CLASS,
  AvailabilityDatePicker,
  useAvailabilityEditor,
  zonedMinuteToTimestamp,
  getNoFreeTimeMessage,
  findProfileForAccount,
  useAvailabilityPlanner,
};
