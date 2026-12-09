import {
  CalendarClock,
  Repeat,
  AlertTriangle,
  CalendarPlus,
  X as as,
  Plus,
  Copy,
  Trash,
  Ellipsis,
  Eye,
  Palette,
  RotateCcw,
  ChevronDown,
  Lock,
  Check,
  Settings2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Sparkles,
  RotateCw,
  Pencil,
  Video,
  ExternalLink,
  Users,
  Bell,
  MapPin,
  FileText,
  Mail,
  CopyPlus,
  ArrowRightToLine,
  Clock,
  CalendarDays,
  ClipboardPaste,
  Star,
  ChevronsRightLeft,
  ChevronsLeftRight,
  ArrowLeft,
  Send,
  PanelRight,
} from "lucide-react";
import { ToggleGroup as ToggleGroupPrimitive, RadioGroup as RadioGroupPrimitive } from "radix-ui";
import React from "react";
import ReactDOM from "react-dom";
import jsxRuntime from "react/jsx-runtime";
import {
  b8 as me,
  formatMonthDayTime,
  formatTimeRangeAcrossDays,
  ad as E,
  formatEventDateRange,
  getEventEndDate,
  applyTimeZoneToDate,
  getDayRangeIso,
  formatMinutesAsTime,
  formatWeekdayShort,
  ah as ve,
  IS_MAC,
  europeanCountries,
  normalizeHolidayCountryCodes,
  getHolidayCountryName,
  sumEventMinutes,
  formatDurationMinutes,
  formatDayOfMonth,
  formatAvailabilityText,
  formatFullDateTime,
  useAppStore,
  sumRemainingEventMinutes,
  getAvailabilityReplyState,
  useCalendarTimeZone,
  Select,
  SelectTrigger,
  SelectValue,
  AppSelectContent,
  AppSelectGroup,
  AppSelectItem,
  AppButton,
  CheckboxMark,
  profileColorPalette,
  AppPopover,
  AppDropdownMenu,
  AppPopoverAnchor,
  AppDropdownMenuTrigger,
  AppDropdownMenuContent,
  AppDropdownMenuLabel,
  AppDropdownMenuSeparator,
  AppDropdownMenuItem,
  getValidCalendarColors,
  resolveAccountColor,
  hasMultipleCalendars,
  resolveSubCalendarColor,
  countCustomCalendarColors,
  cO as Cl,
  describeHexColor,
  getInitials,
  TitleBarActions,
  formatMonthAndYear,
  getTimeZoneAbbreviation,
  getLocalTimeZone,
  reportSettingSaveError,
  DEFAULT_ALERT_MINUTES,
  formatDateKey as it,
  getEventAlertMinutes,
  labelColorOptions,
  e_ as Co,
  formatTimeRangeWithZone,
  AppPopoverTrigger,
  getRepeatPresets,
  areRepeatRulesEqual,
  describeRepeat,
  DialogRoot,
  AppDialogContent,
  getCalendarDayWeekday,
  getWeekOfMonth,
  f4 as Al,
  getRepeatWeekdays,
  formatCalendarDay,
  addDaysToCalendarDay,
  MAX_REPEAT_INTERVAL,
  MAX_REPEAT_COUNT,
  weekdayNames,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  weekdayShortNames,
  formatOrdinal,
  DatePickerField,
  AppPopoverContent,
  useCurrentMinute,
  parseDateKey,
  rebaseRepeatOnNewStart,
  dateToCalendarDay,
  parseCalendarDay,
  getMinimumRepeatGapDays,
  doesEventFitRepeatInterval,
  formatEventDayLabel,
  getIpcErrorMessage,
  formatDaysAsInterval,
  alertMinuteOptions,
  formatAlertOffset,
  meetingProviderLabels,
  Spinner,
  parseLabeledLines,
  TWO_MINUTES_MS,
  condenseSummaryText,
  MAX_SUMMARY_LENGTH,
  formatShortcutForPlatform,
  splitTextIntoLinkSegments,
  rsvpOptions,
  getAvailableSeriesScopes,
  useShortcutLabel,
  formatEventWhen,
  ft as Xt,
  fu as To,
  fv as Io,
  AppDropdownMenuRadioGroup,
  AppDropdownMenuRadioItem,
  AppDropdownMenuItemIndicator,
  DropdownMenuShortcut,
  ActiveIndicator,
  AppTooltip,
  AppTooltipTrigger,
  AppTooltipContent,
  formatWeekdayDate,
  getCalendarDisplayTimeZones,
  formatTimeZonePickerLabel,
  formatUtcOffset,
  getMinutesOfDayInTimeZone,
  formatZonedClockTime,
  DialogCloseTrigger,
  convertEventToTimeZone,
  getYearsInRange,
  mergeHolidayObservances,
  ea as pc,
  buildEventCopyInput,
  resolveDroppedEventTimes,
  getKeyComboFromEvent,
  bJ as Hs,
  resolveComposeFromAccount,
} from "../main.jsx";
import {
  COMPACT_EVENT_HEIGHT_PX,
  i as Ir,
  clampEventEndMinute,
  layoutOverlappingEvents,
  getEventVerticalPosition,
  HolidayChip,
  describeCalendarColorState,
  DEFAULT_CALENDAR_COLOR,
  ColorLevelPausedNotice,
  CalendarColorSwatchRow,
  CustomColorPopoverContent,
  CalendarColorPicker,
  COLOR_MENU_SWATCH_CLASS,
  HUE_WHEEL_GRADIENT,
  ColorDot,
  AvatarColorPicker,
  HolidayKindFilter,
  CustomColorPicker,
  AddTimeZoneSelect,
  CalendarTimeZoneSelect,
  HolidayDialog,
} from "./CalendarTimeZonePicker.jsx";
import { ProfileWeatherCard } from "./ProfileWeatherCard.jsx";
import { AnimatedHeight } from "./animated-height.jsx";
import {
  useAvailabilityPlanner,
  LABEL_CLASS,
  resolveProfileZone,
  findProfileForAccount,
  FIELD_CLASS,
  AvailabilityLimitFields,
  AvailabilityDatePicker,
  OfferedSlotsList,
  useAvailabilityEditor,
  zonedMinuteToTimestamp,
  getNoFreeTimeMessage,
} from "./availability.jsx";
import { useCalendarConflicts, collectConflictedEventIds } from "./calendar-conflicts.jsx";
import {
  getDayMinuteRange,
  groupEventsByDay,
  getHourLabelTopPx,
  clipSpanToDay,
  overlapsDay,
} from "./calendar-grid.jsx";
import {
  getEventSwatchProps,
  getEventColorStyle,
  toneClassNames,
  EVENT_HIGHLIGHT_CLASS,
  getHighlightedEventStyle,
  getEventBarColor,
  getCustomEventColor,
  EVENT_BAR_CLASS,
  resolveCssColor,
  groupAccountsByProfile,
  getEventBaseColor,
  useCalendarColorResolver,
  useTopHighlightColors,
  useEventColorInfo,
  getEventSurfaceProps,
} from "./event-colors.jsx";
import { formatOfferZoneNote } from "./offer-zone-note.jsx";
import { Switch } from "./switch.jsx";
const ToggleGroupRoot = ToggleGroupPrimitive.Root;
const ToggleGroupItem = ToggleGroupPrimitive.Item;
const RadioGroup = RadioGroupPrimitive.RadioGroup;
const RadioGroupItem = RadioGroupPrimitive.Item;
const RadioGroupIndicator = RadioGroupPrimitive.Indicator;
function addDaysAtMidnight(t, n) {
  return new Date(t.getFullYear(), t.getMonth(), t.getDate() + n, 0, 0, 0, 0);
}
function getLastDayOfRange(t, n) {
  return addDaysAtMidnight(t, n - 1);
}
function buildAgendaItems(t, n, a, r, o) {
  const l = t.getTime(),
    i = addDaysAtMidnight(t, n).getTime(),
    m = (f, x) => Date.parse(x) > l && Date.parse(f) < i,
    c = a.flatMap((f) =>
      f.slots.flatMap((x) => {
        const g = me(x.startAt, o).toISOString(),
          w = me(x.endAt, o).toISOString();
        return m(g, w)
          ? [
              {
                kind: "availability",
                key: `${f.id}-${x.startAt}`,
                startAt: g,
                endAt: w,
                offer: f,
              },
            ]
          : [];
      }),
    );
  return [
    ...r.flatMap((f) =>
      m(f.startAt, f.endAt)
        ? [
            {
              kind: "event",
              key: f.id,
              startAt: f.startAt,
              event: f,
            },
          ]
        : [],
    ),
    ...c,
  ].toSorted((f, x) => Date.parse(f.startAt) - Date.parse(x.startAt));
}
const agendaDateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});
function AgendaView({
  items,
  from,
  days,
  accounts,
  calendarColors,
  conflictIds,
  offersLocked,
  onOpenOffer,
  onOpenEvent,
}) {
  const p = agendaDateFormatter.format(getLastDayOfRange(from, days));
  return (
    <div className="flex-1 overflow-y-auto px-6 py-4 pb-20">
      <div className="mx-auto flex max-w-3xl flex-col gap-3">
        {items.length === 0 && (
          <p className="py-16 text-center text-xs text-muted-foreground">
            {"Nothing on the calendar from "}
            {agendaDateFormatter.format(from)}
            {" to "}
            {p}.
          </p>
        )}
        {items.map((f) => {
          if (f.kind === "availability")
            return (
              <button
                key={f.key}
                type="button"
                disabled={offersLocked}
                onClick={() => onOpenOffer(f.offer)}
                title="Time you offered this company, not a meeting. Click to change it."
                className="pressable flex items-center justify-between gap-4 rounded-xl border border-dashed border-(--cal-offer-bar)/60 bg-card p-3.5 text-left hover:border-(--cal-offer-bar) cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span aria-hidden="true" className="cal-availability h-9 w-2 shrink-0 rounded-full" />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                      <CalendarClock aria-hidden="true" className="size-3.5 shrink-0 text-(--cal-offer-bar)" />
                      <span className="truncate">
                        {"Available for "}
                        {f.offer.company}
                      </span>
                    </p>
                    <p className="text-[11px] text-muted-foreground tabular-nums">
                      {formatMonthDayTime(f.startAt)}
                      {" ("}
                      {formatTimeRangeAcrossDays(f.startAt, f.endAt)})
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-(--cal-offer-bg) px-2 py-0.5 text-[10.5px] font-semibold text-(--cal-offer-fg)">
                  Offered
                </span>
              </button>
            );
          const x = f.event,
            g = accounts.find((D) => D.id === x.accountId),
            w = getEventSwatchProps(x, calendarColors);
          return (
            <button
              key={x.id}
              type="button"
              data-event-id={x.id}
              onClick={() => onOpenEvent(x.id)}
              style={x.highlight ? getEventColorStyle(x.highlight) : undefined}
              className={E(
                "pressable flex items-center justify-between gap-4 rounded-xl border p-3.5 text-left spark-card-shadow cursor-pointer",
                x.highlight ? "cal-highlight-card" : "border-border bg-card hover:border-primary/40",
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  aria-hidden="true"
                  style={w.style}
                  className={E("h-9 w-1.5 shrink-0 rounded-full", w.className)}
                />
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                    <span className="truncate">{x.title}</span>
                    {x.series && <Repeat aria-label="Repeats" className="size-3 shrink-0 text-muted-foreground" />}
                    {conflictIds.has(x.id) && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-(--cal-coral-bg) px-1.5 py-px text-[11px] font-semibold text-(--cal-coral-fg)">
                        <AlertTriangle aria-hidden="true" className="size-2.5" />
                        Overlaps
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-muted-foreground tabular-nums">
                    {x.isAllDay
                      ? `${formatEventDateRange(x.startAt, x.endAt)} · All day`
                      : `${formatMonthDayTime(x.startAt)} (${formatTimeRangeAcrossDays(x.startAt, x.endAt)})`}
                  </p>
                </div>
              </div>
              {g && (
                <span translate="no" className="shrink-0 text-[11px] text-muted-foreground">
                  {g.email}
                </span>
              )}
            </button>
          );
        })}
        {items.length > 0 && (
          <p className="pt-1 text-center text-[11px] text-muted-foreground">
            {"Through "}
            {p}
          </p>
        )}
      </div>
    </div>
  );
}
const MINUTES_PER_DAY = 1440;
function getMinutesSinceDayStart(t, n) {
  return (
    Math.round(
      (Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) /
        864e5,
    ) *
      MINUTES_PER_DAY +
    n.getHours() * 60 +
    n.getMinutes()
  );
}
function buildAvailabilityBlocks(t, n, a, r) {
  const o = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime(),
    l = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 1).getTime(),
    i = (m, c) =>
      m.flatMap((p) => {
        const f = me(p.startAt, r),
          x = me(p.endAt, r);
        if (x.getTime() <= o || f.getTime() >= l) return [];
        const g = f.getTime() <= o ? 0 : f.getHours() * 60 + f.getMinutes(),
          w = x.getTime() >= l ? MINUTES_PER_DAY : x.getHours() * 60 + x.getMinutes();
        return w <= g
          ? []
          : [
              {
                key: `${c?.id ?? "draft"}-${p.startAt}`,
                offer: c,
                slotKey: p.startAt,
                startMin: g,
                endMin: w,
                slotStartMin: getMinutesSinceDayStart(a, f),
                slotEndMin: getMinutesSinceDayStart(a, x),
                time: formatTimeRangeAcrossDays(f.toISOString(), x.toISOString()),
              },
            ];
      });
  return [...t.filter((m) => m.id !== n?.id).flatMap((m) => i(m.slots, m)), ...(n ? i(n.slots, null) : [])];
}
const COMPACT_BLOCK_MAX_MINUTES = 40,
  DETAILED_BLOCK_MIN_MINUTES = 60;
function AvailabilityBlockLabel({ choosing, name, time, minutes }) {
  const O = choosing ? CalendarPlus : CalendarClock;
  return minutes < COMPACT_BLOCK_MAX_MINUTES ? (
    <span className="flex min-w-0 items-center gap-1 text-[11px] font-semibold">
      {<O aria-hidden="true" className="size-3 shrink-0" />}
      <span className="truncate">{name}</span>
    </span>
  ) : (
    <span className="block min-w-0">
      <span className="flex items-center gap-1 text-[9.5px] font-bold tracking-wide uppercase opacity-80">
        {<O aria-hidden="true" className="size-2.5 shrink-0" />}
        <span className="truncate">{choosing ? "Choosing" : "Available"}</span>
      </span>
      <span className="block truncate text-[11px] font-semibold">{name}</span>
      {minutes >= DETAILED_BLOCK_MIN_MINUTES && (
        <span className="block truncate text-[10px] font-medium opacity-75 tabular-nums">{time}</span>
      )}
    </span>
  );
}
const AVAILABILITY_BLOCK_HINT = `Drag it to move it, or its top or bottom edge to change it.
Picked: ↑ ↓ move it, Shift+↑ ↓ its end, Alt+↑ ↓ its start, ← → another day, Delete takes it out.`;
function BlockResizeGrip({ edge, short }) {
  return (
    <span
      aria-hidden="true"
      data-grip={edge}
      className={E(
        "absolute inset-x-1 z-[1] flex cursor-ns-resize items-center justify-center",
        short ? "h-1.5" : "h-3",
        edge === "start" && (short ? "-top-[3px]" : "-top-1.5"),
        edge === "end" && (short ? "-bottom-[3px]" : "-bottom-1.5"),
      )}
    >
      <span className="cal-grip-bar h-1 w-6 rounded-full opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus:opacity-100" />
    </span>
  );
}
function AvailabilityBlocks({ placed, draft, moving, onOpen, onRemove, onNudge }) {
  const i = (c, p) => {
      (c.key !== "Enter" && c.key !== " ") || (c.preventDefault(), onOpen(p));
    },
    m = (c, p) => {
      if (c.key === "Delete" || c.key === "Backspace") {
        (c.preventDefault(), onRemove(p.slotKey));
        return;
      }
      if (c.key === "Escape") {
        c.currentTarget.blur();
        return;
      }
      onNudge(p, c) && c.preventDefault();
    };
  return (
    <>
      {placed.map(({ block, topPx, heightPx, column, columns }) => {
        const w = {
            top: `${topPx}px`,
            height: `${heightPx}px`,
            left: `calc(${(column / columns) * 100}% + var(--cal-slot-inset-x, 2px))`,
            width: `calc(${100 / columns}% - var(--cal-slot-inset-x, 2px) * 2)`,
          },
          D = block.endMin - block.startMin,
          M = heightPx < COMPACT_EVENT_HEIGHT_PX,
          b = block.offer,
          k = block.slotStartMin >= 0,
          y = block.slotEndMin <= MINUTES_PER_DAY,
          P = E(!k && "rounded-t-none", !y && "rounded-b-none");
        if (!b) {
          const A = draft?.company.trim() || "New availability";
          return (
            <div
              key={block.key}
              style={w}
              data-slot-key={block.slotKey}
              data-start-min={block.slotStartMin}
              data-end-min={block.slotEndMin}
              role="button"
              tabIndex={0}
              aria-label={`${A}, ${block.time}`}
              aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Shift+ArrowUp Shift+ArrowDown Alt+ArrowUp Alt+ArrowDown Delete"
              title={`${A} · ${block.time}
${AVAILABILITY_BLOCK_HINT}`}
              onKeyDown={(H) => m(H, block)}
              className={E(
                "group absolute z-[5] cursor-grab rounded-(--cal-slot-radius) hover:z-[6] focus:z-[6] focus:outline-none",
                P,
                moving === block.slotKey && "opacity-35",
              )}
            >
              <div
                data-choosing=""
                className={E(
                  "cal-availability flex h-full justify-between gap-0.5 overflow-hidden rounded-(--cal-slot-radius) pl-1.5 group-focus:ring-2 group-focus:ring-(--cal-offer-bar)",
                  P,
                  M ? "items-center leading-3" : "items-start py-1 leading-tight",
                )}
              >
                <AvailabilityBlockLabel choosing={true} name={A} time={block.time} minutes={D} />
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`Remove ${block.time}`}
                  onClick={() => onRemove(block.slotKey)}
                  className="mr-0.5 flex size-4 max-h-full shrink-0 items-center justify-center rounded hover:bg-current/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {jsxRuntime.jsx(as, {
                    "aria-hidden": "true",
                    className: "size-3",
                  })}
                </button>
              </div>
              {k && <BlockResizeGrip edge="start" short={M} />}
              {y && <BlockResizeGrip edge="end" short={M} />}
            </div>
          );
        }
        return (
          <div
            key={block.key}
            style={w}
            data-offer-id={draft ? undefined : b.id}
            role={draft ? undefined : "button"}
            tabIndex={draft ? undefined : 0}
            aria-label={draft ? undefined : `Availability offered to ${b.company}, ${block.time}`}
            title={
              draft
                ? undefined
                : `Available for ${b.company} · ${block.time}
Time you offered them, not a meeting. Click to change it.`
            }
            onKeyDown={draft ? undefined : (A) => i(A, b)}
            className={E(
              "cal-availability absolute z-[5] overflow-hidden rounded-(--cal-slot-radius) px-1.5",
              P,
              M ? "flex items-center leading-3" : "py-1 leading-tight",
              draft
                ? "pointer-events-none opacity-60"
                : "cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            )}
          >
            <AvailabilityBlockLabel choosing={false} name={b.company} time={block.time} minutes={D} />
          </div>
        );
      })}
    </>
  );
}
const MAX_MONTH_CELL_ITEMS = 3;
function splitMonthCellItems(t, n) {
  const a = t.filter(Ir).slice(0, MAX_MONTH_CELL_ITEMS),
    r = n.slice(0, MAX_MONTH_CELL_ITEMS - a.length),
    o = [...a, ...t.filter((l) => !Ir(l)).slice(0, MAX_MONTH_CELL_ITEMS - a.length - r.length)];
  return {
    holidays: o,
    events: r,
    more: t.length + n.length - o.length - r.length,
  };
}
const AVAILABILITY_DAY_MINUTES = 1440,
  SNAP_MINUTES = 15,
  clampValue = (t, n, a) => Math.min(a, Math.max(n, t));
function snapToStep(t) {
  return Math.round(t / SNAP_MINUTES) * SNAP_MINUTES;
}
function stepToNextSnap(t, n) {
  return n > 0 ? (Math.floor(t / SNAP_MINUTES) + 1) * SNAP_MINUTES : (Math.ceil(t / SNAP_MINUTES) - 1) * SNAP_MINUTES;
}
function normalizeBlockDay(t) {
  const n = Math.floor(t.startMin / AVAILABILITY_DAY_MINUTES);
  return n === 0
    ? t
    : {
        dayIndex: t.dayIndex + n,
        startMin: t.startMin - n * AVAILABILITY_DAY_MINUTES,
        endMin: t.endMin - n * AVAILABILITY_DAY_MINUTES,
      };
}
function blockFromDragCells(t, n) {
  const a = t.dayIndex * AVAILABILITY_DAY_MINUTES + t.minutes,
    r = n.dayIndex * AVAILABILITY_DAY_MINUTES + n.minutes;
  return normalizeBlockDay({
    dayIndex: 0,
    startMin: Math.min(a, r),
    endMin: Math.max(a, r) + SNAP_MINUTES,
  });
}
function applyBlockDrag(t, n, a, r, o) {
  if (n === "start") {
    const c =
      (clampValue(t.dayIndex + r, 0, o - 1) - t.dayIndex) * AVAILABILITY_DAY_MINUTES +
      clampValue(snapToStep(t.startMin + a), 0, AVAILABILITY_DAY_MINUTES);
    return normalizeBlockDay({
      ...t,
      startMin: Math.min(c, t.endMin - SNAP_MINUTES),
    });
  }
  if (n === "end") {
    const m = Math.floor((t.endMin - 1) / AVAILABILITY_DAY_MINUTES),
      p =
        (clampValue(t.dayIndex + m + r, 0, o - 1) - t.dayIndex) * AVAILABILITY_DAY_MINUTES +
        clampValue(snapToStep(t.endMin - m * AVAILABILITY_DAY_MINUTES + a), 0, AVAILABILITY_DAY_MINUTES);
    return {
      ...t,
      endMin: Math.max(p, t.startMin + SNAP_MINUTES),
    };
  }
  const l = t.endMin - t.startMin,
    i = clampValue(snapToStep(t.startMin + a), 0, AVAILABILITY_DAY_MINUTES - SNAP_MINUTES);
  return {
    dayIndex: clampValue(t.dayIndex + r, Math.min(0, t.dayIndex), o - 1),
    startMin: i,
    endMin: i + l,
  };
}
function nudgeBlockByKey(t, n, a) {
  const r = t.endMin - t.startMin;
  let o = null;
  if (n.key === "ArrowUp" || n.key === "ArrowDown") {
    const l = n.key === "ArrowUp" ? -1 : 1;
    if (n.shiftKey) {
      const i = (a - t.dayIndex) * AVAILABILITY_DAY_MINUTES;
      o = {
        ...t,
        endMin: clampValue(stepToNextSnap(t.endMin, l), t.startMin + SNAP_MINUTES, i),
      };
    } else if (n.altKey) {
      const i = -t.dayIndex * AVAILABILITY_DAY_MINUTES;
      o = normalizeBlockDay({
        ...t,
        startMin: clampValue(stepToNextSnap(t.startMin, l), i, t.endMin - SNAP_MINUTES),
      });
    } else {
      const i = clampValue(stepToNextSnap(t.startMin, l), 0, AVAILABILITY_DAY_MINUTES - SNAP_MINUTES);
      o = {
        ...t,
        startMin: i,
        endMin: i + r,
      };
    }
  } else if ((n.key === "ArrowLeft" || n.key === "ArrowRight") && !n.shiftKey && !n.altKey) {
    const l = clampValue(t.dayIndex + (n.key === "ArrowLeft" ? -1 : 1), Math.min(0, t.dayIndex), a - 1);
    o = {
      ...t,
      dayIndex: l,
    };
  }
  return o && !isSameBlock(o, t) ? o : null;
}
function isSameBlock(t, n) {
  return t?.dayIndex === n.dayIndex && t.startMin === n.startMin && t.endMin === n.endMin;
}
const EVENT_DRAG_DAY_MINUTES = 1440,
  MS_PER_MINUTE = 6e4,
  clampNumber = (t, n, a) => Math.min(a, Math.max(n, t)),
  getMinutesOfDay = (t) => t.getHours() * 60 + t.getMinutes(),
  addDaysToDate = (t, n) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + n),
  dateAtMinutes = (t, n) => new Date(t.getFullYear(), t.getMonth(), t.getDate(), 0, n),
  snapMinutes = (t) => Math.round(t / SNAP_MINUTES) * SNAP_MINUTES;
function eventToDateRange(t) {
  return {
    start: new Date(t.startAt),
    end: new Date(t.endAt),
  };
}
function eventToDayRange(t) {
  return {
    first: addDaysToDate(new Date(t.startAt), 0),
    last: getEventEndDate(t),
  };
}
function applyEventDrag(t, n, a, r) {
  if (n === "move") {
    const c = dateAtMinutes(
      addDaysToDate(t.start, r),
      clampNumber(snapMinutes(getMinutesOfDay(t.start) + a), 0, EVENT_DRAG_DAY_MINUTES - SNAP_MINUTES),
    );
    return {
      start: c,
      end: new Date(c.getTime() + t.end.getTime() - t.start.getTime()),
    };
  }
  if (n === "start") {
    const c = dateAtMinutes(
        addDaysToDate(t.start, r),
        clampNumber(snapMinutes(getMinutesOfDay(t.start) + a), 0, EVENT_DRAG_DAY_MINUTES),
      ),
      p = t.end.getTime() - SNAP_MINUTES * MS_PER_MINUTE;
    return {
      start: c.getTime() > p ? new Date(p) : c,
      end: t.end,
    };
  }
  const o = getMinutesOfDay(t.end) === 0 && t.end.getTime() > t.start.getTime(),
    l = addDaysToDate(t.end, (o ? -1 : 0) + r),
    i = dateAtMinutes(
      l,
      clampNumber(snapMinutes((o ? EVENT_DRAG_DAY_MINUTES : getMinutesOfDay(t.end)) + a), 0, EVENT_DRAG_DAY_MINUTES),
    ),
    m = t.start.getTime() + SNAP_MINUTES * MS_PER_MINUTE;
  return {
    start: t.start,
    end: i.getTime() < m ? new Date(m) : i,
  };
}
function shiftRangeByDays(t, n) {
  const { start } = t,
    r = new Date(start.getFullYear(), start.getMonth(), start.getDate() + n, start.getHours(), start.getMinutes());
  return {
    start: r,
    end: new Date(r.getTime() + t.end.getTime() - start.getTime()),
  };
}
function applyDayRangeDrag(t, n, a) {
  if (n === "move")
    return {
      first: addDaysToDate(t.first, a),
      last: addDaysToDate(t.last, a),
    };
  if (n === "start") {
    const o = addDaysToDate(t.first, a);
    return {
      first: o > t.last ? t.last : o,
      last: t.last,
    };
  }
  const r = addDaysToDate(t.last, a);
  return {
    first: t.first,
    last: r < t.first ? t.first : r,
  };
}
function isSameDateRange(t, n) {
  return t.start.getTime() === n.start.getTime() && t.end.getTime() === n.end.getTime();
}
function isSameDayRange(t, n) {
  return t.first.getTime() === n.first.getTime() && t.last.getTime() === n.last.getTime();
}
function buildEventTimesFromRange(t, n, a, r) {
  if (a === "end")
    return {
      startAt: t.startAt,
      endAt: applyTimeZoneToDate(n.end, r).toISOString(),
    };
  const o = applyTimeZoneToDate(n.start, r).getTime(),
    l = Date.parse(t.endAt) - Date.parse(t.startAt);
  return {
    startAt: new Date(o).toISOString(),
    endAt: a === "start" ? t.endAt : new Date(o + l).toISOString(),
  };
}
function getDayRangeLength(t) {
  return getDayRangeIso(t.first, t.last);
}
const dayHours = Array.from(
    {
      length: 24,
    },
    (t, n) => n,
  ),
  GRID_DAY_MINUTES = 1440,
  GRID_HOUR_HEIGHT_PX = 64,
  MIN_EVENT_DETAIL_HEIGHT_PX = 45,
  DRAG_SNAP_MINUTES = 15,
  DEFAULT_BLOCK_MINUTES = 60,
  AGENDA_DAYS = 60,
  DRAG_AUTOSCROLL_EDGE_PX = 40,
  DRAG_AUTOSCROLL_MAX_STEP_PX = 7,
  clampToRange = (t, n, a) => Math.min(a, Math.max(n, t));
function formatDateKey(t) {
  const n = String(t.getMonth() + 1).padStart(2, "0"),
    a = String(t.getDate()).padStart(2, "0");
  return `${t.getFullYear()}-${n}-${a}`;
}
function formatEndMinuteLabel(t) {
  return t === GRID_DAY_MINUTES ? "Midnight" : formatMinutesAsTime(t);
}
function formatBlockTimeRange(t, n, a) {
  if (a <= GRID_DAY_MINUTES) return `${formatMinutesAsTime(n)} – ${formatEndMinuteLabel(a)}`;
  const r = new Date(t.getFullYear(), t.getMonth(), t.getDate(), 0, a);
  return `${formatMinutesAsTime(n)} – ${formatWeekdayShort(r)} ${formatMinutesAsTime(a)}`;
}
function formatEventDateTimeRange(t, n, a) {
  const r = formatTimeRangeAcrossDays(t.toISOString(), n.toISOString());
  return a && ve(t, a) ? r : `${formatWeekdayShort(t)} ${r}`;
}
function getSlotRoundingClasses(t, n) {
  return E(!t && "rounded-t-none", !n && "rounded-b-none");
}
function formatCompactTimeRange(t, n) {
  const a = (l) => {
      const i = Math.floor(l / 60) % 24,
        m = l % 60;
      return {
        clock: `${i % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}`,
        meridiem: i < 12 ? "AM" : "PM",
      };
    },
    r = a(t),
    o = a(n);
  return r.meridiem === o.meridiem
    ? `${r.clock}–${o.clock} ${o.meridiem}`
    : `${r.clock} ${r.meridiem}–${o.clock} ${o.meridiem}`;
}
function bindWheelToHorizontalScroll(t) {
  if (!t) return;
  const n = (a) => {
    if (a.deltaY === 0 || Math.abs(a.deltaX) > Math.abs(a.deltaY)) return;
    const r = t.scrollWidth - t.clientWidth;
    (a.deltaY < 0 && t.scrollLeft <= 0) ||
      (a.deltaY > 0 && t.scrollLeft >= r - 1) ||
      (a.preventDefault(), (t.scrollLeft += a.deltaY));
  };
  return (
    t.addEventListener("wheel", n, {
      passive: false,
    }),
    () => t.removeEventListener("wheel", n)
  );
}
function isCopyModifierPressed(t) {
  return IS_MAC ? t.altKey : t.ctrlKey || t.altKey;
}
const COPY_DRAG_HINT = IS_MAC ? "⌥ drag" : "Ctrl + drag";
function isSameDragPreview(t, n) {
  return (
    t !== null &&
    t.eventId === n.eventId &&
    t.copy === n.copy &&
    (t.span && n.span ? isSameDateRange(t.span, n.span) : t.span === n.span) &&
    (t.days && n.days ? isSameDayRange(t.days, n.days) : t.days === n.days)
  );
}
const dragDateFormatter = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }),
  PICKED_KEY = "picked";
function getPointerMinutes(t) {
  const n = t.currentTarget.getBoundingClientRect().top,
    a = Math.floor(((t.clientY - n) / GRID_HOUR_HEIGHT_PX) * (60 / DRAG_SNAP_MINUTES)) * DRAG_SNAP_MINUTES;
  return Math.min(GRID_DAY_MINUTES - DRAG_SNAP_MINUTES, Math.max(0, a));
}
function getPointerDayIndex(t, n, a) {
  const r = t.currentTarget.getBoundingClientRect();
  return r.width ? clampToRange(n + Math.floor((t.clientX - r.left) / r.width), 0, a - 1) : n;
}
function getDragSelectionBlock(t) {
  if (!t.moved) {
    const n = Math.floor(t.from.minutes / 30) * 30;
    return {
      dayIndex: t.from.dayIndex,
      startMin: n,
      endMin: n + DEFAULT_BLOCK_MINUTES,
    };
  }
  return blockFromDragCells(t.from, t.to);
}
function startOfWeek(t) {
  return new Date(t.getFullYear(), t.getMonth(), t.getDate() - t.getDay(), 0, 0, 0, 0);
}
function addDays(t, n) {
  return new Date(t.getFullYear(), t.getMonth(), t.getDate() + n, 0, 0, 0, 0);
}
function layoutDayItems(t, n, a, r = "rounded") {
  const o = [
      ...n.map((m) => {
        const { startMin, endMin } = getDayMinuteRange(m.startAt, m.endAt, t);
        return {
          event: m,
          startMin,
          endMin: clampEventEndMinute(startMin, endMin),
        };
      }),
      ...a.map((m) => ({
        block: m,
        startMin: m.startMin,
        endMin: clampEventEndMinute(m.startMin, m.endMin),
      })),
    ].toSorted((m, c) => m.startMin - c.startMin || +("block" in m) - +("block" in c)),
    l = [],
    i = [];
  for (const { item, column, columns } of layoutOverlappingEvents(o)) {
    const { topPx, heightPx } = getEventVerticalPosition(item.startMin, item.endMin, GRID_HOUR_HEIGHT_PX, r);
    "block" in item
      ? i.push({
          block: item.block,
          topPx,
          heightPx,
          column,
          columns,
        })
      : l.push({
          event: item.event,
          topPx,
          heightPx,
          colIndex: column,
          totalCols: columns,
        });
  }
  return {
    events: l,
    blocks: i,
  };
}
const CLASHING_PICKED_EVENT_CLASS = `${toneClassNames.coral} ring-1 ring-inset ring-(--cal-coral-bar)/50`,
  CLASH_RING_CLASS = "ring-[1.5px] ring-inset ring-(--cal-coral-bar)",
  rsvpStyleClasses = {
    accepted: "",
    pending: "bg-card outline outline-1 -outline-offset-1 outline-dashed outline-current/50",
    tentative: "outline outline-1 -outline-offset-1 outline-dashed outline-current/50",
    declined: "opacity-55 line-through decoration-current/60",
  };
function getEventLook(t, n, a) {
  const r = a.has(t.id);
  if (t.highlight)
    return {
      className: E(EVENT_HIGHLIGHT_CLASS, r && CLASH_RING_CLASS, rsvpStyleClasses[t.rsvp]),
      style: getHighlightedEventStyle(t.highlight, getEventBarColor(t, n)),
    };
  const o = getCustomEventColor(t, n);
  return o
    ? {
        className: E(EVENT_BAR_CLASS, r && CLASH_RING_CLASS, rsvpStyleClasses[t.rsvp]),
        style: getEventColorStyle(o),
      }
    : {
        className: `${r ? CLASHING_PICKED_EVENT_CLASS : toneClassNames[t.tone]} ${rsvpStyleClasses[t.rsvp]}`,
      };
}
function formatHourLabel(t) {
  const n = new Date(t),
    a = n.getHours();
  return n.getMinutes() ? formatMinutesAsTime(a * 60 + n.getMinutes()) : `${a % 12 || 12} ${a < 12 ? "AM" : "PM"}`;
}
const viewModeLabels = {
  day: "Day",
  week: "Week",
  month: "Month",
  agenda: "Agenda",
};
function describeHolidayCountries(t) {
  return t.length === 0
    ? "None shown"
    : t.filter((n) => n !== "US").length === europeanCountries.length
      ? t.includes("US")
        ? "United States and every EU country"
        : "Every EU country"
      : normalizeHolidayCountryCodes(t).map(getHolidayCountryName).join(", ");
}
function AvailabilityChoosingBlock({ span: t, part, tagged, day, name, free, calendarStyle = "rounded" }) {
  const m = t.endMin - t.startMin,
    { topPx, heightPx } = getEventVerticalPosition(part.startMin, part.endMin, GRID_HOUR_HEIGHT_PX, calendarStyle),
    f = heightPx < COMPACT_EVENT_HEIGHT_PX,
    x = sumEventMinutes(free),
    g = x === 0 ? "taken" : x < m ? "part taken" : "";
  return (
    <div
      aria-hidden="true"
      data-choosing=""
      style={{
        top: `${topPx}px`,
        height: `${heightPx}px`,
      }}
      className={E(
        "cal-availability pointer-events-none absolute right-(--cal-slot-inset-x) left-(--cal-slot-inset-x) z-[7] rounded-(--cal-slot-radius) px-1.5 shadow-lg",
        getSlotRoundingClasses(part.startsHere, part.endsHere),
        f ? "flex items-center" : "py-0.5",
      )}
    >
      <span className={E("block min-w-0 truncate text-[11px] font-semibold", f ? "leading-3" : "leading-tight")}>
        {name}
      </span>
      {tagged && (
        <span
          className={E(
            "absolute left-1/2 z-[1] -translate-x-1/2 rounded-full px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap tabular-nums shadow-md",
            part.startMin < 60 ? "top-full mt-1" : "bottom-full mb-1",
            g ? "bg-warning-soft text-warning-soft-foreground ring-1 ring-warning/45" : "bg-foreground text-background",
          )}
        >
          {formatBlockTimeRange(day, t.startMin, t.endMin)}
          {" · "}
          {formatDurationMinutes(m)}
          {g ? ` · ${g}` : ""}
        </span>
      )}
    </div>
  );
}
function CopyBadge() {
  return (
    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-primary px-1.5 py-px text-[9.5px] font-bold text-primary-foreground">
      {<Plus aria-hidden="true" className="size-2.5" strokeWidth={3} />}
      Copy
    </span>
  );
}
function DragGhostBlock({ title, look, startMin, endMin, startsHere, endsHere, tag, copy, calendarStyle = "rounded" }) {
  const { topPx, heightPx } = getEventVerticalPosition(startMin, endMin, GRID_HOUR_HEIGHT_PX, calendarStyle);
  return (
    <div
      aria-hidden="true"
      style={{
        ...look.style,
        top: `${topPx}px`,
        height: `${heightPx}px`,
      }}
      className={E(
        "pointer-events-none absolute right-(--cal-slot-inset-x) left-(--cal-slot-inset-x) z-[7] rounded-(--cal-slot-radius) px-2 ring-2 ring-primary/45 drop-shadow-lg",
        heightPx < COMPACT_EVENT_HEIGHT_PX ? "flex items-center leading-3" : "py-1 leading-tight",
        look.className,
        getSlotRoundingClasses(startsHere, endsHere),
      )}
    >
      <span className="flex min-w-0 items-center gap-1 text-[11px] font-semibold">
        <span className="truncate">{title}</span>
        {copy && !tag && <CopyBadge />}
      </span>
      {tag && (
        <span
          className={E(
            "absolute left-1/2 z-[1] inline-flex -translate-x-1/2 items-center rounded-full bg-foreground px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap text-background tabular-nums shadow-md",
            startMin < 60 ? "top-full mt-1" : "bottom-full mb-1",
          )}
        >
          {copy && (
            <>
              {<Plus aria-hidden="true" className="mr-0.5 size-2.5" strokeWidth={3} />}
              {"Copy · "}
            </>
          )}
          {tag}
        </span>
      )}
    </div>
  );
}
function MonthGrid({
  monthGridRef,
  monthDays,
  monthDayEvents,
  today,
  holidaysOnDay,
  offersByDay,
  monthMoving,
  movingEvent,
  eventPreview,
  availabilityDraft,
  picked,
  pickedShown,
  pickedRef,
  quickKind,
  quickAllDay,
  pickedName,
  pickedLook,
  pickedEventClass,
  calendarColors,
  conflictIds,
  notesOn,
  onMoveHeldEvent,
  onDropHeldEvent,
  onLetGoOfEvent,
  onAddAvailabilityDays,
  onPickTime,
  onOpenHoliday,
  onOpenOffer,
  onOpenEvent,
  onHoldEvent,
  onShowDay,
}) {
  return (
    <div className="flex flex-1 flex-col overflow-y-auto p-4">
      <div className="grid grid-cols-7 border-b border-border pb-2 text-center text-xs font-semibold text-muted-foreground">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((O) => (
          <span key={O}>{O}</span>
        ))}
      </div>
      <div
        ref={monthGridRef}
        onPointerMove={onMoveHeldEvent}
        onPointerUp={onDropHeldEvent}
        onPointerCancel={onLetGoOfEvent}
        className="grid flex-1 grid-cols-7 grid-rows-6 border-l border-border"
      >
        {monthDays.map((O, ae) => {
          const re = ve(O, today),
            X = monthDayEvents[ae] ?? [],
            { holidays, events, more } = splitMonthCellItems(holidaysOnDay.get(formatDateKey(O)) ?? [], X),
            Y = monthMoving?.days.has(formatDateKey(O)) ?? false;
          return (
            <div
              key={O.toISOString()}
              data-day={formatDateKey(O)}
              onClick={(q) => {
                q.target.closest("button") ||
                  (availabilityDraft
                    ? onAddAvailabilityDays([O])
                    : onPickTime(
                        {
                          day: O,
                          startMin: 600,
                          endMin: 600 + DEFAULT_BLOCK_MINUTES,
                          wholeDay: true,
                        },
                        null,
                        "month",
                      ));
              }}
              className={E(
                "relative flex min-h-[100px] flex-col gap-1 border-r border-b border-border p-2",
                re && "bg-(--cal-today-col)",
              )}
            >
              {pickedShown && picked && picked.dayKey === formatDateKey(O) && (
                <div
                  ref={pickedRef}
                  aria-hidden="true"
                  className={E(
                    "pointer-events-none absolute inset-0.5 rounded-(--cal-cell-ring-radius) ring-2 ring-inset",
                    quickKind === "availability" ? "ring-(--cal-offer-bar)" : "ring-primary/55",
                  )}
                />
              )}
              {Y && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0.5 rounded-(--cal-cell-ring-radius) bg-primary/[0.04] ring-2 ring-primary/55 ring-inset"
                />
              )}
              {monthMoving?.first === formatDateKey(O) && movingEvent && eventPreview && (
                <div
                  aria-hidden="true"
                  style={getEventLook(movingEvent, calendarColors, conflictIds).style}
                  className={E(
                    "pointer-events-none absolute inset-x-2 top-9 z-[2] flex min-w-0 items-center gap-1 rounded-(--cal-chip-radius) py-0.5 pr-1.5 pl-2 text-[11px] font-semibold ring-2 ring-primary/45 drop-shadow-md",
                    getEventLook(movingEvent, calendarColors, conflictIds).className,
                  )}
                >
                  <span className="truncate">{movingEvent.title}</span>
                  {eventPreview.span && (
                    <span className="shrink-0 font-medium opacity-65 tabular-nums">
                      {formatHourLabel(eventPreview.span.start.toISOString())}
                    </span>
                  )}
                  {eventPreview.copy && <CopyBadge />}
                </div>
              )}
              <span
                className={E(
                  "inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                  re ? "bg-primary text-primary-foreground" : "text-foreground",
                )}
              >
                {formatDayOfMonth(O)}
              </span>
              <div className="flex flex-col gap-0.5 overflow-hidden">
                {pickedShown && picked && picked.dayKey === formatDateKey(O) && quickKind === "event" && (
                  <div
                    aria-hidden="true"
                    style={pickedLook.style}
                    className={E(
                      "truncate rounded-(--cal-chip-radius) py-0.5 pr-1.5 pl-2 text-[11px] font-semibold",
                      pickedEventClass,
                    )}
                  >
                    {pickedName}
                    {!quickAllDay && (
                      <span className="ml-1 font-medium opacity-65 tabular-nums">
                        {formatHourLabel(
                          new Date(O.getFullYear(), O.getMonth(), O.getDate(), 0, picked.startMin).toISOString(),
                        )}
                      </span>
                    )}
                  </div>
                )}
                {holidays.map((q) => (
                  <HolidayChip key={q.key} holiday={q} onOpen={onOpenHoliday} />
                ))}
                {(offersByDay.get(formatDateKey(O)) ?? []).map(({ offer, minutes }) => (
                  <button
                    key={offer.id}
                    type="button"
                    disabled={!!availabilityDraft}
                    onClick={() => onOpenOffer(offer)}
                    title={`Available for ${offer.company}: ${formatDurationMinutes(minutes)} offered this day`}
                    className="cal-availability flex min-w-0 items-center gap-1 rounded-(--cal-chip-radius) py-0.5 pr-1.5 pl-1.5 text-left text-[11px] font-semibold cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <CalendarClock aria-hidden="true" className="size-3 shrink-0" />
                    <span className="truncate">
                      {offer.company}
                      {" · "}
                      {formatDurationMinutes(minutes)}
                    </span>
                  </button>
                ))}
                {events.map((q) => {
                  const Se = getEventLook(q, calendarColors, conflictIds),
                    he = conflictIds.has(q.id);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      data-event-id={q.id}
                      onClick={() => onOpenEvent(q.id)}
                      onPointerDown={(Xe) => onHoldEvent(Xe, q, "month", ae)}
                      title={he && !notesOn ? `${q.title} overlaps an event on another account's calendar` : undefined}
                      style={Se.style}
                      className={E(
                        "truncate rounded-(--cal-chip-radius) py-0.5 pr-1.5 pl-2 text-left text-[11px] font-semibold cursor-pointer transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        Se.className,
                        eventPreview?.eventId === q.id && !eventPreview.copy && "opacity-35",
                      )}
                    >
                      {he && <AlertTriangle aria-hidden="true" className="mr-0.5 inline size-2.5 align-[-1px]" />}
                      {q.title}
                      {!q.isAllDay && (
                        <span className="ml-1 font-medium opacity-65 tabular-nums">{formatHourLabel(q.startAt)}</span>
                      )}
                      {he && <span className="sr-only">(overlaps another account)</span>}
                    </button>
                  );
                })}
                {more > 0 && (
                  <button
                    type="button"
                    onClick={() => onShowDay(O)}
                    aria-label={`${more} more on ${dragDateFormatter.format(O)}: open the day`}
                    className="w-fit rounded-(--cal-chip-radius) px-1 text-left text-[11px] font-semibold text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {more}
                    {" more"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
function describeOfferSendState(t, n, a) {
  const r = "differs" in t && t.differs && t.sentIn.slots,
    o = r ? " · times differ" : "",
    l = r
      ? `
That email had other times than these:
${formatAvailabilityText(r, n.timeZone)}`
      : "";
  switch (t.state) {
    case "emailed":
      return {
        text: `Emailed to ${t.sentIn.to}${o}`,
        detail: `Emailed to ${t.sentIn.to}, ${formatFullDateTime(new Date(t.sentIn.at))}${l}`,
      };
    case "waiting": {
      const i = Date.parse(t.sentIn.at) > a;
      return {
        text: `${i ? "Scheduled to" : "Sending to"} ${t.sentIn.to}${o}`,
        detail:
          (i
            ? `The email with these times goes to ${t.sentIn.to}, ${formatFullDateTime(new Date(t.sentIn.at))}`
            : `The email with these times is on its way to ${t.sentIn.to}`) + l,
      };
    }
    case "failed":
      return {
        text: "Not sent: the email failed",
        detail: `The email with these times to ${t.sentIn.to} couldn’t be sent. Retry it in its conversation.`,
        failed: true,
      };
    case "unknown":
      return {
        text: `Email to ${t.sentIn.to} not found`,
        detail: `The email with these times to ${t.sentIn.to} isn’t here any more, and nothing says it went before it was removed.${l}`,
      };
    case "not-emailed":
      return {
        text: "Not emailed",
        detail: "These times are in a reply that hasn’t been sent.",
      };
    case "saved":
      return {
        text: "Saved here",
        detail: "Kept on your calendar, as for a form or portal: whether it received them can’t be seen here.",
      };
  }
}
function AvailabilityOfferList({ offers, now, onOpen }) {
  const accounts = useAppStore((l) => l.accounts),
    threads = useAppStore((l) => l.threads);
  return (
    <div className="flex flex-col gap-0.5">
      {offers.map((l) => {
        const i = sumRemainingEventMinutes(l.slots, now),
          m = accounts.find((p) => p.id === l.accountId),
          c = describeOfferSendState(getAvailabilityReplyState(l, threads, now), l, now);
        return (
          <button
            key={l.id}
            type="button"
            title={
              m
                ? `${c.detail}
Offered from ${m.email}`
                : c.detail
            }
            onClick={() => onOpen(l)}
            className="flex items-start justify-between gap-2 rounded-md px-1.5 py-1 text-left text-xs hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex min-w-0 items-start gap-2">
              <span
                aria-hidden="true"
                className="cal-availability mt-0.5 size-2.5 shrink-0 rounded-(--cal-swatch-radius)"
              />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-[11px] text-foreground">{l.company}</span>
                <span
                  translate="no"
                  className={E("truncate text-[10px]", c.failed ? "text-destructive" : "text-muted-foreground")}
                >
                  {c.text}
                </span>
              </span>
            </span>
            <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
              {i > 0 ? `${formatDurationMinutes(i)} left` : "Past"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
function AvailabilityEditorPanel() {
  const availabilityDraft = useAppStore((y) => y.availabilityDraft),
    accounts = useAppStore((y) => y.accounts),
    profiles = useAppStore((y) => y.profiles),
    availabilityOffers = useAppStore((y) => y.availabilityOffers),
    changeAvailability = useAppStore((y) => y.changeAvailability),
    editAvailability = useAppStore((y) => y.editAvailability),
    saveAvailability = useAppStore((y) => y.saveAvailability),
    deleteAvailability = useAppStore((y) => y.deleteAvailability),
    showUndoBanner = useAppStore((y) => y.showUndoBanner),
    { suggest } = useAvailabilityPlanner(),
    f = useCalendarTimeZone(),
    x = React.useId(),
    [g, w] = React.useState(false);
  if (!availabilityDraft) return null;
  const D = availabilityDraft.timeZone,
    M = availabilityOffers.some((y) => y.id === availabilityDraft.id),
    b = (y) => {
      if (availabilityDraft.handPicked) {
        changeAvailability(y);
        return;
      }
      const P = {
        ...availabilityDraft,
        ...y,
      };
      changeAvailability({
        ...y,
        slots: suggest(P, {
          zone: P.timeZone,
          dates: P.dates,
          exceptOfferId: availabilityDraft.id,
        }),
      });
    },
    k = async () => {
      w(true);
      try {
        await navigator.clipboard.writeText(formatAvailabilityText(availabilityDraft.slots, D));
      } catch {
        (w(false), showUndoBanner("Couldn’t copy to clipboard"));
        return;
      }
      const y = await saveAvailability();
      (w(false), y && showUndoBanner(`Copied the times for ${y.company}. Paste them into your reply.`));
    };
  return (
    <div className="flex flex-col gap-3 px-4 pt-2 pb-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">Send Availability</h2>
        <button
          type="button"
          aria-label="Close availability"
          onClick={() => editAvailability(null)}
          className="pressable flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {jsxRuntime.jsx(as, {
            "aria-hidden": "true",
            className: "size-3.5",
          })}
        </button>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${x}-account`} className={LABEL_CLASS}>
          Mail account
        </label>
        {jsxRuntime.jsxs(Select, {
          value: availabilityDraft.accountId,
          onValueChange: (y) =>
            b({
              accountId: y,
              timeZone: resolveProfileZone(findProfileForAccount(profiles, y), f),
            }),
          children: [
            <SelectTrigger id={`${x}-account`} size="sm" className="w-full">
              <SelectValue placeholder="Choose a mail account" />
            </SelectTrigger>,
            <AppSelectContent>
              <AppSelectGroup>
                {accounts.map((y) => (
                  <AppSelectItem key={y.id} value={y.id}>
                    <span translate="no">{y.email}</span>
                  </AppSelectItem>
                ))}
              </AppSelectGroup>
            </AppSelectContent>,
          ],
        })}
        <p className="text-[11px] text-muted-foreground">
          {formatOfferZoneNote(findProfileForAccount(profiles, availabilityDraft.accountId), D)}
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${x}-company`} className={LABEL_CLASS}>
          Company
        </label>
        <input
          id={`${x}-company`}
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={availabilityDraft.company}
          onChange={(y) =>
            changeAvailability({
              company: y.target.value,
            })
          }
          placeholder="e.g. Acme"
          className={FIELD_CLASS}
        />
      </div>
      <AvailabilityLimitFields idPrefix={x} ask={availabilityDraft} onChange={b} />
      <AvailabilityDatePicker
        zone={D}
        chosen={availabilityDraft.dates}
        onChange={(y) =>
          b({
            dates: y,
          })
        }
      />
      <div className="h-px bg-border" />
      <OfferedSlotsList
        slots={availabilityDraft.slots}
        zone={D}
        totalMinutes={availabilityDraft.totalMinutes}
        handPicked={availabilityDraft.handPicked}
        emptyHint="No free times fit. Choose other dates, or drag on the calendar to add one."
        onRemove={(y) =>
          changeAvailability({
            slots: availabilityDraft.slots.filter((P, A) => A !== y),
            handPicked: true,
          })
        }
        onSuggestAgain={() =>
          changeAvailability({
            slots: suggest(availabilityDraft, {
              zone: D,
              dates: availabilityDraft.dates,
              exceptOfferId: availabilityDraft.id,
            }),
            handPicked: false,
          })
        }
      />
      <p className="text-[11px] text-muted-foreground">
        Times come from 10 AM–7 PM first, then 7–9 PM, and 8–10 AM last. Drag on the calendar to add one; drag a time
        there to move it, or its top or bottom edge to change it, or click it and use the arrow keys. Meetings and times
        offered to other companies are left out.
      </p>
      <div className="sticky -bottom-16 z-10 -mx-4 flex flex-col gap-2 border-t border-border bg-surface-subtle px-4 pt-3 pb-16">
        {jsxRuntime.jsxs(AppButton, {
          disabled:
            g ||
            !availabilityDraft.accountId ||
            !availabilityDraft.company.trim() ||
            availabilityDraft.slots.length === 0,
          onClick: () => {
            k();
          },
          children: [<Copy aria-hidden="true" />, "Copy and Save"],
        })}
        <div className="flex items-center justify-between gap-2">
          {M ? (
            jsxRuntime.jsxs(AppButton, {
              size: "sm",
              variant: "ghost",
              className: "text-destructive hover:text-destructive",
              onClick: () => {
                deleteAvailability(availabilityDraft.id ?? "");
              },
              children: [<Trash aria-hidden="true" />, "Delete"],
            })
          ) : (
            <span />
          )}
          {jsxRuntime.jsx(AppButton, {
            size: "sm",
            variant: "outline",
            onClick: () => editAvailability(null),
            children: "Cancel",
          })}
        </div>
      </div>
    </div>
  );
}
function getCalendarVisibility(t) {
  if (t.calendarHidden) return "none";
  const n = t.calendars ?? [];
  if (n.length > 0 && t.hiddenCalendarIds?.length) {
    const a = new Set(t.hiddenCalendarIds),
      r = n.filter((o) => !a.has(o.id)).length;
    if (r === 0) return "none";
    if (r < n.length) return "some";
  }
  return "all";
}
function CalendarVisibilityCheckbox({ color, shown }) {
  return <CheckboxMark checked={shown === "all" ? true : shown === "some" ? "mixed" : false} tone={color} size="sm" />;
}
function CalendarColorMenu({ label, resolved, triggerHoverClass, onPick, onShowOnly, showOnlyLabel, extraItem }) {
  const calendarColorLevel = useAppStore((A) => A.settings.calendarColorLevel),
    openSettings = useAppStore((A) => A.openSettings),
    [p, f] = React.useState(false),
    [x, g] = React.useState(profileColorPalette[0]),
    w = React.useRef(profileColorPalette[0]),
    D = React.useRef(false),
    M = React.useRef(false),
    b = describeCalendarColorState(resolved, calendarColorLevel),
    k = resolved.inheritedHex ?? DEFAULT_CALENDAR_COLOR,
    y = () => {
      const A = resolveCssColor(resolved.ownHex ?? resolved.hex ?? DEFAULT_CALENDAR_COLOR) ?? profileColorPalette[0];
      ((M.current = true), (D.current = false), (w.current = A), g(A), f(true));
    },
    P = () => {
      (f(false), !D.current && x !== w.current && ((w.current = x), onPick(x)));
    };
  return (
    <AppPopover
      open={p}
      onOpenChange={(A) => {
        A || P();
      }}
    >
      {jsxRuntime.jsxs(AppDropdownMenu, {
        children: [
          <AppPopoverAnchor asChild={true}>
            {
              <AppDropdownMenuTrigger asChild={true}>
                <button
                  type="button"
                  aria-label={`Options for ${label}`}
                  data-picking={p || undefined}
                  className={E(
                    "flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 hover:text-foreground focus-visible:opacity-100 data-[picking]:opacity-100 data-[state=open]:opacity-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    triggerHoverClass,
                  )}
                >
                  {<Ellipsis aria-hidden="true" className="size-3.5" />}
                </button>
              </AppDropdownMenuTrigger>
            }
          </AppPopoverAnchor>,
          jsxRuntime.jsxs(AppDropdownMenuContent, {
            align: "end",
            className: "w-[272px]",
            onCloseAutoFocus: (A) => {
              M.current && ((M.current = false), A.preventDefault());
            },
            children: [
              jsxRuntime.jsxs(AppDropdownMenuLabel, {
                className: "pb-1",
                children: [
                  <span translate="no" className="block truncate text-xs text-foreground">
                    {label}’s color
                  </span>,
                  <span className="block truncate font-normal text-muted-foreground">{b.detail}</span>,
                ],
              }),
              resolved.paused && (
                <ColorLevelPausedNotice inMenu={true} level={calendarColorLevel} className="mx-1 mb-1" />
              ),
              <CalendarColorSwatchRow
                ownHex={resolved.ownHex}
                inheritedColor={k}
                inheritLabel={b.inheritLabel}
                ariaLabel={`${label}’s color`}
                onPick={onPick}
                onCustom={y}
              />,
              <AppDropdownMenuSeparator />,
              extraItem,
              <AppDropdownMenuItem onSelect={onShowOnly}>
                <span className="flex min-w-0 items-center gap-2">
                  {<Eye aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />}
                  <span className="truncate">
                    {"Show Only "}
                    <span translate="no">{showOnlyLabel}</span>
                  </span>
                </span>
              </AppDropdownMenuItem>,
              <AppDropdownMenuItem onSelect={() => openSettings("calendar")}>
                <span className="flex min-w-0 items-center gap-2">
                  <Palette aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">Calendar Color Settings…</span>
                </span>
              </AppDropdownMenuItem>,
            ],
          }),
        ],
      })}
      <CustomColorPopoverContent
        side="left"
        align="start"
        onCancel={() => {
          D.current = true;
        }}
      >
        <CalendarColorPicker value={x} label={label} onChange={g} onDone={P} />
      </CustomColorPopoverContent>
    </AppPopover>
  );
}
function AccountCalendarColorMenu({ account, resolved }) {
  const setAccountCalendarColor = useAppStore((i) => i.setAccountCalendarColor),
    resetCalendarColors = useAppStore((i) => i.resetCalendarColors),
    showOnlyCalendars = useAppStore((i) => i.showOnlyCalendars),
    l = Object.keys(getValidCalendarColors(account)).length > 0;
  return (
    <CalendarColorMenu
      label={account.email}
      resolved={resolved}
      triggerHoverClass="group-hover/account:opacity-100"
      onPick={(i) => {
        setAccountCalendarColor(account.id, i);
      }}
      onShowOnly={() => {
        showOnlyCalendars([account.id]);
      }}
      showOnlyLabel={account.email}
      extraItem={
        l ? (
          <AppDropdownMenuItem
            onSelect={() => {
              resetCalendarColors({
                kind: "account",
                accountId: account.id,
                subCalendarsOnly: true,
              });
            }}
          >
            <span className="flex min-w-0 items-center gap-2">
              <RotateCcw aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">Reset sub-calendar colors</span>
            </span>
          </AppDropdownMenuItem>
        ) : undefined
      }
    />
  );
}
function SubCalendarColorMenu({ account, calendar, resolved }) {
  const setSubCalendarColor = useAppStore((l) => l.setSubCalendarColor),
    showOnlySubCalendar = useAppStore((l) => l.showOnlySubCalendar);
  return (
    <CalendarColorMenu
      label={calendar.name}
      resolved={resolved}
      triggerHoverClass="group-hover/subcal:opacity-100"
      onPick={(l) => {
        setSubCalendarColor(account.id, calendar.id, l);
      }}
      onShowOnly={() => {
        showOnlySubCalendar(account.id, calendar.id);
      }}
      showOnlyLabel={calendar.name}
    />
  );
}
function AccountCalendarGroup({ account }) {
  const profiles = useAppStore((g) => g.profiles),
    calendarColorLevel = useAppStore((g) => g.settings.calendarColorLevel),
    toggleAccountCalendarVisibility = useAppStore((g) => g.toggleAccountCalendarVisibility),
    toggleSubCalendarVisibility = useAppStore((g) => g.toggleSubCalendarVisibility),
    [l, i] = React.useState(true),
    m = getCalendarVisibility(account),
    c = resolveAccountColor(account, profiles, calendarColorLevel),
    p = c.hex ?? DEFAULT_CALENDAR_COLOR;
  if (!hasMultipleCalendars(account))
    return (
      <div className="group/account flex items-center gap-0.5 rounded-md hover:bg-secondary">
        <button
          type="button"
          role="checkbox"
          aria-checked={m === "all"}
          onClick={() => {
            toggleAccountCalendarVisibility(account.id);
          }}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-md py-1 pl-1.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {<CalendarVisibilityCheckbox color={p} shown={m} />}
          <span
            translate="no"
            className={E("truncate text-[11px]", m !== "none" ? "text-foreground" : "text-muted-foreground")}
          >
            {account.email}
          </span>
        </button>
        {<AccountCalendarColorMenu account={account} resolved={c} />}
      </div>
    );
  const f = account.calendars ?? [],
    x = new Set(account.hiddenCalendarIds ?? []);
  return (
    <div>
      <div className="group/account flex items-center gap-0.5 rounded-md hover:bg-secondary">
        <button
          type="button"
          role="checkbox"
          aria-checked={m === "all" ? true : m === "none" ? false : "mixed"}
          onClick={() => {
            toggleAccountCalendarVisibility(account.id);
          }}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-md py-1 pl-1.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {<CalendarVisibilityCheckbox color={p} shown={m} />}
          <span
            translate="no"
            className={E("truncate text-[11px]", m !== "none" ? "text-foreground" : "text-muted-foreground")}
          >
            {account.email}
          </span>
        </button>
        {<AccountCalendarColorMenu account={account} resolved={c} />}
        <button
          type="button"
          aria-expanded={l}
          aria-label={l ? `Hide ${account.email}’s calendars` : `Show ${account.email}’s calendars`}
          onClick={() => i((g) => !g)}
          className="flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {
            <ChevronDown
              aria-hidden="true"
              className={E("size-3 transition-transform duration-150", l && "rotate-180")}
            />
          }
        </button>
      </div>
      {l && (
        <ul className="mt-0.5 ml-3 border-l border-border pl-1.5">
          {f.map((g) => {
            const w = !account.calendarHidden && !x.has(g.id),
              D = resolveSubCalendarColor(account, g.id, profiles, calendarColorLevel),
              M = D.hex ?? DEFAULT_CALENDAR_COLOR;
            return (
              <li key={g.id}>
                <div className="group/subcal flex items-center gap-0.5 rounded-md hover:bg-secondary">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={w}
                    onClick={() => {
                      toggleSubCalendarVisibility(account.id, g.id);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 rounded-md py-0.5 pl-1.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {<CheckboxMark checked={w} tone={M} size="sm" />}
                    <span
                      translate="no"
                      className={E(
                        "min-w-0 flex-1 truncate text-[11px]",
                        w ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {g.name}
                    </span>
                    {!g.canEdit && (
                      <span title="Read-only calendar" className="inline-flex shrink-0 text-muted-foreground">
                        <Lock role="img" aria-label="Read-only calendar" className="size-3" />
                      </span>
                    )}
                  </button>
                  {<SubCalendarColorMenu account={account} calendar={g} resolved={D} />}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
function ProfileCalendarHeader({ group, name, color }) {
  const setProfileColor = useAppStore((y) => y.setProfileColor),
    resetCalendarColors = useAppStore((y) => y.resetCalendarColors),
    showOnlyCalendars = useAppStore((y) => y.showOnlyCalendars),
    openSettings = useAppStore((y) => y.openSettings),
    m = group.profile,
    c = countCustomCalendarColors(group.accounts),
    [p, f] = React.useState(false),
    [x, g] = React.useState(color),
    w = React.useRef(false),
    D = React.useRef(false),
    M = Cl(color),
    b = () => {
      ((D.current = true), (w.current = false), g(color), f(true));
    },
    k = () => {
      (f(false), m && !w.current && x !== color && setProfileColor(m.id, x));
    };
  return (
    <AppPopover
      open={p}
      onOpenChange={(y) => {
        y || k();
      }}
    >
      {jsxRuntime.jsxs(AppDropdownMenu, {
        children: [
          <AppPopoverAnchor asChild={true}>
            {
              <AppDropdownMenuTrigger asChild={true}>
                <button
                  type="button"
                  aria-label={`Options for ${name}`}
                  data-picking={p || undefined}
                  className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 group-hover/calendar:opacity-100 hover:text-foreground focus-visible:opacity-100 data-[picking]:opacity-100 data-[state=open]:opacity-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {<Ellipsis aria-hidden="true" className="size-3.5" />}
                </button>
              </AppDropdownMenuTrigger>
            }
          </AppPopoverAnchor>,
          jsxRuntime.jsxs(AppDropdownMenuContent, {
            align: "end",
            className: m ? "w-64" : "w-56",
            onCloseAutoFocus: (y) => {
              D.current && ((D.current = false), y.preventDefault());
            },
            children: [
              m && (
                <>
                  {jsxRuntime.jsxs(AppDropdownMenuLabel, {
                    children: [name, "’s color"],
                  })}
                  <div
                    role="group"
                    aria-label={`${name}’s color`}
                    className="flex items-center justify-between px-2.5 pt-0.5 pb-2"
                  >
                    {profileColorPalette.map((y) => (
                      <AppDropdownMenuItem
                        key={y}
                        aria-label={y === color.toUpperCase() ? `${y}, picked` : y}
                        onSelect={() => {
                          setProfileColor(m.id, y);
                        }}
                        style={{
                          backgroundColor: y,
                        }}
                        className={COLOR_MENU_SWATCH_CLASS}
                      >
                        {y === color.toUpperCase() && <Check aria-hidden="true" className="size-3" strokeWidth={3.5} />}
                      </AppDropdownMenuItem>
                    ))}
                    {
                      <AppDropdownMenuItem
                        aria-label={M ? `Custom color, ${describeHexColor(color)}, picked. Change it` : "Custom color…"}
                        onSelect={b}
                        style={{
                          backgroundImage: HUE_WHEEL_GRADIENT,
                        }}
                        className={E("relative", COLOR_MENU_SWATCH_CLASS)}
                      >
                        {M && (
                          <>
                            {<ColorDot color={color} />}
                            <Check aria-hidden="true" className="relative size-3" strokeWidth={3.5} />
                          </>
                        )}
                      </AppDropdownMenuItem>
                    }
                  </div>
                  <AppDropdownMenuSeparator />
                </>
              ),
              <AppDropdownMenuItem
                onSelect={() => {
                  showOnlyCalendars(group.accounts.map((y) => y.id));
                }}
              >
                <span className="flex min-w-0 items-center gap-2">
                  {<Eye aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />}
                  <span className="truncate">{m ? `Show Only ${name}` : "Show Only These"}</span>
                </span>
              </AppDropdownMenuItem>,
              c > 0 && (
                <AppDropdownMenuItem
                  onSelect={() => {
                    resetCalendarColors(
                      m
                        ? {
                            kind: "profile",
                            profileId: m.id,
                          }
                        : {
                            kind: "no-profile",
                          },
                    );
                  }}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <RotateCcw aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">Reset custom colors</span>
                  </span>
                </AppDropdownMenuItem>
              ),
              <AppDropdownMenuItem onSelect={() => openSettings("calendar")}>
                <span className="flex min-w-0 items-center gap-2">
                  <Palette aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">Calendar Color Settings…</span>
                </span>
              </AppDropdownMenuItem>,
              <AppDropdownMenuItem onSelect={() => openSettings("profiles")}>
                <span className="flex min-w-0 items-center gap-2">
                  <Settings2 aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">{m ? "Edit Profile…" : "Set Up Profiles…"}</span>
                </span>
              </AppDropdownMenuItem>,
            ],
          }),
        ],
      })}
      {m && (
        <CustomColorPopoverContent
          side="left"
          align="start"
          onCancel={() => {
            w.current = true;
          }}
        >
          <AvatarColorPicker value={x} initials={getInitials(name)} onChange={g} onDone={k} />
        </CustomColorPopoverContent>
      )}
    </AppPopover>
  );
}
function ProfileCalendarGroup({ group, open, onOpen }) {
  const setCalendarsShown = useAppStore((c) => c.setCalendarsShown),
    o = group.profile?.avatarHex ?? DEFAULT_CALENDAR_COLOR,
    l = group.profile?.name ?? "No profile",
    i = group.accounts.map(getCalendarVisibility),
    m = i.every((c) => c === "all") ? "all" : i.every((c) => c === "none") ? "none" : "some";
  return (
    <li>
      <div className="group/calendar flex items-center gap-0.5 rounded-md hover:bg-secondary">
        <button
          type="button"
          role="checkbox"
          aria-checked={m === "all" ? true : m === "none" ? false : "mixed"}
          aria-label={`${l}’s calendars`}
          onClick={() => {
            setCalendarsShown(
              group.accounts.map((c) => c.id),
              m !== "all",
            );
          }}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-md py-1 pl-1.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {<CalendarVisibilityCheckbox color={o} shown={m} />}
          <span
            className={E("truncate text-xs font-semibold", m === "none" ? "text-muted-foreground" : "text-foreground")}
          >
            {l}
          </span>
          <span className="shrink-0 text-[10px] font-medium text-muted-foreground tabular-nums">
            {group.accounts.length}
          </span>
        </button>
        {<ProfileCalendarHeader group={group} name={l} color={o} />}
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? `Hide ${l}’s accounts` : `Show ${l}’s accounts`}
          onClick={onOpen}
          className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {
            <ChevronDown
              aria-hidden="true"
              className={E("size-3.5 transition-transform duration-150", open && "rotate-180")}
            />
          }
        </button>
      </div>
      {open && (
        <ul className="mt-0.5 ml-3 border-l border-border pl-1.5">
          {group.accounts.map((c) => (
            <li key={c.id}>{<AccountCalendarGroup account={c} />}</li>
          ))}
        </ul>
      )}
    </li>
  );
}
function CalendarsPanel() {
  const accounts = useAppStore((x) => x.accounts),
    profiles = useAppStore((x) => x.profiles),
    calendarColorLevel = useAppStore((x) => x.settings.calendarColorLevel),
    setCalendarsShown = useAppStore((x) => x.setCalendarsShown),
    openSettings = useAppStore((x) => x.openSettings),
    l = React.useMemo(() => groupAccountsByProfile(accounts, profiles), [accounts, profiles]),
    [i, m] = React.useState(() => new Set()),
    c = accounts.some((x) => getCalendarVisibility(x) !== "all"),
    p = l.some((x) => x.profile),
    f = (x) =>
      m((g) => {
        const w = new Set(g);
        return (w.delete(x) || w.add(x), w);
      });
  return (
    <div className="flex flex-col gap-1.5 px-4 pt-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">Calendars</span>
          {calendarColorLevel !== "sub-calendar" && (
            <button
              type="button"
              title="Calendar color level — click to change in Settings"
              onClick={() => openSettings("calendar")}
              className="pressable shrink-0 rounded-full border border-border bg-secondary px-1.5 py-0.5 text-[10px] font-semibold leading-none text-muted-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {calendarColorLevel === "email" ? "By email" : "By profile"}
            </button>
          )}
        </div>
        {c && (
          <button
            type="button"
            onClick={() => {
              setCalendarsShown(
                accounts.map((x) => x.id),
                true,
              );
            }}
            className="shrink-0 rounded text-[11px] font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Show all
          </button>
        )}
      </div>
      {p ? (
        <ul className="flex max-h-56 flex-col gap-0.5 overflow-y-auto pr-1">
          {l.map((x) => (
            <ProfileCalendarGroup key={x.id} group={x} open={i.has(x.id)} onOpen={() => f(x.id)} />
          ))}
        </ul>
      ) : (
        <>
          <ul className="flex max-h-56 flex-col gap-0.5 overflow-y-auto pr-1">
            {accounts.map((x) => (
              <li key={x.id}>{<AccountCalendarGroup account={x} />}</li>
            ))}
          </ul>
          <p className="text-[11px] text-muted-foreground">
            {"Give each profile its own color."}{" "}
            <button
              type="button"
              onClick={() => openSettings("profiles")}
              className="rounded font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Set up profiles
            </button>
          </p>
        </>
      )}
    </div>
  );
}
function CalendarSidebar({
  inDialog,
  dialogClose,
  availabilityDraft,
  fieldId,
  miniMonthLabel,
  miniMonthAnchor,
  miniMonthWeeks,
  anchorDate,
  today,
  meetWithQuery,
  todayFreeSlots,
  zone,
  showAvailability,
  availabilityOffers,
  nowMs,
  holidayCountries,
  onStepMiniMonth,
  onSelectDayOffset,
  onMeetWithChange,
  onCopyFreeSlots,
  onOpenCreateForRange,
  onToggleShowAvailability,
  onOpenOffer,
  onOpenSettings,
}) {
  return (
    <aside
      aria-label="Mini Month and Availability"
      className="flex h-full w-[262px] shrink-0 flex-col overflow-hidden border-l border-border bg-surface-subtle"
    >
      <div className={E("flex h-8 shrink-0 items-center justify-end px-2.5 pt-1", !inDialog && "app-drag-region")}>
        {inDialog ? dialogClose : <TitleBarActions />}
      </div>
      <div className="cc-scroll-page flex min-h-0 flex-1 flex-col overflow-y-auto pb-16">
        {availabilityDraft ? (
          <AvailabilityEditorPanel />
        ) : (
          <>
            <div className="px-4 pt-2 pb-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">
                  {miniMonthLabel.month} {miniMonthLabel.year}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous Month"
                    onClick={() => onStepMiniMonth(-1)}
                    className="pressable rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {<ChevronLeft aria-hidden="true" className="size-3.5" />}
                  </button>
                  <button
                    type="button"
                    aria-label="Next Month"
                    onClick={() => onStepMiniMonth(1)}
                    className="pressable rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ChevronRight aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-7 pb-1.5 text-center text-[10.5px] font-medium text-muted-foreground">
                <span>Su</span>
                <span>Mo</span>
                <span>Tu</span>
                <span>We</span>
                <span>Th</span>
                <span>Fr</span>
                <span>Sa</span>
              </div>
              <div className="flex flex-col gap-0.5">
                {miniMonthWeeks.map((z, j) => {
                  const G = ve(z[0], startOfWeek(anchorDate));
                  return (
                    <div
                      key={j}
                      className={E("grid grid-cols-7 items-center rounded-lg py-0.5 text-center", G && "bg-secondary")}
                    >
                      {z.map((L) => {
                        const V = L.getMonth() === miniMonthAnchor.getMonth(),
                          R = ve(L, today);
                        return (
                          <button
                            key={L.toISOString()}
                            type="button"
                            aria-label={`${formatWeekdayShort(L)}, ${formatMonthAndYear(L).month} ${formatDayOfMonth(L)}`}
                            onClick={() => {
                              const J = Math.round(
                                (L.getTime() -
                                  new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) /
                                  864e5,
                              );
                              onSelectDayOffset(J);
                            }}
                            className={E(
                              "mx-auto flex size-6 items-center justify-center rounded-full text-[11px] tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              R
                                ? "bg-primary font-bold text-primary-foreground"
                                : V
                                  ? "font-medium text-foreground hover:bg-accent"
                                  : "text-muted-foreground hover:bg-accent",
                            )}
                          >
                            {formatDayOfMonth(L)}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="h-px bg-border" />
            <div className="flex flex-col gap-2.5 px-4 py-4">
              <label htmlFor={`${fieldId}-meet-with`} className="text-xs font-medium text-muted-foreground">
                Meet with
              </label>
              <input
                id={`${fieldId}-meet-with`}
                name="meetWith"
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={meetWithQuery}
                onChange={(z) => onMeetWithChange(z.target.value)}
                placeholder="Add participants…"
                className="field h-9 rounded-lg bg-card px-3 text-xs"
              />
              {todayFreeSlots.length > 0 && (
                <div className="mt-1 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                      Open slots
                      <span className="rounded-full bg-secondary px-1.5 py-px text-[10.5px] font-bold text-secondary-foreground">
                        {formatWeekdayShort(anchorDate)}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const z = getTimeZoneAbbreviation(zone ?? getLocalTimeZone()),
                          j = todayFreeSlots.map((G) => `• ${G.label} ${z}`).join(`
`);
                        onCopyFreeSlots(j);
                      }}
                      className="pressable inline-flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-bold text-primary hover:bg-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Copy aria-hidden="true" className="size-3" />
                      <span>Copy</span>
                    </button>
                  </div>
                  <div ref={bindWheelToHorizontalScroll} className="cc-scroll-x -mx-4 flex gap-1.5 px-4 py-0.5">
                    {todayFreeSlots.map((z) => (
                      <button
                        key={z.label}
                        type="button"
                        title={z.label}
                        onClick={() =>
                          onOpenCreateForRange(
                            anchorDate,
                            z.startMin,
                            Math.min(z.endMin, z.startMin + DEFAULT_BLOCK_MINUTES),
                          )
                        }
                        className="pressable inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-(--cal-mint-bg) pr-2.5 pl-2 text-[11px] font-bold whitespace-nowrap text-(--cal-mint-fg) tabular-nums hover:bg-[color-mix(in_oklab,var(--cal-mint-bar)_24%,var(--cal-mint-bg))] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-(--cal-mint-bar)" />
                        {formatCompactTimeRange(z.startMin, z.endMin)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="h-px bg-border" />
            <div className="flex flex-col gap-1.5 px-4 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">Availability</span>
                <Switch
                  checked={showAvailability}
                  onCheckedChange={(z) => reportSettingSaveError(onToggleShowAvailability(z))}
                  aria-label="Show availability on the calendar"
                  title={showAvailability ? "Hide the times you offered" : "Show the times you offered"}
                />
              </div>
              <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="cal-availability size-3 shrink-0 rounded-(--cal-swatch-radius)" />
                  Offered time
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="size-3 shrink-0 rounded-(--cal-swatch-radius) bg-(--cal-lavender-bg) shadow-[inset_2px_0_0_var(--cal-lavender-bar)]"
                  />
                  Meeting
                </span>
              </div>
              {availabilityOffers.length > 0 ? (
                <AvailabilityOfferList offers={availabilityOffers} now={nowMs} onOpen={(z) => onOpenOffer(z)} />
              ) : (
                <p className="text-[11px] text-muted-foreground">
                  {"Times you offer a company show here and on the calendar, striped, apart from your meetings."}{" "}
                  <button
                    type="button"
                    disabled={!!availabilityDraft}
                    onClick={() => onOpenOffer()}
                    className="rounded font-semibold text-primary hover:underline cursor-pointer disabled:cursor-default disabled:text-muted-foreground disabled:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Send Availability
                  </button>
                </p>
              )}
            </div>
            <div className="h-px bg-border" />
            {<CalendarsPanel />}
            <div className="flex flex-col gap-1 px-4 pt-3.5 pb-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">Holidays</span>
                <button
                  type="button"
                  onClick={() => onOpenSettings("calendar")}
                  className="rounded text-[11px] font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Choose
                </button>
              </div>
              <p className="line-clamp-2 text-[11px] text-foreground">{describeHolidayCountries(holidayCountries)}</p>
              {jsxRuntime.jsx(HolidayKindFilter, {})}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
const EVENT_FORM_DAY_MINUTES = 1440,
  getStartOfDayMs = (t) => new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime(),
  NO_ALERT_VALUE = "none",
  DEFAULT_ALERT_VALUE = String(DEFAULT_ALERT_MINUTES);
function alertMinutesFromValue(t) {
  return t === NO_ALERT_VALUE ? [] : [Number(t)];
}
function getDaysBetween(t, n) {
  return Math.max(0, Math.round((n.getTime() - t.getTime()) / 864e5));
}
let eventDraftCounter = 0;
function createEventDraft(t, n, a, r, o = null, l = "", i = null) {
  return {
    key: String(++eventDraftCounter),
    editing: null,
    copyOf: null,
    title: l,
    dateStr: it(n),
    endDateStr: it(o ?? n),
    allDay: o !== null,
    startMin: a,
    endMin: r,
    repeat: null,
    ...t,
    tone: "lavender",
    color: i,
    video: "",
    location: "",
    attendees: "",
    notes: "",
  };
}
function getEditableCalendars(t) {
  return (t?.calendars ?? []).filter((n) => n.canEdit);
}
function pickCalendarId(t, n) {
  const a = getEditableCalendars(t);
  if (a.length) return n && a.some((r) => r.id === n) ? n : (a.find((r) => r.isPrimary)?.id ?? a[0].id);
}
function getInviteeEmails(t, n) {
  const a = n?.email.toLowerCase();
  return t.attendees.filter((r) => r.includes("@") && r.toLowerCase() !== a);
}
function createEventDraftFromEvent(t, n, a, r) {
  const o = t.isAllDay ? new Date(t.startAt) : me(t.startAt, n),
    l = t.isAllDay ? getEventEndDate(t) : me(t.endAt, n),
    i = o.getHours() * 60 + o.getMinutes(),
    m = Math.round((getStartOfDayMs(l) - getStartOfDayMs(o)) / 864e5),
    c = getEventAlertMinutes(t),
    p = !t.organizer;
  return {
    key: String(++eventDraftCounter),
    editing: r ? t : null,
    copyOf: r ? null : t.title,
    title: t.title,
    dateStr: it(o),
    endDateStr: it(t.isAllDay ? l : o),
    allDay: !!t.isAllDay,
    startMin: i,
    endMin: t.isAllDay ? i + 60 : m * EVENT_FORM_DAY_MINUTES + l.getHours() * 60 + l.getMinutes(),
    repeat: r ? (t.series?.repeat ?? null) : null,
    accountId: t.accountId,
    calendarId: r ? t.calendarId : t.readOnly ? undefined : t.calendarId,
    tone: t.tone,
    color: t.highlight ?? null,
    alert: c.length ? String(c[0]) : NO_ALERT_VALUE,
    video: "",
    location: t.location ?? "",
    attendees: p ? getInviteeEmails(t, a).join(", ") : "",
    notes: t.notes ?? "",
  };
}
const DEFAULT_EVENT_COLOR_VALUE = "own";
function buildEventColorOptions(t, n) {
  return [
    {
      value: DEFAULT_EVENT_COLOR_VALUE,
      label: "Default color",
      color: getEventBarColor(t, n).color,
    },
    ...labelColorOptions.map((a) => ({
      value: a.hex,
      label: a.name,
      color: a.hex,
    })),
  ];
}
function getCustomHighlight(t) {
  return t.highlight && Co(t.highlight) ? t.highlight : null;
}
function getCustomColorLabel(t) {
  return t ? `Custom color, ${describeHexColor(t)}, picked. Change it` : "Custom color…";
}
function getEventColorHex(t, n) {
  return resolveCssColor(getEventBaseColor(t, n) ?? `var(--cal-${t.tone}-bar)`) ?? labelColorOptions[0].hex;
}
function getEventColorName(t, n) {
  return t ? (labelColorOptions.find((a) => a.hex === t)?.name ?? describeHexColor(t)) : n.name;
}
function SelectedColorCheck() {
  return <Check aria-hidden="true" className="size-3" strokeWidth={3.5} />;
}
function SwatchDivider() {
  return <span aria-hidden="true" className="mx-0.5 h-4 w-px shrink-0 bg-border" />;
}
function EventColorPreview({ event, own, value, onChange, onDone }) {
  const l = useCalendarTimeZone();
  return (
    <CustomColorPicker
      value={value}
      onChange={onChange}
      onDone={onDone}
      tooLight="This color is too light to stand out on the calendar."
      preview={
        <div
          aria-hidden="true"
          style={getHighlightedEventStyle(value, own)}
          className={E(
            EVENT_HIGHLIGHT_CLASS,
            "flex h-9 min-w-0 flex-1 flex-col justify-center rounded-(--cal-slot-radius) px-2 leading-tight",
          )}
        >
          <span className="truncate text-[10.5px] font-medium opacity-80 tabular-nums">
            {event.isAllDay ? "All day" : formatTimeRangeWithZone(event.startAt, event.endAt, l)}
          </span>
          <span className="truncate text-[11px] font-semibold">{event.title}</span>
        </div>
      }
    />
  );
}
const COLOR_SWATCH_CLASS =
  "pressable relative flex size-5 shrink-0 items-center justify-center rounded-full text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-popover";
function EventColorPopoverButton({ event }) {
  const highlightEvent = useAppStore((x) => x.highlightEvent),
    a = useCalendarColorResolver(),
    [r, o] = React.useState(false),
    [l, i] = React.useState(""),
    m = React.useRef(""),
    c = React.useRef(false),
    p = getCustomHighlight(event),
    f = () => {
      (!c.current && l !== m.current && highlightEvent(event.id, l), o(false));
    };
  return (
    <AppPopover
      open={r}
      onOpenChange={(x) => {
        if (!x) return f();
        const g = getEventColorHex(event, a);
        ((m.current = g), (c.current = false), i(g), o(true));
      }}
    >
      <AppPopoverTrigger asChild={true}>
        <button
          type="button"
          aria-label={getCustomColorLabel(p)}
          title="Custom color…"
          style={{
            backgroundImage: HUE_WHEEL_GRADIENT,
          }}
          className={COLOR_SWATCH_CLASS}
        >
          {p && (
            <>
              {<ColorDot color={p} />}
              <Check aria-hidden="true" className="relative size-3" strokeWidth={3.5} />
            </>
          )}
        </button>
      </AppPopoverTrigger>
      <CustomColorPopoverContent
        align="end"
        onCancel={() => {
          c.current = true;
        }}
      >
        <EventColorPreview event={event} own={getEventBarColor(event, a)} value={l} onChange={i} onDone={f} />
      </CustomColorPopoverContent>
    </AppPopover>
  );
}
function EventColorRow({ event }) {
  const highlightEvent = useAppStore((o) => o.highlightEvent),
    a = useCalendarColorResolver(),
    r = event.highlight ?? DEFAULT_EVENT_COLOR_VALUE;
  return (
    <div className="flex items-center gap-2">
      <Palette aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
        <span className="flex min-w-0 flex-col">
          <span className="font-medium text-foreground">Color</span>
          <span className="text-[11px] text-muted-foreground">Only on this PC</span>
        </span>
        <div className="flex shrink-0 items-center gap-[3px]">
          <ToggleGroupRoot
            type="single"
            value={r}
            onValueChange={(o) => o && void highlightEvent(event.id, o === DEFAULT_EVENT_COLOR_VALUE ? null : o)}
            aria-label="Color"
            className="flex items-center gap-[3px]"
          >
            {buildEventColorOptions(event, a).map((o, l) => (
              <React.Fragment key={o.value}>
                <ToggleGroupItem
                  value={o.value}
                  aria-label={o.label}
                  title={o.label}
                  style={{
                    backgroundColor: o.color,
                  }}
                  className={COLOR_SWATCH_CLASS}
                >
                  {r === o.value && <SelectedColorCheck />}
                </ToggleGroupItem>
                {l === 0 && <SwatchDivider />}
              </React.Fragment>
            ))}
          </ToggleGroupRoot>
          {<EventColorPopoverButton event={event} />}
        </div>
      </div>
    </div>
  );
}
const RECENT_CUSTOM_COLOR_LIMIT = 4,
  STACKED_COLOR_SWATCH_CLASS =
    "pressable relative flex size-[18px] shrink-0 items-center justify-center rounded-full text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-popover";
function EventColorToggleGroup({ value, onChange, own, preview, layout, onPicked }) {
  const i = useTopHighlightColors(RECENT_CUSTOM_COLOR_LIMIT),
    m = value ?? DEFAULT_EVENT_COLOR_VALUE,
    c = layout === "stacked",
    p = c ? STACKED_COLOR_SWATCH_CLASS : COLOR_SWATCH_CLASS,
    f = (M, b, k) => (
      <ToggleGroupItem
        key={M}
        value={M}
        aria-label={b}
        title={b}
        style={{
          backgroundColor: k,
        }}
        className={p}
      >
        {m === M && <SelectedColorCheck />}
      </ToggleGroupItem>
    ),
    x = f(DEFAULT_EVENT_COLOR_VALUE, `Default color: ${own.name}`, own.color),
    g = labelColorOptions.map((M) => f(M.hex, M.name, M.hex)),
    w = i.map((M) => f(M, `Your color: ${describeHexColor(M)}`, M)),
    D = (
      <CustomColorSwatchButton
        value={value}
        showing={value && Co(value) && !i.includes(value) ? value : null}
        own={own}
        preview={preview}
        labelled={c}
        onChange={onChange}
        onPicked={onPicked}
      />
    );
  return (
    <ToggleGroupRoot
      type="single"
      value={m}
      onValueChange={(M) => {
        M && (onChange(M === DEFAULT_EVENT_COLOR_VALUE ? null : M), onPicked?.());
      }}
      aria-label="Color"
      className={c ? "flex flex-col gap-2" : "flex flex-wrap items-center gap-[5px]"}
    >
      {c ? (
        <>
          <div className="flex items-center gap-[3px]">
            {x}
            <SwatchDivider />
            {g}
          </div>
          <div className="flex items-center gap-[3px]">
            {w}
            {w.length > 0 && <SwatchDivider />}
            {D}
          </div>
        </>
      ) : (
        <>
          {x}
          <SwatchDivider />
          {g}
          {w.length > 0 && <SwatchDivider />}
          {w}
          {D}
        </>
      )}
    </ToggleGroupRoot>
  );
}
function CustomColorSwatchButton({ value, showing, own, preview, labelled, onChange, onPicked }) {
  const [m, c] = React.useState(false),
    [p, f] = React.useState(""),
    x = React.useRef(null),
    g = React.useRef(false),
    w = () => {
      (g.current ? onChange(x.current) : onPicked?.(), c(false));
    },
    D = (
      <span
        aria-hidden="true"
        style={{
          backgroundImage: HUE_WHEEL_GRADIENT,
        }}
        className={E(
          "relative flex shrink-0 items-center justify-center rounded-full text-white",
          labelled ? "size-[18px]" : "size-5",
        )}
      >
        {showing && (
          <>
            {<ColorDot color={showing} />}
            <Check aria-hidden="true" className="relative size-3" strokeWidth={3.5} />
          </>
        )}
      </span>
    );
  return (
    <AppPopover
      open={m}
      onOpenChange={(M) => {
        if (!M) return w();
        ((x.current = value),
          (g.current = false),
          f(value ?? resolveCssColor(own.color) ?? labelColorOptions[0].hex),
          c(true));
      }}
    >
      <AppPopoverTrigger asChild={true}>
        <button
          type="button"
          aria-label={getCustomColorLabel(showing)}
          title="Custom color…"
          className={E(
            "pressable flex shrink-0 items-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-popover",
            labelled &&
              "h-[22px] gap-1.5 pr-2 pl-0.5 text-[11px] font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground data-[state=open]:bg-secondary data-[state=open]:text-foreground",
          )}
        >
          {D}
          {labelled && "Custom"}
        </button>
      </AppPopoverTrigger>
      <CustomColorPopoverContent
        align="start"
        onCancel={() => {
          g.current = true;
        }}
      >
        <EventColorPreview
          event={preview}
          own={own}
          value={p}
          onChange={(M) => {
            (f(M), onChange(M));
          }}
          onDone={w}
        />
      </CustomColorPopoverContent>
    </AppPopover>
  );
}
const repeatFrequencyOptions = [
    {
      freq: "daily",
      one: "day",
    },
    {
      freq: "weekly",
      one: "week",
    },
    {
      freq: "monthly",
      one: "month",
    },
    {
      freq: "yearly",
      one: "year",
    },
  ],
  REPEAT_TRIGGER_CLASS =
    "flex h-8 min-w-0 max-w-[60%] cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground outline-none transition-[color,border-color,box-shadow] hover:border-muted-foreground/45 focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:border-primary/60";
function parseClampedInt(t, n, a) {
  const r = Number.parseInt(t, 10);
  return Number.isFinite(r) ? Math.min(a, Math.max(n, r)) : n;
}
function RepeatPicker({ id, value, first, stoppable = true, onChange }) {
  const [l, i] = React.useState(false),
    m = React.useRef(false),
    c = getRepeatPresets(first),
    p = value !== null && c.some((f) => areRepeatRulesEqual(value, f.repeat, first));
  return (
    <>
      {jsxRuntime.jsxs(AppDropdownMenu, {
        children: [
          <AppDropdownMenuTrigger asChild={true}>
            <button id={id} type="button" className={REPEAT_TRIGGER_CLASS}>
              {<Repeat aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />}
              <span className="min-w-0 truncate">{value ? describeRepeat(value, first) : "Doesn’t repeat"}</span>
              {<ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />}
            </button>
          </AppDropdownMenuTrigger>,
          jsxRuntime.jsxs(AppDropdownMenuContent, {
            align: "end",
            className: "w-64",
            onCloseAutoFocus: (f) => {
              m.current && ((m.current = false), f.preventDefault());
            },
            children: [
              stoppable && (
                <>
                  {
                    <AppDropdownMenuItem onSelect={() => onChange(null)}>
                      <span>Doesn’t repeat</span>
                      {!value && <Check aria-hidden="true" className="size-3.5 text-primary" />}
                    </AppDropdownMenuItem>
                  }
                  <AppDropdownMenuSeparator />
                </>
              ),
              c.map((f) => (
                <AppDropdownMenuItem key={`${f.label} ${f.detail ?? ""}`} onSelect={() => onChange(f.repeat)}>
                  <span className="flex min-w-0 items-baseline gap-1.5">
                    <span className="font-semibold">{f.label}</span>
                    {f.detail && <span className="truncate text-muted-foreground">{f.detail}</span>}
                  </span>
                  {value && areRepeatRulesEqual(value, f.repeat, first) && (
                    <Check aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
                  )}
                </AppDropdownMenuItem>
              )),
              <AppDropdownMenuSeparator />,
              <AppDropdownMenuItem
                onSelect={() => {
                  ((m.current = true), i(true));
                }}
              >
                <span>Custom…</span>
                {value && !p && <Check aria-hidden="true" className="size-3.5 shrink-0 text-primary" />}
              </AppDropdownMenuItem>,
            ],
          }),
        ],
      })}
      {
        <DialogRoot open={l} onOpenChange={i}>
          {jsxRuntime.jsx(AppDialogContent, {
            className: "max-w-sm",
            children: l && (
              <CustomRepeatForm
                first={first}
                value={value}
                onCancel={() => i(false)}
                onDone={(f) => {
                  (onChange(f), i(false));
                }}
              />
            ),
          })}
        </DialogRoot>
      }
    </>
  );
}
function CustomRepeatForm({ first, value, onCancel, onDone }) {
  const o = React.useId(),
    l = value ?? {
      freq: "weekly",
      interval: 1,
      weekdays: [getCalendarDayWeekday(first)],
    },
    i = getWeekOfMonth(first),
    m = Al(first),
    [c, p] = React.useState(l.freq),
    [f, x] = React.useState(String(l.interval)),
    [g, w] = React.useState(() => getRepeatWeekdays(l, first)),
    [D, M] = React.useState(() => (l.monthWeek === -1 && m ? "last" : l.monthWeek && i <= 4 ? "week" : "date")),
    [b, k] = React.useState(l.until ? "on" : l.count ? "after" : "never"),
    [y, P] = React.useState(l.until ?? formatCalendarDay(addDaysToCalendarDay(first, 28))),
    [A, H] = React.useState(String(l.count ?? 4)),
    K = parseClampedInt(f, 1, MAX_REPEAT_INTERVAL),
    T = {
      freq: c,
      interval: K,
      ...(c === "weekly"
        ? {
            weekdays: g,
          }
        : {}),
      ...(c === "monthly" && D !== "date"
        ? {
            monthWeek: D === "last" ? -1 : i,
          }
        : {}),
      ...(b === "on"
        ? {
            until: y,
          }
        : b === "after"
          ? {
              count: parseClampedInt(A, 1, MAX_REPEAT_COUNT),
            }
          : {}),
    },
    z = weekdayNames[getCalendarDayWeekday(first)];
  return (
    <form
      onSubmit={(j) => {
        (j.preventDefault(), onDone(T));
      }}
      className="flex flex-col gap-4"
    >
      {jsxRuntime.jsxs(DialogHeader, {
        children: [
          <DialogTitle>Repeat</DialogTitle>,
          jsxRuntime.jsx(DialogDescription, {
            "aria-live": "polite",
            children: describeRepeat(T, first),
          }),
        ],
      })}
      <div className="flex items-center gap-2.5">
        <label htmlFor={`${o}-every`} className="w-11 shrink-0 text-xs font-medium text-foreground">
          Every
        </label>
        <input
          id={`${o}-every`}
          type="number"
          inputMode="numeric"
          min={1}
          max={MAX_REPEAT_INTERVAL}
          value={f}
          onChange={(j) => x(j.target.value)}
          onBlur={() => x(String(K))}
          className="field h-9 w-16 rounded-lg bg-background px-2.5 text-xs tabular-nums"
        />
        {jsxRuntime.jsxs(Select, {
          value: c,
          onValueChange: (j) => p(j),
          children: [
            <SelectTrigger aria-label="How often" className="w-28 bg-background">
              <SelectValue />
            </SelectTrigger>,
            <AppSelectContent>
              <AppSelectGroup>
                {repeatFrequencyOptions.map((j) => (
                  <AppSelectItem key={j.freq} value={j.freq}>
                    {K === 1 ? j.one : `${j.one}s`}
                  </AppSelectItem>
                ))}
              </AppSelectGroup>
            </AppSelectContent>,
          ],
        })}
      </div>
      {c === "weekly" && (
        <div className="flex items-center gap-2.5">
          <span className="w-11 shrink-0 text-xs font-medium text-foreground">On</span>
          <ToggleGroupRoot
            type="multiple"
            value={g.map(String)}
            onValueChange={(j) => j.length && w(j.map(Number).sort())}
            aria-label="Days of the week"
            className="flex items-center gap-1"
          >
            {weekdayShortNames.map((j, G) => (
              <ToggleGroupItem
                key={j}
                value={String(G)}
                aria-label={weekdayNames[G]}
                className="pressable flex size-8 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-foreground cursor-pointer hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
              >
                {j.slice(0, 2)}
              </ToggleGroupItem>
            ))}
          </ToggleGroupRoot>
        </div>
      )}
      {c === "monthly" && (
        <div className="flex items-center gap-2.5">
          <span className="w-11 shrink-0 text-xs font-medium text-foreground">On</span>
          {jsxRuntime.jsxs(Select, {
            value: D,
            onValueChange: M,
            children: [
              <SelectTrigger aria-label="Which day of the month" className="flex-1 bg-background">
                <SelectValue />
              </SelectTrigger>,
              <AppSelectContent>
                <AppSelectGroup>
                  <AppSelectItem value="date">
                    {"Day "}
                    {first.day}
                  </AppSelectItem>
                  {i <= 4 && (
                    <AppSelectItem value="week">
                      {"The "}
                      {formatOrdinal(i)} {z}
                    </AppSelectItem>
                  )}
                  {m && (
                    <AppSelectItem value="last">
                      {"The last "}
                      {z}
                    </AppSelectItem>
                  )}
                </AppSelectGroup>
              </AppSelectContent>,
            ],
          })}
        </div>
      )}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-foreground">Ends</span>
        {
          <RadioGroup value={b} onValueChange={k} aria-label="Ends" className="flex flex-col gap-2">
            {["never", "on", "after"].map((j) => (
              <div key={j} className="flex h-9 items-center gap-2.5">
                {
                  <RadioGroupItem
                    value={j}
                    id={`${o}-ends-${j}`}
                    className="flex size-4 shrink-0 items-center justify-center rounded-full border-[1.5px] border-(--spark-checkbox-border) bg-card cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=checked]:border-primary"
                  >
                    <RadioGroupIndicator className="size-2 rounded-full bg-primary" />
                  </RadioGroupItem>
                }
                <label htmlFor={`${o}-ends-${j}`} className="w-11 shrink-0 cursor-pointer text-xs text-foreground">
                  {j === "never" ? "Never" : j === "on" ? "On" : "After"}
                </label>
                {j === "on" && (
                  <DatePickerField
                    value={y}
                    min={formatCalendarDay(first)}
                    today={formatCalendarDay(first)}
                    onChange={(G) => {
                      (P(G), k("on"));
                    }}
                    aria-label="Last day"
                    className={E("w-44 bg-background", b !== "on" && "opacity-55")}
                  />
                )}
                {j === "after" && (
                  <span className={E("flex items-center gap-2", b !== "after" && "opacity-55")}>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={MAX_REPEAT_COUNT}
                      value={A}
                      aria-label="How many times"
                      onFocus={() => k("after")}
                      onChange={(G) => H(G.target.value)}
                      onBlur={() => H(String(parseClampedInt(A, 1, MAX_REPEAT_COUNT)))}
                      className="field h-9 w-16 rounded-lg bg-background px-2.5 text-xs tabular-nums"
                    />
                    <span className="text-xs text-muted-foreground">times</span>
                  </span>
                )}
              </div>
            ))}
          </RadioGroup>
        }
      </div>
      <div className="flex justify-end gap-2">
        {jsxRuntime.jsx(AppButton, {
          type: "button",
          variant: "ghost",
          onClick: onCancel,
          children: "Cancel",
        })}
        {jsxRuntime.jsx(AppButton, {
          type: "submit",
          children: "Done",
        })}
      </div>
    </form>
  );
}
const TIME_PICKER_DAY_MINUTES = 1440,
  TIME_PICKER_STEP_MINUTES = 15,
  timeOptionMinutes = Array.from(
    {
      length: TIME_PICKER_DAY_MINUTES / TIME_PICKER_STEP_MINUTES,
    },
    (t, n) => n * TIME_PICKER_STEP_MINUTES,
  ),
  MERIDIEM_SUFFIX_REGEX = /\s*([ap])\.?\s*(?:m\.?)?$/,
  TIME_DIGITS_REGEX = /^(\d{1,2})(?:[:.]?(\d{2}))?$/;
function parseTimeInput(t) {
  const n = t.trim().toLowerCase();
  if (n === "noon") return 720;
  if (n === "midnight") return 0;
  const a = MERIDIEM_SUFFIX_REGEX.exec(n),
    r = TIME_DIGITS_REGEX.exec((a ? n.slice(0, a.index) : n).trim());
  if (!r) return null;
  const o = Number(r[1]),
    l = Number(r[2] ?? 0);
  return l > 59
    ? null
    : a
      ? o < 1 || o > 12
        ? null
        : ((o % 12) + (a[1] === "p" ? 12 : 0)) * 60 + l
      : o < 24
        ? o * 60 + l
        : null;
}
const AMBIGUOUS_TIME_REGEX = /^(?:[1-9]|1[0-2])(?:[:.]?\d{2})?$/;
function parseTimeInputCandidates(t) {
  const n = parseTimeInput(t);
  return n === null ? [] : AMBIGUOUS_TIME_REGEX.test(t.trim()) ? [n, (n + 720) % TIME_PICKER_DAY_MINUTES] : [n];
}
function getCircularMinuteDistance(t, n) {
  const a = Math.abs(t - n) % TIME_PICKER_DAY_MINUTES;
  return Math.min(a, TIME_PICKER_DAY_MINUTES - a);
}
function pickClosestParsedMinute(t, n) {
  const a = parseTimeInputCandidates(t);
  return a.length
    ? a.reduce((r, o) => {
        const l = getCircularMinuteDistance(o, n) - getCircularMinuteDistance(r, n);
        return l < 0 || (l === 0 && o > r) ? o : r;
      })
    : null;
}
function resolveEndMinuteFromText(t, n, a) {
  const r = parseTimeInputCandidates(t);
  return r.length ? Math.min(...r.map((o) => resolveEndMinute(n, a, o))) : null;
}
function insertSortedUnique(t, n) {
  return t.includes(n) ? [...t] : [...t, n].toSorted((a, r) => a - r);
}
function buildStartTimeChoices(t) {
  return insertSortedUnique(timeOptionMinutes, t);
}
function buildEndTimeChoices(t, n) {
  if (n - t > TIME_PICKER_DAY_MINUTES) {
    const r = Math.floor(n / TIME_PICKER_DAY_MINUTES) * TIME_PICKER_DAY_MINUTES;
    return insertSortedUnique(
      timeOptionMinutes.map((o) => r + o),
      n,
    );
  }
  const a = [];
  for (
    let r = (Math.floor(t / TIME_PICKER_STEP_MINUTES) + 1) * TIME_PICKER_STEP_MINUTES;
    r <= t + TIME_PICKER_DAY_MINUTES;
    r += TIME_PICKER_STEP_MINUTES
  )
    a.push(r);
  return insertSortedUnique(a, n);
}
function getEndDayLabel(t, n) {
  const a = Math.floor((n - 1) / TIME_PICKER_DAY_MINUTES);
  return a < 1 ? null : formatWeekdayShort(new Date(t.getFullYear(), t.getMonth(), t.getDate() + a));
}
function formatDurationWithEndDay(t, n, a) {
  const r = formatDurationMinutes(a - n),
    o = t && getEndDayLabel(t, a);
  return o ? `${r} · ${o}` : r;
}
function resolveEndMinute(t, n, a) {
  return n - t > TIME_PICKER_DAY_MINUTES
    ? Math.floor(n / TIME_PICKER_DAY_MINUTES) * TIME_PICKER_DAY_MINUTES + a
    : a > t
      ? a
      : a + TIME_PICKER_DAY_MINUTES;
}
const timeComboboxSizeClasses = {
  default: "h-9 px-2.5 text-xs",
  sm: "h-7 rounded-md px-2 text-[11px]",
};
function TimeCombobox({
  id,
  value,
  choices,
  onChange,
  fromText = parseTimeInput,
  note,
  size = "default",
  className,
  "aria-label": c,
}) {
  const p = React.useId(),
    [f, x] = React.useState(false),
    [g, w] = React.useState(null),
    [D, M] = React.useState(false),
    [b, k] = React.useState(-1),
    y = React.useRef(null),
    P = React.useRef(null),
    A = React.useRef(false),
    H = (R) => `${p}-${R}`,
    K = (R, J) => {
      const O = P.current,
        ae = O?.querySelector(`[data-index="${R}"]`);
      !O ||
        !ae ||
        (J
          ? (O.scrollTop = ae.offsetTop - (O.clientHeight - ae.offsetHeight) / 2)
          : ae.scrollIntoView({
              block: "nearest",
            }));
    },
    T = () => {
      (k(choices.indexOf(value)), x(true));
    },
    z = () => {
      (x(false), w(null), M(false));
    },
    j = (R) => {
      (z(), R !== value && onChange(R));
    },
    G = () => {
      if (g === null) return (x(false), true);
      if (b >= 0 && g === formatMinutesAsTime(choices[b])) return (j(choices[b]), true);
      const R = fromText(g);
      return R === null ? (M(true), false) : (j(R), true);
    },
    L = (R) => {
      const J = R.target.value;
      (w(J), M(false), x(true));
      const O = fromText(J);
      if (O === null) {
        k(-1);
        return;
      }
      const ae = choices.indexOf(O);
      k(ae);
      const re = choices.findIndex((de) => de > O),
        X = ae >= 0 ? ae : re < 0 ? choices.length - 1 : re;
      requestAnimationFrame(() => K(X, true));
    },
    V = (R) => {
      if (R.key === "ArrowDown" || R.key === "ArrowUp") {
        if ((R.preventDefault(), !f)) {
          T();
          return;
        }
        const J = b >= 0 ? b : Math.max(0, choices.indexOf(value)),
          O = Math.min(choices.length - 1, Math.max(0, J + (R.key === "ArrowDown" ? 1 : -1)));
        (k(O), w(formatMinutesAsTime(choices[O])), M(false), K(O, false));
        return;
      }
      if (R.key === "Enter" && (f || g !== null)) {
        (R.preventDefault(), G());
        return;
      }
      R.key === "Escape" && z();
    };
  return (
    <AppPopover open={f} onOpenChange={(R) => !R && x(false)}>
      <AppPopoverAnchor asChild={true}>
        <div
          ref={y}
          aria-invalid={D || undefined}
          className={E("field flex items-center rounded-lg bg-background", timeComboboxSizeClasses[size], className)}
        >
          <input
            id={id}
            role="combobox"
            aria-label={c}
            aria-expanded={f}
            aria-controls={p}
            aria-autocomplete="list"
            aria-activedescendant={f && b >= 0 ? H(b) : undefined}
            aria-invalid={D || undefined}
            autoComplete="off"
            spellCheck={false}
            value={g ?? formatMinutesAsTime(value)}
            onChange={L}
            onPointerDown={(R) => {
              A.current = document.activeElement !== R.currentTarget;
            }}
            onFocus={(R) => {
              (R.currentTarget.select(), T());
            }}
            onMouseUp={(R) => {
              (A.current && R.preventDefault(), (A.current = false));
            }}
            onClick={() => !f && T()}
            onKeyDown={V}
            onBlur={() => !G() && z()}
            className="w-full min-w-0 bg-transparent tabular-nums outline-none"
          />
        </div>
      </AppPopoverAnchor>
      {jsxRuntime.jsx(AppPopoverContent, {
        align: "start",
        className: "w-auto min-w-(--radix-popover-trigger-width) p-1",
        onOpenAutoFocus: (R) => {
          (R.preventDefault(), b >= 0 && K(b, true));
        },
        onCloseAutoFocus: (R) => R.preventDefault(),
        onInteractOutside: (R) => y.current?.contains(R.target) && R.preventDefault(),
        children: (
          <div
            ref={P}
            id={p}
            role="listbox"
            aria-label={c}
            onMouseDown={(R) => R.preventDefault()}
            className="max-h-60 overflow-y-auto overscroll-contain"
          >
            {choices.map((R, J) => {
              const O = note?.(R);
              return (
                <div
                  key={R}
                  id={H(J)}
                  data-index={J}
                  role="option"
                  aria-selected={R === value}
                  onClick={() => j(R)}
                  onPointerMove={() => J !== b && k(J)}
                  className={E(
                    "flex cursor-pointer items-baseline justify-between gap-4 rounded-[10px] px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-foreground select-none",
                    J === b && "bg-accent text-accent-foreground",
                    R === value && "font-bold text-primary",
                  )}
                >
                  <span className="tabular-nums">{formatMinutesAsTime(R)}</span>
                  {O && <span className="text-[11px] font-normal text-muted-foreground tabular-nums">{O}</span>}
                </div>
              );
            })}
          </div>
        ),
      })}
    </AppPopover>
  );
}
const END_TIME_DAY_MINUTES = 1440,
  NO_SELECTION_VALUE = "none",
  splitCommaList = (t) =>
    t
      .split(",")
      .map((n) => n.trim())
      .filter(Boolean),
  areAddressListsEqual = (t, n) =>
    splitCommaList(t)
      .map((a) => a.toLowerCase())
      .sort()
      .join() ===
    splitCommaList(n)
      .map((a) => a.toLowerCase())
      .sort()
      .join();
function EventEditorForm({ draft, onClose, onDefaults }) {
  const r = React.useId(),
    accounts = useAppStore((S) => S.accounts),
    profiles = useAppStore((S) => S.profiles),
    createEvent = useAppStore((S) => S.createEvent),
    changeEventAsking = useAppStore((S) => S.changeEventAsking),
    c = useCalendarTimeZone(),
    p = it(me(useCurrentMinute(), c)),
    { editing } = draft,
    [x, g] = React.useState(draft.title),
    [w, D] = React.useState(draft.dateStr),
    [M, b] = React.useState(draft.endDateStr),
    [k, y] = React.useState(draft.allDay),
    [P, A] = React.useState(draft.repeat),
    [H, K] = React.useState(false),
    [T, z] = React.useState(draft.startMin),
    [j, G] = React.useState(draft.endMin),
    [L, V] = React.useState(draft.accountId),
    [R, J] = React.useState(() =>
      editing
        ? draft.calendarId
        : pickCalendarId(
            accounts.find((S) => S.id === draft.accountId),
            draft.calendarId,
          ),
    ),
    [O, ae] = React.useState(draft.color),
    [re, X] = React.useState(draft.alert),
    [de, oe] = React.useState(draft.video),
    [te, Y] = React.useState(draft.location),
    [q, Se] = React.useState(draft.attendees),
    [he, Xe] = React.useState(draft.notes),
    [qe, B] = React.useState(false),
    ye = React.useRef(false),
    [Oe, je] = React.useState(null),
    ue = accounts.find((S) => S.id === L),
    ge = React.useMemo(() => getEditableCalendars(ue), [ue]),
    Pt = editing ? R : pickCalendarId(ue, R),
    $t = React.useMemo(() => profiles.filter((S) => S.accountIds.includes(L)), [profiles, L]),
    zt = useEventColorInfo(L, draft.tone, Pt),
    Ze =
      editing || ue?.authMode !== "oauth"
        ? null
        : ue.provider === "gmail"
          ? "meet"
          : ue.provider === "outlook"
            ? "teams"
            : null,
    _t =
      w !== draft.dateStr ||
      k !== draft.allDay ||
      (k ? M !== draft.endDateStr : T !== draft.startMin || j !== draft.endMin),
    Ne = React.useMemo(() => {
      const S = parseDateKey(w);
      if (!S) return;
      if (k)
        return {
          ...getDayRangeIso(S, parseDateKey(M) ?? undefined),
          isAllDay: true,
        };
      const F = (U) => applyTimeZoneToDate(new Date(S.getFullYear(), S.getMonth(), S.getDate(), 0, U), c).toISOString();
      return {
        startAt: F(T),
        endAt: F(j),
        isAllDay: false,
      };
    }, [w, M, k, T, j, c]),
    Ke =
      editing && !_t
        ? {
            startAt: editing.startAt,
            endAt: editing.endAt,
            isAllDay: editing.isAllDay,
          }
        : Ne,
    Ie = {
      title: x.trim() || "(No title)",
      ...(Ke ?? {
        startAt: "",
        endAt: "",
        isAllDay: true,
      }),
    },
    _ = (S) => {
      const F = parseDateKey(w),
        U = parseDateKey(S),
        we = parseDateKey(M);
      D(S);
      const Fe = F && we ? getDaysBetween(F, we) : 0;
      (b(U ? it(new Date(U.getFullYear(), U.getMonth(), U.getDate() + Fe)) : S),
        !editing && F && U && A((le) => le && rebaseRepeatOnNewStart(le, dateToCalendarDay(F), dateToCalendarDay(U))));
    },
    pe = parseDateKey(w),
    Ye = Math.floor(j / END_TIME_DAY_MINUTES),
    en = j - Ye * END_TIME_DAY_MINUTES,
    ht = pe ? it(new Date(pe.getFullYear(), pe.getMonth(), pe.getDate() + Ye)) : w,
    Ue = (S, F) => {
      const U = S * END_TIME_DAY_MINUTES + F;
      G(U > T ? U : T + 60);
    },
    Ft = (S) => {
      const F = parseDateKey(S);
      pe && F && Ue(getDaysBetween(pe, F), en);
    },
    tn = (S) => {
      if ((y(S), !pe)) return;
      const F = Math.max(0, Math.floor((j - 1) / END_TIME_DAY_MINUTES));
      if (S) {
        b(it(new Date(pe.getFullYear(), pe.getMonth(), pe.getDate() + F)));
        return;
      }
      const U = parseDateKey(M),
        we = U ? getDaysBetween(pe, U) : 0;
      we !== F && Ue(we, en);
    },
    Pe = parseCalendarDay(w),
    _e = editing?.series?.repeat,
    gt = !!(_e && H && P && Pe && !areRepeatRulesEqual(P, _e, Pe)),
    vt = editing ? (gt ? P : null) : P,
    Lt = Ne ? Date.parse(Ne.endAt) - Date.parse(Ne.startAt) : 0,
    Nn = vt && Pe ? getMinimumRepeatGapDays(vt, Pe) : null,
    bt = !!(vt && Pe && Ne && !doesEventFitRepeatInterval(vt, Pe, Lt, k)),
    wn = pe ? getDaysBetween(pe, parseDateKey(M) ?? pe) + 1 : 1,
    nn = k ? `${wn} ${wn === 1 ? "day" : "days"}` : formatDurationMinutes(j - T),
    Cn = (S) => {
      editing || onDefaults(S);
    },
    ys = (S) => {
      const F = {};
      if (
        (x.trim() !== S.title && (F.title = x.trim()),
        _t && Ne && Object.assign(F, Ne),
        te.trim() !== (S.location ?? "") && (F.location = te.trim()),
        he.trim() !== (S.notes ?? "").trim() && (F.notes = he.trim()),
        O !== (S.highlight ?? null) && (F.highlight = O ?? undefined),
        !k && re !== draft.alert && (F.alertMinutes = alertMinutesFromValue(re)),
        !areAddressListsEqual(q, draft.attendees))
      ) {
        const U = S.attendees.filter((we) => !getInviteeEmails(S, ue).includes(we));
        F.attendees = [...U, ...splitCommaList(q)];
      }
      return F;
    },
    kn = async (S) => {
      if ((S.preventDefault(), !(!x.trim() || !Ne || bt || ye.current))) {
        ((ye.current = true), B(true), je(null));
        try {
          if (editing) {
            const F = ys(editing),
              U = `“${F.title ?? editing.title}”`,
              we = formatEventDayLabel(editing, c),
              Fe =
                Object.keys(F).length > 0 || gt
                  ? await changeEventAsking(
                      editing.id,
                      F,
                      (le) =>
                        le === "all"
                          ? `Updated every time of ${U}`
                          : le === "following"
                            ? `Updated ${U} from ${we} on`
                            : `Updated ${editing.series ? "this time of " : ""}${U}`,
                      gt && P ? P : undefined,
                    )
                  : true;
            if (Fe === null) return;
            if (!Fe) {
              je("The changes weren’t saved. Try again.");
              return;
            }
          } else {
            const F = ge.find((we) => we.id === Pt),
              U = F && (ge.length > 1 || !F.isPrimary) ? F.id : undefined;
            await createEvent({
              accountId: L,
              ...(U
                ? {
                    calendarId: U,
                  }
                : {}),
              title: x.trim(),
              ...Ne,
              ...(k
                ? {}
                : {
                    videoProvider: de && de === Ze ? de : undefined,
                    alertMinutes: alertMinutesFromValue(re),
                  }),
              tone: draft.tone,
              ...(O
                ? {
                    highlight: O,
                  }
                : {}),
              location: te.trim() || undefined,
              attendees: splitCommaList(q),
              notes: he.trim() || undefined,
              ...(P
                ? {
                    repeat: P,
                    timeZone: c ?? getLocalTimeZone(),
                  }
                : {}),
            });
          }
          onClose();
        } catch (F) {
          je(getIpcErrorMessage(F, "Couldn’t save the event. Try again."));
        } finally {
          ((ye.current = false), B(false));
        }
      }
    },
    We = editing?.series,
    yt = editing
      ? We
        ? "It repeats: saving asks whether this time changes, the ones after it too, or every one."
        : "What it is, when, where, and who’s invited."
      : draft.copyOf
        ? `A copy of “${draft.copyOf}”: change what you need, then save it.`
        : k
          ? "A whole day, or several, like a holiday: a deadline, a renewal, time off."
          : "Schedule an interview, meeting, or focus block across any linked calendar.";
  return (
    <>
      {jsxRuntime.jsxs(DialogHeader, {
        children: [
          <DialogTitle>{editing ? "Edit Event" : "New Calendar Event"}</DialogTitle>,
          jsxRuntime.jsx(DialogDescription, {
            children: yt,
          }),
        ],
      })}
      <form
        onSubmit={(S) => {
          kn(S);
        }}
        className="mt-3 flex flex-col gap-3"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor={`${r}-title`} className="text-xs font-medium text-foreground">
            Event Title
          </label>
          <input
            id={`${r}-title`}
            required={true}
            autoComplete="off"
            value={x}
            onChange={(S) => g(S.target.value)}
            placeholder={k ? "Subscription renewal, birthday, time off…" : "Virtual Interview with Hiring Team…"}
            className="field h-9 rounded-lg bg-background px-3 text-xs"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${r}-account`} className="text-xs font-medium text-foreground">
            Calendar Account
          </label>
          {jsxRuntime.jsxs(Select, {
            value: L,
            disabled: !!editing,
            onValueChange: (S) => {
              (V(S),
                J(pickCalendarId(accounts.find((F) => F.id === S))),
                Cn({
                  accountId: S,
                }));
            },
            children: [
              <SelectTrigger id={`${r}-account`} className="bg-background">
                <SelectValue />
              </SelectTrigger>,
              <AppSelectContent>
                <AppSelectGroup>
                  {accounts.map((S) => {
                    const F = profiles.find((U) => U.accountIds.includes(S.id));
                    return (
                      <AppSelectItem key={S.id} value={S.id}>
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <span translate="no" className="truncate">
                            {S.email}
                          </span>
                          {F && (
                            <span className="shrink-0 rounded bg-secondary px-1 py-px text-[10px] font-medium text-muted-foreground">
                              {F.name}
                            </span>
                          )}
                        </span>
                      </AppSelectItem>
                    );
                  })}
                </AppSelectGroup>
              </AppSelectContent>,
            ],
          })}
        </div>
        {!editing && ge.length > 1 && (
          <div className="flex flex-col gap-1">
            <label htmlFor={`${r}-calendar`} className="text-xs font-medium text-foreground">
              Calendar
            </label>
            {jsxRuntime.jsxs(Select, {
              value: Pt ?? "",
              onValueChange: J,
              children: [
                <SelectTrigger id={`${r}-calendar`} className="bg-background">
                  <SelectValue />
                </SelectTrigger>,
                <AppSelectContent>
                  <AppSelectGroup>
                    {ge.map((S) => (
                      <AppSelectItem key={S.id} value={S.id}>
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <span translate="no" className="truncate">
                            {S.name}
                          </span>
                          {S.isPrimary && (
                            <span className="shrink-0 rounded bg-secondary px-1 py-px text-[10px] font-medium text-muted-foreground">
                              Primary
                            </span>
                          )}
                        </span>
                      </AppSelectItem>
                    ))}
                  </AppSelectGroup>
                </AppSelectContent>,
              ],
            })}
          </div>
        )}
        {editing && editing.calendarName && (
          <div className="flex flex-col gap-1">
            <span id={`${r}-calendar-label`} className="text-xs font-medium text-foreground">
              Calendar
            </span>
            <div
              aria-labelledby={`${r}-calendar-label`}
              translate="no"
              className="flex h-9 items-center rounded-lg border border-input bg-background px-2.5 text-xs text-muted-foreground opacity-60"
            >
              <span className="truncate">{editing.calendarName}</span>
            </div>
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-xs font-medium text-foreground">
              {"Color "}
              <span className="font-normal text-muted-foreground">
                {"· "}
                {getEventColorName(O, zt)}
              </span>
            </span>
            <span className="shrink-0 text-[11px] text-muted-foreground">Only on this PC</span>
          </div>
          {<EventColorToggleGroup value={O} onChange={ae} own={zt} preview={Ie} layout="row" />}
        </div>
        {$t.length > 0 && <ProfileWeatherCard profiles={$t} eventRange={Ke} compact={true} />}
        <div className="flex flex-col gap-2">
          {k ? (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex flex-col gap-1">
                <label htmlFor={`${r}-date`} className="text-xs font-medium text-foreground">
                  Starts
                </label>
                {<DatePickerField id={`${r}-date`} value={w} today={p} onChange={_} className="bg-background" />}
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor={`${r}-end-date`} className="text-xs font-medium text-foreground">
                    Ends
                  </label>
                  <span className="text-[11px] text-muted-foreground tabular-nums">{nn}</span>
                </div>
                {
                  <DatePickerField
                    id={`${r}-end-date`}
                    value={M}
                    min={w}
                    today={p}
                    onChange={b}
                    className="bg-background"
                  />
                }
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                <label htmlFor={`${r}-date`} className="text-xs font-medium text-foreground">
                  Starts
                  {c && (
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      {"· "}
                      {getTimeZoneAbbreviation(c, Ke ? Date.parse(Ke.startAt) : undefined)}
                    </span>
                  )}
                </label>
                <div className="flex gap-2.5">
                  {
                    <DatePickerField
                      id={`${r}-date`}
                      value={w}
                      today={p}
                      onChange={_}
                      className="min-w-0 flex-1 bg-background"
                    />
                  }
                  <TimeCombobox
                    aria-label="Start time"
                    value={T}
                    choices={buildStartTimeChoices(T)}
                    fromText={(S) => pickClosestParsedMinute(S, T)}
                    onChange={(S) => {
                      (z(S), G(S + (j - T)));
                    }}
                    className="w-32 shrink-0"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor={`${r}-end-date`} className="text-xs font-medium text-foreground">
                    Ends
                  </label>
                  <span className="text-[11px] text-muted-foreground tabular-nums">{nn}</span>
                </div>
                <div className="flex gap-2.5">
                  {
                    <DatePickerField
                      id={`${r}-end-date`}
                      value={ht}
                      min={w}
                      today={p}
                      onChange={Ft}
                      className="min-w-0 flex-1 bg-background"
                    />
                  }
                  <TimeCombobox
                    aria-label="End time"
                    value={j}
                    choices={buildEndTimeChoices(T, j)}
                    fromText={(S) => resolveEndMinuteFromText(S, T, j)}
                    note={(S) => formatDurationWithEndDay(pe, T, S)}
                    onChange={G}
                    className="w-32 shrink-0"
                  />
                </div>
              </div>
            </>
          )}
          <div className="flex items-center justify-between gap-3">
            <label className="flex w-fit shrink-0 cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
              <Switch checked={k} onCheckedChange={tn} />
              All day
            </label>
            {We && !_e ? (
              <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                {<Repeat aria-hidden="true" className="size-3.5 shrink-0" />}
                <span className="truncate">Repeats</span>
              </span>
            ) : (
              (!editing || We) && (
                <RepeatPicker
                  id={`${r}-repeat`}
                  value={P}
                  first={Pe ?? dateToCalendarDay(new Date())}
                  stoppable={!editing}
                  onChange={(S) => {
                    (A(S), K(true));
                  }}
                />
              )
            )}
          </div>
          {bt && Nn !== null && (
            <p role="alert" className="flex items-start gap-1.5 text-[11px] text-destructive">
              <AlertTriangle aria-hidden="true" className="mt-px size-3 shrink-0" />
              <span>
                {"Too long to repeat this way: it would still be on when its next time starts, "}
                {formatDaysAsInterval(Nn)}
                {" later."}
              </span>
            </p>
          )}
        </div>
        {!k && (
          <div className={E("grid gap-3", editing ? "grid-cols-1" : "grid-cols-2")}>
            <div className="flex flex-col gap-1">
              <label htmlFor={`${r}-alert`} className="text-xs font-medium text-foreground">
                Alert
              </label>
              {jsxRuntime.jsxs(Select, {
                value: re,
                onValueChange: (S) => {
                  (X(S),
                    Cn({
                      alert: S,
                    }));
                },
                children: [
                  <SelectTrigger id={`${r}-alert`} className="bg-background">
                    <SelectValue />
                  </SelectTrigger>,
                  <AppSelectContent>
                    <AppSelectGroup>
                      <AppSelectItem value={NO_ALERT_VALUE}>None</AppSelectItem>
                      {[...new Set([...alertMinuteOptions, ...(re === NO_ALERT_VALUE ? [] : [Number(re)])])]
                        .sort((S, F) => S - F)
                        .map((S) => (
                          <AppSelectItem key={S} value={String(S)}>
                            {formatAlertOffset(S)}
                          </AppSelectItem>
                        ))}
                    </AppSelectGroup>
                  </AppSelectContent>,
                ],
              })}
            </div>
            {!editing && (
              <div className="flex flex-col gap-1">
                <label htmlFor={`${r}-video`} className="text-xs font-medium text-foreground">
                  Video Conferencing
                </label>
                {jsxRuntime.jsxs(Select, {
                  value: de && de === Ze ? de : NO_SELECTION_VALUE,
                  onValueChange: (S) => oe(S === NO_SELECTION_VALUE ? "" : S),
                  disabled: !Ze,
                  children: [
                    <SelectTrigger id={`${r}-video`} className="bg-background">
                      <SelectValue />
                    </SelectTrigger>,
                    <AppSelectContent>
                      <AppSelectGroup>
                        <AppSelectItem value={NO_SELECTION_VALUE}>None</AppSelectItem>
                        {Ze && (
                          <AppSelectItem value={Ze}>
                            {"New "}
                            {meetingProviderLabels[Ze]}
                            {" link"}
                          </AppSelectItem>
                        )}
                      </AppSelectGroup>
                    </AppSelectContent>,
                  ],
                })}
              </div>
            )}
          </div>
        )}
        <div className="flex flex-col gap-1">
          <label htmlFor={`${r}-loc`} className="text-xs font-medium text-foreground">
            Location
          </label>
          <input
            id={`${r}-loc`}
            type="text"
            value={te}
            onChange={(S) => Y(S.target.value)}
            placeholder="Room, or paste a Zoom, Teams or Meet link…"
            className="field h-9 rounded-lg bg-background px-3 text-xs"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${r}-att`} className="text-xs font-medium text-foreground">
            {editing ? "Attendees (comma-separated)" : "Invite Attendees (comma-separated)"}
          </label>
          <input
            id={`${r}-att`}
            type="text"
            spellCheck={false}
            value={q}
            onChange={(S) => Se(S.target.value)}
            placeholder="recruiter@company.com, lead@company.com…"
            className="field h-9 rounded-lg bg-background px-3 text-xs"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${r}-note`} className="text-xs font-medium text-foreground">
            Note
          </label>
          <textarea
            id={`${r}-note`}
            rows={3}
            value={he}
            onChange={(S) => Xe(S.target.value)}
            placeholder="Agenda, dial-in details, links…"
            className="field resize-none rounded-lg bg-background px-3 py-2 text-xs"
          />
        </div>
        {Oe && (
          <p
            role="alert"
            className="flex items-start gap-1.5 rounded-lg bg-destructive-soft px-3 py-2 text-xs text-destructive-soft-foreground"
          >
            <AlertTriangle aria-hidden="true" className="mt-px size-3.5 shrink-0" />
            <span>{Oe}</span>
          </p>
        )}
        <div className="mt-2 flex justify-end gap-2">
          {jsxRuntime.jsx(AppButton, {
            type: "button",
            variant: "ghost",
            onClick: onClose,
            children: "Cancel",
          })}
          {jsxRuntime.jsx(AppButton, {
            type: "submit",
            disabled: qe || bt,
            children: qe ? (
              <>
                <Spinner size={14} tone="current" />
                <span>Saving…</span>
              </>
            ) : editing ? (
              "Save Changes"
            ) : (
              "Save Event"
            ),
          })}
        </div>
      </form>
    </>
  );
}
function EventEditorDialog({ draft, onClose, onDefaults }) {
  const [r, o] = React.useState(draft);
  return (
    draft && draft !== r && o(draft),
    (
      <DialogRoot open={draft !== null} onOpenChange={(l) => !l && onClose()}>
        {jsxRuntime.jsx(AppDialogContent, {
          className: "max-h-[calc(100vh-2rem)] overflow-y-auto",
          children: r && <EventEditorForm key={r.key} draft={r} onClose={onClose} onDefaults={onDefaults} />,
        })}
      </DialogRoot>
    )
  );
}
const ICON_BUTTON_CLASS =
    "pressable inline-flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  LINK_BUTTON_CLASS =
    "rounded-sm font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
function EventDetailRows({ text, dim }) {
  return (
    <div
      className={E(
        "grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-xs leading-snug transition-opacity duration-200",
        dim && "opacity-55",
      )}
    >
      {parseLabeledLines(text).map((a, r) =>
        a.label ? (
          <React.Fragment key={r}>
            <span className="font-medium text-muted-foreground">
              {a.label}
              <span className="sr-only">:</span>
            </span>
            <span className="min-w-0 font-medium break-words text-foreground select-text">{a.text}</span>
          </React.Fragment>
        ) : (
          <span key={r} className="col-span-2 min-w-0 break-words text-foreground select-text">
            {a.text}
          </span>
        ),
      )}
    </div>
  );
}
function EventBriefSection({ eventId, framed, onEditingChange, commitRef }) {
  const o = useAppStore((T) => T.eventBriefs.find((z) => z.eventId === eventId)),
    l = useAppStore((T) => T.briefsAsked[eventId]),
    requestEventBrief = useAppStore((T) => T.requestEventBrief),
    saveEventBrief = useAppStore((T) => T.saveEventBrief),
    rewriteEventBrief = useAppStore((T) => T.rewriteEventBrief),
    p = useCurrentMinute(),
    [f, x] = React.useState(null),
    g = React.useRef(null),
    w = React.useId(),
    D = f !== null;
  React.useEffect(() => {
    o || requestEventBrief(eventId);
  }, [o, eventId, requestEventBrief]);
  const M = React.useRef(onEditingChange);
  (React.useEffect(() => {
    M.current = onEditingChange;
  }),
    React.useEffect(() => {
      if ((M.current?.(D), !D)) return;
      const T = g.current;
      (T?.focus(), T?.setSelectionRange(T.value.length, T.value.length));
    }, [D]),
    React.useEffect(() => () => M.current?.(false), []));
  const b = o?.text ?? "",
    k = o?.by === "you",
    y = !o && l !== undefined && p - l < TWO_MINUTES_MS,
    P = !!o?.writing || y,
    A = (T) => {
      const z = f;
      (x(null), T && z !== null && condenseSummaryText(z) !== b && saveEventBrief(eventId, z));
    };
  React.useEffect(() => {
    if (commitRef)
      return (
        (commitRef.current = D ? () => A(true) : null),
        () => {
          commitRef.current = null;
        }
      );
  });
  const H = k ? "Your Note" : "+ai Note",
    K = k ? Edit3 : Sparkles;
  return (
    <section
      aria-label={H}
      aria-busy={P}
      className={E(
        "flex flex-col gap-1.5",
        framed && "rounded-xl border bg-card px-3.5 py-2.5 spark-card-shadow",
        framed && (k ? "border-border" : "border-ai/25"),
      )}
    >
      <div className="flex min-h-6 items-center justify-between gap-2">
        <span
          className={E("inline-flex items-center gap-1.5 text-[11px] font-semibold", k ? "text-foreground" : "text-ai")}
        >
          <K aria-hidden="true" className={E("size-3.5", P && !k && "animate-pulse")} />
          {H}
        </span>
        {!D && (
          <span className="flex items-center gap-0.5">
            {o && !P && (
              <button
                type="button"
                aria-label="Write it again with +ai"
                title="Write it again with +ai"
                onClick={() => {
                  rewriteEventBrief(eventId);
                }}
                className={ICON_BUTTON_CLASS}
              >
                <RotateCw aria-hidden="true" className="size-3.5" />
              </button>
            )}
            <button
              type="button"
              aria-label="Edit note"
              title="Edit note"
              onClick={() => x(b)}
              className={ICON_BUTTON_CLASS}
            >
              {<Pencil aria-hidden="true" className="size-3.5" />}
            </button>
          </span>
        )}
      </div>
      {D ? (
        <div
          onBlur={(T) => {
            T.currentTarget.contains(T.relatedTarget) || A(true);
          }}
          className="flex flex-col gap-1.5"
        >
          <textarea
            ref={g}
            value={f}
            maxLength={MAX_SUMMARY_LENGTH}
            aria-label="Note"
            aria-describedby={w}
            placeholder={`Role: …
Company: …
Stage: …
Interviewer: …`}
            onChange={(T) => x(T.target.value)}
            onKeyDown={(T) => {
              T.key === "Escape"
                ? (T.preventDefault(), T.stopPropagation(), A(false))
                : T.key === "Enter" && (T.ctrlKey || T.metaKey) && (T.preventDefault(), A(true));
            }}
            className="field max-h-44 min-h-[4.75rem] w-full resize-none rounded-lg bg-card px-2.5 py-2 text-xs leading-snug [field-sizing:content]"
          />
          <div className="flex items-center justify-between gap-2">
            <span id={w} className="min-w-0 text-[10.5px] text-muted-foreground">
              A fact a line, as “Role: …”
            </span>
            <span className="flex shrink-0 items-center gap-1">
              {jsxRuntime.jsx(AppButton, {
                size: "sm",
                variant: "ghost",
                onClick: () => A(false),
                children: "Cancel",
              })}
              {jsxRuntime.jsx(AppButton, {
                size: "sm",
                title: formatShortcutForPlatform("Ctrl + Enter"),
                onClick: () => A(true),
                children: "Save",
              })}
            </span>
          </div>
        </div>
      ) : b ? (
        <EventDetailRows text={b} dim={P} />
      ) : P ? (
        <div aria-hidden="true" className="flex flex-col gap-1.5 py-0.5">
          <span className="h-2.5 w-4/5 animate-pulse rounded-full bg-secondary" />
          <span className="h-2.5 w-3/5 animate-pulse rounded-full bg-secondary" />
        </div>
      ) : o?.error ? (
        <p className="text-[11px] text-pretty text-destructive">
          {"Couldn’t write the note. "}
          {o.error}{" "}
          <button
            type="button"
            onClick={() => {
              rewriteEventBrief(eventId);
            }}
            className={LINK_BUTTON_CLASS}
          >
            Try Again
          </button>
        </p>
      ) : (
        <p className="text-[11px] text-pretty text-muted-foreground">
          {o ? (k ? "No note." : "Nothing to note beyond its title.") : "No note yet."}{" "}
          <button type="button" onClick={() => x("")} className={LINK_BUTTON_CLASS}>
            Add a Note
          </button>
        </p>
      )}
      {!D && (
        <p aria-live="polite" className="text-[10.5px] text-muted-foreground empty:hidden">
          {P
            ? b
              ? "Writing it again…"
              : "Writing the note…"
            : k
              ? b && "Edited by you"
              : b && o?.writtenBy
                ? `Written by ${o.writtenBy}`
                : ""}
        </p>
      )}
    </section>
  );
}
function useCopyToClipboard() {
  const showUndoBanner = useAppStore((o) => o.showUndoBanner),
    [n, a] = React.useState(null);
  return (
    React.useEffect(() => {
      if (!n) return;
      const o = window.setTimeout(() => a(null), 1500);
      return () => window.clearTimeout(o);
    }, [n]),
    {
      copied: n,
      copy: async (o, l, i) => {
        try {
          (await navigator.clipboard.writeText(o), a(l), showUndoBanner(i));
        } catch {
          showUndoBanner("Couldn’t copy to clipboard");
        }
      },
    }
  );
}
function LinkifiedText({ text }) {
  return splitTextIntoLinkSegments(text).map((n, a) =>
    n.url ? (
      <a
        key={a}
        href={n.url}
        target="_blank"
        rel="noreferrer"
        className="break-all text-primary underline-offset-2 hover:underline"
      >
        {n.text}
      </a>
    ) : (
      <span key={a}>{n.text}</span>
    ),
  );
}
function MeetingLinkCard({ url, provider }) {
  const showUndoBanner = useAppStore((o) => o.showUndoBanner),
    r = async () => {
      try {
        (await navigator.clipboard.writeText(url), showUndoBanner("Copied meeting link"));
      } catch {
        showUndoBanner(`Link: ${url}`);
      }
    };
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-accent p-2.5">
      <div className="flex items-center gap-2 font-semibold text-primary">
        <Video aria-hidden="true" className="size-4" />
        <span>{provider ? meetingProviderLabels[provider] : "Meeting link"}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span
          translate="no"
          title={url}
          className="min-w-0 flex-1 truncate rounded-md bg-background px-2 py-1.5 text-foreground select-all"
        >
          {url}
        </span>
        {jsxRuntime.jsxs(AppButton, {
          size: "sm",
          variant: "outline",
          onClick: () => {
            r();
          },
          children: [<Copy aria-hidden="true" />, "Copy"],
        })}
        {jsxRuntime.jsx(AppButton, {
          size: "sm",
          asChild: true,
          children: (
            <a href={url} target="_blank" rel="noreferrer">
              Join
              {<ExternalLink aria-hidden="true" />}
            </a>
          ),
        })}
      </div>
    </div>
  );
}
const participantColors = ["var(--primary)", "var(--ai)", "var(--accent-pink)", "var(--tone-teal)"],
  COPY_ALL_KEY = "*";
function getParticipantColor(t) {
  let n = 0;
  for (const a of t) n = (n * 31 + a.charCodeAt(0)) | 0;
  return participantColors[Math.abs(n) % participantColors.length];
}
function extractEmailAddress(t) {
  return /[^\s<>,;"']+@[^\s<>,;"']+/.exec(t)?.[0] ?? t.trim();
}
function CopyTitleButton({ title }) {
  const { copied, copy } = useCopyToClipboard();
  return (
    <button
      type="button"
      aria-label="Copy title"
      onClick={() => {
        copy(title, title, "Copied the event title");
      }}
      className="pressable mt-px inline-flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {copied ? (
        <Check aria-hidden="true" className="cc-check-pop size-3.5 text-primary" />
      ) : (
        <Copy aria-hidden="true" className="size-3.5" />
      )}
    </button>
  );
}
function ParticipantsList({ attendees }) {
  const { copied, copy } = useCopyToClipboard(),
    r = React.useMemo(() => [...new Set(attendees.map(extractEmailAddress))], [attendees]);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-medium text-foreground">
          <Users aria-hidden="true" className="size-3.5 text-muted-foreground" />
          Participants<span className="font-medium text-muted-foreground tabular-nums">{r.length}</span>
        </span>
        {r.length > 1 && (
          <button
            type="button"
            onClick={() => {
              copy(r.join(", "), COPY_ALL_KEY, `Copied ${r.length} addresses`);
            }}
            className="pressable inline-flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-bold text-primary hover:bg-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {copied === COPY_ALL_KEY ? (
              <Check aria-hidden="true" className="cc-check-pop size-3" />
            ) : (
              <Copy aria-hidden="true" className="size-3" />
            )}
            Copy all
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {r.map((o) => (
          <button
            key={o}
            type="button"
            aria-label={`Copy ${o}`}
            onClick={() => {
              copy(o, o, `Copied ${o}`);
            }}
            style={{
              "--tone": getParticipantColor(o),
            }}
            className="tone-pill pressable group/chip inline-flex max-w-full items-center gap-1.5 rounded-full py-0.5 pr-2 pl-0.5 text-[11px] font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              aria-hidden="true"
              className="flex size-5 shrink-0 items-center justify-center rounded-full bg-card text-[10px] font-bold uppercase"
            >
              {o.charAt(0)}
            </span>
            <span translate="no" className="min-w-0 truncate">
              {o}
            </span>
            {copied === o ? (
              <Check aria-hidden="true" className="cc-check-pop size-3 shrink-0" />
            ) : (
              <Copy
                aria-hidden="true"
                className="size-3 shrink-0 opacity-45 transition-opacity group-hover/chip:opacity-100 group-focus-visible/chip:opacity-100"
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
function EventAlertRow({ event }) {
  const updateEvent = useAppStore((i) => i.updateEvent),
    a = useCalendarTimeZone(),
    r = getEventAlertMinutes(event),
    o = [...new Set([...alertMinuteOptions, ...r])].sort((i, m) => i - m),
    l = Date.parse(event.startAt);
  return (
    <div className="flex items-start gap-2">
      <Bell aria-hidden="true" className="mt-2 size-3.5 shrink-0 text-muted-foreground" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-foreground">Alert</span>
          {jsxRuntime.jsxs(Select, {
            value: r.length ? String(r[0]) : NO_ALERT_VALUE,
            onValueChange: (i) => {
              updateEvent({
                id: event.id,
                patch: {
                  alertMinutes: i === NO_ALERT_VALUE ? [] : [Number(i)],
                },
              });
            },
            children: [
              <SelectTrigger size="sm" aria-label="Alert" className="bg-background">
                <SelectValue placeholder="Choose an alert" />
              </SelectTrigger>,
              <AppSelectContent align="end">
                <AppSelectGroup>
                  <AppSelectItem value={NO_ALERT_VALUE}>None</AppSelectItem>
                  {o.map((i) => (
                    <AppSelectItem key={i} value={String(i)}>
                      {formatAlertOffset(i)}
                    </AppSelectItem>
                  ))}
                </AppSelectGroup>
              </AppSelectContent>,
            ],
          })}
        </div>
        {r.map((i) => (
          <span key={i} className="text-muted-foreground">
            {"Alert at "}
            {formatFullDateTime(me(l - i * 6e4, a))}
          </span>
        ))}
      </div>
    </div>
  );
}
function EventConflictList({ event }) {
  const n = useCalendarConflicts(),
    a = useCalendarTimeZone(),
    accounts = useAppStore((i) => i.accounts),
    inspectEvent = useAppStore((i) => i.inspectEvent),
    l = n.flatMap((i) =>
      i.first.id === event.id
        ? [
            {
              other: i.second,
              conflict: i,
            },
          ]
        : i.second.id === event.id
          ? [
              {
                other: i.first,
                conflict: i,
              },
            ]
          : [],
    );
  return l.length ? (
    <div className="flex flex-col gap-1.5 rounded-lg bg-[var(--cal-coral-bg)] p-2.5 text-[var(--cal-coral-fg)]">
      <span className="flex items-center gap-2 font-semibold">
        <AlertTriangle aria-hidden="true" className="size-3.5" />
        Overlaps with an event on another account
      </span>
      {l.map(({ other, conflict }) => (
        <button
          key={other.id}
          type="button"
          onClick={() => inspectEvent(other.id)}
          className="text-left underline-offset-2 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          {other.title}
          {" · "}
          {formatTimeRangeWithZone(conflict.startAt, conflict.endAt, a)}
          {" ·"}{" "}
          <span translate="no">{accounts.find((c) => c.id === other.accountId)?.email ?? "another account"}</span>
        </button>
      ))}
    </div>
  ) : null;
}
function EventResponseRow({ event }) {
  const respondToEvent = useAppStore((a) => a.respondToEvent);
  return (
    <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
      <div className="flex min-w-0 flex-col">
        <span className="font-medium text-foreground">Going?</span>
        {event.organizer ? (
          <span translate="no" className="truncate text-[11px] text-muted-foreground">
            {event.organizer}
            {" gets your answer"}
          </span>
        ) : (
          <span className="text-[11px] text-pretty text-muted-foreground">
            Stays on your calendar. The sender isn’t told.
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {rsvpOptions.map(({ status, label }) => (
          <button
            key={status}
            type="button"
            aria-pressed={event.rsvp === status}
            onClick={() => {
              respondToEvent(event.id, status);
            }}
            className={E(
              "pressable h-7 rounded-full px-3 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              event.rsvp === status
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
const DELETE_BUTTON_CLASS =
  "pressable inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-destructive hover:bg-destructive/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-destructive/10";
function EventDeleteControl({ event }) {
  const deleteEvent = useAppStore((p) => p.deleteEvent),
    deleteEventFrom = useAppStore((p) => p.deleteEventFrom),
    deleteEventSeries = useAppStore((p) => p.deleteEventSeries),
    inspectEvent = useAppStore((p) => p.inspectEvent),
    l = useAppStore((p) => getAvailableSeriesScopes(event, p.events).includes("following")),
    i = useCalendarTimeZone(),
    m = (p) => {
      (p === "all"
        ? deleteEventSeries(event.id)
        : p === "following"
          ? deleteEventFrom(event.id)
          : deleteEvent(event.id),
        inspectEvent(null));
    };
  if (!event.series)
    return (
      <button type="button" onClick={() => m("one")} className={DELETE_BUTTON_CLASS}>
        <Trash aria-hidden="true" className="size-3.5" />
        <span>Delete Event</span>
      </button>
    );
  const c = formatEventDayLabel(event, i);
  return jsxRuntime.jsxs(AppDropdownMenu, {
    children: [
      <AppDropdownMenuTrigger asChild={true}>
        <button type="button" className={DELETE_BUTTON_CLASS}>
          <Trash aria-hidden="true" className="size-3.5" />
          <span>Delete Event</span>
          {<ChevronDown aria-hidden="true" className="size-3.5 opacity-70" />}
        </button>
      </AppDropdownMenuTrigger>,
      jsxRuntime.jsxs(AppDropdownMenuContent, {
        side: "top",
        align: "start",
        className: "w-60",
        children: [
          <AppDropdownMenuItem onSelect={() => m("one")}>
            <span className="flex flex-col">
              <span>This Event</span>
              <span className="text-[11px] font-normal text-muted-foreground">
                {"Only "}
                {c}
              </span>
            </span>
          </AppDropdownMenuItem>,
          l && (
            <AppDropdownMenuItem
              onSelect={() => m("following")}
              className="text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
            >
              <span className="flex flex-col">
                <span>This and Following Events</span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  {c}
                  {" and every time after it"}
                </span>
              </span>
            </AppDropdownMenuItem>
          ),
          <AppDropdownMenuItem
            onSelect={() => m("all")}
            className="text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
          >
            <span className="flex flex-col">
              <span>All Events</span>
              <span className="text-[11px] font-normal text-muted-foreground">Every time, earlier ones too</span>
            </span>
          </AppDropdownMenuItem>,
        ],
      }),
    ],
  });
}
function EventDetailsPanel({ event, onEdit, onDuplicate, note }) {
  const o = useAppStore((k) => k.accounts.find((y) => y.id === event.accountId)),
    profiles = useAppStore((k) => k.profiles),
    i = React.useMemo(
      () => profiles.filter((k) => k.accountIds.includes(event.accountId)),
      [profiles, event.accountId],
    ),
    inspectEvent = useAppStore((k) => k.inspectEvent),
    selectThread = useAppStore((k) => k.selectThread),
    setSurface = useAppStore((k) => k.setSurface),
    f = useCalendarTimeZone(),
    x = useCalendarColorResolver(),
    g = useShortcutLabel()("duplicateEvent", true),
    w = getEventSwatchProps(event, x),
    D = i[0],
    [M, b] = React.useState(false);
  return (
    <>
      {jsxRuntime.jsxs(DialogHeader, {
        className: E(
          "shrink-0 border-b px-5 pt-5 pb-3 transition-colors duration-150",
          M ? "border-border" : "border-transparent",
        ),
        children: [
          o && (
            <span
              translate="no"
              className="flex min-w-0 items-center gap-1.5 pr-8 text-[11px] font-medium text-muted-foreground"
            >
              <span aria-hidden="true" style={w.style} className={E("size-2 shrink-0 rounded-full", w.className)} />
              {D && <span className="shrink-0 font-semibold text-foreground">{D.name}</span>}
              {D && <span aria-hidden="true">·</span>}
              <span className="truncate">{o.email}</span>
              {event.calendarName && (
                <>
                  <span aria-hidden="true" className="shrink-0">
                    ·
                  </span>
                  <span className="truncate">{event.calendarName}</span>
                </>
              )}
            </span>
          ),
          <div className="flex items-start gap-1">
            {<DialogTitle className="min-w-0 select-text">{event.title}</DialogTitle>}
            <CopyTitleButton title={event.title} />
          </div>,
          jsxRuntime.jsxs(DialogDescription, {
            className: "tabular-nums",
            children: [
              formatEventWhen(event, f),
              " ·",
              " ",
              event.isAllDay
                ? "All day"
                : formatDurationMinutes(Math.round((Date.parse(event.endAt) - Date.parse(event.startAt)) / 6e4)),
            ],
          }),
          !Xt(event) && (
            <p className="flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
              <Lock aria-hidden="true" className="size-3 shrink-0" />
              <span translate="no" className="truncate">
                {event.readOnly
                  ? event.calendarName
                    ? `${event.calendarName} is read-only; it can’t be changed here`
                    : "This calendar is read-only; it can’t be changed here"
                  : event.organizer
                    ? `${event.organizer} organizes it; only they can change it`
                    : "It came with an email; only its sender can change it"}
              </span>
            </p>
          ),
        ],
      })}
      <div onScroll={(k) => b(k.currentTarget.scrollTop > 0)} className="min-h-0 overflow-y-auto overscroll-contain">
        {
          <AnimatedHeight>
            <div className="flex flex-col gap-3 px-5 pt-1 pb-4 text-xs *:shrink-0">
              {note && (
                <EventBriefSection
                  eventId={event.id}
                  framed={true}
                  onEditingChange={note.onEditingChange}
                  commitRef={note.commitRef}
                />
              )}
              <ProfileWeatherCard
                profiles={i}
                eventRange={{
                  startAt: event.startAt,
                  endAt: event.endAt,
                  isAllDay: event.isAllDay,
                }}
              />
              <EventConflictList event={event} />
              {event.syncError && (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-lg bg-destructive-soft px-3 py-2 text-destructive-soft-foreground"
                >
                  <AlertTriangle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                  <span className="min-w-0 break-words">
                    {"Only on this PC: "}
                    {o?.provider === "outlook" ? "Outlook" : "Google Calendar"}
                    {" turned it down."} {event.syncError}
                  </span>
                </p>
              )}
              {event.series && (
                <div className="flex items-center gap-2 text-foreground">
                  {<Repeat aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />}
                  <span className="min-w-0">
                    {event.series.repeat
                      ? describeRepeat(
                          event.series.repeat,
                          dateToCalendarDay(event.isAllDay ? new Date(event.startAt) : me(event.startAt, f)),
                        )
                      : "Repeats"}
                  </span>
                </div>
              )}
              {event.location && event.location !== event.meetingUrl && (
                <div className="flex items-start gap-2 text-foreground">
                  <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 break-words">{<LinkifiedText text={event.location} />}</span>
                </div>
              )}
              {event.meetingUrl && <MeetingLinkCard url={event.meetingUrl} provider={event.videoProvider} />}
              {event.attendees.length > 0 && <ParticipantsList attendees={event.attendees} />}
              {event.notes && (
                <section aria-label="Description" className="flex items-start gap-2">
                  <FileText aria-hidden="true" className="mt-2.5 size-3.5 shrink-0 text-muted-foreground" />
                  <p className="min-w-0 flex-1 rounded-lg bg-secondary/50 px-3 py-2 leading-relaxed break-words whitespace-pre-wrap text-foreground select-text">
                    {<LinkifiedText text={event.notes} />}
                  </p>
                </section>
              )}
              {!event.isAllDay && !event.readOnly && <EventAlertRow event={event} />}
              <EventColorRow event={event} />
              {To(event) && <EventResponseRow event={event} />}
            </div>
          </AnimatedHeight>
        }
      </div>
      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border px-5 py-3">
        {Io(event) ? <EventDeleteControl event={event} /> : <div />}
        <div className="flex min-w-0 items-center gap-1.5">
          {event.linkedThreadId &&
            jsxRuntime.jsxs(AppButton, {
              size: "sm",
              variant: "outline",
              onClick: () => {
                (selectThread(event.linkedThreadId), inspectEvent(null), setSurface("mail"));
              },
              children: [<Mail aria-hidden="true" className="size-3.5" />, <span>Open Linked Thread</span>],
            })}
          {jsxRuntime.jsxs(AppButton, {
            size: "sm",
            variant: "ghost",
            title: `A new event like this one, to make at another time${g ? ` (${g})` : ""}`,
            onClick: () => onDuplicate(event.id),
            children: [<CopyPlus aria-hidden="true" className="size-3.5" />, <span>Duplicate</span>],
          })}
          {Xt(event) &&
            jsxRuntime.jsxs(AppButton, {
              size: "sm",
              onClick: () => onEdit(event.id),
              children: [<Pencil aria-hidden="true" className="size-3.5" />, <span>Edit</span>],
            })}
        </div>
      </div>
    </>
  );
}
function EventInspectorDialog({ onEdit, onDuplicate }) {
  const a = useAppStore((p) => p.events.find((f) => f.id === p.inspectedEventId) ?? null),
    inspectEvent = useAppStore((p) => p.inspectEvent),
    eventNotes = useAppStore((p) => p.settings.eventNotes),
    [l, i] = React.useState(false),
    m = React.useRef(null),
    c = React.useMemo(
      () => ({
        onEditingChange: i,
        commitRef: m,
      }),
      [],
    );
  return (
    <DialogRoot
      open={a !== null}
      onOpenChange={(p) => {
        p || (m.current?.(), inspectEvent(null));
      }}
    >
      {jsxRuntime.jsx(AppDialogContent, {
        className: "flex max-h-[min(42rem,calc(100vh-3rem))] max-w-lg flex-col overflow-hidden p-0",
        onEscapeKeyDown: (p) => {
          l && p.preventDefault();
        },
        children: a && (
          <EventDetailsPanel
            key={a.id}
            event={a}
            onEdit={onEdit}
            onDuplicate={onDuplicate}
            note={eventNotes ? c : null}
          />
        ),
      })}
    </DialogRoot>
  );
}
const meetingJoinLabels = {
  meet: "Join Google Meet",
  teams: "Join Teams Meeting",
  zoom: "Join Zoom Meeting",
};
function EventContextMenuItems({ event, onCustomColor, onEdit, onDuplicate }) {
  const highlightEvent = useAppStore((b) => b.highlightEvent),
    respondToEvent = useAppStore((b) => b.respondToEvent),
    deleteEvent = useAppStore((b) => b.deleteEvent),
    deleteEventFrom = useAppStore((b) => b.deleteEventFrom),
    deleteEventSeries = useAppStore((b) => b.deleteEventSeries),
    p = useAppStore((b) => getAvailableSeriesScopes(event, b.events).includes("following")),
    copyEvent = useAppStore((b) => b.copyEvent),
    x = useShortcutLabel(),
    g = x("copyEvent", true),
    w = x("duplicateEvent", true),
    D = useCalendarColorResolver(),
    M = getCustomHighlight(event);
  return (
    <>
      <AppDropdownMenuRadioGroup
        value={event.highlight ?? DEFAULT_EVENT_COLOR_VALUE}
        onValueChange={(b) => {
          highlightEvent(event.id, b === DEFAULT_EVENT_COLOR_VALUE ? null : b);
        }}
        aria-label="Color"
        className="flex items-center gap-[3px] px-2.5 pt-1 pb-1.5"
      >
        {buildEventColorOptions(event, D).map((b, k) => (
          <React.Fragment key={b.value}>
            <AppDropdownMenuRadioItem
              value={b.value}
              textValue={b.label}
              aria-label={b.label}
              title={b.label}
              style={{
                backgroundColor: b.color,
              }}
              className={E(
                "relative flex items-center cursor-pointer outline-none select-none",
                COLOR_MENU_SWATCH_CLASS,
              )}
            >
              <AppDropdownMenuItemIndicator>
                <SelectedColorCheck />
              </AppDropdownMenuItemIndicator>
            </AppDropdownMenuRadioItem>
            {k === 0 && <SwatchDivider />}
          </React.Fragment>
        ))}
        {
          <AppDropdownMenuItem
            textValue="Custom color"
            aria-label={getCustomColorLabel(M)}
            title="Custom color…"
            onSelect={onCustomColor}
            style={{
              backgroundImage: HUE_WHEEL_GRADIENT,
            }}
            className={E("relative", COLOR_MENU_SWATCH_CLASS)}
          >
            {M && (
              <>
                {<ColorDot color={M} />}
                <Check aria-hidden="true" className="relative size-3" strokeWidth={3.5} />
              </>
            )}
          </AppDropdownMenuItem>
        }
      </AppDropdownMenuRadioGroup>
      <AppDropdownMenuSeparator />
      {Xt(event) && (
        <AppDropdownMenuItem onSelect={() => onEdit(event.id)}>
          <span className="flex items-center gap-2">
            {<Pencil aria-hidden="true" className="size-3.5 text-muted-foreground" />}
            Edit…
          </span>
        </AppDropdownMenuItem>
      )}
      {
        <AppDropdownMenuItem onSelect={() => copyEvent(event.id)}>
          <span className="flex items-center gap-2">
            <Copy aria-hidden="true" className="size-3.5 text-muted-foreground" />
            Copy
          </span>
          {g && <DropdownMenuShortcut>{g}</DropdownMenuShortcut>}
        </AppDropdownMenuItem>
      }
      {
        <AppDropdownMenuItem onSelect={() => onDuplicate(event.id)}>
          <span className="flex items-center gap-2">
            {<CopyPlus aria-hidden="true" className="size-3.5 text-muted-foreground" />}
            Duplicate…
          </span>
          {w && <DropdownMenuShortcut>{w}</DropdownMenuShortcut>}
        </AppDropdownMenuItem>
      }
      {To(event) && (
        <>
          <AppDropdownMenuSeparator />
          <div className="flex items-center justify-between gap-3 py-0.5 pr-1 pl-2.5">
            <span className="text-xs font-medium text-foreground">Going?</span>
            <AppDropdownMenuRadioGroup
              value={event.rsvp}
              onValueChange={(b) => {
                const k = rsvpOptions.find((y) => y.status === b);
                k && respondToEvent(event.id, k.status);
              }}
              aria-label="Going?"
              className="flex items-center gap-1"
            >
              {rsvpOptions.map(({ status, label }) => (
                <AppDropdownMenuRadioItem
                  key={status}
                  value={status}
                  className="flex h-6 items-center rounded-full bg-secondary px-2.5 text-[11px] font-semibold text-foreground cursor-pointer outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                >
                  {label}
                </AppDropdownMenuRadioItem>
              ))}
            </AppDropdownMenuRadioGroup>
          </div>
        </>
      )}
      {event.meetingUrl && (
        <>
          <AppDropdownMenuSeparator />
          {
            <AppDropdownMenuItem asChild={true}>
              <a href={event.meetingUrl} target="_blank" rel="noreferrer">
                <span className="flex items-center gap-2">
                  <Video aria-hidden="true" className="size-3.5 text-muted-foreground" />
                  {event.videoProvider ? meetingJoinLabels[event.videoProvider] : "Join Meeting"}
                </span>
              </a>
            </AppDropdownMenuItem>
          }
        </>
      )}
      {Io(event) && (
        <>
          <AppDropdownMenuSeparator />
          {
            <AppDropdownMenuItem
              onSelect={() => {
                deleteEvent(event.id);
              }}
              className="text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
            >
              <span className="flex items-center gap-2">
                <Trash aria-hidden="true" className="size-3.5" />
                {event.series ? "Delete This Event" : "Delete Event"}
              </span>
            </AppDropdownMenuItem>
          }
          {p && (
            <AppDropdownMenuItem
              onSelect={() => {
                deleteEventFrom(event.id);
              }}
              className="text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
            >
              <span className="flex items-center gap-2">
                <ArrowRightToLine aria-hidden="true" className="size-3.5" />
                Delete This and Following Events
              </span>
            </AppDropdownMenuItem>
          )}
          {event.series && (
            <AppDropdownMenuItem
              onSelect={() => {
                deleteEventSeries(event.id);
              }}
              className="text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
            >
              <span className="flex items-center gap-2">
                {<Repeat aria-hidden="true" className="size-3.5" />}
                Delete All Events
              </span>
            </AppDropdownMenuItem>
          )}
        </>
      )}
    </>
  );
}
function focusIfConnected(t) {
  t.isConnected &&
    t.focus({
      preventScroll: true,
    });
}
function EventContextMenu({ at, onClose, onEdit, onDuplicate }) {
  const highlightEvent = useAppStore((A) => A.highlightEvent),
    l = useCalendarColorResolver(),
    [i, m] = React.useState(at);
  at && at !== i && m(at);
  const c = useAppStore((A) => (i ? A.events.find((H) => H.id === i.eventId) : undefined)),
    [p, f] = React.useState(null),
    x = useAppStore((A) => (p ? A.events.find((H) => H.id === p.eventId) : undefined)),
    [g, w] = React.useState(""),
    D = React.useRef(""),
    M = React.useRef(false),
    b = React.useRef(false),
    k = React.useMemo(() => {
      if (!p) return null;
      const { element, dx, dy } = p;
      return {
        current: {
          getBoundingClientRect: () => {
            const z = element.getBoundingClientRect();
            return DOMRect.fromRect({
              x: z.left + dx,
              y: z.top + dy,
              width: 0,
              height: 0,
            });
          },
          contextElement: element,
        },
      };
    }, [p]),
    y = () => {
      if (!i || !c) return;
      const A = getEventColorHex(c, l),
        H = i.element.getBoundingClientRect();
      ((b.current = true),
        (D.current = A),
        (M.current = false),
        w(A),
        f({
          eventId: i.eventId,
          element: i.element,
          dx: i.x - H.left,
          dy: i.y - H.top,
        }));
    },
    P = () => {
      (p && !M.current && g !== D.current && highlightEvent(p.eventId, g), f(null));
    };
  return (
    <>
      {i &&
        c &&
        jsxRuntime.jsxs(
          AppDropdownMenu,
          {
            open: at !== null,
            onOpenChange: (A) => !A && onClose(),
            children: [
              ReactDOM.createPortal(
                <AppDropdownMenuTrigger asChild={true}>
                  <span
                    aria-hidden="true"
                    style={{
                      left: i.x,
                      top: i.y,
                    }}
                    className="pointer-events-none fixed size-0"
                  />
                </AppDropdownMenuTrigger>,
                document.body,
              ),
              jsxRuntime.jsx(AppDropdownMenuContent, {
                align: "start",
                sideOffset: 2,
                collisionPadding: 8,
                "aria-label": c.title,
                className: "min-w-0",
                onCloseAutoFocus: (A) => {
                  (A.preventDefault(), b.current ? (b.current = false) : focusIfConnected(i.element));
                },
                children: (
                  <EventContextMenuItems event={c} onCustomColor={y} onEdit={onEdit} onDuplicate={onDuplicate} />
                ),
              }),
            ],
          },
          `${i.eventId}:${i.x}:${i.y}`,
        )}
      {p && x && k && (
        <AppPopover open={true} modal={true} onOpenChange={(A) => !A && P()}>
          <AppPopoverAnchor virtualRef={k} />
          <CustomColorPopoverContent
            align="start"
            sideOffset={2}
            collisionPadding={12}
            onCancel={() => {
              M.current = true;
            }}
            onCloseAutoFocus={(A) => {
              (A.preventDefault(), focusIfConnected(p.element));
            }}
          >
            <EventColorPreview event={x} own={getEventBarColor(x, l)} value={g} onChange={w} onDone={P} />
          </CustomColorPopoverContent>
        </AppPopover>
      )}
    </>
  );
}
function getEventContextMenuTarget(t) {
  const n = t.target instanceof Element ? t.target.closest("[data-event-id]") : null,
    a = n?.dataset.eventId;
  if (!n || !a) return null;
  t.preventDefault();
  const r = n.getBoundingClientRect();
  return t.clientX >= r.left && t.clientX <= r.right && t.clientY >= r.top && t.clientY <= r.bottom
    ? {
        eventId: a,
        element: n,
        x: t.clientX,
        y: t.clientY,
      }
    : {
        eventId: a,
        element: n,
        x: r.left + 8,
        y: r.top + Math.min(r.height, 20),
      };
}
const EVENT_PREVIEW_OPEN_DELAY_MS = 450,
  EVENT_PREVIEW_SWITCH_DELAY_MS = 110,
  EVENT_PREVIEW_CLOSE_DELAY_MS = 200;
function findEventElement(t, n) {
  const a = t instanceof Element ? t.closest("[data-event-id]") : null;
  return a && n.contains(a) && a.dataset.eventId ? a : null;
}
function EventPreviewContent({ event, onEditingChange, commitRef }) {
  const r = useCalendarTimeZone(),
    o = useCalendarColorResolver(),
    l = useAppStore((f) => f.profiles.find((x) => x.accountIds.includes(event.accountId))?.name),
    i = useAppStore((f) => f.accounts.find((x) => x.id === event.accountId)?.email),
    c = useCalendarConflicts().some((f) => f.first.id === event.id || f.second.id === event.id),
    p = getEventSwatchProps(event, o);
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex min-w-0 flex-col gap-0.5">
        {(l || i) && (
          <span
            translate="no"
            className="flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
          >
            <span aria-hidden="true" style={p.style} className={E("size-2 shrink-0 rounded-full", p.className)} />
            <span className="truncate">{l ?? i}</span>
          </span>
        )}
        <p className="line-clamp-2 text-[13px] leading-snug font-semibold text-foreground select-text">
          {event.title || "(No title)"}
        </p>
        <p className="text-[11px] text-muted-foreground tabular-nums">
          {formatEventWhen(event, r)}
          {event.videoProvider ? ` · ${meetingProviderLabels[event.videoProvider]}` : ""}
        </p>
        {c && (
          <p className="mt-1 flex w-fit items-center gap-1 rounded-md bg-(--cal-coral-bg) px-1.5 py-0.5 text-[11px] font-medium text-(--cal-coral-fg)">
            <AlertTriangle aria-hidden="true" className="size-3 shrink-0" />
            Overlaps an event on another account
          </p>
        )}
      </div>
      <div className="border-t border-border pt-2">
        <EventBriefSection eventId={event.id} onEditingChange={onEditingChange} commitRef={commitRef} />
      </div>
    </div>
  );
}
function EventHoverPreview({ rootRef, paused }) {
  const eventNotes = useAppStore((j) => j.settings.eventNotes),
    [r, o] = React.useState(null),
    [l, i] = React.useState(false),
    m = useAppStore((j) => (r ? j.events.find((G) => G.id === r.eventId) : undefined)),
    c = React.useRef(undefined),
    p = React.useRef(undefined),
    f = React.useRef(null),
    x = r?.anchor ?? null,
    g = React.useMemo(
      () => ({
        current: {
          getBoundingClientRect: () => x?.getBoundingClientRect() ?? new DOMRect(),
          contextElement: x ?? undefined,
        },
      }),
      [x],
    ),
    [w, D] = React.useState(paused);
  paused !== w && (D(paused), paused && o(null));
  const M = () => {
      (clearTimeout(c.current), clearTimeout(p.current), f.current?.(), i(false), o(null));
    },
    b = (j) => o(j),
    k = () => {
      (clearTimeout(p.current), (p.current = window.setTimeout(M, EVENT_PREVIEW_CLOSE_DELAY_MS)));
    },
    y = () => clearTimeout(p.current),
    P = React.useEffectEvent((j, G) => {
      if (l || j.pointerType === "touch" || j.buttons !== 0) return;
      const L = findEventElement(j.target, G);
      if (!L || (y(), r?.anchor === L)) return;
      clearTimeout(c.current);
      const V = {
        eventId: L.dataset.eventId ?? "",
        anchor: L,
      };
      c.current = window.setTimeout(() => b(V), r ? EVENT_PREVIEW_SWITCH_DELAY_MS : EVENT_PREVIEW_OPEN_DELAY_MS);
    }),
    A = React.useEffectEvent((j, G) => {
      const L = findEventElement(j.target, G);
      !L ||
        (j.relatedTarget instanceof Node && L.contains(j.relatedTarget)) ||
        (clearTimeout(c.current), r && !l && k());
    }),
    H = React.useEffectEvent((j) => {
      (j instanceof KeyboardEvent && ["Shift", "Control", "Alt", "Meta"].includes(j.key)) ||
        (clearTimeout(c.current), !l && r && M());
    }),
    K = React.useEffectEvent((j, G) => {
      const L = findEventElement(j.target, G);
      if (l || !L || !L.matches(":focus-visible")) return;
      clearTimeout(c.current);
      const V = {
        eventId: L.dataset.eventId ?? "",
        anchor: L,
      };
      c.current = window.setTimeout(() => b(V), EVENT_PREVIEW_OPEN_DELAY_MS);
    }),
    T = React.useEffectEvent((j, G) => {
      findEventElement(j.target, G) && (clearTimeout(c.current), r && !l && k());
    });
  (React.useEffect(() => {
    const j = rootRef.current;
    if (!j || !eventNotes || paused) return;
    const G = (O) => P(O, j),
      L = (O) => A(O, j),
      V = (O) => H(O),
      R = (O) => K(O, j),
      J = (O) => T(O, j);
    return (
      j.addEventListener("pointerover", G),
      j.addEventListener("pointerout", L),
      j.addEventListener("pointerdown", V, {
        capture: true,
      }),
      j.addEventListener("wheel", V, {
        passive: true,
      }),
      j.addEventListener("keydown", V),
      j.addEventListener("focusin", R),
      j.addEventListener("focusout", J),
      () => {
        (clearTimeout(c.current),
          j.removeEventListener("pointerover", G),
          j.removeEventListener("pointerout", L),
          j.removeEventListener("pointerdown", V, {
            capture: true,
          }),
          j.removeEventListener("wheel", V),
          j.removeEventListener("keydown", V),
          j.removeEventListener("focusin", R),
          j.removeEventListener("focusout", J));
      }
    );
  }, [rootRef, eventNotes, paused]),
    React.useEffect(
      () => () => {
        (clearTimeout(c.current), clearTimeout(p.current));
      },
      [],
    ));
  const z = !!(r && m && eventNotes && !paused && r.anchor.isConnected);
  return (
    <AppPopover
      open={z}
      onOpenChange={(j) => {
        j || M();
      }}
    >
      <AppPopoverAnchor virtualRef={g} />
      {m &&
        jsxRuntime.jsx(AppPopoverContent, {
          side: "right",
          align: "start",
          sideOffset: 8,
          collisionPadding: 12,
          "aria-label": `${m.title || "Event"}: note`,
          onOpenAutoFocus: (j) => j.preventDefault(),
          onCloseAutoFocus: (j) => j.preventDefault(),
          onEscapeKeyDown: (j) => {
            l && j.preventDefault();
          },
          onPointerEnter: y,
          onPointerLeave: () => {
            l || k();
          },
          className: "w-72 p-3.5",
          children: <EventPreviewContent key={m.id} event={m} onEditingChange={i} commitRef={f} />,
        })}
    </AppPopover>
  );
}
const quickCreateKinds = [
    {
      id: "event",
      label: "Event",
      Icon: CalendarPlus,
      tone: "var(--primary)",
    },
    {
      id: "availability",
      label: "Availability",
      Icon: CalendarClock,
      tone: "var(--cal-offer-bar)",
    },
  ],
  MAX_OFFERED_SLOTS_SHOWN = 3;
function TimeRangeRow({ startDay, startMin, endMin, onTimes }) {
  const o = getEndDayLabel(startDay, endMin);
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground">
      {<Clock aria-hidden="true" className="size-3.5 shrink-0" />}
      <TimeCombobox
        size="sm"
        aria-label="Start time"
        value={startMin}
        choices={buildStartTimeChoices(startMin)}
        fromText={(l) => pickClosestParsedMinute(l, startMin)}
        onChange={(l) => onTimes(l, l + (endMin - startMin))}
        className="w-19 shrink-0"
      />
      <span aria-hidden="true">–</span>
      <TimeCombobox
        size="sm"
        aria-label="End time"
        value={endMin}
        choices={buildEndTimeChoices(startMin, endMin)}
        fromText={(l) => resolveEndMinuteFromText(l, startMin, endMin)}
        note={(l) => formatDurationWithEndDay(startDay, startMin, l)}
        onChange={(l) => onTimes(startMin, l)}
        className="w-19 shrink-0"
      />
      {o && (
        <span className="shrink-0 rounded-full bg-secondary px-1.5 py-px text-[10.5px] font-semibold text-foreground/80">
          <span className="sr-only">{"Ends "}</span>
          {o}
        </span>
      )}
    </div>
  );
}
function QuickCreatePopover({
  anchor,
  kind,
  onKind,
  title,
  onTitle,
  color,
  onColor,
  ownColor,
  colorPreview,
  company,
  onCompany,
  day,
  startDay,
  startMin,
  endMin,
  onTimes,
  wholeDay,
  allDay,
  onAllDay,
  eventAccount,
  offerAccount,
  offered,
  offerShort,
  noOffer,
  onClose,
  onSaveEvent,
  onMoreOptions,
  onOffer,
}) {
  const V = React.useId(),
    R = React.useRef(null),
    [J, O] = React.useState(false),
    [ae, re] = React.useState(null),
    [X, de] = React.useState(false),
    oe = kind === "event",
    te = getEventColorName(color, ownColor),
    Y = (B, ye) => {
      (re(null), de(false), onKind(B), ye && requestAnimationFrame(() => R.current?.focus()));
    },
    q = () => {
      (de(false), requestAnimationFrame(() => R.current?.focus()));
    },
    Se = (B) => {
      const ye = quickCreateKinds.findIndex((ue) => ue.id === kind),
        Oe =
          B.key === "ArrowRight"
            ? ye + 1
            : B.key === "ArrowLeft"
              ? ye - 1
              : B.key === "Home"
                ? 0
                : B.key === "End"
                  ? quickCreateKinds.length - 1
                  : null;
      if (Oe === null) return;
      B.preventDefault();
      const je = quickCreateKinds[(Oe + quickCreateKinds.length) % quickCreateKinds.length].id;
      (Y(je, false), document.getElementById(`${V}-${je}`)?.focus());
    },
    he = async (B) => {
      if ((B.preventDefault(), !oe)) {
        offered.length > 0 && onOffer();
        return;
      }
      if (!(!title.trim() || J)) {
        (O(true), re(null));
        try {
          await onSaveEvent();
        } catch (ye) {
          (re(getIpcErrorMessage(ye, "Couldn’t save the event. Try again.")), O(false));
        }
      }
    },
    Xe = offered.slice(0, MAX_OFFERED_SLOTS_SHOWN),
    qe = offered.length - Xe.length;
  return (
    <AppPopover open={true} onOpenChange={(B) => !B && onClose()}>
      <AppPopoverAnchor virtualRef={anchor} />
      {jsxRuntime.jsx(AppPopoverContent, {
        side: "right",
        align: "start",
        sideOffset: 8,
        collisionPadding: 12,
        "aria-label": oe ? "New event" : "New availability",
        onOpenAutoFocus: (B) => {
          (B.preventDefault(), R.current?.focus());
        },
        onEscapeKeyDown: (B) => {
          X && (B.preventDefault(), q());
        },
        className: "w-76 p-3",
        children: (
          <form
            onSubmit={(B) => {
              he(B);
            }}
            className="flex flex-col gap-2.5"
          >
            <div
              role="tablist"
              aria-label="Make it"
              onKeyDown={Se}
              className="relative flex gap-0.5 rounded-full bg-secondary/80 p-1"
            >
              {<ActiveIndicator activeKey={kind} axis="x" className="raised-pill rounded-full" />}
              {quickCreateKinds.map(({ id, label, Icon, tone }) => {
                const ue = id === kind;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    id={`${V}-${id}`}
                    aria-selected={ue}
                    aria-controls={`${V}-panel`}
                    tabIndex={ue ? 0 : -1}
                    data-tab-active={ue ? "" : undefined}
                    onClick={() => Y(id, true)}
                    style={{
                      "--tone": tone,
                    }}
                    className={E(
                      "pressable group relative flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full pr-3 pl-1.5 text-xs whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      ue ? "font-bold text-foreground" : "font-semibold text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={E(
                        "flex size-5.5 shrink-0 items-center justify-center rounded-full",
                        ue ? "soft-tone" : "group-hover:text-(--tone)",
                      )}
                    >
                      <Icon className="size-3.5" />
                    </span>
                    {label}
                  </button>
                );
              })}
            </div>
            <div role="tabpanel" id={`${V}-panel`} aria-labelledby={`${V}-${kind}`} className="flex flex-col gap-2">
              <label htmlFor={`${V}-name`} className="sr-only">
                {oe ? "Event title" : "Company"}
              </label>
              <div className="relative">
                <input
                  ref={R}
                  id={`${V}-name`}
                  autoComplete="off"
                  spellCheck={oe}
                  value={oe ? title : company}
                  onChange={(B) => {
                    (re(null), oe ? onTitle(B.target.value) : onCompany(B.target.value));
                  }}
                  placeholder={oe ? "Add a title" : "Company, e.g. Acme"}
                  className={E(
                    "field h-9 w-full rounded-lg bg-background pr-3 text-[13px] font-semibold placeholder:font-normal",
                    oe ? "pl-9" : "pl-3",
                  )}
                />
                {oe && (
                  <AppTooltip>
                    <AppTooltipTrigger asChild={true}>
                      <button
                        type="button"
                        aria-label={`Color: ${te}`}
                        aria-expanded={X}
                        aria-controls={`${V}-colors`}
                        onClick={() => de((B) => !B)}
                        className="pressable absolute top-1/2 left-1.5 flex size-6 -translate-y-1/2 items-center justify-center rounded-md hover:bg-secondary aria-expanded:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            backgroundColor: color ?? ownColor.color,
                          }}
                          className="size-3.5 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)]"
                        />
                      </button>
                    </AppTooltipTrigger>
                    {!X && (
                      <AppTooltipContent side="bottom">
                        {"Color: "}
                        {te}
                      </AppTooltipContent>
                    )}
                  </AppTooltip>
                )}
              </div>
              {oe && X && (
                <div id={`${V}-colors`} className="rounded-[10px] bg-secondary/60 p-2">
                  {
                    <EventColorToggleGroup
                      value={color}
                      onChange={onColor}
                      own={ownColor}
                      preview={colorPreview}
                      layout="stacked"
                      onPicked={q}
                    />
                  }
                </div>
              )}
              {oe ? (
                <>
                  <div className="flex min-w-0 items-center justify-between gap-2">
                    <p className="flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground">
                      <CalendarDays aria-hidden="true" className="size-3.5 shrink-0" />
                      <span className="truncate tabular-nums">{day}</span>
                    </p>
                    <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                      All day
                      <Switch checked={allDay} onCheckedChange={onAllDay} />
                    </label>
                  </div>
                  {!allDay && (
                    <TimeRangeRow startDay={startDay} startMin={startMin} endMin={endMin} onTimes={onTimes} />
                  )}
                </>
              ) : wholeDay ? (
                <p className="flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground">
                  <CalendarClock aria-hidden="true" className="size-3.5 shrink-0" />
                  <span className="truncate">
                    {"Free times on "}
                    {day}
                  </span>
                </p>
              ) : (
                <>
                  <p className="flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground">
                    <CalendarDays aria-hidden="true" className="size-3.5 shrink-0" />
                    <span className="truncate tabular-nums">{day}</span>
                  </p>
                  {<TimeRangeRow startDay={startDay} startMin={startMin} endMin={endMin} onTimes={onTimes} />}
                </>
              )}
              <p className="flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground">
                <Mail aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="truncate">
                  {oe ? "On " : "Sent from "}
                  <span translate="no" className="font-medium text-foreground/80">
                    {oe ? eventAccount : offerAccount || "no mail account yet"}
                  </span>
                </span>
              </p>
              {!oe && offered.length === 0 && (
                <p
                  role="status"
                  className="flex items-start gap-1.5 rounded-lg bg-warning-soft px-2.5 py-1.5 text-[11px] text-warning-soft-foreground"
                >
                  <AlertTriangle aria-hidden="true" className="mt-px size-3.5 shrink-0" />
                  {noOffer}
                </p>
              )}
              {!oe && offered.length > 0 && (wholeDay || offerShort) && (
                <div className="cal-availability rounded-lg px-2.5 py-1.5 text-[11px] leading-snug">
                  <p className="font-semibold">{offerShort ? "Offers the part that’s free:" : "Offers:"}</p>
                  <ul className="tabular-nums">
                    {Xe.map((B) => (
                      <li key={B}>{B}</li>
                    ))}
                    {qe > 0 && (
                      <li className="opacity-80">
                        {"and "}
                        {qe}
                        {" more"}
                      </li>
                    )}
                  </ul>
                </div>
              )}
              {ae && (
                <p
                  role="alert"
                  className="flex items-start gap-1.5 rounded-lg bg-destructive-soft px-2.5 py-1.5 text-[11px] text-destructive-soft-foreground"
                >
                  <AlertTriangle aria-hidden="true" className="mt-px size-3.5 shrink-0" />
                  {ae}
                </p>
              )}
            </div>
            {oe ? (
              <div className="flex items-center justify-end gap-1.5">
                {jsxRuntime.jsx(AppButton, {
                  type: "button",
                  size: "sm",
                  variant: "ghost",
                  onClick: onMoreOptions,
                  children: "More options",
                })}
                {jsxRuntime.jsx(AppButton, {
                  type: "submit",
                  size: "sm",
                  disabled: !title.trim() || J,
                  children: J ? (
                    <>
                      <Spinner size={14} tone="current" />
                      Saving…
                    </>
                  ) : (
                    "Save"
                  ),
                })}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] leading-tight text-muted-foreground">
                  Then drag on the calendar to add more.
                </span>
                {jsxRuntime.jsxs(AppButton, {
                  type: "submit",
                  size: "sm",
                  disabled: offered.length === 0,
                  className: "shrink-0",
                  children: ["Offer ", wholeDay ? "Times" : "This Time"],
                })}
              </div>
            )}
          </form>
        ),
      })}
    </AppPopover>
  );
}
const seriesScopeLabels = {
  one: {
    label: "This event",
    detail: (t) => `Only ${t}`,
  },
  following: {
    label: "This and following events",
    detail: (t) => `${t} and every time after it`,
  },
  all: {
    label: "All events",
    detail: () => "Every time, earlier ones too",
  },
};
function handleMenuArrowKeys(t) {
  if (t.key !== "ArrowDown" && t.key !== "ArrowUp") return;
  t.preventDefault();
  const n = [...t.currentTarget.querySelectorAll("button")],
    a = n.findIndex((r) => r === document.activeElement);
  n[(a + (t.key === "ArrowDown" ? 1 : n.length - 1)) % n.length]?.focus();
}
function SeriesChoiceDialog() {
  const seriesChoice = useAppStore((o) => o.seriesChoice),
    answerSeriesChoice = useAppStore((o) => o.answerSeriesChoice),
    [a, r] = React.useState(seriesChoice);
  return (
    seriesChoice && seriesChoice !== a && r(seriesChoice),
    (
      <DialogRoot open={seriesChoice !== null} onOpenChange={(o) => !o && answerSeriesChoice(null)}>
        {jsxRuntime.jsx(AppDialogContent, {
          hideClose: true,
          overlayClassName: "z-[55]",
          className: "z-[56] max-w-sm gap-0 p-0",
          children: a && (
            <>
              {jsxRuntime.jsxs(DialogHeader, {
                className: "px-5 pt-5 pb-3",
                children: [
                  <DialogTitle>Change a repeating event</DialogTitle>,
                  jsxRuntime.jsxs(DialogDescription, {
                    children: ["“", a.title, "” repeats. Which of its times should change?"],
                  }),
                ],
              })}
              <div
                role="group"
                aria-label="Times to change"
                onKeyDown={handleMenuArrowKeys}
                className="flex flex-col gap-0.5 px-2.5 pb-2.5"
              >
                {a.scopes.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => answerSeriesChoice(o)}
                    className="pressable flex w-full flex-col items-start gap-0.5 rounded-xl px-3 py-2 text-left cursor-pointer hover:bg-accent focus-visible:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="text-[13px] font-medium text-foreground">{seriesScopeLabels[o].label}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {seriesScopeLabels[o].detail(a.day)}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex justify-end border-t border-border px-5 py-3">
                {jsxRuntime.jsx(AppButton, {
                  type: "button",
                  size: "sm",
                  variant: "ghost",
                  onClick: () => answerSeriesChoice(null),
                  children: "Cancel",
                })}
              </div>
            </>
          ),
        })}
      </DialogRoot>
    )
  );
}
function CalendarSlotContextMenu({ at, copied, onClose, onPaste, onNewEvent }) {
  const l = useShortcutLabel(),
    [i, m] = React.useState(at);
  if ((at && at !== i && m(at), !i)) return null;
  const c = l("copyEvent", true),
    p = l("pasteEvent", true),
    { spot } = i,
    x = `${formatWeekdayDate(spot.day)}${spot.minute === null ? "" : `, ${formatMinutesAsTime(spot.minute)}`}`;
  return jsxRuntime.jsxs(
    AppDropdownMenu,
    {
      open: at !== null,
      onOpenChange: (g) => !g && onClose(),
      children: [
        ReactDOM.createPortal(
          <AppDropdownMenuTrigger asChild={true}>
            <span
              aria-hidden="true"
              style={{
                left: i.x,
                top: i.y,
              }}
              className="pointer-events-none fixed size-0"
            />
          </AppDropdownMenuTrigger>,
          document.body,
        ),
        jsxRuntime.jsxs(AppDropdownMenuContent, {
          align: "start",
          sideOffset: 2,
          collisionPadding: 8,
          "aria-label": x,
          className: "max-w-72 min-w-52",
          onCloseAutoFocus: (g) => g.preventDefault(),
          children: [
            jsxRuntime.jsx(AppDropdownMenuLabel, {
              className: "tabular-nums",
              children: x,
            }),
            <AppDropdownMenuItem disabled={!copied} onSelect={() => onPaste(spot)}>
              <span className="flex min-w-0 items-center gap-2">
                <ClipboardPaste aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate">{copied ? `Paste “${copied.title}”` : "Paste"}</span>
              </span>
              {p && <DropdownMenuShortcut>{p}</DropdownMenuShortcut>}
            </AppDropdownMenuItem>,
            <AppDropdownMenuItem onSelect={() => onNewEvent(spot)}>
              <span className="flex items-center gap-2">
                {<CalendarPlus aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />}
                New Event…
              </span>
            </AppDropdownMenuItem>,
            !copied && (
              <p className="px-2.5 pt-1 pb-1.5 text-[11px] leading-snug text-pretty text-muted-foreground">
                {c
                  ? `To paste an event here, copy it first: right-click it, or point at it and press ${c}.`
                  : "To paste an event here, copy it first: right-click it and choose Copy."}
              </p>
            ),
          ],
        }),
      ],
    },
    `${i.x}:${i.y}`,
  );
}
const SINGLE_ZONE_WIDTH_PX = 62,
  MULTI_ZONE_WIDTH_PX = 40,
  ZONE_GAP_PX = 4;
function useCalendarTimeZones() {
  const calendarTimeZone = useAppStore((r) => r.settings.calendarTimeZone),
    calendarOtherZones = useAppStore((r) => r.settings.calendarOtherZones),
    calendarMultiZone = useAppStore((r) => r.settings.calendarMultiZone);
  return React.useMemo(() => {
    const r = getCalendarDisplayTimeZones(calendarTimeZone, calendarOtherZones, calendarMultiZone),
      o = r.length > 1 ? r.length * MULTI_ZONE_WIDTH_PX + ZONE_GAP_PX : SINGLE_ZONE_WIDTH_PX;
    return {
      zones: r,
      widthPx: o,
    };
  }, [calendarTimeZone, calendarOtherZones, calendarMultiZone]);
}
const ZONE_ICON_BUTTON_CLASS =
  "pressable flex size-5 items-center justify-center rounded-md p-0 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent";
function getHourLabelParts(t) {
  return t === 0
    ? {
        main: "Midnight",
      }
    : t === 12
      ? {
          main: "Midday",
        }
      : t < 12
        ? {
            main: String(t),
            meridiem: "AM",
          }
        : {
            main: String(t - 12),
            meridiem: "PM",
          };
}
function TimeZoneColumnHeader({ zone, main, several, at }) {
  const setCalendarTimeZone = useAppStore((x) => x.setCalendarTimeZone),
    removeCalendarZone = useAppStore((x) => x.removeCalendarZone),
    openSettings = useAppStore((x) => x.openSettings),
    [m, c] = React.useState(main),
    p = getTimeZoneAbbreviation(zone, at),
    f = formatTimeZonePickerLabel(zone);
  return jsxRuntime.jsxs(AppDropdownMenu, {
    onOpenChange: (x) => x && c(main),
    children: [
      <AppDropdownMenuTrigger asChild={true}>
        <button
          type="button"
          aria-label={main ? `${f}, the main time zone` : f}
          title={f}
          style={{
            width: several ? MULTI_ZONE_WIDTH_PX : SINGLE_ZONE_WIDTH_PX,
          }}
          className={E(
            "shrink-0 truncate rounded-md py-0.5 text-right text-[10px] font-bold tracking-wide tabular-nums cursor-pointer hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-secondary",
            several ? "pr-1.5" : "pr-2.5",
            main ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {p}
        </button>
      </AppDropdownMenuTrigger>,
      jsxRuntime.jsxs(AppDropdownMenuContent, {
        align: "start",
        className: "w-64",
        children: [
          jsxRuntime.jsxs(AppDropdownMenuLabel, {
            children: [
              <span className="block truncate text-xs text-foreground">{f}</span>,
              <span className="block font-normal tabular-nums">
                {p}
                {" · "}
                {formatUtcOffset(zone, at)}
                {" · "}
                {formatMinutesAsTime(getMinutesOfDayInTimeZone(at, zone))}
                {zone === getLocalTimeZone() && " · This PC"}
              </span>,
            ],
          }),
          <AppDropdownMenuSeparator />,
          m ? (
            <p className="px-2.5 py-1.5 text-[11px] text-muted-foreground">
              The main time zone: the calendar, event alerts and +ai go by its clock.
            </p>
          ) : (
            <>
              {
                <AppDropdownMenuItem onSelect={() => reportSettingSaveError(setCalendarTimeZone(zone))}>
                  <span className="flex items-center gap-2">
                    {<Star aria-hidden="true" className="size-3.5 text-muted-foreground" />}
                    Make Main Time Zone
                  </span>
                </AppDropdownMenuItem>
              }
              {
                <AppDropdownMenuItem onSelect={() => reportSettingSaveError(removeCalendarZone(zone))}>
                  <span className="flex items-center gap-2">
                    {jsxRuntime.jsx(as, {
                      "aria-hidden": "true",
                      className: "size-3.5 text-muted-foreground",
                    })}
                    Remove
                  </span>
                </AppDropdownMenuItem>
              }
            </>
          ),
          <AppDropdownMenuSeparator />,
          <AppDropdownMenuItem onSelect={() => openSettings("calendar")}>
            <span className="flex items-center gap-2">
              <Settings2 aria-hidden="true" className="size-3.5 text-muted-foreground" />
              Time Zone Settings…
            </span>
          </AppDropdownMenuItem>,
        ],
      }),
    ],
  });
}
function TimeZoneGutterHeader({ zones, at, className }) {
  const calendarOtherZones = useAppStore((c) => c.settings.calendarOtherZones),
    calendarMultiZone = useAppStore((c) => c.settings.calendarMultiZone),
    setCalendarMultiZone = useAppStore((c) => c.setCalendarMultiZone),
    i = zones.length > 1,
    m = calendarMultiZone ? "Show the main time zone alone" : "Show the other time zones";
  return (
    <div className={E("flex min-w-0 flex-col justify-between gap-1 pt-1.5 pb-2", className)}>
      <div className="flex items-center gap-0.5 pl-1.5">
        {jsxRuntime.jsx(AddTimeZoneSelect, {
          label: "Add a time zone",
          variant: "ghost",
          className: ZONE_ICON_BUTTON_CLASS,
          children: <Plus aria-hidden="true" className="size-3.5" />,
        })}
        {calendarOtherZones.length > 0 && (
          <button
            type="button"
            aria-label={m}
            title={m}
            onClick={() => reportSettingSaveError(setCalendarMultiZone(!calendarMultiZone))}
            className={ZONE_ICON_BUTTON_CLASS}
          >
            {calendarMultiZone ? (
              <ChevronsRightLeft aria-hidden="true" className="size-3.5" />
            ) : (
              <ChevronsLeftRight aria-hidden="true" className="size-3.5" />
            )}
          </button>
        )}
      </div>
      <div
        className="flex justify-end"
        style={{
          paddingRight: i ? ZONE_GAP_PX : 0,
        }}
      >
        {zones.map((c, p) => (
          <TimeZoneColumnHeader key={c} zone={c} main={p === zones.length - 1} several={i} at={at} />
        ))}
      </div>
      <p className="pr-2.5 text-right text-[11px] text-muted-foreground">All day</p>
    </div>
  );
}
function TimeGutterHourLabels({ zones, day, zone, hours, hourHeightPx, now }) {
  const i = zones.length > 1,
    m = zones.length - 1;
  return (
    <div className="relative">
      {hours.map((c) => {
        const p = applyTimeZoneToDate(new Date(day.getFullYear(), day.getMonth(), day.getDate(), c), zone).getTime(),
          f = now !== null && Math.abs(now.topPx - (c * hourHeightPx + 10)) < 15;
        return (
          <div
            key={c}
            style={{
              height: `${hourHeightPx}px`,
              paddingRight: i ? ZONE_GAP_PX : 0,
            }}
            className="flex justify-end pt-1 text-[11px] font-medium tabular-nums"
          >
            {zones.map((x, g) => {
              const w = i ? formatZonedClockTime(p, x) : getHourLabelParts(c);
              return (
                <span
                  key={x}
                  style={{
                    width: i ? MULTI_ZONE_WIDTH_PX : SINGLE_ZONE_WIDTH_PX,
                  }}
                  className={E(
                    "shrink-0 truncate text-right",
                    i ? "pr-1.5" : "pr-2.5",
                    g === m ? "text-muted-foreground" : "text-faint",
                    g === m && f && "invisible",
                  )}
                >
                  {w.main}
                  {w.meridiem && <span className="ml-0.5 text-[9px] font-semibold">{w.meridiem}</span>}
                </span>
              );
            })}
          </div>
        );
      })}
      {now && (
        <span
          aria-hidden="true"
          style={{
            top: `${now.topPx}px`,
          }}
          className="shadow-pill pointer-events-none absolute right-0.5 z-10 -translate-y-1/2 rounded-full bg-(--cal-now-pill) px-1.5 py-px text-[10px] leading-[14px] font-bold whitespace-nowrap text-white tabular-nums"
        >
          {formatMinutesAsTime(now.minute)}
        </span>
      )}
    </div>
  );
}
function layoutEventLanes(t, n = []) {
  const a = [],
    r = [],
    o = (l) => {
      let i = 0;
      for (; a[i] && listSpanIndices(l).some((m) => a[i].has(m));) i++;
      a[i] ??= new Set();
      for (const m of listSpanIndices(l)) a[i].add(m);
      r.push({
        ...l,
        lane: i,
      });
    };
  return (
    t.toSorted((l, i) => l.first - i.first || i.last - i.first - (l.last - l.first)).forEach(o),
    n.forEach(o),
    {
      placed: r,
      lanes: a.length,
    }
  );
}
function listSpanIndices(t) {
  return Array.from(
    {
      length: t.last - t.first + 1,
    },
    (n, a) => t.first + a,
  );
}
function CalendarInDialog() {
  return (
    <SparkCalendarView
      dialogClose={
        <DialogCloseTrigger
          aria-label="Close Calendar"
          className="pressable flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {jsxRuntime.jsx(as, {
            "aria-hidden": "true",
            className: "size-4",
          })}
        </DialogCloseTrigger>
      }
    />
  );
}
function SparkCalendarView({ dialogClose } = {}) {
  const n = dialogClose !== undefined,
    a = React.useId(),
    accounts = useAppStore((s) => s.accounts),
    events = useAppStore((s) => s.events),
    setSurface = useAppStore((s) => s.setSurface),
    calendarViewMode = useAppStore((s) => s.calendarViewMode),
    setCalendarViewMode = useAppStore((s) => s.setCalendarViewMode),
    calendarRightPanelOpen = useAppStore((s) => s.calendarRightPanelOpen),
    toggleCalendarRightPanel = useAppStore((s) => s.toggleCalendarRightPanel),
    meetWithQuery = useAppStore((s) => s.meetWithQuery),
    setMeetWithQuery = useAppStore((s) => s.setMeetWithQuery),
    createEvent = useAppStore((s) => s.createEvent),
    changeEventAsking = useAppStore((s) => s.changeEventAsking),
    copyEvent = useAppStore((s) => s.copyEvent),
    pasteEvent = useAppStore((s) => s.pasteEvent),
    copiedEvent = useAppStore((s) => s.copiedEvent),
    inspectEvent = useAppStore((s) => s.inspectEvent),
    showUndoBanner = useAppStore((s) => s.showUndoBanner),
    P = useShortcutLabel(),
    openSettings = useAppStore((s) => s.openSettings),
    setCalendarShowAvailability = useAppStore((s) => s.setCalendarShowAvailability),
    holidayCountries = useAppStore((s) => s.settings.holidayCountries),
    holidayKinds = useAppStore((s) => s.settings.holidayKinds),
    calendarStyle = useAppStore((s) => s.settings.calendarStyle),
    holidayYears = useAppStore((s) => s.holidayYears),
    loadHolidays = useAppStore((s) => s.loadHolidays),
    [L, V] = React.useState(null),
    [R, J] = React.useState(null),
    O = useCalendarConflicts(),
    ae = React.useMemo(() => collectConflictedEventIds(O), [O]),
    re = useCalendarColorResolver(),
    availabilityDraft = useAppStore((s) => s.availabilityDraft),
    availabilityOffers = useAppStore((s) => s.availabilityOffers),
    changeAvailability = useAppStore((s) => s.changeAvailability),
    te = useAvailabilityEditor(),
    Y = useCalendarTimeZone(),
    q = React.useMemo(() => events.map((s) => convertEventToTimeZone(s, Y)), [events, Y]),
    calendarShowAvailability = useAppStore((s) => s.settings.calendarShowAvailability),
    he = React.useMemo(
      () => (calendarShowAvailability ? availabilityOffers : []),
      [calendarShowAvailability, availabilityOffers],
    ),
    Xe = React.useMemo(() => {
      const s = new Map();
      for (const u of he)
        for (const h of u.slots) {
          const N = formatDateKey(me(h.startAt, Y)),
            C = sumEventMinutes([h]),
            I = s.get(N) ?? [],
            Z = I.find((ne) => ne.offer.id === u.id);
          (Z
            ? (Z.minutes += C)
            : I.push({
                offer: u,
                minutes: C,
              }),
            s.set(N, I));
        }
      return s;
    }, [he, Y]),
    [qe, B] = React.useState(0),
    [ye, Oe] = React.useState(0),
    je = useCurrentMinute(),
    ue = React.useMemo(() => new Date(je), [je]),
    ge = React.useMemo(() => me(ue, Y), [ue, Y]),
    [Pt, $t] = React.useState(null),
    [zt, Ze] = React.useState(() => ({
      accountId: "",
      alert: DEFAULT_ALERT_VALUE,
    })),
    _t = accounts.find((s) => s.id === zt.accountId) ?? accounts[0],
    Ne = React.useMemo(
      () => ({
        ...zt,
        accountId: _t?.id ?? "",
      }),
      [zt, _t?.id],
    ),
    Ke = new Date(ge.getFullYear(), ge.getMonth(), ge.getDate()).getTime(),
    Ie = React.useMemo(() => addDays(new Date(Ke), qe), [qe, Ke]),
    _ = React.useMemo(() => {
      if (calendarViewMode === "day") return [Ie];
      const s = startOfWeek(Ie);
      return Array.from(
        {
          length: 7,
        },
        (u, h) => addDays(s, h),
      );
    }, [Ie, calendarViewMode]),
    pe = React.useMemo(() => formatMonthAndYear(_[Math.min(3, _.length - 1)]), [_]),
    Ye = React.useMemo(() => {
      const s = new Date(Ke);
      return new Date(s.getFullYear(), s.getMonth() + ye, 1);
    }, [ye, Ke]),
    en = React.useMemo(() => formatMonthAndYear(Ye), [Ye]),
    ht = calendarViewMode === "month" ? en : pe,
    Ue = React.useMemo(() => {
      const s = new Date(Ye.getFullYear(), Ye.getMonth(), 1),
        u = startOfWeek(s);
      return Array.from(
        {
          length: 6,
        },
        (h, N) =>
          Array.from(
            {
              length: 7,
            },
            (C, I) => addDays(u, N * 7 + I),
          ),
      );
    }, [Ye]),
    Ft = React.useMemo(() => {
      const s = formatDateKey;
      return [
        ...new Set([...getYearsInRange(s(_[0]), s(_[_.length - 1])), ...getYearsInRange(s(Ue[0][0]), s(Ue[5][6]))]),
      ];
    }, [_, Ue]);
  React.useEffect(() => {
    loadHolidays(Ft);
  }, [Ft, holidayCountries, loadHolidays]);
  const tn = React.useMemo(
      () =>
        mergeHolidayObservances(
          holidayCountries.flatMap((s) => Ft.flatMap((u) => holidayYears[`${s}-${u}`] ?? [])),
          holidayCountries,
          holidayKinds,
        ),
      [holidayCountries, holidayKinds, Ft, holidayYears],
    ),
    Pe = React.useMemo(() => new Map(accounts.map((s) => [s.id, s])), [accounts]),
    _e = React.useMemo(() => {
      const s = meetWithQuery.trim().toLowerCase();
      return q.filter((u) =>
        pc(u, Pe.get(u.accountId))
          ? false
          : s
            ? u.title.toLowerCase().includes(s) || u.attendees.some((h) => h.toLowerCase().includes(s))
            : true,
      );
    }, [q, Pe, meetWithQuery]),
    gt = React.useMemo(() => groupEventsByDay(_e, _), [_e, _]),
    vt = React.useMemo(() => {
      const s = new Map();
      return (
        gt.forEach((h, N) => {
          for (const C of h) {
            if (!C.isAllDay) continue;
            const I = s.get(C.id);
            I
              ? (I.last = N)
              : s.set(C.id, {
                  key: C.id,
                  first: N,
                  last: N,
                  item: {
                    kind: "event",
                    event: C,
                  },
                });
          }
        }),
        [
          ..._.flatMap((h, N) =>
            (tn.get(formatDateKey(h)) ?? []).map((C) => ({
              key: `holiday-${N}-${C.key}`,
              first: N,
              last: N,
              item: {
                kind: "holiday",
                holiday: C,
              },
            })),
          ),
          ...s.values(),
        ]
      );
    }, [gt, _, tn]),
    Lt = React.useMemo(() => Ue.flat(), [Ue]),
    Nn = React.useMemo(
      () => (calendarViewMode === "month" ? groupEventsByDay(_e, Lt) : []),
      [calendarViewMode, _e, Lt],
    ),
    bt = React.useMemo(() => new Date(Ie.getFullYear(), Ie.getMonth(), Ie.getDate()), [Ie]),
    wn = React.useMemo(
      () => (calendarViewMode === "agenda" ? buildAgendaItems(bt, AGENDA_DAYS, he, _e, Y) : []),
      [calendarViewMode, bt, he, _e, Y],
    ),
    nn = te.freeIn,
    Cn = React.useMemo(() => {
      const s = new Intl.DateTimeFormat("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
        u = (N) => N.getHours() * 60 + N.getMinutes(),
        h = DRAG_SNAP_MINUTES * 6e4;
      return nn(Ie, 540, 1050)
        .flatMap((N) => {
          const C = Math.ceil(Math.max(Date.parse(N.startAt), je) / h) * h,
            I = Date.parse(N.endAt);
          if (I - C < 30 * 6e4) return [];
          const Z = me(C, Y),
            ne = me(I, Y);
          return [
            {
              label: `${s.format(Z)} – ${s.format(ne)}`,
              startMin: u(Z),
              endMin: u(ne),
            },
          ];
        })
        .slice(0, 4);
    }, [Ie, nn, Y, je]),
    ys = (s) => {
      const u = me(Date.now(), Y),
        h = (N) => new Date(N.getFullYear(), N.getMonth(), N.getDate()).getTime();
      (B(Math.round((h(s) - h(u)) / 864e5)), setCalendarViewMode("day"));
    },
    kn = (s) => {
      calendarViewMode === "day"
        ? B((u) => u + s)
        : calendarViewMode === "month"
          ? Oe((u) => u + s)
          : B((u) => u + s * 7);
    },
    We = (s, u, h, N = null, C = "", I = null) => $t(createEventDraft(Ne, s, u, h, N, C, I)),
    yt = (s, u) => {
      const h = events.find((N) => N.id === s);
      h && (inspectEvent(null), $t(createEventDraftFromEvent(h, Y, Pe.get(h.accountId), u)));
    },
    S = () => {
      const s = (ge.getHours() + 1) * 60,
        u = s < GRID_DAY_MINUTES ? ge : addDays(ge, 1);
      We(u, s % GRID_DAY_MINUTES, (s % GRID_DAY_MINUTES) + DEFAULT_BLOCK_MINUTES);
    },
    F = React.useRef(null),
    [U, we] = React.useState(null),
    Fe = React.useRef(null),
    [le, js] = React.useState(null),
    Ns = React.useRef(null),
    Ya = (s) => (Je.current?.scrollTop ?? 0) - s,
    Ua = (s, u) =>
      applyBlockDrag(
        s.from,
        s.grip,
        ((u.clientY - s.originY + Ya(s.originScroll)) / GRID_HOUR_HEIGHT_PX) * 60,
        s.grip === "move"
          ? Math.round((u.clientX - s.originX) / s.dayWidth)
          : Math.floor((u.clientX - s.columnLeft) / s.dayWidth),
        _.length,
      ),
    Sn = (s) => addDays(_[0], s),
    ws = (s) => requestAnimationFrame(() => Je.current?.querySelector(`[data-slot-key="${CSS.escape(s)}"]`)?.focus()),
    zi = (s, u, h) => {
      const N = normalizeBlockDay({
          dayIndex: s,
          startMin: u.slotStartMin,
          endMin: u.slotEndMin,
        }),
        C = nudgeBlockByKey(N, h, _.length);
      if (!C) return false;
      const I = te.moveTime(u.slotKey, Sn(C.dayIndex), C.startMin, C.endMin);
      return (ws(I?.startAt ?? u.slotKey), true);
    },
    jt = React.useRef(null),
    [Q, Mn] = React.useState(null),
    Dn = React.useRef(null),
    sn = React.useRef(false),
    Cs = React.useRef(null),
    _i = (s, u) => {
      const h = Cs.current?.getBoundingClientRect();
      if (!h?.width || !h.height) return 0;
      const N = clampToRange(Math.floor(((s - h.left) / h.width) * 7), 0, 6);
      return clampToRange(Math.floor(((u - h.top) / h.height) * 6), 0, 5) * 7 + N;
    },
    ks = (s, u, h, N) => {
      const C = h === "grid" ? s.currentTarget : h === "allDay" ? An.current : Cs.current;
      if (s.button !== 0 || s.pointerType === "touch" || availabilityDraft || !Xt(u) || !C) return false;
      const I = s.target.closest("[data-grip]")?.dataset.grip;
      return (
        (jt.current = {
          event: u,
          place: h,
          grip: I === "start" || I === "end" ? I : "move",
          dayIndex: N,
          originX: s.clientX,
          originY: s.clientY,
          originScroll: Je.current?.scrollTop ?? 0,
          dayWidth: s.currentTarget.getBoundingClientRect().width,
          moved: false,
          pointerId: s.pointerId,
          holder: C,
        }),
        true
      );
    },
    Wa = (s, u) => {
      const { event, place, grip } = s,
        I = {
          eventId: event.id,
          place,
          grip,
          copy: grip === "move" && isCopyModifierPressed(u),
        };
      if (place === "grid") {
        const ne = clampToRange(
            grip === "move"
              ? Math.round((u.clientX - s.originX) / s.dayWidth)
              : Math.floor((u.clientX - s.holder.getBoundingClientRect().left) / s.dayWidth),
            -s.dayIndex,
            _.length - 1 - s.dayIndex,
          ),
          se = ((u.clientY - s.originY + Ya(s.originScroll)) / GRID_HOUR_HEIGHT_PX) * 60;
        return {
          ...I,
          span: applyEventDrag(eventToDateRange(event), grip, se, ne),
          days: null,
        };
      }
      const Z = (place === "allDay" ? In(u.clientX) : _i(u.clientX, u.clientY)) - s.dayIndex;
      return event.isAllDay
        ? {
            ...I,
            span: null,
            days: applyDayRangeDrag(eventToDayRange(event), grip, Z),
          }
        : {
            ...I,
            span: shiftRangeByDays(eventToDateRange(event), Z),
            days: null,
          };
    },
    Ss = (s) => {
      const u = jt.current;
      if (!u || s.pointerId !== u.pointerId) return false;
      if (!u.moved) {
        if (Math.abs(s.clientX - u.originX) <= 4 && Math.abs(s.clientY - u.originY) <= 4) return true;
        ((u.moved = true), u.holder.setPointerCapture(s.pointerId));
      }
      const h = Wa(u, s);
      return ((Dn.current = h), Mn((N) => (isSameDragPreview(N, h) ? N : h)), true);
    },
    Fi = (s, u) => {
      const h = events.find((ne) => ne.id === s.event.id);
      if (!h) return;
      const N = u.days
        ? {
            ...getDayRangeLength(u.days),
            isAllDay: true,
          }
        : u.span
          ? {
              ...buildEventTimesFromRange(h, u.span, s.place === "grid" ? s.grip : "move", Y),
              isAllDay: false,
            }
          : null;
      if (!N || (Date.parse(N.startAt) === Date.parse(h.startAt) && Date.parse(N.endAt) === Date.parse(h.endAt)))
        return;
      const C = formatEventWhen(N, Y);
      if (u.copy) {
        pasteEvent(buildEventCopyInput(h, N), `Copied “${h.title}” to ${C}`);
        return;
      }
      const I = s.grip === "move" ? "Moved" : "Changed",
        Z = formatEventDayLabel(h, Y);
      changeEventAsking(
        h.id,
        {
          startAt: N.startAt,
          endAt: N.endAt,
        },
        (ne) =>
          ne === "all"
            ? `${I} every time of “${h.title}”`
            : ne === "following"
              ? `${I} “${h.title}” from ${Z} on`
              : `${I} ${h.series ? "this time of " : ""}“${h.title}” to ${C}`,
      );
    },
    Ms = (s) => {
      const u = jt.current;
      if (!u || s.pointerId !== u.pointerId) return false;
      jt.current = null;
      const h = Dn.current;
      if (((Dn.current = null), Mn(null), !u.moved)) return true;
      ((sn.current = true), requestAnimationFrame(() => (sn.current = false)));
      const N = h ?? Wa(u, s);
      return (
        Fi(u, {
          ...N,
          copy: u.grip === "move" && isCopyModifierPressed(s),
        }),
        true
      );
    },
    Ds = () => {
      const s = jt.current;
      s &&
        ((jt.current = null),
        (Dn.current = null),
        Mn(null),
        s.moved &&
          (s.holder.hasPointerCapture(s.pointerId) && s.holder.releasePointerCapture(s.pointerId),
          (sn.current = true),
          window.addEventListener("pointerup", () => requestAnimationFrame(() => (sn.current = false)), {
            once: true,
            capture: true,
          })));
    },
    Li = React.useEffectEvent((s) => {
      !jt.current?.moved ||
        s.repeat ||
        ((s.key === "Control" || s.key === "Alt" || s.key === "Meta") &&
          Mn(
            (u) =>
              u && {
                ...u,
                copy: u.grip === "move" && isCopyModifierPressed(s),
              },
          ));
    }),
    Va = Q !== null;
  React.useEffect(() => {
    if (!Va) return;
    const s = (u) => Li(u);
    return (
      window.addEventListener("keydown", s, true),
      window.addEventListener("keyup", s, true),
      () => {
        (window.removeEventListener("keydown", s, true), window.removeEventListener("keyup", s, true));
      }
    );
  }, [Va]);
  const Es = (s) => {
      sn.current || inspectEvent(s);
    },
    Gi = (s, u) => {
      if (s.button !== 0 || s.pointerType === "touch") return;
      const h = s.target.closest("[data-event-id]");
      if (h) {
        const se = q.find((ie) => ie.id === h.dataset.eventId);
        se &&
          ks(
            s,
            se,
            "grid",
            _.findIndex((ie) => ve(ie, u)),
          );
        return;
      }
      if (s.target.closest("button")) return;
      (s.preventDefault(), s.currentTarget.setPointerCapture(s.pointerId));
      const N = _.findIndex((se) => ve(se, u)),
        C = s.currentTarget.getBoundingClientRect(),
        I = availabilityDraft ? s.target.closest("[data-slot-key]") : null;
      if (I) {
        const se = s.target.closest("[data-grip]")?.dataset.grip;
        Fe.current = {
          slotKey: I.dataset.slotKey ?? "",
          grip: se === "start" || se === "end" ? se : "move",
          from: normalizeBlockDay({
            dayIndex: N,
            startMin: Number(I.dataset.startMin),
            endMin: Number(I.dataset.endMin),
          }),
          originX: s.clientX,
          originY: s.clientY,
          originScroll: Je.current?.scrollTop ?? 0,
          dayWidth: C.width,
          columnLeft: C.left,
          moved: false,
          held: I,
        };
        return;
      }
      const Z = {
          dayIndex: N,
          minutes: getPointerMinutes(s),
        },
        ne = s.target.closest("[data-offer-id]")?.dataset.offerId;
      F.current = {
        from: Z,
        to: Z,
        originY: s.clientY,
        moved: false,
        offer: availabilityOffers.find((se) => se.id === ne) ?? null,
      };
    },
    Xa = (s) => {
      if (
        ((Ns.current = {
          clientX: s.clientX,
          clientY: s.clientY,
          pointerId: s.pointerId,
          ctrlKey: s.ctrlKey,
          altKey: s.altKey,
          currentTarget: s.currentTarget,
        }),
        Ss(s))
      )
        return;
      const u = Fe.current;
      if (u) {
        if (((u.moved ||= Math.abs(s.clientY - u.originY) > 3 || Math.abs(s.clientX - u.originX) > 3), !u.moved))
          return;
        const Z = Ua(u, s);
        js((ne) =>
          ne && isSameBlock(ne.span, Z)
            ? ne
            : {
                slotKey: u.slotKey,
                grip: u.grip,
                span: Z,
              },
        );
        return;
      }
      const h = F.current;
      if (!h) return;
      const N = {
          dayIndex: getPointerDayIndex(s, h.from.dayIndex, _.length),
          minutes: getPointerMinutes(s),
        },
        C = h.moved || Math.abs(s.clientY - h.originY) > 4 || N.dayIndex !== h.from.dayIndex;
      if (N.dayIndex === h.to.dayIndex && N.minutes === h.to.minutes && C === h.moved) return;
      const I = {
        ...h,
        to: N,
        moved: C,
      };
      ((F.current = I), C && we(getDragSelectionBlock(I)));
    },
    [$, Gt] = React.useState(null),
    [Me, qa] = React.useState("event"),
    [$e, Za] = React.useState(false),
    [En, Qa] = React.useState(""),
    [an, Ja] = React.useState(null),
    [As, er] = React.useState(""),
    rn = React.useRef(null),
    tr = React.useRef(null),
    Hi = React.useMemo(
      () => ({
        current: {
          getBoundingClientRect: () => {
            const s = rn.current,
              u = s?.getBoundingClientRect() ?? new DOMRect();
            if (s?.dataset.allDay !== undefined) return u;
            const h = s?.parentElement?.getBoundingClientRect() ?? u,
              N = tr.current;
            return N === null
              ? new DOMRect(h.left, u.top, h.width, u.height)
              : new DOMRect(h.left + Math.min(N, h.width), u.top, 0, u.height);
          },
          get contextElement() {
            return rn.current ?? undefined;
          },
        },
      }),
      [],
    ),
    Ts = (s, u, h) => {
      ((tr.current = u),
        Gt({
          ...s,
          view: calendarViewMode,
          dayKey: formatDateKey(s.day),
          from: h,
          cardAt: {
            startMin: s.startMin,
            endMin: Math.min(GRID_DAY_MINUTES, s.endMin),
          },
        }),
        qa("event"),
        Za(s.wholeDay),
        Qa(""),
        Ja(null),
        er(""));
    },
    An = React.useRef(null),
    Qe = React.useRef(null),
    [Ht, Tn] = React.useState(null),
    In = (s) => {
      const u = An.current?.getBoundingClientRect();
      return u?.width ? Math.min(_.length - 1, Math.max(0, Math.floor(((s - u.left) / u.width) * _.length))) : 0;
    },
    Bi = (s, u) => {
      s.button !== 0 ||
        s.pointerType === "touch" ||
        (s.preventDefault(),
        s.currentTarget.setPointerCapture(s.pointerId),
        (Qe.current = {
          from: u,
          to: u,
        }),
        Tn(Qe.current));
    },
    Ki = (s) => {
      const u = Qe.current;
      if (!u) return;
      const h = In(s.clientX);
      h !== u.to &&
        ((Qe.current = {
          ...u,
          to: h,
        }),
        Tn(Qe.current));
    },
    Yi = () => {
      const s = Qe.current;
      if (!s) return;
      ((Qe.current = null), Tn(null));
      const u = _.slice(Math.min(s.from, s.to), Math.max(s.from, s.to) + 1);
      availabilityDraft
        ? te.addDays(u)
        : Ts(
            {
              day: u[0],
              ...(u.length > 1
                ? {
                    lastDay: u[u.length - 1],
                  }
                : {}),
              startMin: 600,
              endMin: 600 + DEFAULT_BLOCK_MINUTES,
              wholeDay: true,
            },
            null,
            "allDay",
          );
    },
    nr = () => {
      ((Qe.current = null), Tn(null));
    },
    Ui = (s) => {
      if (Ms(s)) return;
      const u = Fe.current;
      if (u) {
        if (((Fe.current = null), js(null), !u.moved)) {
          u.held.focus();
          return;
        }
        const I = Ua(u, s);
        if (isSameBlock(u.from, I)) {
          ws(u.slotKey);
          return;
        }
        const Z = te.moveTime(u.slotKey, Sn(I.dayIndex), I.startMin, I.endMin);
        ws(Z?.startAt ?? u.slotKey);
        return;
      }
      const h = F.current;
      if (!h) return;
      ((F.current = null), we(null));
      const N = getDragSelectionBlock(h),
        C = _[N.dayIndex];
      if (availabilityDraft) te.addTime(C, N.startMin, N.endMin);
      else if (h.offer && !h.moved) te.open(h.offer);
      else {
        const I = calendarViewMode === "day" ? s.clientX - s.currentTarget.getBoundingClientRect().left : null;
        Ts(
          {
            day: C,
            startMin: N.startMin,
            endMin: N.endMin,
            wholeDay: false,
          },
          I,
          "grid",
        );
      }
    },
    sr = () => {
      ((F.current = null), we(null), (Fe.current = null), js(null), Ds());
    },
    ar = Q !== null || le !== null || U !== null || Ht !== null,
    rr = React.useEffectEvent(() => {
      (sr(), nr());
    });
  React.useEffect(() => {
    if (!ar) return;
    const s = (h) => {
        h.key === "Escape" && (h.preventDefault(), h.stopPropagation(), rr());
      },
      u = () => rr();
    return (
      window.addEventListener("keydown", s, true),
      window.addEventListener("blur", u),
      () => {
        (window.removeEventListener("keydown", s, true), window.removeEventListener("blur", u));
      }
    );
  }, [ar]);
  const or = le !== null || U !== null || Q?.place === "grid",
    Wi = React.useEffectEvent(() => {
      const s = Ns.current;
      s && Xa(s);
    });
  React.useEffect(() => {
    const s = Je.current;
    if (!or || !s) return;
    const u = s.getBoundingClientRect();
    let h = requestAnimationFrame(function C() {
      const I = Ns.current?.clientY;
      if (I !== undefined) {
        const Z =
          I < u.top + DRAG_AUTOSCROLL_EDGE_PX
            ? I - u.top - DRAG_AUTOSCROLL_EDGE_PX
            : I > u.bottom - DRAG_AUTOSCROLL_EDGE_PX
              ? I - u.bottom + DRAG_AUTOSCROLL_EDGE_PX
              : 0;
        Z &&
          (s.scrollTop += Math.round(clampToRange(Z / DRAG_AUTOSCROLL_EDGE_PX, -1, 1) * DRAG_AUTOSCROLL_MAX_STEP_PX));
      }
      h = requestAnimationFrame(C);
    });
    const N = () => Wi();
    return (
      s.addEventListener("scroll", N, {
        passive: true,
      }),
      () => {
        (cancelAnimationFrame(h), s.removeEventListener("scroll", N));
      }
    );
  }, [or]);
  const Bt = React.useRef(null),
    Kt = React.useRef(null),
    [ir, lr] = React.useState(null),
    cr = (s, u) => {
      const h = document.elementFromPoint(s, u);
      if (!h || !Bt.current?.contains(h)) return null;
      if (An.current?.contains(h))
        return {
          day: _[In(s)],
          minute: null,
        };
      const N = h.closest("[data-day]"),
        C = N ? parseDateKey(N.dataset.day ?? "") : null;
      if (!N || !C) return null;
      if (N.dataset.timed === undefined)
        return {
          day: C,
          minute: null,
        };
      const I =
        Math.floor(((u - N.getBoundingClientRect().top) / GRID_HOUR_HEIGHT_PX) * (60 / DRAG_SNAP_MINUTES)) *
        DRAG_SNAP_MINUTES;
      return {
        day: C,
        minute: clampToRange(I, 0, GRID_DAY_MINUTES - DRAG_SNAP_MINUTES),
      };
    },
    Vi = () => {
      const s = Bt.current,
        u = Kt.current,
        h = u ? document.elementFromPoint(u.x, u.y)?.closest("[data-event-id]") : null;
      if (h && s?.contains(h)) return h.dataset.eventId ?? null;
      const N =
        document.activeElement instanceof HTMLElement ? document.activeElement.closest("[data-event-id]") : null;
      return N && s?.contains(N) ? (N.dataset.eventId ?? null) : null;
    },
    Xi = (s) => {
      if (s.minute === null) {
        We(s.day, 600, 600 + DEFAULT_BLOCK_MINUTES, s.day);
        return;
      }
      const u = Math.floor(s.minute / 30) * 30;
      We(s.day, u, u + DEFAULT_BLOCK_MINUTES);
    },
    dr = (s) => {
      if (!copiedEvent) return;
      if (!s) {
        const h = P("pasteEvent", true);
        showUndoBanner(
          h
            ? `Point at a time on the calendar, then press ${h} to paste “${copiedEvent.title}”`
            : `Right-click a time on the calendar and choose Paste to paste “${copiedEvent.title}”`,
        );
        return;
      }
      const u = resolveDroppedEventTimes(copiedEvent, s, Y);
      pasteEvent(buildEventCopyInput(copiedEvent, u), `Pasted “${copiedEvent.title}” on ${formatEventWhen(u, Y)}`);
    },
    qi = React.useEffectEvent((s) => {
      if (s.repeat) return;
      const u = getKeyComboFromEvent(s),
        h = Hs(u, "pasteEvent") ? "paste" : Hs(u, "copyEvent") ? "copy" : Hs(u, "duplicateEvent") ? "duplicate" : null;
      if (!h) return;
      const N = s.target instanceof HTMLElement ? s.target : null;
      if (
        s.defaultPrevented ||
        N?.closest('input, textarea, select, [contenteditable="true"], [role="menu"], [role="listbox"]')
      )
        return;
      const C = N?.closest('[role="dialog"], [role="alertdialog"]');
      if (C && !(Bt.current && C.contains(Bt.current))) return;
      if (h === "paste") {
        if (!copiedEvent) return;
        (s.preventDefault(), dr(Kt.current && cr(Kt.current.x, Kt.current.y)));
        return;
      }
      if (h === "copy" && document.getSelection()?.toString()) return;
      const I = Vi();
      I && (s.preventDefault(), h === "copy" ? copyEvent(I) : yt(I, false));
    });
  React.useEffect(() => {
    const s = (u) => qi(u);
    return (window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s));
  }, []);
  const ur = (s) =>
      $e
        ? {
            ...getDayRangeIso(s.day, s.lastDay),
            isAllDay: true,
          }
        : {
            startAt: new Date(zonedMinuteToTimestamp(s.day, s.startMin, Y)).toISOString(),
            endAt: new Date(zonedMinuteToTimestamp(s.day, s.endMin, Y)).toISOString(),
          },
    Zi = async () => {
      $ &&
        (await createEvent({
          accountId: Ne.accountId,
          title: En.trim(),
          ...ur($),
          ...($e
            ? {}
            : {
                alertMinutes: alertMinutesFromValue(Ne.alert),
              }),
          ...(an
            ? {
                highlight: an,
              }
            : {}),
        }),
        Gt(null));
    },
    Qi = () => {
      $ && (We($.day, $.startMin, $.endMin, $e ? ($.lastDay ?? $.day) : null, En, an), Gt(null));
    },
    Ji = () => {
      $ && (te.startWith($, As), Gt(null));
    },
    Is = ((ge.getHours() * 60 + ge.getMinutes()) / 60) * GRID_HOUR_HEIGHT_PX,
    Je = React.useRef(null),
    Rs = React.useRef(null);
  React.useLayoutEffect(() => {
    const s = Je.current;
    if (!s) return;
    const u = `${calendarViewMode}|${Y}`,
      h = Rs.current;
    ((s.scrollTop = h?.of === u ? h.top : Math.max(0, me(Date.now(), Y).getHours() - 1) * GRID_HOUR_HEIGHT_PX),
      (Rs.current = {
        of: u,
        top: s.scrollTop,
      }));
    const N = () => {
      s.clientHeight > 0 &&
        (Rs.current = {
          of: u,
          top: s.scrollTop,
        });
    };
    return (
      s.addEventListener("scroll", N, {
        passive: true,
      }),
      () => s.removeEventListener("scroll", N)
    );
  }, [calendarViewMode, Y]);
  const inspectedEventId = useAppStore((s) => s.inspectedEventId),
    seriesChoice = useAppStore((s) => s.seriesChoice),
    eventNotes = useAppStore((s) => s.settings.eventNotes),
    tl = React.useEffectEvent((s) => {
      const u = q.find((se) => se.id === s);
      if (!u) return;
      const h = new Date(u.startAt);
      if (!_.some((se) => ve(se, h))) {
        const se = (ie) => new Date(ie.getFullYear(), ie.getMonth(), ie.getDate()).getTime();
        B(Math.round((se(h) - se(me(Date.now(), Y))) / 864e5));
      }
      const N = Je.current;
      if (u.isAllDay || !N) return;
      const C = new Date(u.endAt),
        I = h.getHours() * 60 + h.getMinutes(),
        Z = ve(h, C) ? C.getHours() * 60 + C.getMinutes() : GRID_DAY_MINUTES,
        ne = getHourLabelTopPx(
          I,
          Math.max(Z, I + 25),
          {
            top: N.scrollTop,
            height: N.clientHeight,
          },
          GRID_HOUR_HEIGHT_PX,
        );
      ne !== null &&
        N.scrollTo({
          top: ne,
        });
    });
  React.useEffect(() => {
    inspectedEventId && tl(inspectedEventId);
  }, [inspectedEventId]);
  const Nt = ge,
    fr = _.some((s) => ve(s, Nt)),
    On = useCalendarTimeZones(),
    on =
      $ !== null &&
      $.view === calendarViewMode &&
      (calendarViewMode === "month" ? Lt : _).some((s) => formatDateKey(s) === $.dayKey),
    { offerOf } = te,
    pr = React.useMemo(() => ($ ? offerOf($) : []), [$, offerOf]),
    hr = $ ? formatBlockTimeRange($.day, $.startMin, $.endMin) : "",
    nl = (s, u) =>
      Gt(
        (h) =>
          h && {
            ...h,
            startMin: s,
            endMin: u,
          },
      ),
    sl = useAppStore((s) => resolveComposeFromAccount(s.accounts, s.settings)?.email ?? ""),
    Pn = Me === "event" ? En.trim() || "(No title)" : As.trim() || "New availability",
    al = pickCalendarId(accounts.find((s) => s.id === Ne.accountId)),
    gr = useEventColorInfo(Ne.accountId, "lavender", al),
    $n = getEventSurfaceProps(an, gr, "lavender"),
    Os = E($n.className, "ring-[1.5px] ring-inset ring-current/35"),
    rl = {
      ...($
        ? ur($)
        : {
            startAt: "",
            endAt: "",
          }),
      title: Pn,
      isAllDay: $e,
    },
    ol =
      $?.lastDay && (Me === "availability" || $e)
        ? `${dragDateFormatter.format($.day)} – ${dragDateFormatter.format($.lastDay)}`
        : $
          ? dragDateFormatter.format($.day)
          : "",
    wt =
      on && ($.from === "grid" ? !(Me === "event" && $e) : $.from === "allDay" && Me === "event" && !$e)
        ? {
            dayIndex: _.findIndex((s) => formatDateKey(s) === $.dayKey),
            startMin: $.startMin,
            endMin: $.endMin,
          }
        : null,
    il = le ? te.freeIn(Sn(le.span.dayIndex), le.span.startMin, le.span.endMin) : [],
    ll = (() => {
      if (Ht)
        return {
          key: PICKED_KEY,
          first: Math.min(Ht.from, Ht.to),
          last: Math.max(Ht.from, Ht.to),
          item: {
            kind: "picked",
            name: availabilityDraft ? availabilityDraft.company.trim() || "New availability" : "(No title)",
            offering: !!availabilityDraft,
            shown: true,
            anchor: false,
          },
        };
      if (!on || $.from === "month") return null;
      const s = $.from === "allDay";
      if (!s && !(Me === "event" && $e)) return null;
      const u = (N) => _.findIndex((C) => formatDateKey(C) === formatDateKey(N)),
        h = s && $.lastDay ? u($.lastDay) : u($.day);
      return {
        key: PICKED_KEY,
        first: u($.day),
        last: h < 0 ? _.length - 1 : h,
        item: {
          kind: "picked",
          name: Pn,
          offering: Me === "availability",
          shown: Me === "availability" || $e,
          anchor: s,
        },
      };
    })(),
    Ct = Q ? q.find((s) => s.id === Q.eventId) : undefined,
    vr = (() => {
      if (Q?.place !== "allDay" || !Q.days || !Ct) return null;
      const s = (N) => Math.round((N.getTime() - _[0].getTime()) / 864e5),
        u = s(Q.days.first),
        h = s(Q.days.last);
      return h < 0 || u > _.length - 1
        ? null
        : {
            key: "moving",
            first: clampToRange(u, 0, _.length - 1),
            last: clampToRange(h, 0, _.length - 1),
            item: {
              kind: "moving",
              event: Ct,
              copy: Q.copy,
            },
          };
    })(),
    Ps = layoutEventLanes(
      vr && !Q?.copy ? vt.filter((s) => !(s.item.kind === "event" && s.item.event.id === Q?.eventId)) : vt,
      [ll, vr].filter((s) => s !== null),
    ),
    cl = (() => {
      if (Q?.place !== "month" || !Ct) return null;
      const s = Q.days?.first ?? Q.span?.start;
      if (!s) return null;
      const u = Q.days?.last ?? s,
        h = new Set();
      for (let N = s; N <= u; N = new Date(N.getFullYear(), N.getMonth(), N.getDate() + 1)) h.add(formatDateKey(N));
      return {
        days: h,
        first: formatDateKey(s),
      };
    })();
  return (
    <div
      ref={Bt}
      data-dragging={le?.grip ?? (Q && (Q.place === "allDay" && Q.grip !== "move" ? "days" : Q.grip))}
      className="flex h-full flex-1 overflow-hidden bg-card select-none"
    >
      <section
        aria-label="Calendar Workspace"
        onPointerMove={(s) => {
          Kt.current = {
            x: s.clientX,
            y: s.clientY,
          };
        }}
        onPointerLeave={() => {
          Kt.current = null;
        }}
        onContextMenu={(s) => {
          const u = getEventContextMenuTarget(s);
          if (u) {
            J(u);
            return;
          }
          const h = availabilityDraft ? null : cr(s.clientX, s.clientY);
          h &&
            (s.preventDefault(),
            lr({
              spot: h,
              x: s.clientX,
              y: s.clientY,
            }));
        }}
        className="flex min-w-0 flex-1 flex-col bg-card"
      >
        <header
          className={E(
            "@container/calhead flex h-14 shrink-0 items-center justify-between gap-2 px-5 @max-[34rem]/calhead:px-3",
            !n && "app-drag-region",
          )}
        >
          <div className="app-no-drag flex min-w-0 items-center gap-3.5 @max-[46rem]/calhead:gap-2.5">
            {!n && (
              <button
                type="button"
                aria-label="Back to Mail"
                onClick={() => setSurface("mail")}
                className="pressable flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring @max-[34rem]/calhead:hidden"
              >
                {<ArrowLeft aria-hidden="true" className="size-3.5" />}
              </button>
            )}
            <h1
              aria-label={`${ht.month} ${ht.year}`}
              className="type-title truncate text-[20px] text-foreground @max-[46rem]/calhead:text-[18px]"
            >
              <span className="font-semibold @max-[40rem]/calhead:hidden">{ht.month}</span>
              <span className="hidden font-semibold @max-[40rem]/calhead:inline">{ht.month.slice(0, 3)}</span>{" "}
              <span className="font-normal text-muted-foreground @max-[45rem]/calhead:hidden">{ht.year}</span>
            </h1>
          </div>
          <div className="app-no-drag flex shrink-0 items-center gap-1.5 @max-[34rem]/calhead:gap-1">
            <button
              type="button"
              aria-label="Previous Period"
              onClick={() => kn(-1)}
              className="pressable flex size-7 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {<ChevronLeft aria-hidden="true" className="size-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                (B(0), Oe(0));
              }}
              className="pressable rounded-full border border-border px-3.5 py-1 text-xs font-medium text-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Today
            </button>
            <button
              type="button"
              aria-label="Next Period"
              onClick={() => kn(1)}
              className="pressable flex size-7 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronRight aria-hidden="true" className="size-3.5" />
            </button>
            {jsxRuntime.jsxs(AppDropdownMenu, {
              children: [
                <AppDropdownMenuTrigger asChild={true}>
                  <button
                    type="button"
                    className="pressable ml-2 inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1 text-xs font-medium text-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring @max-[34rem]/calhead:ml-0 @max-[34rem]/calhead:px-2.5"
                  >
                    <span>{viewModeLabels[calendarViewMode]}</span>
                    {<ChevronDown aria-hidden="true" className="size-3 text-muted-foreground" />}
                  </button>
                </AppDropdownMenuTrigger>,
                jsxRuntime.jsx(AppDropdownMenuContent, {
                  align: "end",
                  children: ["day", "week", "month", "agenda"].map((s) => (
                    <AppDropdownMenuItem key={s} onSelect={() => setCalendarViewMode(s)}>
                      <span>{viewModeLabels[s]}</span>
                      {calendarViewMode === s && <Check aria-hidden="true" className="size-3.5 text-primary" />}
                    </AppDropdownMenuItem>
                  )),
                }),
              ],
            })}
            <CalendarTimeZoneSelect />
            <button
              type="button"
              title="Send Availability"
              disabled={!!availabilityDraft}
              onClick={() => te.open()}
              className="pressable ml-1 inline-flex h-7 items-center gap-1.5 rounded-full border border-border px-3.5 text-xs font-medium whitespace-nowrap text-foreground hover:bg-secondary cursor-pointer disabled:cursor-default disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring @max-[46rem]/calhead:px-2.5 @max-[34rem]/calhead:ml-0"
            >
              {<Send aria-hidden="true" className="size-3 text-(--cal-offer-bar)" />}
              <span className="@max-[46rem]/calhead:sr-only">Send Availability</span>
            </button>
            <button
              type="button"
              aria-label="Create New Calendar Event"
              onClick={S}
              className="pressable flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {<Plus aria-hidden="true" className="size-4" />}
            </button>
            <button
              type="button"
              aria-label="Toggle Mini Calendar Sidebar"
              onClick={toggleCalendarRightPanel}
              className={E(
                "pressable flex size-7 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                calendarRightPanelOpen
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              <PanelRight aria-hidden="true" className="size-4" />
            </button>
            {!calendarRightPanelOpen && !availabilityDraft && (
              <div className="ml-2 border-l border-border pl-2">{n ? dialogClose : <TitleBarActions />}</div>
            )}
          </div>
        </header>
        {(calendarViewMode === "week" || calendarViewMode === "day") && (
          <>
            <div
              style={{
                gridTemplateColumns: `${On.widthPx}px repeat(${_.length}, minmax(0, 1fr))`,
              }}
              className="grid shrink-0 overflow-y-hidden border-b border-border [scrollbar-gutter:stable]"
            >
              {<TimeZoneGutterHeader zones={On.zones} at={je} className="row-span-2" />}
              {_.map((s) => {
                const u = ve(s, Nt);
                return (
                  <div
                    key={formatDateKey(s)}
                    className={E(
                      "@container/day min-w-0 border-l border-border-faint px-2 pt-2 pb-2",
                      u && "bg-(--cal-today-col)",
                    )}
                  >
                    <div className="flex min-w-0 items-baseline gap-1.5 @max-[3.9rem]/day:gap-0.5">
                      <span
                        className={E(
                          "min-w-0 truncate text-[13px] @max-[3.9rem]/day:text-[11px]",
                          u ? "font-semibold text-primary" : "text-muted-foreground",
                        )}
                      >
                        {formatWeekdayShort(s)}
                      </span>
                      <span
                        className={E(
                          "inline-flex shrink-0 items-center justify-center tabular-nums text-[15px]",
                          u
                            ? "cc-puffy size-7 rounded-full bg-primary font-bold text-primary-foreground"
                            : "font-medium text-foreground",
                        )}
                      >
                        {formatDayOfMonth(s)}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div
                ref={An}
                onPointerMove={Ss}
                onPointerUp={Ms}
                onPointerCancel={Ds}
                style={{
                  gridColumn: `2 / span ${_.length}`,
                  gridRow: 2,
                  gridTemplateColumns: `repeat(${_.length}, minmax(0, 1fr))`,
                  gridTemplateRows: `${Ps.lanes ? `repeat(${Ps.lanes}, auto)` : "20px"} 6px`,
                }}
                className="grid gap-y-0.5"
              >
                {_.map((s, u) => (
                  <div
                    key={formatDateKey(s)}
                    aria-hidden="true"
                    style={{
                      gridColumn: u + 1,
                      gridRow: "1 / -1",
                    }}
                    onPointerDown={(h) => Bi(h, u)}
                    onPointerMove={Ki}
                    onPointerUp={Yi}
                    onPointerCancel={nr}
                    className={E(
                      "border-l border-border-faint hover:bg-primary/[0.03]",
                      ve(s, Nt) && "bg-(--cal-today-col)",
                    )}
                  />
                ))}
                {Ps.placed.map(({ key, first, last, lane, item }) => {
                  const I = item.kind === "event" && Date.parse(item.event.startAt) < _[0].getTime(),
                    Z = item.kind === "event" && Date.parse(item.event.endAt) >= addDays(_[_.length - 1], 1).getTime(),
                    ne = item.kind === "event" || item.kind === "moving" ? getEventLook(item.event, re, ae) : null,
                    se = item.kind === "event" && !availabilityDraft && Xt(item.event);
                  return (
                    <div
                      key={key}
                      style={{
                        gridColumn: `${first + 1} / ${last + 2}`,
                        gridRow: lane + 1,
                      }}
                      className={E(
                        "pointer-events-none min-w-0",
                        item.kind !== "picked" && item.kind !== "moving" && "*:pointer-events-auto",
                        !I && (calendarStyle === "rectangle" ? "pl-px" : "pl-2"),
                        !Z && (calendarStyle === "rectangle" ? "pr-px" : "pr-2"),
                      )}
                    >
                      {item.kind === "holiday" ? (
                        <HolidayChip holiday={item.holiday} onOpen={V} />
                      ) : item.kind === "event" ? (
                        <button
                          type="button"
                          data-event-id={item.event.id}
                          onClick={() => Es(item.event.id)}
                          onPointerDown={(ie) => ks(ie, item.event, "allDay", In(ie.clientX))}
                          style={ne?.style}
                          className={E(
                            "pressable relative block w-full truncate rounded-(--cal-chip-radius) py-0.5 pr-1.5 pl-2 text-left text-[11px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            ne?.className,
                            I && "rounded-l-none",
                            Z && "rounded-r-none",
                            Q?.eventId === item.event.id && !Q.copy && "opacity-35",
                          )}
                        >
                          {item.event.title}
                          {se && !I && (
                            <span
                              aria-hidden="true"
                              data-grip="start"
                              className="absolute inset-y-0 left-0 w-1.5 cursor-ew-resize"
                            />
                          )}
                          {se && !Z && (
                            <span
                              aria-hidden="true"
                              data-grip="end"
                              className="absolute inset-y-0 right-0 w-1.5 cursor-ew-resize"
                            />
                          )}
                        </button>
                      ) : item.kind === "moving" ? (
                        <div
                          aria-hidden="true"
                          style={ne?.style}
                          className={E(
                            "flex min-w-0 items-center gap-1 rounded-(--cal-chip-radius) py-0.5 pr-1.5 pl-2 text-[11px] font-semibold shadow-lg ring-2 ring-primary/45",
                            ne?.className,
                          )}
                        >
                          <span className="truncate">{item.event.title}</span>
                          {item.copy && <CopyBadge />}
                        </div>
                      ) : (
                        <div
                          ref={item.anchor ? rn : undefined}
                          data-all-day=""
                          aria-hidden="true"
                          style={item.offering ? undefined : $n.style}
                          className={E(
                            "flex min-w-0 items-center gap-1 rounded-(--cal-chip-radius) py-0.5 pr-1.5 pl-2 text-[11px] font-semibold",
                            item.offering ? "cal-availability" : Os,
                            !item.shown && "invisible",
                          )}
                        >
                          {item.offering && <CalendarClock aria-hidden="true" className="size-3 shrink-0" />}
                          <span className="truncate">{item.name}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            <div ref={Je} className="flex-1 overflow-y-auto">
              <div
                style={{
                  gridTemplateColumns: `${On.widthPx}px repeat(${_.length}, minmax(0, 1fr))`,
                }}
                className="grid"
              >
                {
                  <TimeGutterHourLabels
                    zones={On.zones}
                    day={_.find((s) => ve(s, Nt)) ?? _[0]}
                    zone={Y}
                    hours={dayHours}
                    hourHeightPx={GRID_HOUR_HEIGHT_PX}
                    now={
                      fr
                        ? {
                            topPx: Is,
                            minute: ge.getHours() * 60 + ge.getMinutes(),
                          }
                        : null
                    }
                  />
                }
                {_.map((s, u) => {
                  const h = ve(s, Nt),
                    N = gt[u].filter((W) => !W.isAllDay),
                    C = formatDateKey(s),
                    I = buildAvailabilityBlocks(he, availabilityDraft, s, Y),
                    Z = wt ? clipSpanToDay(wt, u) : null,
                    { events, blocks } = layoutDayItems(
                      s,
                      N,
                      wt && Z
                        ? [
                            ...I,
                            {
                              key: PICKED_KEY,
                              offer: null,
                              slotKey: PICKED_KEY,
                              startMin: Z.startMin,
                              endMin: Z.endMin,
                              slotStartMin: wt.startMin - (u - wt.dayIndex) * GRID_DAY_MINUTES,
                              slotEndMin: wt.endMin - (u - wt.dayIndex) * GRID_DAY_MINUTES,
                              time: hr,
                            },
                          ]
                        : I,
                      calendarStyle,
                    ),
                    ie = blocks.find((W) => W.block.key === PICKED_KEY),
                    dl = ie ? blocks.filter((W) => W !== ie) : blocks,
                    De = Q?.place === "grid" ? Q.span : null,
                    $s =
                      De && overlapsDay(De.start.toISOString(), De.end.toISOString(), s)
                        ? getDayMinuteRange(De.start.toISOString(), De.end.toISOString(), s)
                        : null,
                    Yt = U ? clipSpanToDay(U, u) : null,
                    ln = Yt
                      ? getEventVerticalPosition(Yt.startMin, Yt.endMin, GRID_HOUR_HEIGHT_PX, calendarStyle)
                      : null,
                    zs = le ? clipSpanToDay(le.span, u) : null;
                  return (
                    <div
                      key={C}
                      data-day={C}
                      data-timed=""
                      onPointerDown={(W) => Gi(W, s)}
                      onPointerMove={Xa}
                      onPointerUp={Ui}
                      onPointerCancel={sr}
                      className={E("relative border-l border-border-faint select-none", h && "bg-(--cal-today-col)")}
                    >
                      {dayHours.map((W) => (
                        <div
                          key={W}
                          style={{
                            height: `${GRID_HOUR_HEIGHT_PX}px`,
                          }}
                          className="border-b border-border-faint hover:bg-primary/[0.03]"
                        />
                      ))}
                      <AvailabilityBlocks
                        placed={dl}
                        draft={availabilityDraft}
                        moving={le?.slotKey ?? null}
                        onOpen={te.open}
                        onRemove={(W) =>
                          availabilityDraft &&
                          changeAvailability({
                            slots: availabilityDraft.slots.filter((Ut) => Ut.startAt !== W),
                            handPicked: true,
                          })
                        }
                        onNudge={(W, Ut) => zi(u, W, Ut)}
                      />
                      {le && zs && (
                        <AvailabilityChoosingBlock
                          span={le.span}
                          part={zs}
                          tagged={zs.startsHere || u === Math.max(0, le.span.dayIndex)}
                          day={Sn(le.span.dayIndex)}
                          name={availabilityDraft?.company.trim() || "New availability"}
                          free={il}
                          calendarStyle={calendarStyle}
                        />
                      )}
                      {$s && De && Ct && Q && (
                        <DragGhostBlock
                          title={Ct.title}
                          look={getEventLook(Ct, re, ae)}
                          startMin={$s.startMin}
                          endMin={$s.endMin}
                          startsHere={ve(De.start, s)}
                          endsHere={De.end.getTime() <= addDays(s, 1).getTime()}
                          tag={
                            ve(De.start, s)
                              ? `${formatTimeRangeAcrossDays(De.start.toISOString(), De.end.toISOString())} · ${formatDurationMinutes(Math.round((De.end.getTime() - De.start.getTime()) / 6e4))}`
                              : null
                          }
                          copy={Q.copy}
                          calendarStyle={calendarStyle}
                        />
                      )}
                      {U && Yt && ln && (
                        <div
                          aria-hidden="true"
                          style={{
                            top: `${ln.topPx}px`,
                            height: `${ln.heightPx}px`,
                          }}
                          data-choosing={availabilityDraft ? "" : undefined}
                          className={E(
                            "pointer-events-none absolute right-(--cal-slot-inset-x) left-(--cal-slot-inset-x) z-[6] rounded-(--cal-slot-radius) px-2 text-[11px] font-semibold tabular-nums",
                            getSlotRoundingClasses(Yt.startsHere, Yt.endsHere),
                            ln.heightPx < COMPACT_EVENT_HEIGHT_PX ? "flex items-center leading-3" : "py-1",
                            availabilityDraft
                              ? "cal-availability"
                              : "border border-primary/60 bg-primary/15 text-primary",
                          )}
                        >
                          {ln.heightPx < COMPACT_EVENT_HEIGHT_PX ? (
                            <span className="min-w-0 truncate">{formatCompactTimeRange(U.startMin, U.endMin)}</span>
                          ) : (
                            formatBlockTimeRange(_[U.dayIndex], U.startMin, U.endMin)
                          )}
                        </div>
                      )}
                      {on && $.from === "grid" && $.dayKey === C && (
                        <div
                          ref={rn}
                          aria-hidden="true"
                          style={{
                            top: `${($.cardAt.startMin / 60) * GRID_HOUR_HEIGHT_PX}px`,
                            height: `${(($.cardAt.endMin - $.cardAt.startMin) / 60) * GRID_HOUR_HEIGHT_PX}px`,
                          }}
                          className="pointer-events-none invisible absolute right-(--cal-slot-inset-x) left-(--cal-slot-inset-x)"
                        />
                      )}
                      {ie && Z && (
                        <div
                          aria-hidden="true"
                          style={{
                            ...(Me === "availability" ? null : $n.style),
                            top: `${ie.topPx}px`,
                            height: `${ie.heightPx}px`,
                            left: `calc(${(ie.column / ie.columns) * 100}% + var(--cal-slot-inset-x, 2px))`,
                            width: `calc(${100 / ie.columns}% - var(--cal-slot-inset-x, 2px) * 2)`,
                          }}
                          data-choosing={Me === "availability" ? "" : undefined}
                          className={E(
                            "pointer-events-none absolute z-[6] flex flex-col overflow-hidden rounded-(--cal-slot-radius) px-2",
                            getSlotRoundingClasses(Z.startsHere, Z.endsHere),
                            ie.heightPx < COMPACT_EVENT_HEIGHT_PX ? "justify-center leading-3" : "py-1 leading-tight",
                            Me === "availability" ? "cal-availability" : Os,
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-1 text-[11px] font-semibold">
                            {Me === "availability" ? (
                              <CalendarClock aria-hidden="true" className="size-3 shrink-0" />
                            ) : null}
                            <span className="truncate">{Pn}</span>
                          </span>
                          {ie.heightPx >= MIN_EVENT_DETAIL_HEIGHT_PX && (
                            <span className="block truncate text-[10px] font-medium tabular-nums opacity-80">{hr}</span>
                          )}
                        </div>
                      )}
                      {h ? (
                        <div
                          aria-hidden="true"
                          style={{
                            top: `${Is}px`,
                          }}
                          className="pointer-events-none absolute right-0 left-0 z-10 flex -translate-y-1/2 items-center"
                        >
                          <span
                            style={{
                              width: 8,
                              height: 8,
                            }}
                            className="home-live-dot -ml-1 text-(--cal-now)"
                          />
                          <span className="h-[1.5px] flex-1 bg-(--cal-now)" />
                        </div>
                      ) : (
                        fr && (
                          <div
                            aria-hidden="true"
                            style={{
                              top: `${Is}px`,
                            }}
                            className="pointer-events-none absolute right-0 left-0 z-[4] h-px -translate-y-1/2 bg-(--cal-now)/35"
                          />
                        )
                      )}
                      {events.map((W) => {
                        const Ut = 100 / W.totalCols,
                          ul = W.colIndex * Ut,
                          zn = W.heightPx < COMPACT_EVENT_HEIGHT_PX,
                          _s = ae.has(W.event.id),
                          br = getEventLook(W.event, re, ae),
                          Fs = !availabilityDraft && Xt(W.event),
                          yr = ve(new Date(W.event.startAt), s),
                          jr = Date.parse(W.event.endAt) <= addDays(s, 1).getTime();
                        return (
                          <button
                            key={W.event.id}
                            type="button"
                            data-event-id={W.event.id}
                            onClick={() => Es(W.event.id)}
                            title={
                              eventNotes
                                ? undefined
                                : [
                                    _s ? `${W.event.title} overlaps an event on another account's calendar` : "",
                                    Fs
                                      ? `Drag to move it, or its top or bottom edge to change it. ${COPY_DRAG_HINT} to copy it.`
                                      : "",
                                  ].filter(Boolean).join(`
`) || undefined
                            }
                            style={{
                              ...br.style,
                              top: `${W.topPx}px`,
                              height: `${W.heightPx}px`,
                              left: `calc(${ul}% + var(--cal-slot-inset-x, 2px))`,
                              width: `calc(${Ut}% - var(--cal-slot-inset-x, 2px) * 2)`,
                            }}
                            className={E(
                              "pressable group/event absolute z-[5] rounded-(--cal-slot-radius) text-left cursor-pointer hover:z-[6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              br.className,
                              getSlotRoundingClasses(yr, jr),
                              Q?.eventId === W.event.id && !Q.copy && "opacity-35",
                            )}
                          >
                            <span
                              className={E(
                                "@container flex size-full flex-col items-start overflow-hidden px-2",
                                zn ? "justify-center leading-3" : "py-1 leading-tight",
                              )}
                            >
                              {W.heightPx >= MIN_EVENT_DETAIL_HEIGHT_PX && (
                                <span className="w-full truncate text-[10.5px] font-medium opacity-80 tabular-nums">
                                  {formatTimeRangeAcrossDays(W.event.startAt, W.event.endAt)}
                                </span>
                              )}
                              <span className="flex w-full items-center gap-0.5 text-[11px] font-semibold">
                                {_s && <AlertTriangle aria-hidden="true" className="size-2.5 shrink-0" />}
                                <span className="truncate">{W.event.title}</span>
                                {W.heightPx < MIN_EVENT_DETAIL_HEIGHT_PX && (
                                  <span className="ml-1 hidden shrink-0 font-medium opacity-70 tabular-nums @min-[14rem]:inline">
                                    {formatTimeRangeAcrossDays(W.event.startAt, W.event.endAt)}
                                  </span>
                                )}
                                {_s && <span className="sr-only">(overlaps another account)</span>}
                              </span>
                            </span>
                            {Fs && yr && (
                              <span
                                aria-hidden="true"
                                data-grip="start"
                                className={E(
                                  "absolute inset-x-0 z-[1] cursor-ns-resize",
                                  zn ? "-top-[3px] h-1.5" : "-top-1 h-2",
                                )}
                              />
                            )}
                            {Fs && jr && (
                              <span
                                aria-hidden="true"
                                data-grip="end"
                                className={E(
                                  "absolute inset-x-0 z-[1] cursor-ns-resize",
                                  zn ? "-bottom-[3px] h-1.5" : "-bottom-1 h-2",
                                )}
                              >
                                {!zn && (
                                  <span className="absolute bottom-[7px] left-1/2 h-[3px] w-5 -translate-x-1/2 rounded-full bg-current opacity-0 transition-opacity duration-150 group-hover/event:opacity-40" />
                                )}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
        {calendarViewMode === "month" && (
          <MonthGrid
            monthGridRef={Cs}
            monthDays={Lt}
            monthDayEvents={Nn}
            today={Nt}
            holidaysOnDay={tn}
            offersByDay={Xe}
            monthMoving={cl}
            movingEvent={Ct ?? null}
            eventPreview={Q}
            availabilityDraft={availabilityDraft}
            picked={$}
            pickedShown={on}
            pickedRef={rn}
            quickKind={Me}
            quickAllDay={$e}
            pickedName={Pn}
            pickedLook={$n}
            pickedEventClass={Os}
            calendarColors={re}
            conflictIds={ae}
            notesOn={eventNotes}
            onMoveHeldEvent={Ss}
            onDropHeldEvent={Ms}
            onLetGoOfEvent={Ds}
            onAddAvailabilityDays={te.addDays}
            onPickTime={Ts}
            onOpenHoliday={V}
            onOpenOffer={te.open}
            onOpenEvent={Es}
            onHoldEvent={ks}
            onShowDay={ys}
          />
        )}
        {calendarViewMode === "agenda" && (
          <AgendaView
            items={wn}
            from={bt}
            days={AGENDA_DAYS}
            accounts={accounts}
            calendarColors={re}
            conflictIds={ae}
            offersLocked={!!availabilityDraft}
            onOpenOffer={te.open}
            onOpenEvent={inspectEvent}
          />
        )}
      </section>
      {(calendarRightPanelOpen || availabilityDraft) && (
        <CalendarSidebar
          inDialog={n}
          dialogClose={dialogClose}
          availabilityDraft={availabilityDraft}
          fieldId={a}
          miniMonthLabel={en}
          miniMonthAnchor={Ye}
          miniMonthWeeks={Ue}
          anchorDate={Ie}
          today={Nt}
          meetWithQuery={meetWithQuery}
          todayFreeSlots={Cn}
          zone={Y}
          showAvailability={calendarShowAvailability}
          availabilityOffers={availabilityOffers}
          nowMs={ue.getTime()}
          holidayCountries={holidayCountries}
          onStepMiniMonth={(s) => Oe((u) => u + s)}
          onSelectDayOffset={B}
          onMeetWithChange={setMeetWithQuery}
          onCopyFreeSlots={(s) => {
            (navigator.clipboard?.writeText(s), showUndoBanner("Copied free availability slots"));
          }}
          onOpenCreateForRange={We}
          onToggleShowAvailability={setCalendarShowAvailability}
          onOpenOffer={te.open}
          onOpenSettings={openSettings}
        />
      )}
      <EventInspectorDialog onEdit={(s) => yt(s, true)} onDuplicate={(s) => yt(s, false)} />
      {
        <EventContextMenu
          at={R}
          onClose={() => J(null)}
          onEdit={(s) => yt(s, true)}
          onDuplicate={(s) => yt(s, false)}
        />
      }
      {<CalendarSlotContextMenu at={ir} copied={copiedEvent} onClose={() => lr(null)} onPaste={dr} onNewEvent={Xi} />}
      <HolidayDialog holiday={L} onClose={() => V(null)} />
      {on && (
        <QuickCreatePopover
          anchor={Hi}
          kind={Me}
          onKind={qa}
          title={En}
          onTitle={Qa}
          color={an}
          onColor={Ja}
          ownColor={gr}
          colorPreview={rl}
          company={As}
          onCompany={er}
          day={ol}
          startDay={$.day}
          startMin={$.startMin}
          endMin={$.endMin}
          onTimes={nl}
          wholeDay={$.wholeDay}
          allDay={$e}
          onAllDay={Za}
          eventAccount={_t?.email ?? ""}
          offerAccount={sl}
          offered={pr.map((s) => formatEventDateTimeRange(me(s.startAt, Y), me(s.endAt, Y), $.lastDay ? null : $.day))}
          offerShort={!$.wholeDay && sumEventMinutes(pr) < $.endMin - $.startMin}
          noOffer={getNoFreeTimeMessage($, Y, je)}
          onClose={() => Gt(null)}
          onSaveEvent={Zi}
          onMoreOptions={Qi}
          onOffer={Ji}
        />
      )}
      <EventEditorDialog
        draft={Pt}
        onClose={() => $t(null)}
        onDefaults={(s) =>
          Ze((u) => ({
            ...u,
            ...s,
          }))
        }
      />
      {<SeriesChoiceDialog />}
      {
        <EventHoverPreview
          rootRef={Bt}
          paused={!!(Q || $ || R || ir || Pt || inspectedEventId || availabilityDraft || L || seriesChoice)}
        />
      }
    </div>
  );
}
export { CalendarInDialog, SparkCalendarView };
