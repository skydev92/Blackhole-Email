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
function OfferedSlotsList({ slots, zone, totalMinutes, handPicked, emptyHint, onRemove, onSuggestAgain }) {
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
                <span className="flex items-center justify-between gap-2 rounded-md bg-(--cal-offer-bg) py-1 pr-1 pl-2 text-xs text-(--cal-offer-fg) tabular-nums">
                  {f}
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
export {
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
