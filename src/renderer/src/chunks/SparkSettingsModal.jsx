import {
  Check,
  Lock,
  RotateCcw,
  X as Lt2,
  Plus,
  Minus,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Search,
  Copy,
  Briefcase,
  Pencil,
  Trash,
  Mail,
  KeyRound,
  Loader2,
  ArrowDownToLine,
  Sparkles,
  Info,
  Users,
  FilePenLine,
  FileText,
  CalendarDays,
  BriefcaseBusiness,
  Globe,
  ShieldCheck,
  Bot,
  Palette,
  Keyboard,
  RefreshCw,
  Activity,
  Gauge,
} from "lucide-react";
import { useIsPresent, m as m2, useReducedMotion, AnimatePresence } from "motion/react";
import { Dialog as DialogPrimitive } from "radix-ui";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import {
  calendarColorSources,
  normalizeHexColor,
  ad as N,
  useAppStore,
  profileColorPalette,
  cO as ds,
  describeHexColor,
  getInitials,
  AppPopover,
  AppPopoverTrigger,
  AppPopoverContent,
  resolveSubCalendarColor,
  resolveAccountColor,
  hasMultipleCalendars,
  countCustomCalendarColors,
  ActiveIndicator,
  reportSettingSaveError,
  normalizeOtherTimeZone,
  getLocalTimeZone,
  resolveTimeZone,
  formatTimeZonePickerLabel,
  getTimeZoneAbbreviation,
  formatUtcOffset,
  formatMinutesAsTime,
  getMinutesOfDayInTimeZone,
  useCurrentMinute,
  MAX_CALENDAR_TIME_ZONES,
  europeanCountries,
  unitedStatesCountry,
  CheckboxMark,
  holidayKindOrder,
  holidayKindPluralLabels,
  getResumeTemplate,
  cardColorOptions,
  d4 as Rt,
  resolveMainMailAccount,
  AppButton,
  Select,
  SelectTrigger,
  SelectValue,
  AppSelectContent,
  AppSelectGroup,
  AppSelectItem,
  AppSelectSeparator,
  DECLINE_TO_DISCLOSE_LABEL,
  MAX_YEAR_OPTION_AGE,
  MIN_YEAR_OPTION_AGE,
  centralControlApi,
  groupProfilesByAccountId,
  pickPaletteColorForName,
  getIpcErrorMessage,
  Spinner,
  getGeocoderLabel,
  buildGoogleMapsUrl,
  formatNumber,
  popupSpringTransition,
  de as zs,
  AppTooltip,
  AppTooltipTrigger,
  AppTooltipContent,
  EmptyState,
  getLiteShortcutIds,
  IS_MAC,
  formatShortcutParts,
  getShortcutDefinition,
  formatShortcutCompact,
  getDefaultShortcutKeys,
  MAX_SHORTCUT_BINDINGS,
  getShortcutKeys,
  getReservedShortcutReason,
  findConflictingShortcuts,
  getShortcutFromKeyboardEvent,
  getAppBranding,
  describeUpdateStatus,
  getDownloadProgress,
  Mascot,
  UpdateDownloadProgressBar,
  dL as pn,
  animateSlideIn,
  useShortcutLabel,
  DialogTitle,
  PLATFORM_NAME,
  AddAccountPanel,
  getAccountAccessLevel,
  accessLevelDescriptions,
  accessLevelOrder,
  accessLevelLabels,
  ReconnectAccountControl,
  keepMailDayOptions,
  DEFAULT_TEXT_SCALE_PERCENT,
  MIN_TEXT_SCALE_PERCENT,
  MAX_TEXT_SCALE_PERCENT,
  textScalePercentOptions,
  BACKGROUND_BEHAVIOR_LABEL,
} from "../main.jsx";
import { AiProviderSettings } from "./AiProviderSettings.jsx";
import { AiUsagePanel } from "./AiUsagePanel.jsx";
import { SignInAppsPanel } from "./SignInAppsPanel.jsx";
import {
  DEFAULT_CALENDAR_COLOR,
  HUE_WHEEL_GRADIENT,
  ColorDot as Gn2,
  AvatarColorPicker,
  describeCalendarColorState,
  ColorLevelPausedNotice,
  CalendarColorMenuSection,
  AddTimeZoneSelect,
  CalendarTimeZoneSelect,
  HolidaySwatch,
  getEventVerticalPosition,
  AvatarColorCustomButton,
} from "./CalendarTimeZonePicker.jsx";
import { WeatherBadge } from "./ProfileWeatherCard.jsx";
import { AnimatedHeight } from "./animated-height.jsx";
import { getEventColorStyle, EVENT_BAR_CLASS, toneClassNames, groupAccountsByProfile } from "./event-colors.jsx";
import { Switch } from "./switch.jsx";
const Dialog = DialogPrimitive.Dialog;
const DialogPortal = DialogPrimitive.DialogPortal;
const DialogOverlay = DialogPrimitive.DialogOverlay;
const DialogContent = DialogPrimitive.Content;
const calendarStyleIds = ["rounded", "rectangle"];
const PRIMARY_LINK_CLASS =
    "rounded text-primary hover:underline cursor-pointer disabled:cursor-default disabled:text-muted-foreground disabled:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  COLOR_SWATCH_BUTTON_CLASS =
    "pressable relative flex size-5 shrink-0 items-center justify-center rounded-full text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-popover",
  COLOR_PILL_BUTTON_CLASS =
    "pressable inline-flex max-w-[116px] shrink-0 items-center rounded-[min(7px,var(--cal-slot-radius))] px-2 py-1 text-[11px] font-semibold leading-none cursor-pointer transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  calendarColorLevelLabels = {
    "sub-calendar": "All levels",
    email: "By email",
    profile: "By profile",
  },
  calendarColorLevelOptions = calendarColorSources.map((t) => ({
    id: t,
    label: calendarColorLevelLabels[t],
  })),
  calendarColorLevelDescriptions = {
    "sub-calendar":
      "Sub-calendar colors override email colors, which override profile colors. Event highlights still stand out on top.",
    email: "Showing email colors over profile colors. Sub-calendar overrides are paused and kept for later.",
    profile: "Showing profile colors only. Email and sub-calendar overrides are paused and kept for later.",
  };
function ColorDot({ hex, className }) {
  const r = hex ? normalizeHexColor(hex) : null;
  return (
    <span
      aria-hidden="true"
      className={N("size-2.5 shrink-0 rounded-full", r && "cal-event-bar", className)}
      style={
        r
          ? getEventColorStyle(r)
          : {
              backgroundColor: DEFAULT_CALENDAR_COLOR,
            }
      }
    />
  );
}
function ColorSourceBadge({ resolved, badge, detail }) {
  return (
    <span
      title={detail}
      className={N(
        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold leading-tight",
        resolved.paused
          ? "bg-warning-soft text-warning-soft-foreground"
          : resolved.ownHex !== null
            ? "bg-accent text-accent-foreground"
            : "bg-secondary text-muted-foreground",
      )}
    >
      {badge}
    </span>
  );
}
function handleEscapeKeyDown(t) {
  const n = t.target;
  n instanceof Element &&
    (n.closest("[data-owns-escape]") ||
      (n.matches('[data-slot="popover-content"]') && n.querySelector("[data-owns-escape]"))) &&
    t.preventDefault();
}
function ProfileColorPicker({ profile }) {
  const setProfileColor = useAppStore((w) => w.setProfileColor),
    r = normalizeHexColor(profile.avatarHex) ?? profileColorPalette[0],
    p = ds(r),
    l = describeHexColor(r),
    c = getInitials(profile.name),
    [h, i] = React.useState(false),
    [v, x] = React.useState(false),
    [f, g] = React.useState(r),
    b = React.useRef(r),
    M = React.useRef(null),
    I = (w) => {
      (i(w), x(false), (b.current = r), g(r));
    },
    S = () => {
      if (v) {
        (g(b.current), x(false));
        return;
      }
      ((b.current = r), g(r), x(true));
    },
    j = () => {
      (g(b.current), x(false), requestAnimationFrame(() => M.current?.focus()));
    },
    D = () => {
      const w = normalizeHexColor(f) ?? r;
      (x(false), i(false), w !== r && setProfileColor(profile.id, w));
    };
  return (
    <AppPopover open={h} onOpenChange={I}>
      <AppPopoverTrigger asChild={true}>
        <button
          type="button"
          aria-label={`Change ${profile.name}’s color (${l})`}
          style={getEventColorStyle(r)}
          className={N(EVENT_BAR_CLASS, COLOR_PILL_BUTTON_CLASS)}
        >
          <span className="truncate">{l}</span>
        </button>
      </AppPopoverTrigger>
      <AppPopoverContent
        align="end"
        aria-label={`${profile.name}’s color`}
        onEscapeKeyDown={(w) => {
          v && (w.preventDefault(), j());
        }}
        onKeyDown={(w) => {
          w.key === "Escape" && w.stopPropagation();
        }}
        className="w-[272px] p-2.5"
      >
        <div className="flex flex-col gap-2.5 p-1">
          <div
            role="group"
            aria-label={`${profile.name}’s color`}
            className="flex items-center justify-between gap-0.5"
          >
            {profileColorPalette.map((w) => {
              const _ = r === w,
                U = describeHexColor(w);
              return (
                <button
                  key={w}
                  type="button"
                  aria-label={_ ? `${U} (${w}), picked` : `${U} (${w})`}
                  aria-pressed={_}
                  title={U}
                  onClick={() => {
                    (x(false), i(false), setProfileColor(profile.id, w));
                  }}
                  style={{
                    backgroundColor: w,
                  }}
                  className={COLOR_SWATCH_BUTTON_CLASS}
                >
                  {_ && <Check aria-hidden="true" className="size-3" strokeWidth={3.5} />}
                </button>
              );
            })}
            <button
              ref={M}
              type="button"
              aria-label={p ? `Custom color, ${describeHexColor(r)}, picked. Change it` : "Custom color…"}
              aria-expanded={v}
              title={p ? `Custom color: ${describeHexColor(r)}` : "Custom color…"}
              onClick={S}
              style={{
                backgroundImage: HUE_WHEEL_GRADIENT,
              }}
              className={N(COLOR_SWATCH_BUTTON_CLASS, v && "ring-2 ring-ring ring-offset-1 ring-offset-popover")}
            >
              {p && (
                <>
                  {<Gn2 color={r} />}
                  <Check aria-hidden="true" className="relative size-3" strokeWidth={3.5} />
                </>
              )}
            </button>
          </div>
          {v ? (
            <div className="flex flex-col gap-2.5 border-t border-border pt-2.5">
              {<AvatarColorPicker value={f} initials={c} onChange={g} onDone={D} />}
              <div className="flex items-center justify-end gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={j}
                  className="pressable rounded-md px-2 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={D}
                  className="pressable rounded-md bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground hover:opacity-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Apply
                </button>
              </div>
            </div>
          ) : (
            <p className="truncate text-[11px] text-muted-foreground">
              {l}
              {" · Shared with profile avatar"}
            </p>
          )}
        </div>
      </AppPopoverContent>
    </AppPopover>
  );
}
function CalendarColorPicker({ label, ariaTarget = `${label}’s color`, resolved, level, onPick }) {
  const [c, h] = React.useState(false),
    i = resolved.hex ? normalizeHexColor(resolved.hex) : null,
    v = i ? describeHexColor(i) : "Periwinkle",
    x = describeCalendarColorState(resolved, level),
    f = resolved.inheritedHex ?? DEFAULT_CALENDAR_COLOR,
    g = resolved.ownHex ?? i ?? DEFAULT_CALENDAR_COLOR;
  return (
    <AppPopover open={c} onOpenChange={h}>
      <AppPopoverTrigger asChild={true}>
        <button
          type="button"
          aria-label={`Change ${ariaTarget} (${v})`}
          style={i ? getEventColorStyle(i) : undefined}
          className={N(i ? EVENT_BAR_CLASS : toneClassNames.lavender, COLOR_PILL_BUTTON_CLASS)}
        >
          <span className="truncate">{v}</span>
        </button>
      </AppPopoverTrigger>
      <AppPopoverContent
        align="end"
        aria-label={`${label}’s color`}
        onEscapeKeyDown={handleEscapeKeyDown}
        onKeyDown={(b) => {
          b.key === "Escape" && b.stopPropagation();
        }}
        className="w-[272px] p-2.5"
      >
        {resolved.paused && <ColorLevelPausedNotice level={level} className="mb-2" />}
        {
          <CalendarColorMenuSection
            ownHex={resolved.ownHex}
            inheritedColor={f}
            inheritLabel={x.inheritLabel}
            valueForPicker={g}
            pickerLabel={label}
            onPick={onPick}
            onDone={() => h(false)}
          />
        }
      </AppPopoverContent>
    </AppPopover>
  );
}
function SubCalendarColorRow({ account, calendar, profiles, level }) {
  const setSubCalendarColor = useAppStore((i) => i.setSubCalendarColor),
    c = resolveSubCalendarColor(account, calendar.id, profiles, level),
    h = describeCalendarColorState(c, level);
  return (
    <li className="flex items-center justify-between gap-3 py-0.5">
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        {<ColorDot hex={c.hex} className="size-2" />}
        <span translate="no" title={calendar.name} className="min-w-0 truncate text-[11px] font-medium text-foreground">
          {calendar.name}
        </span>
        {calendar.isPrimary && (
          <span className="shrink-0 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-semibold leading-none text-muted-foreground">
            Primary
          </span>
        )}
        {!calendar.canEdit && (
          <span title="Read-only calendar" className="inline-flex shrink-0 text-muted-foreground">
            {<Lock role="img" aria-label="Read-only calendar" className="size-3" />}
          </span>
        )}
        {<ColorSourceBadge resolved={c} badge={h.badge} detail={h.detail} />}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {c.ownHex !== null && (
          <button
            type="button"
            aria-label={`Reset ${calendar.name}’s color for ${account.email}`}
            onClick={() => {
              setSubCalendarColor(account.id, calendar.id, null);
            }}
            className={N(PRIMARY_LINK_CLASS, "shrink-0 text-[11px] font-semibold")}
          >
            Reset
          </button>
        )}
        {
          <CalendarColorPicker
            label={calendar.name}
            ariaTarget={`${calendar.name}’s color for ${account.email}`}
            resolved={c}
            level={level}
            onPick={(i) => {
              setSubCalendarColor(account.id, calendar.id, i);
            }}
          />
        }
      </div>
    </li>
  );
}
function AccountColorRow({ account, profiles, level }) {
  const setAccountCalendarColor = useAppStore((i) => i.setAccountCalendarColor),
    l = resolveAccountColor(account, profiles, level),
    c = describeCalendarColorState(l, level),
    h = hasMultipleCalendars(account);
  return (
    <li className="flex flex-col px-3.5 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {<ColorDot hex={l.hex} />}
          <span translate="no" title={account.email} className="min-w-0 truncate text-xs font-medium text-foreground">
            {account.email}
          </span>
          {<ColorSourceBadge resolved={l} badge={c.badge} detail={c.detail} />}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {l.ownHex !== null && (
            <button
              type="button"
              aria-label={`Reset ${account.email}’s color`}
              onClick={() => {
                setAccountCalendarColor(account.id, null);
              }}
              className={N(PRIMARY_LINK_CLASS, "shrink-0 text-[11px] font-semibold")}
            >
              Reset
            </button>
          )}
          {
            <CalendarColorPicker
              label={account.email}
              resolved={l}
              level={level}
              onPick={(i) => {
                setAccountCalendarColor(account.id, i);
              }}
            />
          }
        </div>
      </div>
      {h && (
        <ul className="mt-2 ml-4 flex flex-col gap-1.5 border-l border-border pl-3">
          {(account.calendars ?? []).map((i) => (
            <SubCalendarColorRow key={i.id} account={account} calendar={i} profiles={profiles} level={level} />
          ))}
        </ul>
      )}
    </li>
  );
}
function ProfileColorGroup({ group, profiles, level }) {
  const resetCalendarColors = useAppStore((i) => i.resetCalendarColors),
    l = countCustomCalendarColors(group.accounts),
    c = group.profile,
    h = c ? (normalizeHexColor(c.avatarHex) ?? profileColorPalette[0]) : null;
  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-secondary/25 px-3.5 py-2.5">
        {c && h ? (
          <>
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <span
                aria-hidden="true"
                style={{
                  backgroundColor: h,
                }}
                className="flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
              >
                <span translate="no">{getInitials(c.name)}</span>
              </span>
              <span translate="no" title={c.name} className="min-w-0 truncate text-xs font-semibold text-foreground">
                {c.name}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              {l > 0 && (
                <button
                  type="button"
                  aria-label={`Reset custom colors for ${c.name}`}
                  onClick={() => {
                    resetCalendarColors({
                      kind: "profile",
                      profileId: c.id,
                    });
                  }}
                  className={N(PRIMARY_LINK_CLASS, "shrink-0 text-[11px] font-semibold")}
                >
                  Reset overrides
                </button>
              )}
              <ProfileColorPicker profile={c} />
            </div>
          </>
        ) : (
          <>
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary"
              >
                <span
                  className="size-2.5 rounded-full"
                  style={{
                    backgroundColor: DEFAULT_CALENDAR_COLOR,
                  }}
                />
              </span>
              <div className="flex min-w-0 items-baseline gap-2">
                <span className="truncate text-xs font-semibold text-foreground">No profile</span>
                <span className="shrink-0 text-[11px] text-muted-foreground">Default Periwinkle</span>
              </div>
            </div>
            {l > 0 && (
              <button
                type="button"
                aria-label="Reset custom colors for ungrouped accounts"
                onClick={() => {
                  resetCalendarColors({
                    kind: "no-profile",
                  });
                }}
                className={N(PRIMARY_LINK_CLASS, "shrink-0 text-[11px] font-semibold")}
              >
                Reset overrides
              </button>
            )}
          </>
        )}
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {group.accounts.map((i) => (
          <AccountColorRow key={i.id} account={i} profiles={profiles} level={level} />
        ))}
      </ul>
    </div>
  );
}
function CalendarColorsSection() {
  const accounts = useAppStore((i) => i.accounts),
    profiles = useAppStore((i) => i.profiles),
    calendarColorLevel = useAppStore((i) => i.settings.calendarColorLevel),
    setCalendarColorLevel = useAppStore((i) => i.setCalendarColorLevel),
    resetCalendarColors = useAppStore((i) => i.resetCalendarColors),
    c = React.useMemo(() => groupAccountsByProfile(accounts, profiles), [accounts, profiles]),
    h = React.useMemo(() => countCustomCalendarColors(accounts), [accounts]);
  return (
    <section aria-labelledby="calendar-colors-heading" className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 id="calendar-colors-heading" className="text-xs font-semibold text-foreground">
            Calendar colors
          </h3>
          <p className="text-[11px] text-muted-foreground">{calendarColorLevelDescriptions[calendarColorLevel]}</p>
        </div>
        <div
          role="group"
          aria-label="Calendar color level"
          className="relative inline-flex h-7 shrink-0 items-center rounded-full border border-border bg-secondary/55 p-0.5 text-[11px]"
        >
          {<ActiveIndicator axis="x" activeKey={calendarColorLevel} className="raised-pill rounded-full" />}
          {calendarColorLevelOptions.map((i) => {
            const v = i.id === calendarColorLevel;
            return (
              <button
                key={i.id}
                type="button"
                aria-pressed={v}
                data-tab-active={v ? "" : undefined}
                onClick={() => reportSettingSaveError(setCalendarColorLevel(i.id))}
                className={N(
                  "pressable relative h-6 rounded-full px-2.5 font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  v ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {i.label}
              </button>
            );
          })}
        </div>
      </div>
      {accounts.length === 0 ? (
        <div className="rounded-xl border border-border bg-secondary/25 px-3.5 py-3 text-[11px] text-muted-foreground">
          Connect a mail account to customize calendar colors.
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {c.map((i) => (
              <ProfileColorGroup key={i.id} group={i} profiles={profiles} level={calendarColorLevel} />
            ))}
          </div>
          <div className="flex items-center justify-between gap-4 px-0.5 text-[11px] text-muted-foreground">
            <span className="tabular-nums">
              {h === 0
                ? "All calendars follow their profile or default color."
                : `${h} custom email/sub-calendar ${h === 1 ? "color" : "colors"}`}
            </span>
            <button
              type="button"
              disabled={h === 0}
              onClick={() => {
                resetCalendarColors({
                  kind: "all",
                });
              }}
              className={N(PRIMARY_LINK_CLASS, "inline-flex shrink-0 items-center gap-1 font-semibold")}
            >
              {<RotateCcw aria-hidden="true" className="size-3" />}
              <span>Reset all overrides</span>
            </button>
          </div>
        </>
      )}
    </section>
  );
}
const TEXT_LINK_BUTTON_CLASS =
    "rounded text-primary hover:underline cursor-pointer disabled:cursor-default disabled:text-muted-foreground disabled:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  holidayKindDescriptions = {
    public: "Most offices and businesses close.",
    bank: "Banks and many offices close.",
    school: "Schools close.",
    authorities: "Government offices close.",
    optional: "Many people take the day off.",
    observance: "Marked, but a working day.",
  },
  timeZoneModeOptions = [
    {
      id: "single",
      label: "Single",
    },
    {
      id: "multiple",
      label: "Multiple",
    },
  ];
function dedupeTimeZones(t, n) {
  const r = [t],
    p = [normalizeOtherTimeZone(t) ?? getLocalTimeZone()];
  for (const l of n) {
    const c = resolveTimeZone(l);
    p.includes(c) || (p.push(c), r.push(l));
  }
  return r;
}
function TimeZoneRow({ setting, main, at }) {
  const setCalendarTimeZone = useAppStore((i) => i.setCalendarTimeZone),
    removeCalendarZone = useAppStore((i) => i.removeCalendarZone),
    c = main ? (normalizeOtherTimeZone(setting) ?? getLocalTimeZone()) : resolveTimeZone(setting),
    h = formatTimeZonePickerLabel(setting);
  return (
    <li className="flex items-center gap-3 rounded-lg px-2.5 py-2">
      <span
        aria-hidden="true"
        className={N(
          "flex size-3.5 shrink-0 items-center justify-center rounded-full border",
          main ? "border-primary bg-primary" : "border-muted-foreground/45",
        )}
      >
        {main && <span className="size-1.5 rounded-full bg-primary-foreground" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-foreground">{h}</p>
        <p className="text-[11px] text-muted-foreground tabular-nums">
          {getTimeZoneAbbreviation(c, at)}
          {" · "}
          {formatUtcOffset(c, at)}
          {" · "}
          {formatMinutesAsTime(getMinutesOfDayInTimeZone(at, c))}
        </p>
      </div>
      {main ? (
        <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-primary">Main</span>
      ) : (
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => reportSettingSaveError(setCalendarTimeZone(setting))}
            className={N(TEXT_LINK_BUTTON_CLASS, "text-[11px] font-semibold")}
          >
            Make Main
          </button>
          <button
            type="button"
            aria-label={`Remove ${h}`}
            title="Remove"
            onClick={() => reportSettingSaveError(removeCalendarZone(setting))}
            className="pressable flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {<Lt2 aria-hidden="true" className="size-3.5" />}
          </button>
        </div>
      )}
    </li>
  );
}
function TimeZonesSection() {
  const calendarTimeZone = useAppStore((i) => i.settings.calendarTimeZone),
    calendarOtherZones = useAppStore((i) => i.settings.calendarOtherZones),
    calendarMultiZone = useAppStore((i) => i.settings.calendarMultiZone),
    setCalendarMultiZone = useAppStore((i) => i.setCalendarMultiZone),
    l = useCurrentMinute(),
    c = dedupeTimeZones(calendarTimeZone, calendarOtherZones),
    h = calendarMultiZone ? "multiple" : "single";
  return (
    <section aria-labelledby="time-zones-heading" className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 id="time-zones-heading" className="text-xs font-semibold text-foreground">
            Time zones
          </h3>
          <p className="text-[11px] text-muted-foreground">
            The calendar, event alerts and +ai show times in the main time zone.
          </p>
        </div>
        <div
          role="group"
          aria-label="Time zones in the calendar"
          className="relative inline-flex h-7 shrink-0 items-center rounded-full border border-border bg-secondary/55 p-0.5 text-[11px]"
        >
          {<ActiveIndicator axis="x" activeKey={h} className="raised-pill rounded-full" />}
          {timeZoneModeOptions.map((i) => {
            const v = i.id === h;
            return (
              <button
                key={i.id}
                type="button"
                aria-pressed={v}
                data-tab-active={v ? "" : undefined}
                onClick={() => reportSettingSaveError(setCalendarMultiZone(i.id === "multiple"))}
                className={N(
                  "pressable relative h-6 rounded-full px-2.5 font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  v ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {i.label}
              </button>
            );
          })}
        </div>
      </div>
      {calendarMultiZone ? (
        <div className="flex flex-col gap-1.5">
          <div className="rounded-xl border border-border p-1">
            <ul aria-label="Time zones shown">
              {c.map((i, v) => (
                <TimeZoneRow key={i || "this-pc"} setting={i} main={v === 0} at={l} />
              ))}
            </ul>
            {
              <AddTimeZoneSelect
                label="Add time zone"
                variant="ghost"
                className="h-auto w-full justify-start gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-primary hover:bg-secondary hover:text-primary"
              >
                <Plus aria-hidden="true" className="size-3.5" />
                <span className="flex-1 text-left">Add time zone</span>
                <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                  {c.length}
                  {" of "}
                  {MAX_CALENDAR_TIME_ZONES}
                </span>
              </AddTimeZoneSelect>
            }
          </div>
          <p className="text-[11px] text-muted-foreground">
            Day and week show the hours in each, side by side, with the main one nearest the days. Click a zone’s name
            above the hours to make it the main one.
          </p>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-secondary/25 p-3.5">
          <div>
            <p className="text-xs font-semibold text-foreground">Main time zone</p>
            <p className="text-[11px] text-muted-foreground">Day and week show their hours in it.</p>
          </div>
          {<CalendarTimeZoneSelect />}
        </div>
      )}
    </section>
  );
}
function CalendarSettingsPanel() {
  const holidayCountries = useAppStore((x) => x.settings.holidayCountries),
    holidayKinds = useAppStore((x) => x.settings.holidayKinds),
    setHolidayCountries = useAppStore((x) => x.setHolidayCountries),
    setHolidayKinds = useAppStore((x) => x.setHolidayKinds),
    l = new Set(holidayCountries),
    c = europeanCountries.filter((x) => l.has(x.code)).length,
    h = (x, f) =>
      reportSettingSaveError(
        setHolidayCountries(f ? [...holidayCountries, x] : holidayCountries.filter((g) => g !== x)),
      ),
    i = (x, f) =>
      reportSettingSaveError(setHolidayKinds(f ? [...holidayKinds, x] : holidayKinds.filter((g) => g !== x))),
    v = (x) =>
      reportSettingSaveError(
        setHolidayCountries(
          x
            ? [...holidayCountries, ...europeanCountries.map((f) => f.code)]
            : holidayCountries.filter((f) => f === unitedStatesCountry.code),
        ),
      );
  return (
    <div className="flex flex-col gap-5">
      {<TimeZonesSection />}
      <CalendarColorsSection />
      <section aria-labelledby="holidays-heading" className="flex flex-col gap-3">
        <div>
          <h3 id="holidays-heading" className="text-xs font-semibold text-foreground">
            Holidays
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Holidays show at the top of each day in the calendar, bolder the more they close. Click one to read what it
            is, written by your AI.
          </p>
        </div>
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-secondary/25 p-3.5">
          <div>
            <p className="text-xs font-semibold text-foreground">{unitedStatesCountry.name}</p>
            <p className="text-[11px] text-muted-foreground">
              Federal holidays on the weekday they’re taken off, and days like Mother’s Day.
            </p>
          </div>
          {
            <Switch
              checked={l.has(unitedStatesCountry.code)}
              onCheckedChange={(x) => h(unitedStatesCountry.code, x)}
              aria-label="Show United States holidays"
            />
          }
        </div>
        <div className="flex flex-col gap-3 rounded-xl border border-border p-3.5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-foreground">European Union</p>
              <p className="text-[11px] text-muted-foreground">
                {"Each country has its own holidays; choose the ones you work with."}{" "}
                <span className="tabular-nums">
                  {c}
                  {" of "}
                  {europeanCountries.length}
                  {" chosen."}
                </span>
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3 text-[11px] font-semibold">
              <button
                type="button"
                disabled={c === europeanCountries.length}
                onClick={() => v(true)}
                className={TEXT_LINK_BUTTON_CLASS}
              >
                Select all
              </button>
              <button type="button" disabled={c === 0} onClick={() => v(false)} className={TEXT_LINK_BUTTON_CLASS}>
                Clear
              </button>
            </div>
          </div>
          <div role="group" aria-label="EU countries" className="grid grid-cols-3 gap-0.5">
            {europeanCountries.map((x) => {
              const f = l.has(x.code);
              return (
                <button
                  key={x.code}
                  type="button"
                  role="checkbox"
                  aria-checked={f}
                  onClick={() => h(x.code, !f)}
                  className="group/check flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <CheckboxMark checked={f} size="sm" />
                  <span className={f ? "text-foreground" : "text-muted-foreground"}>{x.name}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col rounded-xl border border-border">
          <div className="px-3.5 pt-3.5 pb-1.5">
            <p className="text-xs font-semibold text-foreground">Kinds of holiday</p>
            <p className="text-[11px] text-muted-foreground">Choose which days show in the calendar.</p>
          </div>
          <ul className="flex flex-col divide-y divide-border">
            {holidayKindOrder.map((x) => (
              <li key={x} className="flex items-center gap-3 px-3.5 py-2.5">
                <HolidaySwatch kind={x} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-foreground">{holidayKindPluralLabels[x]}</p>
                  <p className="text-[11px] text-muted-foreground">{holidayKindDescriptions[x]}</p>
                </div>
                {
                  <Switch
                    checked={holidayKinds.includes(x)}
                    onCheckedChange={(f) => i(x, f)}
                    aria-label={`Show ${holidayKindPluralLabels[x].toLowerCase()}`}
                  />
                }
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Dates come from Nager.Date, a free holiday service, and from date-holidays (CC BY-SA 4.0), and are kept on
          this PC.
        </p>
      </section>
    </div>
  );
}
const calendarStyleInfo = {
    rounded: {
      name: "Rounded",
      description: "Soft rounded corners with breathing room between time slots.",
    },
    rectangle: {
      name: "Rectangle",
      description: "Crisp rectangular time slots aligned cleanly to the hour grid.",
    },
  },
  previewHours = [9, 10, 11],
  PREVIEW_HOUR_HEIGHT_PX = 32;
function CalendarStylePreview({ style }) {
  const n = getEventVerticalPosition(0, 60, PREVIEW_HOUR_HEIGHT_PX, style),
    r = getEventVerticalPosition(60, 120, PREVIEW_HOUR_HEIGHT_PX, style),
    p = getEventVerticalPosition(30, 90, PREVIEW_HOUR_HEIGHT_PX, style),
    l = getEventVerticalPosition(90, 150, PREVIEW_HOUR_HEIGHT_PX, style),
    c = style === "rectangle" ? "left-[1px] right-[1px]" : "left-[2px] right-[2px]";
  return (
    <div
      aria-hidden="true"
      data-calendar-style={style}
      className="grid h-24 grid-cols-[22px_1fr_1fr] overflow-hidden rounded-xl border border-border bg-card"
    >
      <div className="flex flex-col">
        {previewHours.map((h) => (
          <div
            key={h}
            style={{
              height: `${PREVIEW_HOUR_HEIGHT_PX}px`,
            }}
            className="pr-1.5 pt-0.5 text-right text-[8.5px] font-medium text-muted-foreground tabular-nums"
          >
            {h}
          </div>
        ))}
      </div>
      <div className="relative border-l border-border-faint bg-(--cal-today-col)">
        {previewHours.map((h) => (
          <div
            key={h}
            style={{
              height: `${PREVIEW_HOUR_HEIGHT_PX}px`,
            }}
            className="border-b border-border-faint last:border-b-0"
          />
        ))}
        <div
          style={{
            top: `${n.topPx}px`,
            height: `${n.heightPx}px`,
          }}
          className={N(
            "absolute flex flex-col justify-center gap-1 overflow-hidden rounded-(--cal-slot-radius) px-1.5",
            c,
            toneClassNames.lavender,
          )}
        >
          <span className="h-1 w-3/5 rounded-full bg-current/35" />
          <span className="h-1.5 w-4/5 rounded-full bg-current/70" />
        </div>
        <div
          style={{
            top: `${r.topPx}px`,
            height: `${r.heightPx}px`,
          }}
          className={N(
            "absolute flex flex-col justify-center gap-1 overflow-hidden rounded-(--cal-slot-radius) px-1.5",
            c,
            toneClassNames.mint,
          )}
        >
          <span className="h-1 w-1/2 rounded-full bg-current/35" />
          <span className="h-1.5 w-3/4 rounded-full bg-current/70" />
        </div>
        <div
          style={{
            top: `${(96 / 60) * PREVIEW_HOUR_HEIGHT_PX}px`,
          }}
          className="absolute inset-x-0 z-[1] flex -translate-y-1/2 items-center"
        >
          <span className="-ml-[3px] size-1.5 rounded-full bg-(--cal-now)" />
          <span className="h-px flex-1 bg-(--cal-now)" />
        </div>
      </div>
      <div className="relative border-l border-border-faint">
        {previewHours.map((h) => (
          <div
            key={h}
            style={{
              height: `${PREVIEW_HOUR_HEIGHT_PX}px`,
            }}
            className="border-b border-border-faint last:border-b-0"
          />
        ))}
        <div
          style={{
            top: `${p.topPx}px`,
            height: `${p.heightPx}px`,
          }}
          className={N(
            "absolute flex flex-col justify-center gap-1 overflow-hidden rounded-(--cal-slot-radius) px-1.5",
            c,
            toneClassNames.coral,
          )}
        >
          <span className="h-1 w-1/2 rounded-full bg-current/35" />
          <span className="h-1.5 w-3/4 rounded-full bg-current/70" />
        </div>
        <div
          style={{
            top: `${l.topPx}px`,
            height: `${l.heightPx}px`,
          }}
          className={N(
            "cal-availability absolute flex flex-col justify-center gap-1 overflow-hidden rounded-(--cal-slot-radius) px-1.5",
            c,
          )}
        >
          <span className="h-1 w-3/5 rounded-full bg-current/45" />
        </div>
      </div>
    </div>
  );
}
function CalendarStyleSection() {
  const calendarStyle = useAppStore((r) => r.settings.calendarStyle),
    saveAppSettings = useAppStore((r) => r.saveAppSettings);
  return (
    <section aria-labelledby="appearance-calendar-style" className="mt-2 flex flex-col gap-2.5">
      <div>
        <h3 id="appearance-calendar-style" className="text-xs font-semibold text-foreground">
          Calendar Style
        </h3>
        <p className="text-[11px] text-muted-foreground">Choose how time slots and events look on the calendar.</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {calendarStyleIds.map((r) => {
          const p = calendarStyleInfo[r],
            l = calendarStyle === r;
          return (
            <button
              key={r}
              type="button"
              aria-pressed={l}
              onClick={() => {
                l ||
                  reportSettingSaveError(
                    saveAppSettings({
                      calendarStyle: r,
                    }),
                  );
              }}
              className={N(
                "pressable flex flex-col gap-3 rounded-xl border bg-card p-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                l ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-muted-foreground/40",
              )}
            >
              <CalendarStylePreview style={r} />
              <span className="flex items-start justify-between gap-2 px-0.5">
                <span className="flex flex-col gap-0.5">
                  <span className="text-[13px] font-semibold text-foreground">{p.name}</span>
                  <span className="text-[11px] text-muted-foreground">{p.description}</span>
                </span>
                {l && (
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
const STEPPER_BUTTON_CLASS =
  "pressable flex size-7 items-center justify-center rounded-full text-foreground hover:bg-foreground/[0.07] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-35";
function NumberStepper({ labelledBy, value, min, max, step = 1, steps, said = String, fewer, more, onChange }) {
  const f = said(value),
    g = steps ? (steps.filter((M) => M < value).at(-1) ?? min) : value - step,
    b = steps ? (steps.find((M) => M > value) ?? max) : value + step;
  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-input bg-card/70 p-0.5"
    >
      <button
        type="button"
        aria-label={fewer}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, g))}
        className={STEPPER_BUTTON_CLASS}
      >
        {<Minus aria-hidden="true" className="size-3.5" />}
      </button>
      <span
        aria-live="polite"
        className={N("text-center text-[13px] font-bold tabular-nums text-foreground", f.length > 2 ? "w-14" : "w-6")}
      >
        {f}
      </span>
      <button
        type="button"
        aria-label={more}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, b))}
        className={STEPPER_BUTTON_CLASS}
      >
        {<Plus aria-hidden="true" className="size-3.5" />}
      </button>
    </div>
  );
}
`${getResumeTemplate("classic").family}`;
(`${getResumeTemplate("harvard").family}`,
  `${getResumeTemplate("awesome").accent}${getResumeTemplate("awesome").family}`,
  `${getResumeTemplate("modern").accent}${getResumeTemplate("modern").family}`,
  `${getResumeTemplate("clean").accent}${getResumeTemplate("clean").family}${getResumeTemplate("clean").family}`,
  `${getResumeTemplate("technical").family}`,
  `${getResumeTemplate("minimal").family}`,
  `${getResumeTemplate("executive").accent}${getResumeTemplate("executive").family}`);
new Map(cardColorOptions.map((t) => [t.id, t]));
cardColorOptions.find((t) => t.hue === null) ?? cardColorOptions[0];
cardColorOptions.filter((t) => t.hue !== null);
const MAIN_ACCOUNT_VALUE = "main-account";
function AccountAvatar({ account, large = false }) {
  return (
    <span
      aria-hidden="true"
      style={{
        backgroundColor: account.avatarHex,
      }}
      className={N(
        "flex shrink-0 items-center justify-center rounded-full font-bold text-white",
        large ? "size-10 text-sm" : "size-6 text-[10px]",
      )}
    >
      {account.initial}
    </span>
  );
}
function MainAccountSection() {
  const accounts = useAppStore((b) => b.accounts),
    settings = useAppStore((b) => b.settings),
    setMainAccount = useAppStore((b) => b.setMainAccount),
    signOutAllAccounts = useAppStore((b) => b.signOutAllAccounts),
    saveAppSettings = useAppStore((b) => b.saveAppSettings),
    [c, h] = React.useState(false),
    [i, v] = React.useState(false),
    x = accounts.filter(Rt),
    f = resolveMainMailAccount(accounts, settings.mainAccountId);
  if (!f) return null;
  const g = x.filter((b) => b.id !== f.id);
  return (
    <section
      aria-labelledby="main-account-heading"
      className="flex flex-col gap-3 rounded-xl border border-border bg-secondary/20 p-4"
    >
      <div className="flex items-center gap-3">
        {<AccountAvatar account={f} large={true} />}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 id="main-account-heading" className="truncate text-sm font-semibold text-foreground">
              {f.displayName}
            </h3>
            <span className="inline-flex h-[18px] shrink-0 items-center rounded-md bg-accent px-1.5 text-[11px] font-semibold text-accent-foreground">
              Main account
            </span>
          </div>
          <p translate="no" className="truncate text-[11px] text-muted-foreground">
            {f.email}
          </p>
        </div>
        {g.length > 0 && (
          <AppButton size="sm" variant="outline" aria-expanded={c} onClick={() => h((b) => !b)}>
            Change
          </AppButton>
        )}
      </div>
      <p className="text-[11px] text-muted-foreground">
        Your main account is your profile picture in the sidebar. If you remove it, your next oldest account takes its
        place.
      </p>
      {c && (
        <div
          role="group"
          aria-label="Choose a new main account"
          className="flex flex-col gap-0.5 rounded-lg border border-border bg-card p-1.5"
        >
          {g.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                (h(false), setMainAccount(b.id));
              }}
              className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-xs text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              {<AccountAvatar account={b} />}
              <span translate="no" className="min-w-0 flex-1 truncate">
                {b.email}
              </span>
              <span className="text-[11px] text-muted-foreground">Make main</span>
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex items-center gap-2 text-[11px] font-medium text-foreground">
          <label htmlFor="default-from-account">Send new emails from</label>
          {
            <Select
              value={settings.defaultFromAccountId || MAIN_ACCOUNT_VALUE}
              onValueChange={(b) =>
                reportSettingSaveError(
                  saveAppSettings({
                    defaultFromAccountId: b === MAIN_ACCOUNT_VALUE ? "" : b,
                  }),
                )
              }
            >
              <SelectTrigger id="default-from-account" size="sm" className="max-w-56">
                <SelectValue />
              </SelectTrigger>
              <AppSelectContent>
                {
                  <AppSelectGroup>
                    <AppSelectItem value={MAIN_ACCOUNT_VALUE}>Main account</AppSelectItem>
                    <AppSelectItem value="last-used">Last account used</AppSelectItem>
                  </AppSelectGroup>
                }
                {x.length > 0 ? (
                  <>
                    {<AppSelectSeparator />}
                    {
                      <AppSelectGroup>
                        {x.map((b) => (
                          <AppSelectItem key={b.id} value={b.id}>
                            {b.email}
                          </AppSelectItem>
                        ))}
                      </AppSelectGroup>
                    }
                  </>
                ) : null}
              </AppSelectContent>
            </Select>
          }
        </div>
        {i ? (
          <div className="flex items-center gap-1.5">
            {
              <AppButton size="sm" variant="ghost" onClick={() => v(false)}>
                Cancel
              </AppButton>
            }
            {
              <AppButton
                size="sm"
                variant="destructive"
                onClick={() => {
                  (v(false), signOutAllAccounts());
                }}
              >
                {x.length === 1 ? "Sign out" : `Sign out of all ${x.length}`}
              </AppButton>
            }
          </div>
        ) : (
          <AppButton
            size="sm"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={() => v(true)}
          >
            Sign out of all accounts
          </AppButton>
        )}
      </div>
      {i && (
        <p role="status" className="text-[11px] text-muted-foreground">
          Every account and its downloaded mail will be removed from this PC. Nothing is deleted from the mail servers,
          and you can add the accounts again at any time.
        </p>
      )}
    </section>
  );
}
const FIELD_CLASS = "field h-9 w-full rounded-lg bg-card px-3 text-xs";
function createProfileId() {
  return `prf-${crypto.randomUUID()}`;
}
function createEmptyProfileDraft(t, n) {
  return {
    id: t,
    isNew: true,
    name: "",
    color: profileColorPalette[n % profileColorPalette.length],
    colorPicked: false,
    addressText: "",
    address: null,
    accountIds: [],
  };
}
function createProfileDraft(t, n) {
  return {
    id: t.id,
    isNew: false,
    name: t.name,
    color: t.avatarHex,
    colorPicked: true,
    addressText: t.address.formattedAddress,
    address: t.address,
    accountIds: t.accountIds.filter((r) => n.has(r)),
  };
}
function isProfileDraftChanged(t, n, r) {
  if (t.isNew || !n) return !!(t.name.trim() || t.addressText.trim() || t.accountIds.length);
  const p = createProfileDraft(n, r);
  return (
    t.name.trim() !== p.name ||
    t.color !== p.color ||
    t.addressText.trim() !== p.addressText ||
    t.address?.placeId !== p.address?.placeId ||
    t.accountIds.length !== p.accountIds.length ||
    t.accountIds.some((l) => !p.accountIds.includes(l))
  );
}
function toProfilePayload(t, n) {
  return {
    id: t.id,
    name: t.name.trim(),
    avatarHex: t.color,
    address: n,
    accountIds: t.accountIds,
  };
}
const shortMonthFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
});
Array.from(
  {
    length: 12,
  },
  (t, n) => shortMonthFormatter.format(new Date(2e3, n, 1)),
);
[
  DECLINE_TO_DISCLOSE_LABEL,
  ...Array.from(
    {
      length: MAX_YEAR_OPTION_AGE - MIN_YEAR_OPTION_AGE + 1,
    },
    (t, n) => ({
      id: String(MIN_YEAR_OPTION_AGE + n),
      label: String(MIN_YEAR_OPTION_AGE + n),
    }),
  ),
];
centralControlApi.pickExportFolder;
const providerLabels = {
  gmail: "Gmail",
  outlook: "Outlook",
  imap: "IMAP",
};
function ProfileEditorForm({
  draft,
  onDraftChange,
  changed,
  profiles,
  accounts,
  verifyAddress,
  onSave,
  onCancel,
  onMissingMapsKey,
  onOpenAccounts,
}) {
  const f = React.useId(),
    g = React.useRef(null),
    b = React.useRef({
      color: draft.color,
      colorPicked: draft.colorPicked,
    }),
    [M, I] = React.useState(false),
    [S, j] = React.useState(null),
    [D, w] = React.useState(null),
    [_, U] = React.useState([]),
    [$, te] = React.useState(false),
    [L, G] = React.useState(""),
    [Y, d] = React.useState(false),
    [k, E] = React.useState(null),
    R = React.useRef(draft.addressText),
    A = React.useRef(null);
  React.useLayoutEffect(() => {
    R.current = draft.addressText;
  });
  const B = React.useRef(true);
  (React.useEffect(
    () => (
      (B.current = true),
      () => {
        B.current = false;
      }
    ),
    [],
  ),
    React.useEffect(() => {
      const o = g.current;
      o &&
        (o.focus({
          preventScroll: true,
        }),
        o.setSelectionRange(o.value.length, o.value.length));
    }, []));
  const [W] = React.useState(() => {
      const o = new Set(draft.accountIds);
      return new Map(accounts.toSorted((y, T) => Number(o.has(T.id)) - Number(o.has(y.id))).map((y, T) => [y.id, T]));
    }),
    K = React.useMemo(
      () => accounts.toSorted((o, y) => (W.get(o.id) ?? accounts.length) - (W.get(y.id) ?? accounts.length)),
      [accounts, W],
    ),
    V = L.trim().toLowerCase(),
    X = V
      ? K.filter(
          (o) =>
            o.email.toLowerCase().includes(V) ||
            o.displayName.toLowerCase().includes(V) ||
            providerLabels[o.provider].toLowerCase().includes(V),
        )
      : K,
    Q = React.useMemo(() => groupProfilesByAccountId(profiles), [profiles]),
    ee = React.useMemo(() => new Set(draft.accountIds), [draft.accountIds]),
    J = accounts.filter((o) => !(Q.get(o.id) ?? []).some((y) => y.id !== draft.id)).map((o) => o.id),
    ne = J.some((o) => !ee.has(o)),
    xe = profiles.find((o) => o.id === draft.id)?.name,
    F = draft.addressText.trim(),
    fe = changed && !!draft.name.trim() && !!F && !Y,
    pe = (o) => {
      (onDraftChange((y) => ({
        ...y,
        name: o,
        color: y.colorPicked || !o.trim() ? y.color : pickPaletteColorForName(o.trim()),
      })),
        E(null));
    },
    ve = (o) => {
      (onDraftChange((y) => ({
        ...y,
        addressText: o,
        address: y.address && o.trim() === y.address.formattedAddress ? y.address : null,
      })),
        j(null),
        w(null),
        U([]),
        te(false),
        E(null));
    },
    re = (o) => {
      if (A.current?.query === o) return A.current.result;
      (I(true), j(null), w(null));
      const y = verifyAddress(o)
        .then(
          (T) => {
            if (R.current.trim() !== o) return null;
            if (!T.ok || T.candidates.length === 0)
              return (
                U([]),
                j(T.error ?? "That address couldn’t be verified. Check the street, city and ZIP code."),
                T.missingApiKey && onMissingMapsKey(),
                null
              );
            const [ae] = T.candidates;
            return (
              (R.current = ae.formattedAddress),
              onDraftChange((is) => ({
                ...is,
                address: ae,
                addressText: ae.formattedAddress,
              })),
              U(T.candidates.length > 1 ? T.candidates : []),
              w(T.warning ?? null),
              {
                address: ae,
                matchCount: T.candidates.length,
              }
            );
          },
          (T) => (
            R.current.trim() === o && j(getIpcErrorMessage(T, "Couldn’t reach the address service. Try again.")),
            null
          ),
        )
        .finally(() => {
          A.current?.result === y && ((A.current = null), I(false));
        });
      return (
        (A.current = {
          query: o,
          result: y,
        }),
        y
      );
    },
    s = (o) => {
      ((R.current = o.formattedAddress),
        onDraftChange((y) => ({
          ...y,
          address: o,
          addressText: o.formattedAddress,
        })),
        te(false));
    },
    C = (o) => {
      onDraftChange((y) => ({
        ...y,
        accountIds: y.accountIds.includes(o) ? y.accountIds.filter((T) => T !== o) : [...y.accountIds, o],
      }));
    },
    a = () => {
      onDraftChange((o) => ({
        ...o,
        accountIds: [...new Set([...o.accountIds, ...J])],
      }));
    },
    P = async () => {
      if (!fe) return;
      (d(true), E(null));
      const o = draft.id;
      try {
        let y = draft.address;
        if (!y) {
          const T = await re(F);
          if (!T || !B.current) return;
          if (T.matchCount > 1) {
            te(true);
            return;
          }
          y = T.address;
        }
        await onSave(o, y);
      } catch (y) {
        B.current && E(getIpcErrorMessage(y, "Couldn’t save the profile. Try again."));
      } finally {
        B.current && d(false);
      }
    },
    O = k ? (
      <span className="text-destructive">{k}</span>
    ) : $ ? (
      <span className="text-warning-soft-foreground">Several addresses match. Pick the right one, then save.</span>
    ) : draft.name.trim() ? (
      F ? (
        changed ? (
          <>
            {"Unsaved changes ·"}{" "}
            <kbd className="rounded border border-border bg-secondary px-1 font-sans text-[10px]">Ctrl</kbd>{" "}
            <kbd className="rounded border border-border bg-secondary px-1 font-sans text-[10px]">Enter</kbd>{" "}
            {"to save"}
          </>
        ) : (
          "No changes yet."
        )
      ) : (
        "Add a street address to save."
      )
    ) : (
      "Add a name to save."
    );
  return (
    <form
      data-profile-editor={true}
      data-owns-escape={true}
      aria-label={draft.isNew ? "New profile" : `Edit ${xe ?? "profile"}`}
      onSubmit={(o) => {
        (o.preventDefault(), P());
      }}
      onKeyDown={(o) => {
        o.nativeEvent.isComposing ||
          (o.key === "Escape"
            ? (o.preventDefault(), onCancel())
            : o.key === "Enter" && (o.ctrlKey || o.metaKey) && (o.preventDefault(), P()));
      }}
      className="flex flex-col"
    >
      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              aria-hidden="true"
              style={{
                backgroundColor: draft.color,
              }}
              className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white transition-colors duration-200"
            >
              <span translate="no">{getInitials(draft.name)}</span>
            </span>
            <div className="min-w-0">
              <h4 className="truncate text-[13px] font-semibold text-foreground">
                {draft.name.trim() || (draft.isNew ? "New profile" : "Untitled profile")}
              </h4>
              <p className="text-[11px] text-muted-foreground">
                {draft.isNew ? "Creating a profile" : "Editing profile"}
              </p>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1" role="group" aria-label="Profile color">
            {profileColorPalette.map((o) => (
              <button
                key={o}
                type="button"
                aria-label={`Color ${o}`}
                aria-pressed={draft.color.toUpperCase() === o}
                onClick={() =>
                  onDraftChange((y) => ({
                    ...y,
                    color: o,
                    colorPicked: true,
                  }))
                }
                style={{
                  backgroundColor: o,
                }}
                className={N(
                  "pressable size-4 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  draft.color.toUpperCase() === o
                    ? "ring-2 ring-foreground ring-offset-2 ring-offset-card"
                    : "opacity-70 hover:opacity-100",
                )}
              />
            ))}
            <AvatarColorCustomButton
              color={draft.color}
              initials={getInitials(draft.name)}
              onOpen={() => {
                b.current = {
                  color: draft.color,
                  colorPicked: draft.colorPicked,
                };
              }}
              onChange={(o) =>
                onDraftChange((y) => ({
                  ...y,
                  color: o,
                  colorPicked: true,
                }))
              }
              onCancel={() =>
                onDraftChange((o) => ({
                  ...o,
                  ...b.current,
                }))
              }
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${f}-name`} className="text-xs font-medium text-foreground">
            Name
          </label>
          <input
            ref={g}
            id={`${f}-name`}
            type="text"
            autoComplete="off"
            value={draft.name}
            onChange={(o) => pe(o.target.value)}
            placeholder="e.g. Jonah Lind"
            className={FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${f}-address`} className="text-xs font-medium text-foreground">
            Street address
          </label>
          <div className="relative">
            {
              <MapPin
                aria-hidden="true"
                className={N(
                  "pointer-events-none absolute inset-y-0 left-2.5 my-auto size-3.5 transition-colors",
                  draft.address ? "text-success" : "text-muted-foreground",
                )}
              />
            }
            <input
              id={`${f}-address`}
              type="text"
              autoComplete="off"
              value={draft.addressText}
              onChange={(o) => ve(o.target.value)}
              onBlur={() => {
                F && !draft.address && document.hasFocus() && re(F);
              }}
              onKeyDown={(o) => {
                o.key === "Enter" && !o.ctrlKey && !o.metaKey && !draft.address && (o.preventDefault(), F && re(F));
              }}
              placeholder="Street, city, state and ZIP code"
              aria-invalid={S ? true : undefined}
              aria-describedby={`${f}-address-status`}
              className={N(
                FIELD_CLASS,
                "pr-20 pl-8",
                draft.address && "border-success/45",
                S && "border-destructive/50",
              )}
            />
            <div className="absolute inset-y-0 right-1 flex items-center">
              {M ? (
                <Spinner size={14} className="mr-2" />
              ) : draft.address ? (
                <CheckCircle2 aria-hidden="true" className="mr-2 size-3.5 text-success" />
              ) : F ? (
                <button
                  type="button"
                  onMouseDown={(o) => o.preventDefault()}
                  onClick={() => {
                    re(F);
                  }}
                  className="pressable h-7 rounded-md px-2 text-[11px] font-semibold text-primary hover:bg-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Verify
                </button>
              ) : null}
            </div>
          </div>
          <div id={`${f}-address-status`} aria-live="polite" className="flex flex-col gap-1 text-[11px]">
            {S ? (
              <p role="alert" className="flex items-start gap-1.5 text-destructive">
                <AlertTriangle aria-hidden="true" className="mt-px size-3.5 shrink-0" />
                <span>{S}</span>
              </p>
            ) : M ? (
              <p className="text-muted-foreground">Checking the address…</p>
            ) : draft.address ? (
              <p className="flex flex-wrap items-center gap-x-1.5 text-muted-foreground">
                <span className="font-medium text-success">
                  {"Verified by "}
                  {getGeocoderLabel(draft.address.verifiedBy)}
                </span>
                <span aria-hidden="true">·</span>
                <a
                  href={buildGoogleMapsUrl(draft.address)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  View on map
                  <ExternalLink aria-hidden="true" className="size-3" />
                </a>
              </p>
            ) : F ? (
              <p className="text-muted-foreground">Checked when you leave this field, or press Enter.</p>
            ) : null}
            {D && !S && (
              <p className="flex items-start gap-1.5 text-warning-soft-foreground">
                <AlertTriangle aria-hidden="true" className="mt-px size-3.5 shrink-0 text-warning" />
                <span>{D}</span>
              </p>
            )}
          </div>
          {_.length > 1 && (
            <div
              role="radiogroup"
              aria-label="Matching addresses"
              className={N(
                "flex flex-col gap-0.5 rounded-lg border bg-secondary/30 p-1.5 transition-colors",
                $ ? "border-warning/60" : "border-border",
              )}
            >
              <span className="px-1.5 pt-0.5 pb-1 text-[11px] font-semibold text-muted-foreground">
                Several addresses match. Which one is it?
              </span>
              {_.map((o) => {
                const y = draft.address?.placeId === o.placeId;
                return (
                  <button
                    key={o.placeId}
                    type="button"
                    role="radio"
                    aria-checked={y}
                    onClick={() => s(o)}
                    className={N(
                      "flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      y ? "bg-accent font-semibold text-accent-foreground" : "text-foreground hover:bg-card",
                    )}
                  >
                    <span className="truncate">{o.formattedAddress}</span>
                    {y && <Check aria-hidden="true" className="size-3.5 shrink-0 text-primary" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-foreground">
              {"Mailboxes"}{" "}
              <span className="font-semibold text-primary tabular-nums">
                ({formatNumber(ee.size)}
                {" selected)"}
              </span>
            </span>
            <div className="flex items-center gap-3 text-[11px]">
              {ne && (
                <button
                  type="button"
                  onClick={a}
                  className="rounded font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Select unassigned
                </button>
              )}
              {ee.size > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onDraftChange((o) => ({
                      ...o,
                      accountIds: [],
                    }))
                  }
                  className="rounded font-medium text-muted-foreground hover:text-foreground hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          {accounts.length > 5 && (
            <div className="relative flex items-center">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
              />
              <input
                type="search"
                value={L}
                onChange={(o) => G(o.target.value)}
                onKeyDown={(o) => {
                  o.key === "Enter" && !o.ctrlKey && !o.metaKey
                    ? (o.preventDefault(), X.length === 1 && C(X[0].id))
                    : o.key === "Escape" && L && (o.preventDefault(), o.stopPropagation(), G(""));
                }}
                placeholder="Filter by name or email"
                aria-label="Filter mailboxes"
                className="field h-8 w-full rounded-lg bg-secondary/40 pr-3 pl-8 text-xs"
              />
            </div>
          )}
          {accounts.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
              {"No mailboxes connected yet."}{" "}
              <button
                type="button"
                onClick={onOpenAccounts}
                className="rounded font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Add one in Accounts
              </button>
            </p>
          ) : X.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
              No mailboxes match “{L.trim()}”.
            </p>
          ) : (
            <div
              role="group"
              aria-label="Mailboxes for this profile"
              className="grid max-h-52 grid-cols-1 gap-1 overflow-y-auto overscroll-contain rounded-lg border border-border bg-secondary/20 p-1.5 sm:grid-cols-2"
            >
              {X.map((o) => {
                const y = ee.has(o.id),
                  T = (Q.get(o.id) ?? []).filter((ae) => ae.id !== draft.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    role="checkbox"
                    aria-checked={y}
                    onClick={() => C(o.id)}
                    className={N(
                      "group/check flex min-w-0 items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      y
                        ? "bg-(--spark-row-checked) shadow-[inset_0_0_0_1px_var(--spark-row-checked-ring)]"
                        : "bg-card/70 hover:bg-card",
                    )}
                  >
                    <CheckboxMark checked={y} />
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundColor: o.avatarHex,
                      }}
                      className="flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                    >
                      <span translate="no">{o.initial}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-semibold text-foreground">{o.displayName}</span>
                        <span className="shrink-0 rounded bg-secondary px-1 py-px text-[10px] font-medium text-muted-foreground">
                          {providerLabels[o.provider]}
                        </span>
                      </span>
                      <span translate="no" className="block truncate text-[11px] text-muted-foreground">
                        {o.email}
                      </span>
                      {T.length > 0 && (
                        <span className="mt-0.5 block truncate text-[10px] font-medium text-primary">
                          {"In "}
                          {T.map((ae) => ae.name).join(", ")}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <div className="sticky -bottom-6 z-10 flex items-center justify-between gap-3 rounded-b-[11px] border-t border-border bg-card px-4 py-3">
        <p aria-live="polite" className="min-w-0 text-[11px] text-muted-foreground">
          {O}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          {
            <AppButton type="button" size="sm" variant="ghost" onClick={onCancel}>
              Cancel
            </AppButton>
          }
          {
            <AppButton type="submit" size="sm" disabled={!fe}>
              {Y ? (
                <>
                  {<Spinner size={14} tone="current" />}
                  <span>Saving…</span>
                </>
              ) : draft.isNew ? (
                "Create profile"
              ) : (
                "Save changes"
              )}
            </AppButton>
          }
        </div>
      </div>
    </form>
  );
}
const fadeTransition = {
    duration: 0.16,
    ease: [0.23, 1, 0.32, 1],
  },
  profileCardVariantClasses = {
    card: "border-border bg-secondary/20",
    editing: "border-primary/45 bg-card ring-4 ring-primary/8",
    add: "border-dashed border-border",
  };
let pendingProfileDraft = null;
function restorePendingProfileDraft(t) {
  const n = pendingProfileDraft;
  if (!n) return null;
  const r = t.some((p) => p.id === n.id);
  return n.isNew
    ? r
      ? {
          ...n,
          id: createProfileId(),
        }
      : n
    : r
      ? n
      : null;
}
function FadePresence({ children, ref }) {
  const r = useIsPresent();
  return (
    <m2.div
      ref={ref}
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
      }}
      exit={{
        opacity: 0,
      }}
      transition={fadeTransition}
      inert={!r}
    >
      {children}
    </m2.div>
  );
}
function ProfileCardTransition({ tone, view, reveal, children }) {
  const l = React.useRef(null),
    c = useIsPresent(),
    h = useReducedMotion();
  return (
    React.useEffect(() => {
      const i = l.current;
      if (!reveal || !i) return;
      const v = h ? "auto" : "smooth";
      i.scrollIntoView({
        block: "nearest",
        behavior: v,
      });
      const x = setTimeout(
        () =>
          i.scrollIntoView({
            block: "nearest",
            behavior: v,
          }),
        340,
      );
      return () => clearTimeout(x);
    }, [reveal, h]),
    (
      <m2.div
        initial={{
          opacity: 0,
          y: 6,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        exit={{
          opacity: 0,
          height: 0,
          paddingBottom: 0,
        }}
        transition={popupSpringTransition}
        className={N("pb-2.5", !c && "overflow-hidden")}
      >
        <div
          ref={l}
          className={N(
            "scroll-my-3 rounded-xl border transition-[border-color,background-color,box-shadow] duration-200 ease-out",
            profileCardVariantClasses[tone],
          )}
        >
          {
            <AnimatedHeight>
              <AnimatePresence mode="popLayout" initial={false}>
                {<FadePresence key={view}>{children}</FadePresence>}
              </AnimatePresence>
            </AnimatedHeight>
          }
        </div>
      </m2.div>
    )
  );
}
function ProfileCard({ profile, accountMap, onEdit, onDetails, onDelete, onJobSearch, onCopyAddress, onOpenAccount }) {
  const v = profile.accountIds.flatMap((f) => {
    const g = accountMap.get(f);
    return g ? [g] : [];
  });
  return (
    v.filter((f) => zs(profile, f.id)).length < v.length,
    (
      <article aria-label={profile.name} className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              aria-hidden="true"
              style={{
                backgroundColor: profile.avatarHex,
              }}
              className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
            >
              <span translate="no">{getInitials(profile.name)}</span>
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="truncate text-[13px] font-semibold text-foreground">{profile.name}</h4>
                <span className="inline-flex h-[18px] items-center rounded-md bg-secondary px-1.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                  {formatNumber(v.length)} {v.length === 1 ? "mail" : "mails"}
                </span>
                <WeatherBadge weather={profile.weather} />
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                {<MapPin aria-hidden="true" className="size-3.5 shrink-0 text-success" />}
                <span className="text-foreground/90">{profile.address.formattedAddress}</span>
                <AppTooltip>
                  <AppTooltipTrigger asChild={true}>
                    <button
                      type="button"
                      aria-label={`Copy address for ${profile.name}`}
                      onClick={onCopyAddress}
                      className="pressable inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Copy aria-hidden="true" className="size-3" />
                    </button>
                  </AppTooltipTrigger>
                  {<AppTooltipContent>Copy confirmed address</AppTooltipContent>}
                </AppTooltip>
                <AppTooltip>
                  <AppTooltipTrigger asChild={true}>
                    <a
                      href={buildGoogleMapsUrl(profile.address)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open ${profile.name} address in Google Maps`}
                      className="pressable inline-flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ExternalLink aria-hidden="true" className="size-3" />
                    </a>
                  </AppTooltipTrigger>
                  {<AppTooltipContent>Open in Google Maps</AppTooltipContent>}
                </AppTooltip>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {null}
            {
              <AppButton type="button" size="sm" variant="outline" onClick={onJobSearch}>
                <Briefcase aria-hidden="true" className="size-3.5 text-primary" />
                <span>Job search</span>
              </AppButton>
            }
            <AppTooltip>
              <AppTooltipTrigger asChild={true}>
                <button
                  type="button"
                  data-edit-profile={profile.id}
                  aria-label={`Edit ${profile.name}`}
                  onClick={onEdit}
                  className="pressable flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Pencil aria-hidden="true" className="size-3.5" />
                </button>
              </AppTooltipTrigger>
              {<AppTooltipContent>Edit profile</AppTooltipContent>}
            </AppTooltip>
            <AppTooltip>
              <AppTooltipTrigger asChild={true}>
                <button
                  type="button"
                  aria-label={`Delete ${profile.name}`}
                  onClick={onDelete}
                  className="pressable flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {<Trash aria-hidden="true" className="size-3.5" />}
                </button>
              </AppTooltipTrigger>
              {<AppTooltipContent>Delete profile</AppTooltipContent>}
            </AppTooltip>
          </div>
        </div>
        {null}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border-faint pt-2.5">
          {v.length === 0 ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Mail aria-hidden="true" className="size-3" />
              <span>No mailboxes linked yet.</span>
              <button
                type="button"
                onClick={onEdit}
                className="rounded font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Link mailboxes
              </button>
            </span>
          ) : (
            v.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onOpenAccount(f.id)}
                className="pressable inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-card py-0.5 pr-2.5 pl-1 text-[11px] font-medium text-foreground hover:border-primary/40 hover:bg-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: f.avatarHex,
                  }}
                  className="flex size-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                >
                  <span translate="no">{f.initial}</span>
                </span>
                <span translate="no" className="truncate">
                  {f.email}
                </span>
              </button>
            ))
          )}
        </div>
      </article>
    )
  );
}
function AddProfileButton({ empty, onAdd }) {
  return empty ? (
    <EmptyState
      title="No profiles yet"
      action={
        <AppButton size="sm" className="mt-1" data-add-profile={true} onClick={onAdd}>
          <Plus aria-hidden="true" className="size-3.5" />
          <span>Create profile</span>
        </AppButton>
      }
    >
      Create a profile for each job-search persona, with a verified address and the mailboxes it uses.
    </EmptyState>
  ) : (
    <button
      type="button"
      data-add-profile={true}
      onClick={onAdd}
      className="flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/40 hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      {<Plus aria-hidden="true" className="size-3.5" />}
      <span>Add profile</span>
    </button>
  );
}
function ProfilesSettingsPanel() {
  const profiles = useAppStore((a) => a.profiles),
    accounts = useAppStore((a) => a.accounts),
    settings = useAppStore((a) => a.settings),
    saveCandidateProfile = useAppStore((a) => a.saveCandidateProfile),
    deleteCandidateProfile = useAppStore((a) => a.deleteCandidateProfile),
    confirmProfileAddress = useAppStore((a) => a.confirmProfileAddress),
    saveAppSettings = useAppStore((a) => a.saveAppSettings),
    focusJobSearchProfile = useAppStore((a) => a.focusJobSearchProfile),
    setActiveAccount = useAppStore((a) => a.setActiveAccount),
    openSettings = useAppStore((a) => a.openSettings),
    closeSettings = useAppStore((a) => a.closeSettings),
    showUndoBanner = useAppStore((a) => a.showUndoBanner);
  useAppStore((a) => a.profileDetails);
  const openProfileDetails = useAppStore((a) => a.openProfileDetails);
  useAppStore((a) => a.closeProfileDetails);
  const M = React.useRef(null),
    [I, S] = React.useState(false),
    [j, D] = React.useState(""),
    [w, _] = React.useState(false),
    [U] = React.useState(() => {
      const a = restorePendingProfileDraft(profiles),
        P = a?.isNew ? a.id : createProfileId();
      return {
        nextNewId: P,
        draft: a ?? (profiles.length === 0 ? createEmptyProfileDraft(P, 0) : null),
      };
    }),
    [$, te] = React.useState(U.nextNewId),
    [L, G] = React.useState(U.draft),
    [Y, d] = React.useState(() =>
      U.draft
        ? {
            id: U.draft.id,
          }
        : null,
    ),
    k = React.useMemo(() => new Map(profiles.map((a) => [a.id, a])), [profiles]),
    E = React.useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]),
    R = React.useMemo(() => new Set(accounts.map((a) => a.id)), [accounts]),
    A = React.useMemo(() => groupProfilesByAccountId(profiles), [profiles]),
    B = accounts.filter((a) => !A.has(a.id)).length,
    W = L ? isProfileDraftChanged(L, k.get(L.id), R) : false,
    K = React.useRef({
      draft: L,
      changed: W,
      nextNewId: $,
    });
  React.useLayoutEffect(() => {
    ((K.current = {
      draft: L,
      changed: W,
      nextNewId: $,
    }),
      (pendingProfileDraft = L && W ? L : null));
  });
  const V = React.useRef(null);
  React.useLayoutEffect(() => {
    const a = V.current;
    a &&
      ((V.current = null),
      M.current?.querySelector(a)?.focus({
        preventScroll: true,
      }));
  });
  const X = React.useRef(false);
  React.useEffect(
    () => (
      (X.current = true),
      () => {
        X.current = false;
      }
    ),
    [],
  );
  const Q = () => !!document.activeElement?.closest("[data-profile-editor]"),
    ee = (a) => `[data-edit-profile="${CSS.escape(a)}"]`,
    J = (a) => {
      const { draft, changed } = K.current;
      (draft && changed && draft.id !== a.id && ne(draft),
        G(a),
        d({
          id: a.id,
        }));
    },
    ne = (a) => {
      const P = a.isNew ? a.name.trim() : (k.get(a.id)?.name ?? a.name.trim()),
        O = a.isNew
          ? P
            ? `Discarded new profile “${P}”`
            : "Discarded the new profile"
          : `Discarded changes to “${P}”`;
      showUndoBanner(O, () => {
        X.current
          ? a.isNew
            ? J({
                ...a,
                id: K.current.nextNewId,
              })
            : useAppStore.getState().profiles.some((o) => o.id === a.id) && J(a)
          : ((pendingProfileDraft = a), openSettings("profiles"));
      });
    },
    ue = (a) => {
      K.current.draft?.id === a.id
        ? d({
            id: a.id,
          })
        : J(createProfileDraft(a, R));
    },
    xe = () => {
      const a = K.current.draft;
      a?.isNew
        ? d({
            id: a.id,
          })
        : J(createEmptyProfileDraft($, profiles.length));
    },
    F = () => {
      const { draft, changed } = K.current;
      draft &&
        (changed && ne(draft),
        Q() && (V.current = draft.isNew ? "[data-add-profile]" : ee(draft.id)),
        G(null),
        d(null));
    },
    fe = async (a, P) => {
      const O = K.current.draft;
      !O ||
        O.id !== a ||
        (await saveCandidateProfile(toProfilePayload(O, P)),
        K.current.draft?.id === O.id &&
          (Q() && (V.current = ee(O.id)), O.isNew && te(createProfileId()), G(null), d(null)));
    },
    pe = async () => {
      _(true);
      try {
        (await saveAppSettings({
          googleMapsApiKey: j.trim(),
        }),
          D(""),
          S(false),
          showUndoBanner(
            j.trim() ? "Saved Google Maps API key in encrypted vault" : "Cleared saved Google Maps API key",
          ));
      } catch (a) {
        showUndoBanner(getIpcErrorMessage(a, "Couldn’t save the Google Maps API key"));
      } finally {
        _(false);
      }
    },
    ve = async () => {
      _(true);
      try {
        (await saveAppSettings({
          googleMapsApiKey: "",
        }),
          D(""),
          S(false),
          showUndoBanner("Removed Google Maps API key"));
      } catch (a) {
        showUndoBanner(getIpcErrorMessage(a, "Couldn’t remove the Google Maps API key"));
      } finally {
        _(false);
      }
    },
    re = async (a) => {
      try {
        (await navigator.clipboard.writeText(a.address.formattedAddress), showUndoBanner(`Copied ${a.name}’s address`));
      } catch {
        showUndoBanner("Couldn’t copy to clipboard");
      }
    },
    s = (a) => (
      <ProfileEditorForm
        draft={a}
        onDraftChange={(P) => G((O) => (O?.id === a.id ? P(O) : O))}
        changed={W}
        profiles={profiles}
        accounts={accounts}
        verifyAddress={confirmProfileAddress}
        onSave={fe}
        onCancel={F}
        onMissingMapsKey={() => S(true)}
        onOpenAccounts={() => openSettings("accounts")}
      />
    ),
    C = L?.isNew === true;
  return (
    <div ref={M} className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-secondary/20 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-semibold text-foreground">
                Candidate Profiles ({formatNumber(profiles.length)})
              </h3>
              {B > 0 && (
                <span className="inline-flex h-[18px] items-center rounded-md bg-secondary px-1.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                  {formatNumber(B)}
                  {" unassigned "}
                  {B === 1 ? "mail" : "mails"}
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              Each profile pairs a candidate name and verified postal address with one or more mailboxes for job-search
              tracking on Home.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => S((a) => !a)}
              className="pressable inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-[11px] font-medium text-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {<CheckCircle2 aria-hidden="true" className="size-3.5 text-success" />}
              <span>
                {settings.hasGoogleMapsApiKey
                  ? `Google Maps ${settings.googleMapsKeySource === "env" ? "(.env)" : "API"}`
                  : "Free verifier ready"}
              </span>
              <KeyRound aria-hidden="true" className="size-3 text-muted-foreground" />
            </button>
            {
              <AppButton size="sm" onClick={xe}>
                <Plus aria-hidden="true" className="size-3.5" />
                <span>New profile</span>
              </AppButton>
            }
          </div>
        </div>
        {I && (
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="google-maps-api-key" className="text-xs font-semibold text-foreground">
                Optional: Google Maps Platform API key
              </label>
              {settings.googleMapsKeySource === "vault" && (
                <button
                  type="button"
                  disabled={w}
                  onClick={() => {
                    ve();
                  }}
                  className="rounded text-[11px] font-medium text-destructive hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Remove saved key
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                id="google-maps-api-key"
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={j}
                onChange={(a) => D(a.target.value)}
                onKeyDown={(a) => {
                  a.key === "Enter" && j.trim() && (a.preventDefault(), pe());
                }}
                placeholder={
                  settings.hasGoogleMapsApiKey
                    ? "Paste a new key to replace the current one…"
                    : "Optional — leave empty to use built-in free verifier (AIzaSy…)"
                }
                className={FIELD_CLASS}
              />
              {
                <AppButton
                  size="sm"
                  disabled={!j.trim() || w}
                  onClick={() => {
                    pe();
                  }}
                >
                  Save key
                </AppButton>
              }
            </div>
            <p className="text-[11px] text-muted-foreground">
              {"Without a key, Blackhole Email confirms addresses for free via the"}{" "}
              <span className="font-medium text-foreground/85">US Census Geocoder</span>
              {" &"} <span className="font-medium text-foreground/85">OpenStreetMap</span>
              {" (no card required). Add a Google Maps key anytime to use Google Address Validation instead."}
            </p>
          </div>
        )}
      </div>
      <div className="-mb-2.5 flex flex-col">
        <AnimatePresence initial={false}>
          {profiles.map((a) => {
            const P = L?.id === a.id;
            return (
              <ProfileCardTransition
                key={a.id}
                tone={P ? "editing" : "card"}
                view={P ? "editor" : "card"}
                reveal={Y?.id === a.id ? Y : null}
              >
                {P && L ? (
                  s(L)
                ) : (
                  <ProfileCard
                    profile={a}
                    accountMap={E}
                    onEdit={() => ue(a)}
                    onDetails={(O) => openProfileDetails(a.id, O)}
                    onDelete={() => {
                      deleteCandidateProfile(a.id);
                    }}
                    onJobSearch={() => focusJobSearchProfile(a.id)}
                    onCopyAddress={() => {
                      re(a);
                    }}
                    onOpenAccount={(O) => {
                      (closeSettings(), setActiveAccount(O));
                    }}
                  />
                )}
              </ProfileCardTransition>
            );
          })}
          {!k.has($) && (
            <ProfileCardTransition
              key={$}
              tone={C ? "editing" : "add"}
              view={C ? "editor" : "add"}
              reveal={Y?.id === $ ? Y : null}
            >
              {C && L ? s(L) : <AddProfileButton empty={profiles.length === 0} onAdd={xe} />}
            </ProfileCardTransition>
          )}
        </AnimatePresence>
      </div>
      {null}
    </div>
  );
}
const shortcutIds = getLiteShortcutIds(),
  MODIFIER_LABEL = IS_MAC ? "Command or Option" : "Ctrl or Alt",
  shortcutSections = [
    {
      id: "go",
      title: "Go to",
      about: `With ${MODIFIER_LABEL}, these work wherever you are, as you type too; a key on its own works when you aren’t typing.`,
    },
    {
      id: "app",
      title: "App",
      about: `With ${MODIFIER_LABEL}, these work as you type too.`,
    },
    {
      id: "mail",
      title: "Mail",
      about: "For the conversation open, or every one ticked while you select.",
    },
    {
      id: "calendar",
      title: "Calendar",
      about: "For the event or the time the pointer is on.",
    },
    {
      id: "writing",
      title: "Writing",
      about: `While you write an email or an answer, so it takes ${MODIFIER_LABEL}.`,
    },
  ],
  fixedShortcuts = [
    {
      caps: ["Esc"],
      label: "Close, cancel or go back",
    },
    {
      caps: ["↑", "↓"],
      label: "Move through lists and menus",
    },
    {
      caps: formatShortcutParts("Ctrl A", IS_MAC),
      label: "Tick every conversation while selecting",
    },
    {
      caps: ["Space"],
      label: "Tick the conversation while selecting",
    },
    {
      caps: [IS_MAC ? "⌥" : "Ctrl", "Drag"],
      label: "Drop a copy of an event",
    },
  ],
  getShortcutLabel = (t) => getShortcutDefinition(t).label,
  formatShortcutKey = (t) => formatShortcutCompact(t, IS_MAC);
function localizeModifierNames(t) {
  return t
    .split(" ")
    .map((n) => (n === "Ctrl" && IS_MAC ? "Command" : n === "Alt" && IS_MAC ? "Option" : n))
    .join(" ");
}
function joinWithAnd(t) {
  return t.length <= 1 ? (t[0] ?? "") : `${t.slice(0, -1).join(", ")} and ${t.at(-1)}`;
}
function describeShortcutKeys(t, n) {
  return n.length > 0
    ? `${getShortcutLabel(t)}: ${n.map(formatShortcutKey).join(" or ")}`
    : `${getShortcutLabel(t)} has no shortcut now`;
}
function getReservedKeyMessage(t, n) {
  switch (t) {
    case "escape":
      return "Esc closes and cancels things, so it can’t be a shortcut.";
    case "tab":
      return "Tab moves between buttons and boxes, so it can’t be a shortcut.";
    case "press":
      return `${formatShortcutKey(n)} presses the button you’re on, so it can’t be a shortcut.`;
    case "arrows":
      return "↑ and ↓ move through lists, so they can’t be a shortcut.";
    case "text":
      return `${formatShortcutKey(n)} is for editing text, so it can’t be a shortcut here.`;
    case "typing":
      return `This one works as you type, so it needs ${MODIFIER_LABEL} with its key.`;
    case "system":
      return IS_MAC ? `${formatShortcutKey(n)} is macOS’s own.` : `${formatShortcutKey(n)} closes the window.`;
  }
}
function getHeldModifierKeys(t) {
  const n = [t.ctrlKey || t.metaKey ? "Ctrl" : "", t.altKey ? "Alt" : "", t.shiftKey ? "Shift" : ""].filter(Boolean);
  return n.length > 0 ? formatShortcutParts([...n, "…"].join(" "), IS_MAC) : [];
}
function matchesShortcutSearch(t, n, r) {
  if (r.length === 0) return true;
  const { hint } = getShortcutDefinition(t),
    l = [getShortcutLabel(t), hint ?? "", ...n, ...n.map(formatShortcutKey)].join(" ").toLowerCase();
  return r.every((c) => l.includes(c));
}
function KeyCaps({ caps }) {
  return caps.map((n, r) => (
    <kbd
      key={r}
      className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-border bg-surface-subtle px-1 font-sans text-[11px] leading-none font-semibold text-foreground/80 shadow-[0_1px_0_var(--border)]"
    >
      {n}
    </kbd>
  ));
}
const KEY_BUTTON_CLASS =
    "pressable inline-flex h-7 items-center gap-1 rounded-lg border px-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  KEY_BUTTON_IDLE_CLASS = "border-transparent hover:border-border hover:bg-card",
  KEY_BUTTON_ACTIVE_CLASS = "border-primary bg-accent ring-2 ring-primary/20";
function HeldKeysPreview({ held }) {
  return held.length > 0 ? (
    <KeyCaps caps={held} />
  ) : (
    <span className="px-1 text-[11px] font-semibold text-primary">Press keys…</span>
  );
}
function ShortcutRow({
  id,
  keys,
  recordingAt,
  held,
  problem,
  clash,
  onRecord,
  onRemove,
  onReset,
  onUseHere,
  onCancelClash,
}) {
  const { hint } = getShortcutDefinition(id),
    b = getDefaultShortcutKeys(id),
    M = keys.length !== b.length || keys.some((j, D) => j !== b[D]),
    I = recordingAt !== null && recordingAt >= keys.length,
    S = getShortcutLabel(id);
  return (
    <li className="group/row">
      <div className="flex min-h-10 items-center gap-3 rounded-lg px-2.5 py-1.5 hover:bg-secondary/45">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <span className="truncate text-xs font-medium text-foreground">{S}</span>
          {hint && <span className="truncate text-[11px] text-muted-foreground">{hint}</span>}
          {M && (
            <span className="flex shrink-0 items-center" title="Changed from its own keys">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              <span className="sr-only">changed</span>
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {keys.length > 0 && keys.length < MAX_SHORTCUT_BINDINGS && !I && (
            <button
              type="button"
              data-recorder=""
              aria-label={`Add more keys for ${S}`}
              onClick={() => onRecord(keys.length)}
              className={N(
                KEY_BUTTON_CLASS,
                "border-transparent px-1.5 text-muted-foreground opacity-0 group-hover/row:opacity-100 hover:border-border hover:bg-card hover:text-foreground focus-visible:opacity-100",
              )}
            >
              {<Plus aria-hidden="true" className="size-3.5" />}
            </button>
          )}
          {keys.map((j, D) => {
            const w = recordingAt === D;
            return (
              <span key={`${D}:${j}`} className="contents">
                {D > 0 && <span className="px-0.5 text-[10.5px] text-muted-foreground">or</span>}
                <span className="group/key relative inline-flex">
                  <button
                    type="button"
                    data-recorder=""
                    aria-label={
                      w
                        ? `Press the new keys for ${S}, or Esc to cancel`
                        : `${S}: ${localizeModifierNames(j)}. Change it, or press Delete to take it off`
                    }
                    onClick={() => onRecord(D)}
                    onKeyDown={(_) => {
                      w || (_.key !== "Delete" && _.key !== "Backspace") || (_.preventDefault(), onRemove(D));
                    }}
                    className={N(KEY_BUTTON_CLASS, w ? KEY_BUTTON_ACTIVE_CLASS : KEY_BUTTON_IDLE_CLASS)}
                  >
                    {w ? <HeldKeysPreview held={held} /> : <KeyCaps caps={formatShortcutParts(j, IS_MAC)} />}
                  </button>
                  {!w && (
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={`Take ${localizeModifierNames(j)} off ${S}`}
                      onClick={() => onRemove(D)}
                      className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-muted-foreground text-card opacity-0 transition-opacity duration-100 group-hover/key:opacity-100 hover:bg-destructive cursor-pointer"
                    >
                      {<Lt2 aria-hidden="true" className="size-2.5" strokeWidth={3} />}
                    </button>
                  )}
                </span>
              </span>
            );
          })}
          {(I || keys.length === 0) && (
            <>
              {I && keys.length > 0 && <span className="px-0.5 text-[10.5px] text-muted-foreground">or</span>}
              <button
                type="button"
                data-recorder=""
                aria-label={I ? `Press the keys for ${S}, or Esc to cancel` : `Add keys for ${S}`}
                onClick={() => onRecord(keys.length)}
                className={N(
                  KEY_BUTTON_CLASS,
                  I
                    ? KEY_BUTTON_ACTIVE_CLASS
                    : "border-dashed border-border px-2 text-[11px] font-semibold text-muted-foreground hover:border-muted-foreground/50 hover:text-foreground",
                )}
              >
                {I ? (
                  <HeldKeysPreview held={held} />
                ) : (
                  <>
                    {<Plus aria-hidden="true" className="size-3" />}
                    Add Keys
                  </>
                )}
              </button>
            </>
          )}
          <span className="flex size-6 items-center justify-center">
            {M && (
              <AppTooltip>
                <AppTooltipTrigger asChild={true}>
                  <button
                    type="button"
                    aria-label={`Put ${S} back to ${b.length ? b.map(localizeModifierNames).join(" or ") : "no keys"}`}
                    onClick={onReset}
                    className="pressable flex size-6 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {<RotateCcw aria-hidden="true" className="size-3.5" />}
                  </button>
                </AppTooltipTrigger>
                {
                  <AppTooltipContent>
                    {"Back to "}
                    {b.length ? b.map(formatShortcutKey).join(" or ") : "no keys"}
                  </AppTooltipContent>
                }
              </AppTooltip>
            )}
          </span>
        </div>
      </div>
      {problem && (
        <p role="status" className="px-2.5 pb-1.5 text-[11px] text-destructive">
          {problem}
        </p>
      )}
      {clash && (
        <div
          role="alert"
          data-owns-escape=""
          onKeyDown={(j) => {
            j.key === "Escape" && (j.preventDefault(), onCancelClash());
          }}
          className="mx-1.5 mb-1.5 flex items-center gap-2.5 rounded-lg bg-warning-soft py-1.5 pr-1.5 pl-2.5 text-[11px] text-warning-soft-foreground"
        >
          <AlertTriangle aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            <KeyCaps caps={formatShortcutParts(clash.keys, IS_MAC)} />
            <span>
              {"is "}
              {joinWithAnd(clash.others.map(getShortcutLabel))}’s shortcut. Use it here instead?
            </span>
          </span>
          {
            <AppButton size="sm" autoFocus={true} onClick={onUseHere}>
              Use Here
            </AppButton>
          }
          {
            <AppButton size="sm" variant="ghost" onClick={onCancelClash}>
              Cancel
            </AppButton>
          }
        </div>
      )}
    </li>
  );
}
function ShortcutsSettingsPanel() {
  const shortcuts = useAppStore((d) => d.settings.shortcuts),
    setShortcutKeys = useAppStore((d) => d.setShortcutKeys),
    [r, p] = React.useState(""),
    [l, c] = React.useState(null),
    [h, i] = React.useState([]),
    [v, x] = React.useState(null),
    [f, g] = React.useState(null),
    b = (d) => getShortcutKeys(d, shortcuts),
    M = shortcutIds.some((d) => shortcuts?.[d] !== undefined),
    I = () => {
      (c(null), i([]));
    },
    S = (d, k) => {
      (g(null),
        x(null),
        i([]),
        c(
          l?.id === d && l.at === k
            ? null
            : {
                id: d,
                at: k,
              },
        ));
    },
    j = ({ id, at }, E) => {
      const R = getReservedShortcutReason(id, E, IS_MAC);
      if (R) {
        (x({
          id,
          text: getReservedKeyMessage(R, E),
        }),
          i([]));
        return;
      }
      (x(null), I());
      const A = b(id);
      if (A.includes(E)) return;
      const B = at < A.length ? A.map((K, V) => (V === at ? E : K)) : [...A, E],
        W = findConflictingShortcuts(id, E, shortcuts, shortcutIds);
      if (W.length > 0) {
        g({
          id,
          keys: E,
          next: B,
          others: W,
        });
        return;
      }
      setShortcutKeys(
        {
          [id]: B,
        },
        describeShortcutKeys(id, B),
      );
    },
    D = React.useEffectEvent((d) => {
      if ((d.preventDefault(), d.stopImmediatePropagation(), !l || d.repeat)) return;
      if (d.key === "Escape" && !(d.ctrlKey || d.metaKey || d.altKey || d.shiftKey)) {
        (x(null), I());
        return;
      }
      const k = getShortcutFromKeyboardEvent(d, IS_MAC);
      k ? j(l, k) : i(getHeldModifierKeys(d));
    }),
    w = React.useEffectEvent((d) => i(getHeldModifierKeys(d))),
    _ = React.useEffectEvent((d) => {
      (d.target instanceof Element && d.target.closest("[data-recorder]")) || (x(null), I());
    });
  React.useEffect(() => {
    if (!l) return;
    const d = (A) => D(A),
      k = (A) => w(A),
      E = (A) => _(A),
      R = () => I();
    return (
      window.addEventListener("keydown", d, true),
      window.addEventListener("keyup", k, true),
      window.addEventListener("pointerdown", E, true),
      window.addEventListener("blur", R),
      () => {
        (window.removeEventListener("keydown", d, true),
          window.removeEventListener("keyup", k, true),
          window.removeEventListener("pointerdown", E, true),
          window.removeEventListener("blur", R));
      }
    );
  }, [l]);
  const U = (d, k) => {
      const E = b(d).filter((R, A) => A !== k);
      (g(null),
        setShortcutKeys(
          {
            [d]: E,
          },
          describeShortcutKeys(d, E),
        ));
    },
    $ = (d) => {
      (g(null),
        setShortcutKeys(
          {
            [d]: null,
          },
          describeShortcutKeys(d, getDefaultShortcutKeys(d)),
        ));
    },
    te = () => {
      if (!f) return;
      const { id, keys, next, others } = f;
      (g(null),
        setShortcutKeys(
          {
            [id]: next,
            ...Object.fromEntries(others.map((A) => [A, b(A).filter((B) => B !== keys)])),
          },
          `${formatShortcutKey(keys)} is ${getShortcutLabel(id)}’s now, no longer ${joinWithAnd(others.map(getShortcutLabel))}’s`,
        ));
    },
    L = () => {
      (I(),
        g(null),
        x(null),
        setShortcutKeys(
          Object.fromEntries(shortcutIds.map((d) => [d, null])),
          "Every shortcut has its own keys again",
        ));
    },
    G = r.toLowerCase().split(/\s+/).filter(Boolean),
    Y = shortcutSections
      .map((d) => ({
        ...d,
        ids: shortcutIds.filter((k) => getShortcutDefinition(k).section === d.id && matchesShortcutSearch(k, b(k), G)),
      }))
      .filter((d) => d.ids.length > 0);
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="relative flex flex-1 items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
            />
            <input
              type="search"
              value={r}
              onChange={(d) => p(d.target.value)}
              onKeyDown={(d) => {
                d.key !== "Escape" || !r || (d.preventDefault(), d.stopPropagation(), p(""));
              }}
              placeholder="Search shortcuts or keys"
              aria-label="Search shortcuts"
              className="field h-8 w-full rounded-lg bg-secondary/40 pr-3 pl-8 text-xs"
            />
          </div>
          {
            <AppButton size="sm" variant="ghost" disabled={!M} onClick={L}>
              <RotateCcw aria-hidden="true" className="size-3.5" />
              Reset All
            </AppButton>
          }
        </div>
        <p className="text-[11px] text-muted-foreground">
          Click a shortcut to change it, then press the keys you want; Esc cancels. Each can have two.
        </p>
        <p role="status" className="sr-only">
          {l ? `Press the keys for ${getShortcutLabel(l.id)}, or Esc to cancel.` : ""}
        </p>
      </div>
      {Y.length === 0 && (
        <p className="py-6 text-center text-xs text-muted-foreground">No shortcuts match “{r.trim()}”.</p>
      )}
      {Y.map((d) => (
        <section key={d.id} aria-labelledby={`shortcuts-${d.id}`} className="flex flex-col gap-2">
          <div>
            <h3 id={`shortcuts-${d.id}`} className="text-xs font-semibold text-foreground">
              {d.title}
            </h3>
            <p className="text-[11px] text-muted-foreground">{d.about}</p>
          </div>
          <ul className="flex flex-col rounded-xl border border-border p-1">
            {d.ids.map((k) => (
              <ShortcutRow
                key={k}
                id={k}
                keys={b(k)}
                recordingAt={l?.id === k ? l.at : null}
                held={h}
                problem={v?.id === k ? v.text : null}
                clash={f?.id === k ? f : null}
                onRecord={(E) => S(k, E)}
                onRemove={(E) => U(k, E)}
                onReset={() => $(k)}
                onUseHere={te}
                onCancelClash={() => g(null)}
              />
            ))}
          </ul>
        </section>
      ))}
      {G.length === 0 && (
        <section aria-labelledby="shortcuts-fixed" className="flex flex-col gap-2">
          <div>
            <h3 id="shortcuts-fixed" className="text-xs font-semibold text-foreground">
              Always the same
            </h3>
            <p className="text-[11px] text-muted-foreground">
              These keys do what they do everywhere, so they stay as they are.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl border border-border bg-secondary/25 p-3">
            {fixedShortcuts.map((d) => (
              <li
                key={d.label}
                className="flex min-h-7 items-center justify-between gap-3 text-xs text-muted-foreground"
              >
                <span className="min-w-0 truncate">{d.label}</span>
                <span className="flex shrink-0 items-center gap-1">
                  <KeyCaps caps={d.caps} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
const APP_NAME = getAppBranding(true).name,
  updateStatusIcons = {
    ok: {
      icon: CheckCircle2,
      className: "text-success",
    },
    busy: {
      icon: Loader2,
      className: "text-muted-foreground",
    },
    news: {
      icon: ArrowDownToLine,
      className: "text-primary",
    },
    ready: {
      icon: Sparkles,
      className: "text-primary",
    },
    problem: {
      icon: AlertTriangle,
      className: "text-destructive",
    },
    quiet: {
      icon: Info,
      className: "text-muted-foreground",
    },
  };
const STATUS_CHECKS_AT_ONCE = 4;
function StatusLine({ label, probe }) {
  return (
    <div className="flex min-w-0 items-start gap-2 text-[11px]">
      {probe.ok ? (
        <CheckCircle2 aria-hidden="true" className="mt-px size-3.5 shrink-0 text-success" />
      ) : (
        <AlertTriangle aria-hidden="true" className="mt-px size-3.5 shrink-0 text-destructive" />
      )}
      <span className="w-16 shrink-0 font-semibold text-foreground">{label}</span>
      <span className="min-w-0 flex-1">
        <span className={probe.ok ? "text-foreground" : "text-destructive"}>{probe.detail}</span>
        <span className="block truncate text-muted-foreground">{probe.protocol}</span>
      </span>
      {probe.ms > 0 && <span className="shrink-0 tabular-nums text-muted-foreground">{probe.ms < 1e3 ? `${probe.ms} ms` : `${(probe.ms / 1e3).toFixed(1)} s`}</span>}
    </div>
  );
}
function AccountStatusPanel() {
  const accounts = useAppStore((s) => s.accounts),
    [results, setResults] = React.useState({}),
    checking = Object.values(results).some((r) => r === "checking"),
    check = async (ids) => {
      setResults((prev) => ({ ...prev, ...Object.fromEntries(ids.map((id) => [id, "checking"])) }));
      const queue = [...ids];
      const worker = async () => {
        for (let id = queue.shift(); id; id = queue.shift()) {
          let result;
          try {
            result = await centralControlApi.checkAccountStatus(id);
          } catch (err) {
            const failed = { ok: false, protocol: "Status check", ms: 0, detail: getIpcErrorMessage(err, "The check couldn’t run") };
            result = { incoming: failed, outgoing: failed };
          }
          setResults((prev) => ({ ...prev, [id]: result }));
        }
      };
      await Promise.all(Array.from({ length: Math.min(STATUS_CHECKS_AT_ONCE, ids.length) }, worker));
    };
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-xs font-bold text-foreground">Connected Mailboxes ({accounts.length})</span>
          <span className="block text-[11px] text-muted-foreground">
            Signs in to each server and reads something harmless. Nothing is sent.
          </span>
        </div>
        <AppButton size="sm" variant="secondary" disabled={checking || accounts.length === 0} onClick={() => check(accounts.map((a) => a.id))}>
          {checking ? <Spinner size={14} tone="current" /> : <Activity aria-hidden="true" className="size-3.5" />}
          <span>Check status</span>
        </AppButton>
      </div>
      {accounts.length === 0 && <EmptyState title="No mailboxes yet">Add an account in Accounts to check it here.</EmptyState>}
      <div className="flex flex-col gap-1.5">
        {accounts.map((account) => {
          const result = results[account.id];
          return (
            <div key={account.id} className="rounded-xl border border-border bg-secondary/20">
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: account.avatarHex }}
                    className="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                  >
                    <span translate="no">{account.initial}</span>
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-foreground">{account.displayName}</span>
                    <span translate="no" className="block truncate text-[11px] text-muted-foreground">
                      {account.email}
                    </span>
                  </div>
                </div>
                <AppButton
                  size="sm"
                  variant="outline"
                  disabled={result === "checking"}
                  aria-label={`Check ${account.email}`}
                  onClick={() => check([account.id])}
                >
                  {result === "checking" ? <Spinner size={14} tone="current" /> : "Check"}
                </AppButton>
              </div>
              {result && result !== "checking" && (
                <div className="flex flex-col gap-1.5 border-t border-border px-3.5 py-2">
                  {result.sample ? (
                    <span className="text-[11px] text-muted-foreground">Sample account · there's no server to check.</span>
                  ) : (
                    <>
                      <StatusLine label="Incoming" probe={result.incoming} />
                      <StatusLine label="Outgoing" probe={result.outgoing} />
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
function UpdatesSettingsPanel() {
  const appUpdate = useAppStore((j) => j.appUpdate),
    autoUpdate = useAppStore((j) => j.settings.autoUpdate),
    saveAppSettings = useAppStore((j) => j.saveAppSettings),
    setAppUpdate = useAppStore((j) => j.setAppUpdate),
    showUndoBanner = useAppStore((j) => j.showUndoBanner),
    c = useCurrentMinute(),
    [h, i] = React.useState(false),
    v = (j) => {
      const D = j === "check" ? centralControlApi.checkForUpdates : centralControlApi.downloadUpdate;
      (i(true),
        D?.()
          .then((w) => {
            w && setAppUpdate(w);
          })
          .catch((w) =>
            showUndoBanner(
              getIpcErrorMessage(w, j === "check" ? "Couldn’t look for updates" : "The update couldn’t be downloaded"),
            ),
          )
          .finally(() => i(false)));
    },
    x = () => {
      centralControlApi
        .restartToUpdate?.()
        .catch((j) => showUndoBanner(getIpcErrorMessage(j, "The app couldn’t restart to update")));
    },
    f = appUpdate
      ? describeUpdateStatus(appUpdate, new Date(c))
      : {
          tone: "busy",
          text: "Reading…",
        },
    g = updateStatusIcons[f.tone],
    B = g.icon,
    M = appUpdate?.state === "downloading" ? getDownloadProgress(appUpdate) : null,
    I = appUpdate && appUpdate.unsupported !== "dev" && appUpdate.unsupported !== "platform";
  let S = null;
  if (appUpdate && I) {
    if (appUpdate.state === "ready") S = <AppButton onClick={x}>Restart Now</AppButton>;
    else if (appUpdate.state === "available" && appUpdate.unsupported === "move") S = null;
    else if (appUpdate.state === "available")
      S = (
        <AppButton disabled={h} onClick={() => v("download")}>
          {appUpdate.error ? "Try Again" : "Download"}
        </AppButton>
      );
    else if (appUpdate.state !== "downloading") {
      const j = appUpdate.state === "checking" || h;
      S = (
        <AppButton variant="outline" disabled={j} onClick={() => v("check")}>
          {j && <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />}
          {j ? "Checking…" : appUpdate.state === "error" ? "Try Again" : "Check Now"}
        </AppButton>
      );
    }
  }
  return (
    <div className="flex flex-col gap-4">
      <section className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
        <Mascot size={52} />
        <div className="min-w-0 flex-1">
          <p className="type-title text-[15px] font-bold text-foreground">{APP_NAME}</p>
          <p className="text-[11px] text-muted-foreground tabular-nums">
            {"Version "}
            {appUpdate?.current ?? "…"}
          </p>
          <p className={N("mt-1.5 flex items-start gap-1.5 text-xs font-semibold", g.className)}>
            {<B aria-hidden="true" className={N("mt-px size-3.5 shrink-0", f.tone === "busy" && "animate-spin")} />}
            <span aria-live="polite">{f.text}</span>
          </p>
          {M && (
            <div className="mt-2.5">
              <UpdateDownloadProgressBar fraction={M.fraction} />
              <p className="mt-1 text-[11px] text-muted-foreground tabular-nums">{M.text}</p>
            </div>
          )}
        </div>
        {S && <div className="shrink-0">{S}</div>}
      </section>
      {I && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-secondary/25 p-3.5">
          <div>
            <p className="text-xs font-semibold text-foreground">Download Updates Automatically</p>
            <p className="text-[11px] text-muted-foreground">
              New versions download in the background and install the next time you quit. Off, the title bar says when
              one is out, to download when you like.
            </p>
          </div>
          {
            <Switch
              checked={autoUpdate}
              onCheckedChange={(j) =>
                reportSettingSaveError(
                  saveAppSettings({
                    autoUpdate: j,
                  }),
                )
              }
              aria-label="Download updates automatically"
            />
          }
        </div>
      )}
    </div>
  );
}
const mailRetentionLabels = {
    0: "Everything",
    365: "1 year",
    180: "6 months",
    90: "90 days",
  },
  settingsTabs = [
    {
      id: "profiles",
      label: "Profiles",
      icon: Users,
    },
    {
      id: "accounts",
      label: "Accounts",
      icon: Mail,
    },
    {
      id: "signin-apps",
      label: "Sign-in apps",
      icon: KeyRound,
    },
    {
      id: "signatures",
      label: "Signatures",
      icon: FilePenLine,
    },
    {
      id: "templates",
      label: "Templates",
      icon: FileText,
    },
    {
      id: "calendar",
      label: "Calendar",
      icon: CalendarDays,
    },
    {
      id: "jobs",
      label: "Job Application",
      icon: BriefcaseBusiness,
    },
    {
      id: "proxy",
      label: "Proxy",
      icon: Globe,
    },
    {
      id: "privacy",
      label: "Privacy",
      icon: ShieldCheck,
    },
    {
      id: "ai",
      label: "AI Agents & +ai",
      icon: Bot,
    },
    {
      id: "usage",
      label: "AI usage",
      icon: Gauge,
    },
    {
      id: "appearance",
      label: "Appearance",
      icon: Palette,
    },
    {
      id: "shortcuts",
      label: "Shortcuts",
      icon: Keyboard,
    },
    {
      id: "updates",
      label: "Updates",
      icon: RefreshCw,
    },
    {
      id: "status",
      label: "Status",
      icon: Activity,
    },
  ].filter((t) => pn(t.id)),
  INLINE_CODE_CLASS = "rounded bg-secondary px-1 py-px font-mono text-[10.5px] text-foreground",
  signInMethodLabels = {
    oauth: "Browser sign-in",
    imap: "App password",
    demo: "Sample",
  },
  themeInfo = {
    light: {
      name: "Daylight",
      description: "Lilac mist with white pages and periwinkle, for daytime.",
    },
    dark: {
      name: "Midnight",
      description: "Deep plum layers with a soft periwinkle glow, for evenings.",
    },
  },
  PREVIEW_PLACEHOLDER_CLASS = "bg-[color-mix(in_oklab,var(--muted-foreground)_32%,transparent)]";
function ThemePreview({ theme }) {
  return (
    <div
      aria-hidden="true"
      className={N(theme, "flex h-24 overflow-hidden rounded-xl border border-border bg-(--spark-canvas-bg)")}
    >
      <div className="flex w-5 flex-col items-center gap-1.5 bg-(--spark-rail-bg) pt-2">
        <span className="size-2.5 rounded-[4px] bg-(--spark-rail-active)" />
        <span className="size-1.5 rounded-full bg-white/30" />
        <span className="size-1.5 rounded-full bg-white/30" />
      </div>
      <div className="flex w-[38%] flex-col gap-0.5 border-r border-border bg-(--spark-list-bg) p-1.5">
        {[true, false, false].map((n, r) => (
          <div key={r} className={N("flex items-center gap-1 rounded-[5px] p-1", n && "bg-(--spark-row-selected)")}>
            <span className={N("size-2 shrink-0 rounded-full", PREVIEW_PLACEHOLDER_CLASS)} />
            <span className={N("h-1 flex-1 rounded-full", PREVIEW_PLACEHOLDER_CLASS)} />
          </div>
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-2">
        <span className={N("h-1.5 w-2/3 rounded-full", PREVIEW_PLACEHOLDER_CLASS)} />
        <div className="flex flex-1 flex-col gap-1 rounded-md border border-border bg-card p-1.5">
          <span className={N("h-1 w-full rounded-full", PREVIEW_PLACEHOLDER_CLASS)} />
          <span className={N("h-1 w-4/5 rounded-full", PREVIEW_PLACEHOLDER_CLASS)} />
          <span className="mt-auto h-2.5 w-8 self-end rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}
function SparkSettingsModal() {
  const settingsOpen = useAppStore((s) => s.settingsOpen),
    closeSettings = useAppStore((s) => s.closeSettings),
    settingsTab = useAppStore((s) => s.settingsTab),
    openSettings = useAppStore((s) => s.openSettings),
    l = React.useRef(null),
    c = React.useRef({
      tab: settingsTab,
      open: settingsOpen,
    });
  React.useLayoutEffect(() => {
    const s = c.current;
    if (
      ((c.current = {
        tab: settingsTab,
        open: settingsOpen,
      }),
      !s.open || !settingsOpen)
    )
      return;
    const C = settingsTabs.map((a) => a.id);
    animateSlideIn(l.current, C.indexOf(settingsTab) - C.indexOf(s.tab));
  }, [settingsTab, settingsOpen]);
  const h = React.useRef(null);
  React.useLayoutEffect(() => {
    settingsOpen &&
      h.current?.querySelector("[data-tab-active]")?.scrollIntoView({
        block: "nearest",
      });
  }, [settingsTab, settingsOpen]);
  const accounts = useAppStore((s) => s.accounts),
    v = useAppStore((s) => s.appUpdate?.current),
    profiles = useAppStore((s) => s.profiles),
    templates = useAppStore((s) => s.templates),
    settings = useAppStore((s) => s.settings),
    theme = useAppStore((s) => s.theme),
    setTheme = useAppStore((s) => s.setTheme),
    syncMailboxes = useAppStore((s) => s.syncMailboxes),
    updateAccountSettings = useAppStore((s) => s.updateAccountSettings),
    removeAccountById = useAppStore((s) => s.removeAccountById),
    clearDemoData = useAppStore((s) => s.clearDemoData),
    restoreDemoData = useAppStore((s) => s.restoreDemoData),
    saveEmailTemplate = useAppStore((s) => s.saveEmailTemplate),
    deleteEmailTemplate = useAppStore((s) => s.deleteEmailTemplate),
    saveAppSettings = useAppStore((s) => s.saveAppSettings),
    unblockSender = useAppStore((s) => s.unblockSender),
    showUndoBanner = useAppStore((s) => s.showUndoBanner),
    G = useShortcutLabel(),
    Y = [G("zoomIn", true), G("zoomOut", true), G("zoomReset", true)].filter(Boolean).join(" / "),
    d = () => {
      centralControlApi.openLogFolder?.().catch((s) => {
        showUndoBanner(getIpcErrorMessage(s, "The log folder couldn’t be opened."));
      });
    },
    k = () => {
      centralControlApi.openBackupFolder?.().catch((s) => {
        showUndoBanner(getIpcErrorMessage(s, "The backups folder couldn’t be opened."));
      });
    },
    [E, R] = React.useState(accounts[0]?.id ?? ""),
    A = accounts.find((s) => s.id === E) ?? accounts[0],
    [B, W] = React.useState(null),
    [K, V] = React.useState(null),
    [X, Q] = React.useState(""),
    [ee, J] = React.useState(""),
    [ne, ue] = React.useState(""),
    [xe, F] = React.useState(null),
    fe = accounts.some((s) => !s.authMode || s.authMode === "demo"),
    pe = resolveMainMailAccount(accounts, settings.mainAccountId),
    ve = groupProfilesByAccountId(profiles),
    re = (s) => {
      if (!Rt(s)) return "Remove this sample account and its sample mail?";
      const C = `Remove ${s.email}? Its downloaded mail leaves this PC; nothing is deleted from the server.`;
      if (s.id !== pe?.id) return C;
      const a = resolveMainMailAccount(
        accounts.filter((P) => P.id !== s.id),
        "",
      );
      return a ? `${C} ${a.email} becomes your main account.` : C;
    };
  return (
    <Dialog
      open={settingsOpen}
      onOpenChange={(s) => {
        s || closeSettings();
      }}
    >
      <DialogPortal>
        <DialogOverlay className="app-no-drag cc-scrim fixed inset-0 z-40 bg-scrim backdrop-blur-[3px]" />
        {
          <DialogContent
            aria-describedby={undefined}
            onOpenAutoFocus={(s) => {
              const C = h.current?.querySelector("[data-tab-active]");
              C && (s.preventDefault(), C.focus());
            }}
            onEscapeKeyDown={(s) => {
              s.target instanceof Element && s.target.closest("[data-owns-escape]") && s.preventDefault();
            }}
            onInteractOutside={(s) => {
              s.target instanceof Element && s.target.closest("[data-undo-banner]") && s.preventDefault();
            }}
            className="app-no-drag cc-dialog fixed top-1/2 left-1/2 z-50 flex h-[610px] max-h-[90vh] w-[860px] max-w-[95vw] -translate-x-1/2 -translate-y-1/2 overflow-clip rounded-[26px] border border-border bg-popover text-popover-foreground spark-floating-shadow focus:outline-none"
          >
            <DialogTitle className="sr-only">Settings</DialogTitle>
            <aside className="flex w-52 shrink-0 flex-col border-r border-border bg-surface-subtle p-3 select-none">
              <div className="type-title shrink-0 px-2.5 pt-1.5 pb-3 text-[16px] font-extrabold text-foreground">
                Settings
              </div>
              <div
                ref={h}
                className="spark-rail-scroll relative mb-3 flex min-h-0 flex-1 flex-col gap-0.5 overflow-x-hidden overflow-y-auto"
              >
                {<ActiveIndicator activeKey={settingsTab} className="rounded-full bg-accent" />}
                {settingsTabs.map((s) => {
                  const C = s.icon,
                    a = settingsTab === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-current={a ? "page" : undefined}
                      data-tab-active={a ? "" : undefined}
                      onClick={() => openSettings(s.id)}
                      className={N(
                        "pressable relative flex h-8 shrink-0 items-center gap-2.5 rounded-full px-3 text-left text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        a
                          ? "font-bold text-accent-foreground"
                          : "font-semibold text-foreground/80 hover:bg-secondary hover:text-foreground",
                      )}
                    >
                      <C
                        aria-hidden="true"
                        className={N("size-4 shrink-0", a ? "text-primary" : "text-muted-foreground")}
                      />
                      <span>{s.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex shrink-0 flex-col items-start gap-1.5 px-2.5">
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  <span className="mb-1 flex items-center gap-1.5 font-bold text-foreground/80">
                    <Mascot size={18} />
                    {getAppBranding(true).name}
                    {v && <span className="font-semibold text-muted-foreground tabular-nums">{v}</span>}
                  </span>
                  {"Sign-ins are encrypted by "}
                  {PLATFORM_NAME}
                  {" and stay on this PC."}
                </p>
                {centralControlApi.openLogFolder ? (
                  <button
                    type="button"
                    onClick={d}
                    className="rounded text-[11px] font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Open log folder
                  </button>
                ) : null}
                {centralControlApi.openBackupFolder ? (
                  <button
                    type="button"
                    onClick={k}
                    title="While the app is open, a copy of your mail, rules and settings is saved once a day at 00:00 UTC; copies older than a week are deleted."
                    className="rounded text-[11px] font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Open backups folder
                  </button>
                ) : null}
              </div>
            </aside>
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
              <header className="flex h-12 shrink-0 items-center justify-between border-b border-border pr-3 pl-6">
                <h2 className="type-title text-[15px] font-semibold text-foreground">
                  {settingsTabs.find((s) => s.id === settingsTab)?.label}
                </h2>
                <button
                  type="button"
                  aria-label="Close Settings"
                  onClick={closeSettings}
                  className="pressable flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {<Lt2 aria-hidden="true" className="size-4" />}
                </button>
              </header>
              <div ref={l} data-settings-body="" className="flex-1 overflow-y-auto p-6">
                {settingsTab === "profiles" && <ProfilesSettingsPanel />}
                {settingsTab === "accounts" && (
                  <div className="flex flex-col gap-5">
                    {<MainAccountSection />}
                    <AddAccountPanel />
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-foreground">Linked Mailboxes ({accounts.length})</span>
                        <div className="flex items-center gap-2">
                          {fe ? (
                            <AppButton
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                clearDemoData();
                              }}
                            >
                              Clear Sample Accounts
                            </AppButton>
                          ) : (
                            <AppButton
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                restoreDemoData();
                              }}
                            >
                              Restore Sample Accounts
                            </AppButton>
                          )}
                          {
                            <AppButton
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                syncMailboxes("all");
                              }}
                            >
                              <RefreshCw aria-hidden="true" className="size-3.5" />
                              <span>Sync All</span>
                            </AppButton>
                          }
                        </div>
                      </div>
                      {false}
                      <div className="flex flex-col gap-1.5">
                        {accounts.map((s) => (
                          <div key={s.id} className="rounded-xl border border-border bg-secondary/20">
                            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  aria-hidden="true"
                                  style={{
                                    backgroundColor: s.avatarHex,
                                  }}
                                  className="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                                >
                                  <span translate="no">{s.initial}</span>
                                </span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="truncate text-xs font-semibold text-foreground">
                                      {s.displayName}
                                    </span>
                                    {s.id === pe?.id && (
                                      <span className="inline-flex h-[18px] shrink-0 items-center rounded-md bg-accent px-1.5 text-[11px] font-semibold text-accent-foreground">
                                        Main
                                      </span>
                                    )}
                                    <span className="inline-flex h-[18px] shrink-0 items-center rounded-md bg-secondary px-1.5 text-[11px] font-medium text-muted-foreground">
                                      {signInMethodLabels[s.authMode ?? "demo"]}
                                    </span>
                                    {(ve.get(s.id) ?? []).map((C) => (
                                      <button
                                        key={C.id}
                                        type="button"
                                        onClick={() => openSettings("profiles")}
                                        className="inline-flex h-[18px] shrink-0 items-center gap-1 rounded-md border border-border bg-card px-1.5 text-[10.5px] font-medium text-foreground hover:border-primary/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                      >
                                        <span
                                          aria-hidden="true"
                                          style={{
                                            backgroundColor: C.avatarHex,
                                          }}
                                          className="size-1.5 rounded-full"
                                        />
                                        <span className="max-w-28 truncate">{C.name}</span>
                                      </button>
                                    ))}
                                  </div>
                                  <span translate="no" className="block truncate text-[11px] text-muted-foreground">
                                    {s.email}
                                  </span>
                                  {getAccountAccessLevel(s) !== "send" && (
                                    <span className="block text-[11px] text-muted-foreground">
                                      {accessLevelDescriptions[getAccountAccessLevel(s)]}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                {false}
                                {
                                  <Select
                                    value={s.accessLevel ?? "send"}
                                    onValueChange={(C) => {
                                      updateAccountSettings(s.id, {
                                        accessLevel: C,
                                      });
                                    }}
                                  >
                                    <SelectTrigger size="sm" aria-label={`Access level for ${s.email}`}>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <AppSelectContent align="end">
                                      {
                                        <AppSelectGroup>
                                          {accessLevelOrder.map((C) => (
                                            <AppSelectItem key={C} value={C} title={accessLevelDescriptions[C]}>
                                              {accessLevelLabels[C]}
                                            </AppSelectItem>
                                          ))}
                                        </AppSelectGroup>
                                      }
                                    </AppSelectContent>
                                  </Select>
                                }
                                <button
                                  type="button"
                                  aria-label={`Remove ${s.email}`}
                                  aria-expanded={xe === s.id}
                                  onClick={() => F((C) => (C === s.id ? null : s.id))}
                                  className="pressable flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  {<Trash aria-hidden="true" className="size-3.5" />}
                                </button>
                              </div>
                            </div>
                            {s.needsSignIn && (
                              <ReconnectAccountControl
                                account={s}
                                className="rounded-b-xl border-t border-border bg-warning-soft px-3.5 py-2 text-[11px] text-warning-soft-foreground"
                              />
                            )}
                            {xe === s.id && (
                              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3.5 py-2">
                                <p className="min-w-0 flex-1 text-[11px] text-foreground">{re(s)}</p>
                                <div className="flex items-center gap-1.5">
                                  {
                                    <AppButton size="sm" variant="ghost" onClick={() => F(null)}>
                                      Cancel
                                    </AppButton>
                                  }
                                  {
                                    <AppButton
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => {
                                        (F(null), removeAccountById(s.id));
                                      }}
                                    >
                                      Remove
                                    </AppButton>
                                  }
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {settingsTab === "signatures" && (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/25 p-3.5">
                      <div>
                        <p className="text-xs font-bold text-foreground">Append Signature by Default</p>
                        <p className="text-[11px] text-muted-foreground">
                          Automatically include each mailbox’s signature on new drafts and replies.
                        </p>
                      </div>
                      {
                        <Switch
                          checked={settings.defaultSignatureEnabled}
                          onCheckedChange={(s) =>
                            reportSettingSaveError(
                              saveAppSettings({
                                defaultSignatureEnabled: s,
                              }),
                            )
                          }
                          aria-label="Toggle Default Signatures"
                        />
                      }
                    </div>
                    {A && (
                      <div className="flex flex-col gap-3 rounded-xl border border-border p-4">
                        <label htmlFor="signature-mailbox" className="text-xs font-semibold text-foreground">
                          Select Mailbox
                        </label>
                        {
                          <Select
                            value={A.id}
                            onValueChange={(s) => {
                              (R(s), W(null));
                            }}
                          >
                            <SelectTrigger id="signature-mailbox" className="bg-background">
                              <SelectValue />
                            </SelectTrigger>
                            <AppSelectContent>
                              {
                                <AppSelectGroup>
                                  {accounts.map((s) => (
                                    <AppSelectItem key={s.id} value={s.id}>
                                      {s.displayName}
                                      {" ("}
                                      {s.email})
                                    </AppSelectItem>
                                  ))}
                                </AppSelectGroup>
                              }
                            </AppSelectContent>
                          </Select>
                        }
                        <textarea
                          rows={5}
                          value={B ?? A.signature ?? ""}
                          onChange={(s) => W(s.target.value)}
                          placeholder={`Best regards,
Your Name`}
                          className="field rounded-lg bg-background p-3 text-xs"
                        />
                        <div className="flex justify-end">
                          {
                            <AppButton
                              size="sm"
                              onClick={() => {
                                updateAccountSettings(A.id, {
                                  signature: B ?? A.signature ?? "",
                                });
                              }}
                            >
                              Save Signature
                            </AppButton>
                          }
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {settingsTab === "templates" && (
                  <div className="flex flex-col gap-4">
                    <div className="rounded-xl border border-border bg-secondary/25 p-4">
                      <h3 className="text-xs font-bold text-foreground">
                        {K ? "Edit Template" : "Create Message Template"}
                      </h3>
                      <p className="mb-3 text-[11px] text-muted-foreground">
                        {"Use "}
                        <code className={INLINE_CODE_CLASS}>{"{{Name}}"}</code>
                        {","} <code className={INLINE_CODE_CLASS}>{"{{Role}}"}</code>
                        {" or"} <code className={INLINE_CODE_CLASS}>{"{{Rate}}"}</code>
                        {" and fill them in when you write the email."}
                      </p>
                      <div className="flex flex-col gap-2.5">
                        <div className="grid grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={X}
                            onChange={(s) => Q(s.target.value)}
                            placeholder="Template Name (e.g. Recruiter Intro)…"
                            className="field h-8 rounded-lg bg-card px-2.5 text-xs"
                          />
                          <input
                            type="text"
                            value={ee}
                            onChange={(s) => J(s.target.value)}
                            placeholder="Subject line…"
                            className="field h-8 rounded-lg bg-card px-2.5 text-xs"
                          />
                        </div>
                        <textarea
                          rows={4}
                          value={ne}
                          onChange={(s) => ue(s.target.value)}
                          placeholder={`Hi {{Name}},

Thanks for reaching out about {{Role}}…`}
                          className="field rounded-lg bg-card p-2.5 text-xs"
                        />
                        <div className="flex justify-end gap-2">
                          {K && (
                            <AppButton
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                (V(null), Q(""), J(""), ue(""));
                              }}
                            >
                              Cancel
                            </AppButton>
                          )}
                          {
                            <AppButton
                              size="sm"
                              disabled={!X.trim() || !ne.trim()}
                              onClick={() => {
                                (saveEmailTemplate({
                                  id: K ?? undefined,
                                  name: X,
                                  subject: ee,
                                  body: ne,
                                  placeholders: [],
                                }),
                                  V(null),
                                  Q(""),
                                  J(""),
                                  ue(""));
                              }}
                            >
                              {K ? "Update Template" : "Save Template"}
                            </AppButton>
                          }
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      {templates.map((s) => (
                        <div
                          key={s.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-border p-3.5"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-foreground">{s.name}</p>
                            <p className="text-[11px] text-muted-foreground">{s.subject}</p>
                            <p className="mt-1 line-clamp-2 text-xs text-foreground/85">{s.body}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {
                              <AppButton
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  (V(s.id), Q(s.name), J(s.subject), ue(s.body));
                                }}
                              >
                                Edit
                              </AppButton>
                            }
                            <button
                              type="button"
                              aria-label={`Delete ${s.name}`}
                              onClick={() => {
                                deleteEmailTemplate(s.id);
                              }}
                              className="pressable flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {<Trash aria-hidden="true" className="size-3.5" />}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {settingsTab === "calendar" && <CalendarSettingsPanel />}
                {false}
                {false}
                {settingsTab === "privacy" && (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/25 p-3.5">
                      <div>
                        <p className="text-xs font-semibold text-foreground">Block Tracking Images</p>
                        <p className="text-[11px] text-muted-foreground">
                          Images from the web stay hidden until you click Load Images, so senders can’t see when you
                          open their mail.
                        </p>
                      </div>
                      {
                        <Switch
                          checked={settings.blockRemoteImages}
                          onCheckedChange={(s) =>
                            reportSettingSaveError(
                              saveAppSettings({
                                blockRemoteImages: s,
                              }),
                            )
                          }
                          aria-label="Toggle Remote Image Blocking"
                        />
                      }
                    </div>
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-secondary/25 p-3.5">
                      <div>
                        <p className="text-xs font-semibold text-foreground">Show Company Logos</p>
                        <p className="text-[11px] text-muted-foreground">
                          Mail from a company shows its logo. Each logo is downloaded once from the company’s own
                          website and kept on this PC; people keep their initials.
                        </p>
                      </div>
                      {
                        <Switch
                          checked={settings.senderLogos}
                          onCheckedChange={(s) =>
                            reportSettingSaveError(
                              saveAppSettings({
                                senderLogos: s,
                              }),
                            )
                          }
                          aria-label="Show company logos"
                        />
                      }
                    </div>
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-secondary/25 p-3.5">
                      <div>
                        <p className="text-xs font-semibold text-foreground">Keep Mail on This PC</p>
                        <p className="text-[11px] text-muted-foreground">
                          Older conversations leave this PC only; Gmail and Outlook keep them. Pinned, snoozed and
                          scheduled mail, drafts and conversations with notes always stay.
                        </p>
                      </div>
                      {
                        <Select
                          value={String(settings.keepMailDays)}
                          onValueChange={(s) =>
                            reportSettingSaveError(
                              saveAppSettings({
                                keepMailDays: Number(s),
                              }),
                            )
                          }
                        >
                          <SelectTrigger size="sm" aria-label="How long mail is kept on this PC">
                            <SelectValue />
                          </SelectTrigger>
                          <AppSelectContent align="end">
                            {
                              <AppSelectGroup>
                                {keepMailDayOptions.map((s) => (
                                  <AppSelectItem key={s} value={String(s)}>
                                    {mailRetentionLabels[s]}
                                  </AppSelectItem>
                                ))}
                              </AppSelectGroup>
                            }
                          </AppSelectContent>
                        </Select>
                      }
                    </div>
                    {false}
                    <div className="rounded-xl border border-border p-3.5">
                      <p className="text-xs font-bold text-foreground">
                        Blocked Senders ({settings.blockedSenders.length})
                      </p>
                      <div className="mt-2 flex max-h-48 flex-col gap-1 overflow-y-auto">
                        {settings.blockedSenders.length === 0 ? (
                          <p className="text-[11px] text-muted-foreground">No blocked senders yet.</p>
                        ) : (
                          settings.blockedSenders.map((s) => (
                            <div
                              key={s}
                              className="flex items-center justify-between rounded bg-secondary/50 px-2 py-1 text-[11px]"
                            >
                              <span translate="no" className="truncate">
                                {s}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  unblockSender(s);
                                }}
                                className="rounded font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                Unblock
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}
                {settingsTab === "ai" && <div className="flex flex-col gap-4">{<AiProviderSettings />}</div>}
                {settingsTab === "usage" && <AiUsagePanel />}
                {settingsTab === "signin-apps" && <SignInAppsPanel />}
                {settingsTab === "appearance" && (
                  <div className="flex flex-col gap-3">
                    <p className="text-xs text-muted-foreground">
                      The left rail stays dark in both. You can also switch with the moon and sun button at the top
                      right.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      {["light", "dark"].map((s) => {
                        const C = themeInfo[s],
                          a = theme === s;
                        return (
                          <button
                            key={s}
                            type="button"
                            aria-pressed={a}
                            onClick={() => setTheme(s)}
                            className={N(
                              "pressable flex flex-col gap-3 rounded-xl border bg-card p-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              a
                                ? "border-primary ring-2 ring-primary/20"
                                : "border-border hover:border-muted-foreground/40",
                            )}
                          >
                            <ThemePreview theme={s} />
                            <span className="flex items-start justify-between gap-2 px-0.5">
                              <span className="flex flex-col gap-0.5">
                                <span className="text-[13px] font-semibold text-foreground">{C.name}</span>
                                <span className="text-[11px] text-muted-foreground">{C.description}</span>
                              </span>
                              {a && (
                                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                  <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {<CalendarStyleSection />}
                    <div className="mt-1 flex items-center justify-between gap-4 rounded-xl border border-border bg-secondary/25 p-3.5">
                      <div>
                        <p id="appearance-text-size" className="text-xs font-semibold text-foreground">
                          Text Size
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Scales all text, buttons, and emails together.{Y ? ` Use ${Y} anytime.` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {settings.textScale !== DEFAULT_TEXT_SCALE_PERCENT ? (
                          <AppButton
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              reportSettingSaveError(
                                saveAppSettings({
                                  textScale: DEFAULT_TEXT_SCALE_PERCENT,
                                }),
                              )
                            }
                          >
                            Reset
                          </AppButton>
                        ) : null}
                        {
                          <NumberStepper
                            labelledBy="appearance-text-size"
                            value={settings.textScale}
                            min={MIN_TEXT_SCALE_PERCENT}
                            max={MAX_TEXT_SCALE_PERCENT}
                            steps={textScalePercentOptions}
                            said={(s) => `${s}%`}
                            fewer="Smaller text"
                            more="Larger text"
                            onChange={(s) =>
                              reportSettingSaveError(
                                saveAppSettings({
                                  textScale: s,
                                }),
                              )
                            }
                          />
                        }
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-secondary/25 p-3.5">
                      <div>
                        <p className="text-xs font-semibold text-foreground">Close Button</p>
                        <p className="text-[11px] text-muted-foreground">
                          {IS_MAC
                            ? "Kept in the Dock, the app keeps syncing mail and showing notifications; its icon there opens it again."
                            : "Minimized to the tray, the app keeps syncing mail and showing notifications; its icon by the clock opens it again."}
                        </p>
                      </div>
                      {
                        <Select
                          value={settings.closeAction}
                          onValueChange={(s) =>
                            reportSettingSaveError(
                              saveAppSettings({
                                closeAction: s,
                              }),
                            )
                          }
                        >
                          <SelectTrigger size="sm" aria-label="What the close button does" className="w-36 shrink-0">
                            <SelectValue />
                          </SelectTrigger>
                          <AppSelectContent align="end">
                            {
                              <AppSelectGroup>
                                <AppSelectItem value="ask">Ask each time</AppSelectItem>
                                <AppSelectItem value="tray">{BACKGROUND_BEHAVIOR_LABEL}</AppSelectItem>
                                <AppSelectItem value="quit">Close the app</AppSelectItem>
                              </AppSelectGroup>
                            }
                          </AppSelectContent>
                        </Select>
                      }
                    </div>
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-secondary/25 p-3.5">
                      <div>
                        <p className="text-xs font-semibold text-foreground">Unread Count on the App’s Icon</p>
                        <p className="text-[11px] text-muted-foreground">
                          {IS_MAC
                            ? "Its icon in the Dock shows a badge with how many Inbox conversations are unread, as the Inbox does in the rail."
                            : "Its taskbar button shows a badge with how many Inbox conversations are unread, as the Inbox does in the rail; its icon by the clock shows a dot."}
                        </p>
                      </div>
                      {
                        <Switch
                          checked={settings.appIconBadge !== false}
                          onCheckedChange={(s) =>
                            reportSettingSaveError(
                              saveAppSettings({
                                appIconBadge: s,
                              }),
                            )
                          }
                          aria-label="Unread count on the app’s icon"
                        />
                      }
                    </div>
                  </div>
                )}
                {settingsTab === "shortcuts" && <ShortcutsSettingsPanel />}
                {settingsTab === "updates" && <UpdatesSettingsPanel />}
                {settingsTab === "status" && <AccountStatusPanel />}
              </div>
            </div>
          </DialogContent>
        }
      </DialogPortal>
    </Dialog>
  );
}
export { SparkSettingsModal };
