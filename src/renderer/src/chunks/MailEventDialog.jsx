import { CalendarPlus, Check, AlertTriangle, ChevronDown } from "lucide-react";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import {
  parseTimeZone,
  zonedPartsToUtcMs,
  createCachedFindById,
  DialogRoot,
  AppDialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  useAppStore,
  useCalendarTimeZone,
  getCompanyNameFromEmail,
  centralControlApi,
  getIpcErrorMessage,
  Spinner,
  AppButton,
  DEFAULT_ALERT_MINUTES,
  formatEventWhen,
  getLocalTimeZone,
  CheckboxMark,
  ad as U,
  curatedTimeZones,
  DatePickerField,
  formatDateKey,
  aq as Se,
  Select,
  SelectTrigger,
  SelectValue,
  AppSelectContent,
  AppSelectGroup,
  AppSelectItem,
  formatDurationMinutes,
  getTimeZoneCityName,
  getTimeZoneAbbreviation,
  formatTimeRangeWithZone,
} from "../main.jsx";
import { AnimatedHeight } from "./animated-height.jsx";
import { resolveProfileZone, findProfileForAccount, LABEL_CLASS, FIELD_CLASS } from "./availability.jsx";
function getMeetingTimeRange(t) {
  const i = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t.date),
    s = /^(\d{2}):(\d{2})$/.exec(t.time),
    d = parseTimeZone(t.timeZone);
  if (!i || !s || !d || !(t.durationMinutes > 0)) return null;
  const [x, h, l] = i.slice(1).map(Number),
    [o, g] = s.slice(1).map(Number),
    u = zonedPartsToUtcMs(
      {
        year: x,
        month: h,
        day: l,
        hour: o,
        minute: g,
      },
      d,
    );
  return {
    start: u,
    end: u + t.durationMinutes * 6e4,
  };
}
function buildEventInputFromMeeting(t, i) {
  const s = getMeetingTimeRange(t);
  if (!s) return null;
  const d = t.meetingUrl.trim(),
    x = t.location.trim(),
    h = [t.notes.trim(), x && d ? `Join: ${d}` : ""].filter(Boolean).join(`

`),
    l = t.title.trim() || "Meeting",
    o = t.company.trim();
  return {
    accountId: t.accountId,
    title: o && !l.toLowerCase().includes(o.toLowerCase()) ? `${o} · ${l}` : l,
    startAt: new Date(s.start).toISOString(),
    endAt: new Date(s.end).toISOString(),
    tone: "lavender",
    location: x || d || undefined,
    meetingUrl: d || undefined,
    attendees: [],
    notes: h || undefined,
    alertMinutes: i,
  };
}
const durationOptionsMinutes = [15, 30, 45, 60, 90, 120, 180, 240],
  selectThreadById = createCachedFindById();
function getMeetingsIntroText(t) {
  return t > 1
    ? `+ai found ${t} meetings in the email. Tick the ones to add, and open one to check or change it.`
    : t === 1
      ? "+ai read the email for the meeting it arranges. Check it before it goes on your calendar."
      : "+ai reads the email for the meetings it arranges, for you to check before they go on your calendar.";
}
function getClashingEvents(t, i) {
  return t
    ? i.filter(
        (s) => !s.isAllDay && s.rsvp !== "declined" && Date.parse(s.startAt) < t.end && Date.parse(s.endAt) > t.start,
      )
    : [];
}
function findExistingEventForRange(t, i) {
  if (t) return getClashingEvents(t, i).find((s) => Date.parse(s.startAt) === t.start && Date.parse(s.endAt) === t.end);
}
function MailEventDialog({ target, onClose }) {
  const s = target ? `${target.threadId}/${target.messageId}` : null,
    [d, x] = React.useState(s);
  s !== null && s !== d && x(s);
  const [h, l] = React.useState({
    key: "",
    count: 0,
  });
  return (
    <DialogRoot open={target !== null} onOpenChange={(o) => !o && onClose()}>
      <AppDialogContent className="max-h-[calc(100vh-2rem)] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add to Calendar</DialogTitle>
          <DialogDescription>{getMeetingsIntroText(h.key === (s ?? d) ? h.count : 0)}</DialogDescription>
        </DialogHeader>
        {target && s && (
          <MailMeetingsForm
            key={s}
            target={target}
            onFound={(o) =>
              l({
                key: s,
                count: o,
              })
            }
            onDone={onClose}
          />
        )}
      </AppDialogContent>
    </DialogRoot>
  );
}
function MailMeetingsForm({ target, onFound, onDone }) {
  const d = useAppStore((n) => selectThreadById(n.threads, target.threadId)),
    x = useAppStore((n) => n.accounts),
    h = useAppStore((n) => n.profiles),
    l = useAppStore((n) => n.events),
    o = useAppStore((n) => n.createEvent),
    g = useAppStore((n) => n.showUndoBanner),
    u = useCalendarTimeZone(),
    [v, m] = React.useState({
      status: "reading",
    }),
    [y, a] = React.useState(null),
    [p, b] = React.useState(null),
    [q, H] = React.useState(null),
    ie = React.useId(),
    re = d?.messages.find((n) => n.id === target.messageId),
    T = d?.accountId ?? "",
    oe = x.find((n) => n.id === T),
    M = resolveProfileZone(findProfileForAccount(h, T), u),
    K = (n, r, c = false) => {
      const f = {
          accountId: T,
          company: getCompanyNameFromEmail(re?.senderEmail ?? ""),
          title: n.title ?? d?.subject ?? "",
          date: n.date ?? "",
          time: n.time ?? "",
          timeZone: n.timeZone || M,
          durationMinutes: n.durationMinutes ?? 30,
          meetingUrl: n.meetingUrl ?? "",
          location: n.location ?? "",
          notes: n.notes ?? "",
        },
        A = getMeetingTimeRange(f),
        w = !c || !A || (A.end > Date.now() && !findExistingEventForRange(A, l));
      return {
        key: `meeting-${r}`,
        form: f,
        chosen: w,
        added: false,
      };
    },
    O = React.useEffectEvent((n, r) => {
      if (n.length === 0) {
        m({
          status: "failed",
          error: r ?? "The AI found no meeting in this email.",
        });
        return;
      }
      (m({
        status: "ready",
        meetings: n.map((c, f) => K(c, f, n.length > 1)),
      }),
        onFound(n.length));
    });
  if (
    (React.useEffect(() => {
      let n = true;
      const r = centralControlApi.suggestEventFromMail;
      if (!r) {
        O([], "+ai can’t read emails here.");
        return;
      }
      return (
        r(target.threadId, target.messageId).then(
          (c) => n && O(c.suggestions, c.error),
          (c) => n && O([], getIpcErrorMessage(c, "Couldn’t read the email")),
        ),
        () => {
          n = false;
        }
      );
    }, [target.threadId, target.messageId]),
    v.status === "reading")
  )
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-xs text-muted-foreground">
        <Spinner size={24} />
        <span aria-live="polite">Reading the email…</span>
        <AppButton size="sm" variant="outline" onClick={onDone}>
          Cancel
        </AppButton>
      </div>
    );
  if (v.status === "failed")
    return (
      <div className="flex flex-col gap-3 pt-1">
        <p role="alert" className="text-xs text-destructive">
          {v.error}
        </p>
        <div className="flex justify-end gap-2">
          <AppButton size="sm" variant="outline" onClick={onDone}>
            Cancel
          </AppButton>
          <AppButton
            size="sm"
            onClick={() =>
              m({
                status: "ready",
                meetings: [K({}, 0)],
              })
            }
          >
            Fill In by Hand
          </AppButton>
        </div>
      </div>
    );
  const k = v.meetings,
    E = (n) =>
      m((r) =>
        r.status === "ready"
          ? {
              ...r,
              meetings: n(r.meetings),
            }
          : r,
      ),
    P = (n, r) =>
      E((c) =>
        c.map((f) =>
          f.key === n
            ? {
                ...f,
                form: {
                  ...f.form,
                  ...r,
                },
              }
            : f,
        ),
      ),
    $ = k.filter((n) => n.chosen && !n.added),
    C = $.flatMap((n) => {
      const r = buildEventInputFromMeeting(n.form, [DEFAULT_ALERT_MINUTES]);
      return r
        ? [
            {
              meeting: n,
              input: r,
            },
          ]
        : [];
    }),
    V = C.length === $.length,
    Z = k.length === 1 ? k[0] : null,
    ce = async () => {
      if (C.length === 0 || !V) return;
      const n = k.filter((c) => c.added).length,
        r = n + C.length > 1;
      H(null);
      for (const [c, { meeting: f, input: A }] of C.entries()) {
        b({
          done: c,
          of: C.length,
        });
        try {
          await o(A, {
            quiet: r,
          });
        } catch (w) {
          (H(
            r
              ? `Couldn’t add “${f.form.title.trim() || "Meeting"}”: ${getIpcErrorMessage(w, "try again.")}`
              : getIpcErrorMessage(w, "Couldn’t add the event. Try again."),
          ),
            b(null));
          return;
        }
        E((w) =>
          w.map((z) =>
            z.key === f.key
              ? {
                  ...z,
                  added: true,
                }
              : z,
          ),
        );
      }
      (r && g(`Scheduled ${n + C.length} meetings`), onDone());
    };
  return (
    <form
      onSubmit={(n) => {
        (n.preventDefault(), ce());
      }}
      className="mt-1 flex flex-col gap-3"
    >
      <p className="text-[11px] text-muted-foreground">
        {"Adds to the calendar of "}
        <span translate="no">{oe?.email ?? "this account"}</span>
        {" only. No one is invited."}
      </p>
      {Z ? (
        <MeetingFormFields
          form={Z.form}
          onChange={(n) => P(Z.key, n)}
          withCompany={true}
          homeZone={M}
          calendarZone={u}
          events={l}
        />
      ) : (
        <>
          {
            <CompanyField
              id={`${ie}-company`}
              value={k[0].form.company}
              onChange={(n) =>
                E((r) =>
                  r.map((c) => ({
                    ...c,
                    form: {
                      ...c.form,
                      company: n,
                    },
                  })),
                )
              }
            />
          }
          <ul
            aria-label="Meetings in the email"
            className="divide-y divide-border overflow-hidden rounded-xl border border-border"
          >
            {k.map((n) => (
              <ExtractedMeetingRow
                key={n.key}
                meeting={n}
                open={y === n.key}
                onToggleOpen={() => a(y === n.key ? null : n.key)}
                onTick={() =>
                  E((r) =>
                    r.map((c) =>
                      c.key === n.key
                        ? {
                            ...c,
                            chosen: !c.chosen,
                          }
                        : c,
                    ),
                  )
                }
                onChange={(r) => P(n.key, r)}
                homeZone={M}
                calendarZone={u}
                events={l}
              />
            ))}
          </ul>
        </>
      )}
      {q && (
        <p role="alert" className="text-xs text-destructive">
          {q}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-1">
        <AppButton type="button" variant="outline" onClick={onDone}>
          Cancel
        </AppButton>
        <AppButton type="submit" disabled={p !== null || $.length === 0 || !V}>
          {p ? <Spinner size={14} tone="current" /> : <CalendarPlus aria-hidden="true" />}
          {p
            ? p.of > 1
              ? `Adding ${p.done + 1} of ${p.of}…`
              : "Adding…"
            : $.length > 1
              ? `Add ${$.length} to Calendar`
              : "Add to Calendar"}
        </AppButton>
      </div>
    </form>
  );
}
function CompanyField({ id, value, onChange }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={LABEL_CLASS}>
        Company
      </label>
      <input
        id={id}
        autoComplete="off"
        value={value}
        onChange={(d) => onChange(d.target.value)}
        placeholder="e.g. Acme"
        className={FIELD_CLASS}
      />
    </div>
  );
}
function ExtractedMeetingRow({ meeting, open, onToggleOpen, onTick, onChange, homeZone, calendarZone, events }) {
  const g = React.useId(),
    { form } = meeting,
    v = form.title.trim() || "Meeting",
    m = getMeetingTimeRange(form),
    y = m
      ? formatEventWhen(
          {
            startAt: new Date(m.start).toISOString(),
            endAt: new Date(m.end).toISOString(),
            isAllDay: false,
          },
          form.timeZone === (calendarZone ?? getLocalTimeZone()) ? calendarZone : form.timeZone,
        )
      : "Needs a date and time";
  if (meeting.added)
    return (
      <li className="flex items-center gap-1 py-1.5 pr-3 pl-1.5">
        <span className="flex size-8 shrink-0 items-center justify-center text-success">
          {<Check aria-hidden="true" className="size-4" strokeWidth={2.5} />}
        </span>
        <span className="min-w-0 flex-1 px-1.5 py-1">
          <span className="block truncate text-[13px] font-semibold text-foreground">{v}</span>
          <span className="block truncate text-[11px] text-success">
            {"On your calendar · "}
            {y}
          </span>
        </span>
      </li>
    );
  const a = m !== null && m.end <= Date.now(),
    p = open ? undefined : findExistingEventForRange(m, events),
    b = open || p ? [] : getClashingEvents(m, events);
  return (
    <li>
      <div className="flex items-center gap-1 p-1.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={meeting.chosen}
          aria-label={`Add “${v}”`}
          onClick={onTick}
          className="group/check pressable flex size-8 shrink-0 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <CheckboxMark checked={meeting.chosen} />
        </button>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? g : undefined}
          onClick={onToggleOpen}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-foreground/[0.04] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className={U("min-w-0 flex-1 transition-opacity duration-150", !meeting.chosen && "opacity-55")}>
            <span className="block truncate text-[13px] font-semibold text-foreground">{v}</span>
            <span className={U("block truncate text-[11px]", m ? "text-muted-foreground" : "text-(--cal-coral-fg)")}>
              {a ? `${y} · Already over` : y}
            </span>
            {p ? (
              <span className="flex items-center gap-1 text-[11px] text-success">
                {<Check aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.5} />}
                <span className="truncate">On your calendar already, as “{p.title}”</span>
              </span>
            ) : b.length > 0 ? (
              <span className="flex items-center gap-1 text-[11px] text-(--cal-coral-fg)">
                {<AlertTriangle aria-hidden="true" className="size-3 shrink-0" />}
                <span className="truncate">
                  Overlaps “{b[0].title}”{b.length > 1 ? ` and ${b.length - 1} more` : ""}
                </span>
              </span>
            ) : null}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={U(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </button>
      </div>
      <AnimatedHeight>
        {open && (
          <div id={g} className="flex flex-col gap-3 border-t border-border bg-secondary/35 px-3 pt-3 pb-3.5">
            {
              <MeetingFormFields
                form={form}
                onChange={onChange}
                withCompany={false}
                homeZone={homeZone}
                calendarZone={calendarZone}
                events={events}
              />
            }
          </div>
        )}
      </AnimatedHeight>
    </li>
  );
}
function MeetingFormFields({ form, onChange, withCompany, homeZone, calendarZone, events }) {
  const l = React.useId(),
    o = getMeetingTimeRange(form),
    g = calendarZone ?? getLocalTimeZone(),
    u = getClashingEvents(o, events),
    v = [...new Set([form.timeZone, homeZone, g, getLocalTimeZone(), ...curatedTimeZones.map((a) => a.id)])],
    m = durationOptionsMinutes.includes(form.durationMinutes)
      ? durationOptionsMinutes
      : [...durationOptionsMinutes, form.durationMinutes].toSorted((a, p) => a - p),
    y = (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${l}-title`} className={LABEL_CLASS}>
          Title
        </label>
        <input
          id={`${l}-title`}
          autoComplete="off"
          value={form.title}
          onChange={(a) =>
            onChange({
              title: a.target.value,
            })
          }
          placeholder="e.g. HR interview"
          className={FIELD_CLASS}
        />
      </div>
    );
  return (
    <>
      {withCompany ? (
        <div className="grid grid-cols-2 gap-3">
          {
            <CompanyField
              id={`${l}-company`}
              value={form.company}
              onChange={(a) =>
                onChange({
                  company: a,
                })
              }
            />
          }
          {y}
        </div>
      ) : (
        y
      )}
      <div className="grid grid-cols-[1fr_auto_auto] gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${l}-date`} className={LABEL_CLASS}>
            Date
          </label>
          <DatePickerField
            id={`${l}-date`}
            value={form.date}
            today={formatDateKey(Se(Date.now(), form.timeZone))}
            onChange={(a) =>
              onChange({
                date: a,
              })
            }
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${l}-time`} className={LABEL_CLASS}>
            Starts
          </label>
          <input
            id={`${l}-time`}
            type="time"
            required={true}
            value={form.time}
            onChange={(a) =>
              onChange({
                time: a.target.value,
              })
            }
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${l}-duration`} className={LABEL_CLASS}>
            Lasts
          </label>
          <Select
            value={String(form.durationMinutes)}
            onValueChange={(a) =>
              onChange({
                durationMinutes: Number(a),
              })
            }
          >
            <SelectTrigger id={`${l}-duration`} size="sm" className="h-9 w-28">
              <SelectValue />
            </SelectTrigger>
            <AppSelectContent align="end">
              <AppSelectGroup>
                {m.map((a) => (
                  <AppSelectItem key={a} value={String(a)}>
                    {formatDurationMinutes(a)}
                  </AppSelectItem>
                ))}
              </AppSelectGroup>
            </AppSelectContent>
          </Select>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${l}-zone`} className={LABEL_CLASS}>
          Time zone
        </label>
        <Select
          value={form.timeZone}
          onValueChange={(a) =>
            onChange({
              timeZone: a,
            })
          }
        >
          <SelectTrigger id={`${l}-zone`} size="sm" className="h-9 w-full">
            <SelectValue />
          </SelectTrigger>
          <AppSelectContent>
            <AppSelectGroup>
              {v.map((a) => (
                <AppSelectItem key={a} value={a}>
                  {getTimeZoneCityName(a)}
                  {" ("}
                  {getTimeZoneAbbreviation(a, o?.start)})
                </AppSelectItem>
              ))}
            </AppSelectGroup>
          </AppSelectContent>
        </Select>
        {o && form.timeZone !== g && (
          <p className="text-[11px] text-muted-foreground">
            {"On your calendar:"}{" "}
            {new Date(o.start).toLocaleDateString(undefined, {
              weekday: "short",
              month: "short",
              day: "numeric",
              timeZone: g,
            })}
            {", "}
            {formatTimeRangeWithZone(new Date(o.start).toISOString(), new Date(o.end).toISOString(), g)}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${l}-link`} className={LABEL_CLASS}>
          Meeting link
        </label>
        <input
          id={`${l}-link`}
          type="url"
          autoComplete="off"
          value={form.meetingUrl}
          onChange={(a) =>
            onChange({
              meetingUrl: a.target.value,
            })
          }
          placeholder="None"
          className={FIELD_CLASS}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${l}-place`} className={LABEL_CLASS}>
          Place or phone
        </label>
        <input
          id={`${l}-place`}
          autoComplete="off"
          value={form.location}
          onChange={(a) =>
            onChange({
              location: a.target.value,
            })
          }
          placeholder="None"
          className={FIELD_CLASS}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${l}-notes`} className={LABEL_CLASS}>
          Notes
        </label>
        <textarea
          id={`${l}-notes`}
          rows={4}
          value={form.notes}
          onChange={(a) =>
            onChange({
              notes: a.target.value,
            })
          }
          className="field w-full resize-y rounded-lg bg-card px-3 py-2 text-xs"
        />
      </div>
      {u.length > 0 && (
        <p className="flex items-start gap-1.5 text-[11px] text-(--cal-coral-fg)">
          {<AlertTriangle aria-hidden="true" className="mt-px size-3 shrink-0" />}
          <span>
            Overlaps “{u[0].title}”{u.length > 1 ? ` and ${u.length - 1} more` : ""}
            {" on your calendar. It may be this meeting already."}
          </span>
        </p>
      )}
    </>
  );
}
export { MailEventDialog };
