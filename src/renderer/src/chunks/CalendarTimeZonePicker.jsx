import { Sparkles, ChevronRight, AlertTriangle, Check, Globe } from "lucide-react";
import { Slider as SliderPrimitive } from "radix-ui";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import {
  ad as k,
  groupObservancesByKind,
  holidayKindLabels,
  getHolidayCountryName,
  formatObservanceCountries,
  centralControlApi,
  getIpcErrorMessage,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  useAppStore,
  holidayKindOrder,
  reportSettingSaveError,
  CheckboxMark,
  holidayKindPluralLabels,
  DialogRoot,
  AppDialogContent,
  getHexForHueShade,
  hexToHueShade,
  normalizeHexColor,
  ensureMinimumContrast,
  describeHexColor,
  getContrastAgainstWhite,
  MIN_CONTRAST_RATIO,
  AppPopoverContent,
  profileColorPalette,
  AppDropdownMenuItem,
  cO as he,
  AppPopover,
  AppTooltip,
  AppTooltipTrigger,
  AppPopoverTrigger,
  AppTooltipContent,
  AppSelectItem,
  formatUtcOffset,
  getLocalTimeZone,
  getTimeZoneGroups,
  AppSelectGroup,
  AppSelectLabel,
  getTimeZoneCityName,
  AppSelectSeparator,
  formatTimeZoneLabel,
  fX as Ut,
  Select,
  SelectTrigger,
  SelectValue,
  getTimeZoneAbbreviation,
  AppSelectContent,
  getCalendarDisplayTimeZones,
  MAX_CALENDAR_TIME_ZONES,
} from "../main.jsx";
import { AnimatedHeight } from "./animated-height.jsx";
import { resolveCssColor, getEventColorStyle, EVENT_BAR_CLASS } from "./event-colors.jsx";
const SliderRoot = SliderPrimitive.Root;
const SliderTrack = SliderPrimitive.SliderTrack;
const SliderThumb = SliderPrimitive.SliderThumb;
const MINUTES_PER_DAY = 1440,
  MIN_EVENT_DURATION_MINUTES = 15,
  COMPACT_EVENT_HEIGHT_PX = 22;
function clampEventEndMinute(t, n) {
  return Math.min(MINUTES_PER_DAY, Math.max(t + MIN_EVENT_DURATION_MINUTES, n));
}
function getEventVerticalPosition(t, n, s, r = "rounded") {
  const a = r === "rectangle" ? 0 : 1,
    o = r === "rectangle" ? 1 : 3;
  return {
    topPx: (t / 60) * s + a,
    heightPx: ((clampEventEndMinute(t, n) - t) / 60) * s - o,
  };
}
function layoutOverlappingEvents(t) {
  const n = [];
  let s = 0;
  for (; s < t.length;) {
    let r = s + 1,
      a = t[s].endMin;
    for (; r < t.length && t[r].startMin < a;) ((a = Math.max(a, t[r].endMin)), r++);
    const o = t.slice(s, r),
      i = [],
      l = o.map((u) => {
        const c = i.findIndex((f) => f <= u.startMin);
        return c === -1 ? i.push(u.endMin) - 1 : ((i[c] = u.endMin), c);
      });
    (o.forEach((u, c) =>
      n.push({
        item: u,
        column: l[c],
        columns: i.length,
      }),
    ),
      (s = r));
  }
  return n;
}
const holidayEmphasisByKind = {
  public: "closed",
  bank: "closed",
  authorities: "closed",
  school: "partly",
  optional: "partly",
  observance: "marked",
};
function isClosedHoliday(t) {
  return holidayEmphasisByKind[t.kind] === "closed";
}
const holidayEmphasisClasses = {
    closed: "bg-(--cal-holiday-bg) font-semibold text-(--cal-holiday-fg) shadow-[inset_3px_0_0_var(--cal-holiday-bar)]",
    partly:
      "bg-(--cal-holiday-bg)/50 font-semibold text-(--cal-holiday-fg) shadow-[inset_3px_0_0_color-mix(in_oklab,var(--cal-holiday-bar)_50%,transparent)]",
    marked:
      "font-medium text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),inset_3px_0_0_color-mix(in_oklab,var(--cal-holiday-bar)_35%,transparent)]",
  },
  holidayCheckboxStyles = {
    closed: {
      tone: "var(--cal-holiday-bar)",
      check: undefined,
    },
    partly: {
      tone: "color-mix(in oklab, var(--cal-holiday-bar) 45%, var(--card))",
      check: "text-(--cal-holiday-fg)",
    },
    marked: {
      tone: "var(--muted-foreground)",
      check: "text-(--card)",
    },
  };
function HolidaySwatch({ kind }) {
  return (
    <span
      aria-hidden="true"
      className={k(
        "h-3.5 w-6 shrink-0 rounded-(--cal-swatch-radius)",
        holidayEmphasisClasses[holidayEmphasisByKind[kind]],
      )}
    />
  );
}
const holidayDateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});
function parseIsoDate(t) {
  const [n, s, r] = t.split("-").map(Number);
  return new Date(n, s - 1, r);
}
function HolidayChip({ holiday, onOpen }) {
  const s = groupObservancesByKind(holiday).map(({ kind, countries }) => ({
    kind: holidayKindLabels[kind],
    countries: countries.map((o) => getHolidayCountryName(o)).join(", "),
  }));
  return (
    <button
      type="button"
      onClick={() => onOpen(holiday)}
      title={`${holiday.name} · ${s.map((r) => `${r.kind} in ${r.countries}`).join(" · ")}`}
      aria-label={`${holiday.name}, ${s.map((r) => `${r.kind.toLowerCase()} in ${r.countries}`).join("; ")}`}
      className={k(
        "pressable flex w-full min-w-0 items-center gap-1.5 rounded-(--cal-chip-radius) py-0.5 pr-1.5 pl-2 text-left text-[11px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        holidayEmphasisClasses[holidayEmphasisByKind[holiday.kind]],
      )}
    >
      <span className="min-w-0 flex-1 truncate">{holiday.name}</span>
      <span aria-hidden="true" className="shrink-0 text-[10px] font-medium opacity-70">
        {formatObservanceCountries(holiday)}
      </span>
    </button>
  );
}
function HolidayDetails({ holiday }) {
  const n = !!centralControlApi.describeHoliday,
    [s, r] = React.useState({
      status: "idle",
    }),
    a = s.status === "writing",
    o = holidayEmphasisByKind[holiday.kind],
    [i, ...l] = groupObservancesByKind(holiday),
    u = async () => {
      const c = centralControlApi.describeHoliday;
      if (!c) {
        r({
          status: "failed",
          error: "Descriptions are written by your AI provider in the desktop app.",
        });
        return;
      }
      r({
        status: "writing",
      });
      try {
        const f = await c({
          name: holiday.name,
          observances: holiday.observances.map(({ country, localName, kinds }) => ({
            country,
            localName,
            kinds,
          })),
        });
        r(
          f.description
            ? {
                status: "written",
                description: f.description,
              }
            : {
                status: "failed",
                error: f.error ?? "No description came back.",
              },
        );
      } catch (f) {
        r({
          status: "failed",
          error: getIpcErrorMessage(f, "The description could not be written."),
        });
      }
    };
  return (
    <>
      <DialogHeader>
        <span
          className={k(
            "inline-flex items-center gap-1.5 text-[11px] font-semibold",
            o === "marked" ? "text-muted-foreground" : "text-(--cal-holiday-fg)",
          )}
        >
          <span
            aria-hidden="true"
            style={{
              backgroundColor: holidayCheckboxStyles[o].tone,
            }}
            className="size-2 rounded-full"
          />
          {holidayKindLabels[holiday.kind]}
          {l.length > 0 && ` in ${i.countries.map((c) => getHolidayCountryName(c)).join(", ")}`}
        </span>
        <DialogTitle className="pr-8">{holiday.name}</DialogTitle>
        <DialogDescription>{holidayDateFormatter.format(parseIsoDate(holiday.date))}</DialogDescription>
      </DialogHeader>
      <div className="mt-4 flex flex-col gap-4">
        <section aria-labelledby="holiday-countries" className="flex flex-col gap-1.5">
          <h3 id="holiday-countries" className="text-[11px] font-semibold text-muted-foreground">
            Observed in
          </h3>
          <ul className="flex max-h-48 flex-col divide-y divide-border overflow-y-auto rounded-lg border border-border">
            {holiday.observances.map((c) => (
              <li key={c.country} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="flex min-w-0 flex-col">
                  <span className="text-xs font-medium text-foreground">{getHolidayCountryName(c.country)}</span>
                  {c.localName !== holiday.name && (
                    <span className="truncate text-[11px] text-muted-foreground">{c.localName}</span>
                  )}
                </span>
                <span className="max-w-[60%] text-right text-[11px] text-pretty text-muted-foreground">
                  {c.kinds.map((f) => holidayKindLabels[f]).join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        </section>
        {
          <AnimatedHeight>
            {s.status === "idle" ? (
              <button
                type="button"
                onClick={() => {
                  u();
                }}
                className="pressable group flex w-full items-center gap-3 rounded-xl border border-ai/25 bg-card px-4 py-3 text-left spark-card-shadow hover:border-ai/50 hover:bg-ai/5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Sparkles aria-hidden="true" className="size-4 shrink-0 text-ai" />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-xs font-semibold text-ai">About this holiday</span>
                  <span className="text-[11px] text-muted-foreground">
                    Your AI tells what the day marks and whether offices close.
                  </span>
                </span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>
            ) : (
              <section
                aria-label="About this holiday"
                aria-busy={a}
                className="flex flex-col gap-2 rounded-xl border border-ai/25 bg-card px-4 py-3 spark-card-shadow"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ai">
                  <Sparkles aria-hidden="true" className={k("size-3.5", a && "motion-safe:animate-pulse")} />
                  About this holiday
                </span>
                {a && (
                  <div aria-hidden="true" className="flex flex-col gap-2 py-1">
                    {["w-full", "w-11/12", "w-2/3"].map((c) => (
                      <span key={c} className={k("h-2.5 rounded-full bg-secondary motion-safe:animate-pulse", c)} />
                    ))}
                  </div>
                )}
                {s.status === "written" &&
                  s.description.text.split(/\n{2,}/).map((c) => (
                    <p key={c} className="text-xs leading-relaxed whitespace-pre-line text-foreground select-text">
                      {c}
                    </p>
                  ))}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <span aria-live="polite" className={k(s.status === "failed" && "text-destructive")}>
                    {s.status === "writing"
                      ? "Your AI is writing about this holiday…"
                      : s.status === "failed"
                        ? s.error
                        : `Written by ${s.description.writtenBy}`}
                  </span>
                  {s.status === "failed" && n && (
                    <button
                      type="button"
                      onClick={() => {
                        u();
                      }}
                      className="rounded font-semibold text-ai hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Try again
                    </button>
                  )}
                </div>
              </section>
            )}
          </AnimatedHeight>
        }
        <p className="text-[11px] text-muted-foreground">Dates from Nager.Date and date-holidays (CC BY-SA 4.0)</p>
      </div>
    </>
  );
}
function HolidayKindFilter() {
  const t = useAppStore((s) => s.settings.holidayKinds),
    n = useAppStore((s) => s.setHolidayKinds);
  return (
    <div role="group" aria-label="Kinds of holiday shown" className="flex flex-col gap-0.5">
      {holidayKindOrder.map((s) => {
        const r = t.includes(s),
          a = holidayCheckboxStyles[holidayEmphasisByKind[s]];
        return (
          <button
            key={s}
            type="button"
            role="checkbox"
            aria-checked={r}
            onClick={() => reportSettingSaveError(n(r ? t.filter((o) => o !== s) : [...t, s]))}
            className="flex w-full min-w-0 items-center gap-2 rounded-md px-1.5 py-1 text-left hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CheckboxMark checked={r} tone={a.tone} size="sm" className={a.check} />
            <span className={k("truncate text-[11px]", r ? "text-foreground" : "text-muted-foreground")}>
              {holidayKindPluralLabels[s]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
function HolidayDialog({ holiday, onClose }) {
  return (
    <DialogRoot
      open={holiday !== null}
      onOpenChange={(s) => {
        s || onClose();
      }}
    >
      {
        <AppDialogContent className="max-h-[calc(100vh-2rem)] max-w-md overflow-y-auto">
          {holiday && <HolidayDetails key={holiday.key} holiday={holiday} />}
        </AppDialogContent>
      }
    </DialogRoot>
  );
}
const HUE_WHEEL_GRADIENT = `conic-gradient(in oklch, ${Array.from(
  {
    length: 13,
  },
  (t, n) => getHexForHueShade(n * 30, 0.3),
).join(", ")})`;
function ColorDot({ color }) {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-[2px] rounded-full"
      style={{
        backgroundColor: color,
      }}
    />
  );
}
const COLOR_MENU_SWATCH_CLASS =
    "size-5 shrink-0 justify-center rounded-full p-0 text-white data-[highlighted]:ring-2 data-[highlighted]:ring-ring data-[highlighted]:ring-offset-1 data-[highlighted]:ring-offset-popover",
  SLIDER_THUMB_SIZE_PX = 18;
function buildSliderGradient(t) {
  return `linear-gradient(in oklch to right, ${t.map((s, r) => `${s} calc(${SLIDER_THUMB_SIZE_PX / 2}px + (100% - ${SLIDER_THUMB_SIZE_PX}px) * ${r / (t.length - 1)})`).join(", ")})`;
}
function ColorSlider({ label, value, max, valueText, track, thumb, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <span aria-hidden="true" className="w-9 shrink-0 text-[11px] font-medium text-muted-foreground">
        {label}
      </span>
      {
        <SliderRoot
          value={[value]}
          min={0}
          max={max}
          step={1}
          onValueChange={([l]) => onChange(l)}
          className="relative flex h-[18px] min-w-0 flex-1 touch-none items-center select-none"
        >
          <SliderTrack
            className="color-track relative h-2.5 grow rounded-full"
            style={{
              backgroundImage: track,
            }}
          />
          <SliderThumb
            aria-label={label}
            aria-valuetext={valueText}
            className="color-thumb block size-[18px] rounded-full"
            style={{
              backgroundColor: thumb,
            }}
          />
        </SliderRoot>
      }
    </div>
  );
}
function CustomColorPicker({ value, preview, tooLight, onChange, onDone }) {
  const [o, i] = React.useState(() => hexToHueShade(value)),
    [l, u] = React.useState(null),
    c = Math.round(o.shade * 100),
    f = React.useMemo(
      () =>
        buildSliderGradient(
          Array.from(
            {
              length: 25,
            },
            (p, y) => getHexForHueShade(y * 15, o.shade),
          ),
        ),
      [o.shade],
    ),
    S = React.useMemo(
      () => buildSliderGradient([0, 0.25, 0.5, 0.75, 1].map((p) => getHexForHueShade(o.hue, p))),
      [o.hue],
    ),
    d = (p, y) => {
      (i({
        hue: p,
        shade: y,
      }),
        u(null),
        onChange(getHexForHueShade(p, y)));
    },
    g = (p) => {
      const y = p.replace(/^#/, "");
      u(y);
      const h = normalizeHexColor(y);
      h && (i(hexToHueShade(h, o.hue)), onChange(h));
    },
    j = () => {
      const p = ensureMinimumContrast(value);
      (i(hexToHueShade(p, o.hue)), u(null), onChange(p));
    },
    w = describeHexColor(value),
    b = getHexForHueShade(o.hue, o.shade);
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2.5">{preview}</div>
      <div className="mt-3 flex flex-col gap-2.5">
        <ColorSlider
          label="Hue"
          value={o.hue}
          max={359}
          valueText={`${describeHexColor(b)}, ${o.hue}°`}
          track={f}
          thumb={b}
          onChange={(p) => d(p, o.shade)}
        />
        <ColorSlider
          label="Shade"
          value={c}
          max={100}
          valueText={`${describeHexColor(b)}, ${c}% deep`}
          track={S}
          thumb={b}
          onChange={(p) => d(o.hue, p / 100)}
        />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <div className="relative w-[100px] shrink-0">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-xs font-medium text-muted-foreground"
          >
            #
          </span>
          <input
            type="text"
            aria-label="Hex color"
            value={l ?? value.slice(1)}
            onChange={(p) => g(p.target.value)}
            onBlur={() => u(null)}
            onKeyDown={(p) => {
              p.key === "Enter" && (p.preventDefault(), l === null || normalizeHexColor(l) ? onDone() : u(null));
            }}
            maxLength={7}
            spellCheck={false}
            autoComplete="off"
            translate="no"
            aria-invalid={l !== null && /[^\da-f]/i.test(l) ? true : undefined}
            className="field h-8 w-full rounded-lg bg-card pr-2 pl-[22px] text-xs font-semibold tracking-[0.04em] uppercase tabular-nums"
          />
        </div>
        <span className="min-w-0 truncate text-[11px] font-medium text-muted-foreground">{w}</span>
      </div>
      {getContrastAgainstWhite(value) < MIN_CONTRAST_RATIO && (
        <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-warning-soft py-1.5 pr-1.5 pl-2.5 text-[11px] leading-snug text-warning-soft-foreground">
          {<AlertTriangle aria-hidden="true" className="size-3.5 shrink-0" />}
          <p role="status" className="min-w-0 flex-1">
            {tooLight}
          </p>
          <button
            type="button"
            onClick={j}
            className="pressable shrink-0 rounded-md px-1.5 py-1 font-semibold hover:bg-warning/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Deepen
          </button>
        </div>
      )}
    </div>
  );
}
function CustomColorPopoverContent({ onCancel, className, ...s }) {
  return (
    <AppPopoverContent
      aria-label="Custom color"
      onEscapeKeyDown={onCancel}
      onKeyDown={(r) => {
        r.key === "Escape" && r.stopPropagation();
      }}
      className={k("w-[248px] p-3", className)}
      {...s}
    />
  );
}
const DEFAULT_CALENDAR_COLOR = "var(--cal-lavender-bar)",
  COLOR_SWATCH_BUTTON_CLASS =
    "pressable relative flex size-5 shrink-0 items-center justify-center rounded-full text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-popover";
function resolvePickerColor(t) {
  return normalizeHexColor(t) ?? resolveCssColor(t) ?? profileColorPalette[0];
}
function CalendarColorPicker({ value, label, onChange, onDone }) {
  const a = normalizeHexColor(value) ?? profileColorPalette[0];
  return (
    <CustomColorPicker
      value={a}
      onChange={onChange}
      onDone={onDone}
      tooLight="This color is too light to stand out on the calendar."
      preview={
        <div
          aria-hidden="true"
          style={getEventColorStyle(a)}
          className={k(
            EVENT_BAR_CLASS,
            "flex h-9 min-w-0 flex-1 flex-col justify-center rounded-(--cal-slot-radius) px-2 leading-tight",
          )}
        >
          <span className="truncate text-[10.5px] font-medium opacity-80 tabular-nums">10:00 – 10:45 AM</span>
          <span translate="no" className="truncate text-[11px] font-semibold">
            {label}
          </span>
        </div>
      }
    />
  );
}
function describeCalendarColorState(t, n) {
  const s = t.inheritedName ? `Use ${t.inheritedName}’s color` : "Default color (Periwinkle)",
    r = t.paused
      ? "Paused"
      : t.ownHex
        ? "Custom"
        : t.source === "profile"
          ? "From profile"
          : t.source === "email"
            ? "From email"
            : "Default",
    a = t.paused
      ? n === "profile"
        ? "Paused while viewing by profile"
        : n === "email"
          ? "Paused while viewing by email"
          : "Paused"
      : t.ownHex
        ? "Custom"
        : t.inheritedName
          ? `Inherited from ${t.inheritedName}`
          : "Default";
  return {
    badge: r,
    detail: a,
    inheritLabel: s,
  };
}
function ColorLevelPausedNotice({ level, inMenu = false, onEnableAll, className }) {
  const a = useAppStore((l) => l.setCalendarColorLevel),
    o =
      level === "profile"
        ? "Custom colors are kept, but paused while viewing by profile."
        : "Sub-calendar colors are kept, but paused while viewing by email.",
    i = () => {
      onEnableAll ? onEnableAll() : reportSettingSaveError(a("sub-calendar"));
    };
  return inMenu ? (
    <>
      <div
        role="presentation"
        className={k(
          "flex items-start gap-1.5 rounded-lg bg-warning-soft px-2.5 py-2 text-[11px] leading-snug text-warning-soft-foreground",
          className,
        )}
      >
        {<AlertTriangle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />}
        <span>{o}</span>
      </div>
      <AppDropdownMenuItem onSelect={i} className="mb-1 font-semibold text-primary">
        Switch to All levels
      </AppDropdownMenuItem>
    </>
  ) : (
    <div
      role="status"
      className={k(
        "flex flex-col items-start gap-1.5 rounded-lg bg-warning-soft px-2.5 py-2 text-[11px] leading-snug text-warning-soft-foreground",
        className,
      )}
    >
      <span className="flex items-start gap-1.5">
        {<AlertTriangle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />}
        <span>{o}</span>
      </span>
      <button
        type="button"
        onClick={i}
        className="pressable rounded-md bg-warning/15 px-2 py-0.5 text-[11px] font-semibold text-warning-soft-foreground hover:bg-warning/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Switch to All levels
      </button>
    </div>
  );
}
function CalendarColorSwatchRow({
  ownHex,
  inheritedColor,
  inheritLabel,
  onPick,
  onCustom,
  ariaLabel = "Calendar color",
}) {
  const i = ownHex ? normalizeHexColor(ownHex) : null,
    l = i !== null && he(i);
  return (
    <div role="group" aria-label={ariaLabel} className="flex items-center justify-between gap-0.5 px-2.5 pt-0.5 pb-2">
      <AppDropdownMenuItem
        textValue={inheritLabel}
        aria-label={i === null ? `${inheritLabel}, picked` : inheritLabel}
        title={inheritLabel}
        onSelect={() => onPick(null)}
        style={{
          backgroundColor: inheritedColor,
        }}
        className={COLOR_MENU_SWATCH_CLASS}
      >
        {i === null && <Check aria-hidden="true" className="size-3" strokeWidth={3.5} />}
      </AppDropdownMenuItem>
      <span aria-hidden="true" className="mx-0.5 h-4 w-px shrink-0 bg-border" />
      {profileColorPalette.map((u) => {
        const c = i === u,
          f = describeHexColor(u);
        return (
          <AppDropdownMenuItem
            key={u}
            textValue={f}
            aria-label={c ? `${f} (${u}), picked` : `${f} (${u})`}
            title={f}
            onSelect={() => onPick(u)}
            style={{
              backgroundColor: u,
            }}
            className={COLOR_MENU_SWATCH_CLASS}
          >
            {c && <Check aria-hidden="true" className="size-3" strokeWidth={3.5} />}
          </AppDropdownMenuItem>
        );
      })}
      <AppDropdownMenuItem
        textValue="Custom color"
        aria-label={l && i ? `Custom color, ${describeHexColor(i)}, picked. Change it` : "Custom color…"}
        title={l && i ? `Custom color: ${describeHexColor(i)}` : "Custom color…"}
        onSelect={onCustom}
        style={{
          backgroundImage: HUE_WHEEL_GRADIENT,
        }}
        className={k("relative", COLOR_MENU_SWATCH_CLASS)}
      >
        {l && i && (
          <>
            {<ColorDot color={i} />}
            <Check aria-hidden="true" className="relative size-3" strokeWidth={3.5} />
          </>
        )}
      </AppDropdownMenuItem>
    </div>
  );
}
function CalendarColorMenuSection({
  ownHex,
  inheritedColor,
  inheritLabel,
  valueForPicker,
  pickerLabel,
  onPick,
  onDone,
}) {
  const l = ownHex ? normalizeHexColor(ownHex) : null,
    u = l !== null && he(l),
    [c, f] = React.useState(false),
    [S, d] = React.useState(() => resolvePickerColor(l ?? valueForPicker)),
    g = React.useRef(S),
    j = React.useRef(null),
    w = React.useRef(null);
  React.useEffect(() => {
    const h = j.current;
    if (!h || !c) return;
    const v = (C) => {
      if (C.key !== "Escape" || C.isComposing) return;
      const T = C.target,
        V = h.closest('[data-slot="popover-content"]');
      T instanceof Node &&
        (h.contains(T) || (V !== null && T === V)) &&
        (C.preventDefault(),
        C.stopPropagation(),
        d(g.current),
        f(false),
        requestAnimationFrame(() => w.current?.focus()));
    };
    return (
      window.addEventListener("keydown", v, {
        capture: true,
      }),
      () =>
        window.removeEventListener("keydown", v, {
          capture: true,
        })
    );
  }, [c]);
  const b = () => {
      if (c) {
        (d(g.current), f(false));
        return;
      }
      const h = resolvePickerColor(l ?? valueForPicker);
      ((g.current = h), d(h), f(true));
    },
    p = () => {
      (d(g.current), f(false), requestAnimationFrame(() => w.current?.focus()));
    },
    y = () => {
      (f(false), onPick(S), onDone?.());
    };
  return (
    <div ref={j} data-owns-escape={c ? "" : undefined} className="flex flex-col gap-2.5 p-1">
      <div role="group" aria-label={`${pickerLabel}’s color`} className="flex items-center justify-between gap-0.5">
        <button
          type="button"
          aria-label={l === null ? `${inheritLabel}, picked` : inheritLabel}
          aria-pressed={l === null}
          title={inheritLabel}
          onClick={() => {
            (f(false), onPick(null), onDone?.());
          }}
          style={{
            backgroundColor: inheritedColor,
          }}
          className={COLOR_SWATCH_BUTTON_CLASS}
        >
          {l === null && <Check aria-hidden="true" className="size-3" strokeWidth={3.5} />}
        </button>
        <span aria-hidden="true" className="mx-0.5 h-4 w-px shrink-0 bg-border" />
        {profileColorPalette.map((h) => {
          const v = l === h,
            C = describeHexColor(h);
          return (
            <button
              key={h}
              type="button"
              aria-label={v ? `${C} (${h}), picked` : `${C} (${h})`}
              aria-pressed={v}
              title={C}
              onClick={() => {
                (f(false), onPick(h), onDone?.());
              }}
              style={{
                backgroundColor: h,
              }}
              className={COLOR_SWATCH_BUTTON_CLASS}
            >
              {v && <Check aria-hidden="true" className="size-3" strokeWidth={3.5} />}
            </button>
          );
        })}
        <button
          ref={w}
          type="button"
          aria-label={u && l ? `Custom color, ${describeHexColor(l)}, picked. Change it` : "Custom color…"}
          aria-expanded={c}
          title={u && l ? `Custom color: ${describeHexColor(l)}` : "Custom color…"}
          onClick={b}
          style={{
            backgroundImage: HUE_WHEEL_GRADIENT,
          }}
          className={k(COLOR_SWATCH_BUTTON_CLASS, c && "ring-2 ring-ring ring-offset-1 ring-offset-popover")}
        >
          {u && l && (
            <>
              {<ColorDot color={l} />}
              <Check aria-hidden="true" className="relative size-3" strokeWidth={3.5} />
            </>
          )}
        </button>
      </div>
      {c ? (
        <div className="flex flex-col gap-2.5 border-t border-border pt-2.5">
          {<CalendarColorPicker value={S} label={pickerLabel} onChange={d} onDone={y} />}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            {l !== null ? (
              <button
                type="button"
                onClick={() => {
                  (f(false), onPick(null), onDone?.());
                }}
                className="rounded text-[11px] font-semibold text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Reset
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={p}
                className="pressable rounded-md px-2 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={y}
                className="pressable rounded-md bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground hover:opacity-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span className="min-w-0 truncate">{l ? `Custom · ${describeHexColor(l)}` : inheritLabel}</span>
          {l !== null && (
            <button
              type="button"
              onClick={() => {
                (onPick(null), onDone?.());
              }}
              className="shrink-0 rounded font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Reset
            </button>
          )}
        </div>
      )}
    </div>
  );
}
function AvatarColorPicker({ value, initials, onChange, onDone }) {
  return (
    <CustomColorPicker
      value={value}
      onChange={onChange}
      onDone={onDone}
      tooLight="White initials are hard to read on this color."
      preview={
        <>
          <span
            aria-hidden="true"
            style={{
              backgroundColor: value,
            }}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
          >
            <span translate="no">{initials}</span>
          </span>
          <div
            aria-hidden="true"
            style={getEventColorStyle(value)}
            className={k(
              EVENT_BAR_CLASS,
              "flex h-9 min-w-0 flex-1 flex-col justify-center rounded-(--cal-slot-radius) px-2 leading-tight",
            )}
          >
            <span className="truncate text-[10.5px] font-medium opacity-80 tabular-nums">10:00 – 10:45 AM</span>
            <span className="truncate text-[11px] font-semibold">Interview</span>
          </div>
        </>
      }
    />
  );
}
function AvatarColorCustomButton({ color, initials, onOpen, onChange, onCancel }) {
  const [o, i] = React.useState(false),
    l = he(color);
  return (
    <AppPopover
      open={o}
      onOpenChange={(u) => {
        (u && onOpen(), i(u));
      }}
    >
      {jsxRuntime.jsxs(AppTooltip, {
        children: [
          <AppTooltipTrigger asChild={true}>
            <AppPopoverTrigger asChild={true}>
              <button
                type="button"
                aria-label={l ? `Custom color, ${describeHexColor(color)}` : "Custom color"}
                aria-pressed={l}
                style={{
                  backgroundImage: HUE_WHEEL_GRADIENT,
                }}
                className={k(
                  "pressable relative size-4 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  l
                    ? "ring-2 ring-foreground ring-offset-2 ring-offset-card"
                    : "opacity-70 hover:opacity-100 data-[state=open]:opacity-100",
                )}
              >
                {l && <ColorDot color={color} />}
              </button>
            </AppPopoverTrigger>
          </AppTooltipTrigger>,
          <AppTooltipContent>Custom color</AppTooltipContent>,
        ],
      })}
      <CustomColorPopoverContent align="end" onCancel={onCancel}>
        <AvatarColorPicker value={color} initials={initials} onChange={onChange} onDone={() => i(false)} />
      </CustomColorPopoverContent>
    </AppPopover>
  );
}
const THIS_PC_ZONE_VALUE = "this-pc",
  TIME_ZONE_MENU_CLASS = "w-80 max-h-[min(30rem,var(--radix-select-content-available-height))]";
function TimeZoneOption({ value, label, zone }) {
  return (
    <AppSelectItem value={value} textValue={label} className={"[&>span:first-child]:flex-1"}>
      <span className="flex w-full items-center justify-between gap-4">
        <span className="truncate">{label}</span>
        <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">{formatUtcOffset(zone)}</span>
      </span>
    </AppSelectItem>
  );
}
function TimeZoneOptions({ hidden }) {
  const n = getLocalTimeZone(),
    s = (a) => !hidden?.includes(a),
    r = getTimeZoneGroups()
      .map((a) => ({
        label: a.label,
        zones: a.zones.filter((o) => s(o.id)),
      }))
      .filter((a) => a.zones.length > 0);
  return (
    <>
      {s(n) && (
        <AppSelectGroup>
          <AppSelectLabel>This PC</AppSelectLabel>
          <TimeZoneOption
            value={THIS_PC_ZONE_VALUE}
            label={`This PC's time zone (${getTimeZoneCityName(n)})`}
            zone={n}
          />
        </AppSelectGroup>
      )}
      {r.map((a, o) => (
        <AppSelectGroup key={a.label}>
          {(o > 0 || s(n)) && <AppSelectSeparator />}
          <AppSelectLabel>{a.label}</AppSelectLabel>
          {a.zones.map((i) => (
            <TimeZoneOption key={i.id} value={i.id} label={formatTimeZoneLabel(i)} zone={i.id} />
          ))}
        </AppSelectGroup>
      ))}
    </>
  );
}
function CalendarTimeZoneSelect() {
  const t = useAppStore((l) => l.settings.calendarTimeZone),
    n = useAppStore((l) => l.setCalendarTimeZone),
    [s, r] = React.useState(false),
    a = getLocalTimeZone(),
    o = t && Ut(t) ? t : "",
    i = o || a;
  return (
    <Select
      open={s}
      onOpenChange={r}
      value={o || THIS_PC_ZONE_VALUE}
      onValueChange={(l) => reportSettingSaveError(n(l === THIS_PC_ZONE_VALUE ? "" : l))}
    >
      <SelectTrigger
        aria-label="Calendar time zone"
        title={o ? `Times shown in ${i}` : `Times shown in this PC's time zone (${a})`}
        className="pressable ml-1 h-auto rounded-full border-border bg-transparent px-3 py-1 text-xs font-medium hover:bg-secondary"
      >
        <Globe aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        <SelectValue>
          <span className="@max-[34rem]/calhead:hidden">
            {o ? getTimeZoneCityName(o) : "Local"}
            {" · "}
          </span>
          {getTimeZoneAbbreviation(i)}
        </SelectValue>
      </SelectTrigger>
      <AppSelectContent align="end" className={TIME_ZONE_MENU_CLASS}>
        {s && <TimeZoneOptions />}
      </AppSelectContent>
    </Select>
  );
}
function AddTimeZoneSelect({ label, align = "start", variant, className, children }) {
  const o = useAppStore((d) => d.settings.calendarTimeZone),
    i = useAppStore((d) => d.settings.calendarOtherZones),
    l = useAppStore((d) => d.addCalendarZone),
    [u, c] = React.useState(false),
    f = getCalendarDisplayTimeZones(o, i, true),
    S = f.length >= MAX_CALENDAR_TIME_ZONES;
  return (
    <Select
      open={u}
      onOpenChange={c}
      value=""
      onValueChange={(d) => reportSettingSaveError(l(d === THIS_PC_ZONE_VALUE ? "" : d))}
    >
      <SelectTrigger
        aria-label={label}
        title={S ? `Shows ${MAX_CALENDAR_TIME_ZONES} time zones at most` : label}
        disabled={S}
        variant={variant}
        className={k("[&>svg:last-child]:hidden", className)}
      >
        {children}
      </SelectTrigger>
      <AppSelectContent align={align} className={TIME_ZONE_MENU_CLASS}>
        {u && <TimeZoneOptions hidden={f} />}
      </AppSelectContent>
    </Select>
  );
}
export {
  AddTimeZoneSelect,
  ColorDot,
  HUE_WHEEL_GRADIENT,
  COLOR_MENU_SWATCH_CLASS,
  DEFAULT_CALENDAR_COLOR,
  AvatarColorPicker,
  COMPACT_EVENT_HEIGHT_PX,
  ColorLevelPausedNotice,
  CalendarColorMenuSection,
  describeCalendarColorState,
  HolidaySwatch,
  CalendarTimeZoneSelect,
  AvatarColorCustomButton,
  getEventVerticalPosition,
  isClosedHoliday as i,
  HolidayChip,
  CustomColorPopoverContent,
  layoutOverlappingEvents,
  CalendarColorSwatchRow,
  CalendarColorPicker,
  HolidayKindFilter,
  CustomColorPicker,
  HolidayDialog,
  clampEventEndMinute,
};
