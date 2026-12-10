import { Video, MapPin, Repeat, AlertTriangle, ArrowRight } from "lucide-react";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import {
  ad as j,
  useAppStore,
  useCalendarTimeZone,
  b8 as O,
  e9 as P,
  ea as U,
  convertEventToTimeZone,
  getMeetingProvider,
  ah as L,
  formatTimeRangeWithZone,
  AppButton,
  meetingProviderLabels,
  formatTimeRange,
} from "../main.jsx";
import { overlapsDay } from "./calendar-grid.jsx";
import { useCalendarColorResolver, getEventBaseColor, getEventColorStyle } from "./event-colors.jsx";
const MS_PER_HOUR = 36e5,
  HOUR_ROW_HEIGHT_PX = 30,
  rsvpOptions = [
    {
      status: "accepted",
      label: "Yes",
    },
    {
      status: "tentative",
      label: "Maybe",
    },
    {
      status: "declined",
      label: "No",
    },
  ],
  rsvpStatusBadges = {
    pending: {
      label: "Not answered",
      className: "bg-warning-soft text-warning-soft-foreground",
    },
    accepted: {
      label: "Going",
      className: "bg-success-soft text-success-soft-foreground",
    },
    tentative: {
      label: "Maybe",
      className: "bg-warning-soft text-warning-soft-foreground",
    },
    declined: {
      label: "Not going",
      className: "bg-secondary text-muted-foreground",
    },
  },
  eventToneClasses = {
    lavender: "bg-(--cal-lavender-bg) text-(--cal-lavender-fg)",
    mint: "bg-(--cal-mint-bg) text-(--cal-mint-fg)",
    coral: "bg-(--cal-coral-bg) text-(--cal-coral-fg)",
  },
  monthFormatter = new Intl.DateTimeFormat(undefined, {
    month: "short",
  }),
  dayOfMonthFormatter = new Intl.DateTimeFormat(undefined, {
    day: "numeric",
  }),
  weekdayFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
  }),
  longDateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }),
  hourFormatter = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
  });
function startOfHour(c) {
  const a = new Date(c);
  return (a.setMinutes(0, 0, 0), a.getTime());
}
function layoutConcurrentEvents(c) {
  const a = c.toSorted((o, d) => o.start - d.start || +!!d.invite - +!!o.invite),
    p = [];
  let m = [],
    u = [],
    h = -1 / 0;
  const b = () => {
    for (const o of m) o.lanes = u.length;
    ((m = []), (u = []));
  };
  for (const o of a) {
    o.start >= h && b();
    let d = u.findIndex((x) => x <= o.start);
    d === -1 ? (d = u.push(o.end) - 1) : (u[d] = o.end);
    const r = {
      ...o,
      lane: d,
      lanes: 1,
    };
    (m.push(r), p.push(r), (h = Math.max(h, o.end)));
  }
  return (b(), p);
}
function InviteDayPreview({ start, end, title, answer, cancelled, others, clashIds }) {
  const o = useCalendarColorResolver(),
    d = new Date(start).setHours(0, 0, 0, 0),
    r = Math.max(d, startOfHour(start) - MS_PER_HOUR),
    x = startOfHour(end - 1) + MS_PER_HOUR,
    l = Math.min(d + 24 * MS_PER_HOUR, Math.max(x + MS_PER_HOUR, r + 3 * MS_PER_HOUR)),
    y = [];
  for (let t = r; t < l; t += MS_PER_HOUR) y.push(t);
  const g = layoutConcurrentEvents([
    {
      id: "invite",
      title,
      start,
      end,
      invite: true,
    },
    ...others
      .map((t) => ({
        id: t.id,
        title: t.title,
        start: Date.parse(t.startAt),
        end: Date.parse(t.endAt),
        tone: t.tone,
        color: getEventBaseColor(t, o),
      }))
      .filter((t) => t.start < l && t.end > r)
      .map((t) => ({
        ...t,
        clash: clashIds.has(t.id),
      })),
  ]);
  return (
    <div aria-hidden="true" className="flex w-full select-none @lg:w-56 @lg:shrink-0">
      <div className="relative w-11 shrink-0">
        {y.map((t, i) => (
          <span
            key={t}
            style={{
              top: i * HOUR_ROW_HEIGHT_PX - 6,
            }}
            className="absolute right-2 text-[10px] leading-3 text-muted-foreground tabular-nums"
          >
            {hourFormatter.format(t)}
          </span>
        ))}
      </div>
      <div
        className="relative flex-1 border-l border-border"
        style={{
          height: y.length * HOUR_ROW_HEIGHT_PX,
        }}
      >
        {y.map((t, i) => (
          <div
            key={t}
            style={{
              top: i * HOUR_ROW_HEIGHT_PX,
            }}
            className="absolute inset-x-0 border-t border-border-faint"
          />
        ))}
        {g.map((t) => {
          const i = ((Math.max(t.start, r) - r) / MS_PER_HOUR) * HOUR_ROW_HEIGHT_PX,
            N = Math.max(15, ((Math.min(t.end, l) - Math.max(t.start, r)) / MS_PER_HOUR) * HOUR_ROW_HEIGHT_PX - 2);
          return (
            <div
              key={t.id}
              style={{
                ...(t.color ? getEventColorStyle(t.color) : {}),
                top: i,
                height: N,
                left: `calc(${(t.lane / t.lanes) * 100}% + 3px)`,
                width: `calc(${100 / t.lanes}% - 5px)`,
              }}
              className={j(
                "absolute overflow-hidden rounded-(--cal-chip-radius) px-1.5 py-0.5 text-[10.5px] leading-tight font-semibold",
                t.invite
                  ? cancelled || answer === "declined"
                    ? "border border-dashed border-border text-muted-foreground line-through"
                    : answer === "accepted"
                      ? "bg-primary text-primary-foreground"
                      : "border border-dashed border-primary bg-primary/10 text-primary"
                  : j(
                      t.color ? "cal-event" : eventToneClasses[t.tone ?? "lavender"],
                      t.clash && "ring-1 ring-inset ring-(--cal-coral-bar)",
                    ),
              )}
            >
              <span className="block truncate">{t.title}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
function InviteCard({ thread, invite }) {
  const p = useAppStore((s) => s.events),
    m = useAppStore((s) => s.accounts),
    u = useAppStore((s) => s.updateInviteRsvp),
    h = useAppStore((s) => s.setSurface),
    b = useAppStore((s) => s.inspectEvent),
    o = useCalendarTimeZone(),
    copies = React.useMemo(() => p.filter((n) => P(n, thread.accountId, invite)), [p, thread.accountId, invite]),
    // A repeating meeting shows its next time on the calendar; the invitation's is the one next when it was sent.
    next =
      invite.recurring && !invite.recurrenceId
        ? copies
            .filter((n) => Date.parse(n.endAt) > Date.now())
            .reduce((a, n) => (a && a.startAt <= n.startAt ? a : n), undefined)
        : undefined,
    when = next ?? invite,
    d = Date.parse(when.endAt),
    r = invite.isAllDay ? Date.parse(when.startAt) : O(when.startAt, o).getTime(),
    x = invite.isAllDay ? d : O(when.endAt, o).getTime(),
    l = invite.method === "cancel",
    y = !l && d > Date.now(),
    { copy, others, clashes } = React.useMemo(() => {
      const s = copies,
        M = new Map(m.map((n) => [n.id, n])),
        F = new Date(r),
        S = p
          .filter(
            (n) => !s.includes(n) && !n.isAllDay && !n.readOnly && n.rsvp !== "declined" && !U(n, M.get(n.accountId)),
          )
          .map((n) => convertEventToTimeZone(n, o))
          .filter((n) => overlapsDay(n.startAt, n.endAt, F));
      return {
        copy: next ?? s.find((n) => n.externalEventId) ?? s[0],
        others: S,
        clashes: invite.isAllDay || l ? [] : S.filter((n) => Date.parse(n.startAt) < x && Date.parse(n.endAt) > r),
      };
    }, [p, m, copies, next, invite, r, x, l, o]),
    N = copy?.rsvp ?? invite.rsvp,
    I = invite.organizerName || invite.organizer,
    w = invite.meetingUrl ?? copy?.meetingUrl,
    T = w ? getMeetingProvider(w) : undefined,
    k = invite.location && invite.location !== w && !/^https?:\/\//i.test(invite.location) ? invite.location : null,
    C = invite.method === "publish" ? (copy?.externalEventId ? copy.organizer : undefined) : I,
    E = l
      ? {
          label: "Canceled",
          className: "bg-destructive-soft text-destructive-soft-foreground",
        }
      : rsvpStatusBadges[N],
    z = invite.isAllDay
      ? L(new Date(r), new Date(x))
        ? `${longDateFormatter.format(r)} · All day`
        : `${longDateFormatter.format(r)} – ${longDateFormatter.format(x)}`
      : `${longDateFormatter.format(r)} · ${formatTimeRangeWithZone(when.startAt, when.endAt, o)}`;
  return (
    <section
      aria-label="Meeting invitation"
      className="@container overflow-hidden rounded-xl border border-border bg-card spark-card-shadow"
    >
      <div className="flex flex-col gap-4 p-4 @lg:flex-row">
        <div className="flex min-w-0 flex-1 gap-3.5">
          <div
            aria-hidden="true"
            className="flex w-12 shrink-0 flex-col items-center self-start overflow-hidden rounded-lg border border-border bg-background text-center"
          >
            <span
              className={j(
                "w-full py-0.5 text-[10px] font-semibold tracking-wide uppercase",
                l ? "bg-muted-foreground text-background" : "bg-primary text-primary-foreground",
              )}
            >
              {monthFormatter.format(r)}
            </span>
            <span className="pt-0.5 text-lg leading-6 font-semibold text-foreground tabular-nums">
              {dayOfMonthFormatter.format(r)}
            </span>
            <span className="pb-1 text-[10px] font-medium text-muted-foreground">{weekdayFormatter.format(r)}</span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-start gap-2">
              <h2
                className={j(
                  "min-w-0 flex-1 text-sm leading-snug font-semibold text-pretty",
                  l ? "text-muted-foreground line-through" : "text-foreground",
                )}
              >
                {invite.title}
              </h2>
              <span className={j("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold", E.className)}>
                {E.label}
              </span>
            </div>
            <p className="text-xs text-muted-foreground tabular-nums">{z}</p>
            {I && (
              <p className="truncate text-xs text-muted-foreground">
                <span translate="no" className="font-medium text-foreground" title={invite.organizer}>
                  {I}
                </span>{" "}
                {l ? "canceled this meeting" : "invited you"}
              </p>
            )}
            {(w || k || invite.recurring) && !l && (
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                {w && d > Date.now() && (
                  <AppButton size="sm" asChild={true}>
                    <a href={w} target="_blank" rel="noreferrer">
                      <Video aria-hidden="true" />
                      Join{T ? ` ${meetingProviderLabels[T]}` : ""}
                    </a>
                  </AppButton>
                )}
                {k && (
                  <span className="inline-flex max-w-full min-w-0 items-center gap-1 rounded-md bg-secondary px-2 py-1 text-[11px] text-foreground">
                    <MapPin aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
                    <span className="truncate">{k}</span>
                  </span>
                )}
                {invite.recurring && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-[11px] text-muted-foreground">
                    {<Repeat aria-hidden="true" className="size-3" />}
                    Repeats
                  </span>
                )}
              </div>
            )}
            {clashes.length > 0 && (
              <p className="mt-0.5 flex items-start gap-1.5 rounded-md bg-(--cal-coral-bg) px-2 py-1.5 text-[11px] text-(--cal-coral-fg)">
                <AlertTriangle aria-hidden="true" className="mt-px size-3 shrink-0" />
                <span>
                  {"Overlaps "}
                  {clashes
                    .slice(0, 2)
                    .map((s) => `${s.title} (${formatTimeRange(s.startAt, s.endAt)})`)
                    .join(" and ")}
                  {clashes.length > 2 ? ` and ${clashes.length - 2} more` : ""}
                </span>
              </p>
            )}
          </div>
        </div>
        {!invite.isAllDay && (
          <InviteDayPreview
            start={r}
            end={x}
            title={invite.title}
            answer={N}
            cancelled={l}
            others={others}
            clashIds={new Set(clashes.map((s) => s.id))}
          />
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-subtle px-4 py-2.5">
        {y ? (
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium text-muted-foreground">Going?</span>
            <div className="flex items-center gap-1.5">
              {rsvpOptions.map(({ status, label }) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={N === status}
                  title={C ? `${C} gets your answer` : "Stays on your calendar. The sender isn’t told."}
                  onClick={() => {
                    u(thread.id, status);
                  }}
                  className={j(
                    "pressable h-7 rounded-full px-3 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    N === status
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            {!C && (
              <span className="hidden text-[11px] text-muted-foreground @lg:inline">Kept on your calendar only</span>
            )}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">
            {l ? "It’s no longer on your calendar." : "This meeting has ended."}
          </span>
        )}
        {copy && !l && (
          <AppButton
            size="sm"
            variant="ghost"
            onClick={() => {
              (h("calendar"), b(copy.id));
            }}
          >
            Open in Calendar
            <ArrowRight aria-hidden="true" />
          </AppButton>
        )}
      </div>
    </section>
  );
}
export { InviteCard };
