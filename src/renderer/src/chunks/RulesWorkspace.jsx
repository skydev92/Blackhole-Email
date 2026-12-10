import { Command } from "cmdk";
import {
  ChevronDown,
  Search,
  KeyRound,
  Mail,
  CalendarClock,
  BellRing,
  Pin,
  Star,
  MailOpen,
  BellOff,
  Archive,
  Trash,
  FolderInput,
  Sparkles,
  CalendarRange,
  ListChecks,
  Tag,
  Clock,
  Pencil,
  Activity,
  AlertTriangle,
  ArrowLeft,
  Settings2,
  Plus,
  ShieldCheck,
} from "lucide-react";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import {
  CheckboxMark,
  AppPopover,
  AppPopoverTrigger,
  AppPopoverContent,
  IS_MAC,
  verificationItemKinds,
  verificationHelpIcons,
  ad as w,
  useAppStore,
  normalizeVerificationItemKinds,
  centralControlApi,
  getIpcErrorMessage,
  PLATFORM_NAME,
  reportSettingSaveError,
  normalizeAccountIdFilter,
  AppButton,
  jobRuleIds,
  formatNumber,
  formatTime,
  ah as Is,
  cI as As,
  getAiSelectionForTask,
  builtInMailRules,
  normalizeRuleActions,
  summarizeRuleActions,
  mailRuleActionLabels,
  Select,
  SelectTrigger,
  SelectValue,
  AppSelectContent,
  AppSelectItem,
  formatAiSelectionLabel,
  AppTooltip,
  AppTooltipTrigger,
  AppTooltipContent,
  getRuleAppearance,
  CALENDAR_CONFLICT_RULE_ID,
  getHitsThisWeek,
  useAiSortProgress,
  TryAiSortNowButton,
  AiSortProgressBar,
  AiSortProgressDetails,
  AiSortFinishedSummary,
  useRuleAppearanceByName,
  EmptyState,
  useCalendarTimeZone,
  formatMonthDayTime,
  b8 as rs,
  formatTimeRangeWithZone,
  DialogRoot,
  AppDialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  HomeSky,
  getDaypart,
  TitleBarActions,
  Mascot,
} from "../main.jsx";
import { useDetectedAiClis, AiProviderChooser } from "./AiProviderSettings.jsx";
import { useCalendarConflicts } from "./calendar-conflicts.jsx";
import { Switch } from "./switch.jsx";
function describeAccountScope(s, t) {
  if (s === "all") return "All mailboxes";
  const a = t.filter((l) => s.includes(l.id));
  return a.length === 0 ? "Removed mailboxes" : a.length === 1 ? a[0].email : `${a.length} mailboxes`;
}
const ALL_MAILBOXES_VALUE = "__all__",
  MAILBOX_ITEM_CLASS =
    "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] text-foreground aria-selected:bg-accent",
  MAILBOX_GROUP_HEADING_CLASS =
    "[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground";
function matchesMailboxSearch(s, t, a = []) {
  const l = `${s} ${a.join(" ")}`.toLowerCase();
  return t
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((d) => l.includes(d))
    ? 1
    : 0;
}
function TriStateCheckbox({ state }) {
  return <CheckboxMark checked={state === "on" ? true : state === "some" ? "mixed" : false} size="sm" />;
}
function AccountScopePicker({ id, value, accounts, profiles, disabled, onChange }) {
  const [u, m] = React.useState(false),
    x = new Set(value === "all" ? [] : value),
    h = accounts.filter((r) => x.has(r.id)),
    v = (r) => {
      const f = accounts.map((n) => n.id).filter((n) => r.has(n));
      onChange(f.length ? f : "all");
    },
    c = (r) => {
      const f = new Set(x);
      (f.has(r) ? f.delete(r) : f.add(r), v(f));
    },
    j = new Set(accounts.map((r) => r.id)),
    y = profiles
      .map((r) => ({
        profile: r,
        ids: r.accountIds.filter((f) => j.has(f)),
      }))
      .filter((r) => r.ids.length > 0),
    g = (r) => {
      const f = new Set(x),
        n = r.every((b) => f.has(b));
      for (const b of r) n ? f.delete(b) : f.add(b);
      v(f);
    };
  return (
    <AppPopover open={u} onOpenChange={m}>
      <AppPopoverTrigger asChild={true}>
        <button
          id={id}
          type="button"
          disabled={disabled}
          title={
            h.length > 1
              ? h.map((r) => r.email).join(`
`)
              : undefined
          }
          className="flex h-9 w-full min-w-0 items-center gap-2 rounded-lg border border-input bg-background px-2.5 text-left text-xs text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span translate="no" className="min-w-0 flex-1 truncate">
            {describeAccountScope(value, accounts)}
          </span>
          <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        </button>
      </AppPopoverTrigger>
      <AppPopoverContent align="end" className="w-80 p-0">
        <Command filter={matchesMailboxSearch} loop={true}>
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <Command.Input
              autoFocus={true}
              aria-label="Search mailboxes"
              placeholder="Search mailboxes or profiles"
              className="h-10 w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none"
            />
          </div>
          <Command.List className="max-h-72 overflow-y-auto overscroll-contain p-1.5">
            <Command.Empty className="py-6 text-center text-xs text-muted-foreground">
              No mailboxes match.
            </Command.Empty>
            <Command.Item
              value={ALL_MAILBOXES_VALUE}
              keywords={["All mailboxes", "every"]}
              onSelect={() => onChange("all")}
              className={MAILBOX_ITEM_CLASS}
            >
              <TriStateCheckbox state={value === "all" ? "on" : "off"} />
              <span className="min-w-0 flex-1 truncate">All mailboxes</span>
            </Command.Item>
            {y.length > 0 && (
              <Command.Group heading="Profiles" className={MAILBOX_GROUP_HEADING_CLASS}>
                {y.map(({ profile, ids }) => {
                  const n = ids.filter((b) => x.has(b)).length;
                  return (
                    <Command.Item
                      key={profile.id}
                      value={`profile ${profile.id}`}
                      keywords={[profile.name]}
                      onSelect={() => g(ids)}
                      className={MAILBOX_ITEM_CLASS}
                    >
                      <TriStateCheckbox state={n === ids.length ? "on" : n > 0 ? "some" : "off"} />
                      <span className="min-w-0 flex-1 truncate">{profile.name}</span>
                      <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                        {ids.length === 1 ? "1 mailbox" : `${ids.length} mailboxes`}
                      </span>
                    </Command.Item>
                  );
                })}
              </Command.Group>
            )}
            <Command.Group heading="Mailboxes" className={MAILBOX_GROUP_HEADING_CLASS}>
              {accounts.map((r) => (
                <Command.Item
                  key={r.id}
                  value={r.id}
                  keywords={[r.email, r.displayName]}
                  onSelect={() => c(r.id)}
                  className={MAILBOX_ITEM_CLASS}
                >
                  <TriStateCheckbox state={x.has(r.id) ? "on" : "off"} />
                  <span translate="no" className="min-w-0 flex-1 truncate">
                    {r.email}
                  </span>
                  {x.has(r.id) && <span className="sr-only">(chosen)</span>}
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
          <div className="flex items-center justify-between gap-2 border-t border-border px-3 py-2 text-[11px] text-muted-foreground">
            <span className="min-w-0 truncate">
              {value === "all"
                ? "Every mailbox, and ones you add later"
                : `${h.length} of ${accounts.length} mailboxes`}
            </span>
            <button
              type="button"
              onClick={() => m(false)}
              className="shrink-0 rounded font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Done
            </button>
          </div>
        </Command>
      </AppPopoverContent>
    </AppPopover>
  );
}
const PILL_BUTTON_CLASS =
    "pressable inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-45",
  notificationChannels = [
    {
      key: "codeNotifications",
      mailboxes: "codeNotificationAccounts",
      name: "Sign-in codes and links",
      about: "The code to copy, or the link to open or copy. It stays on screen until you use it or it runs out.",
      Icon: KeyRound,
      tone: "var(--tone-teal)",
    },
    {
      key: "mailNotifications",
      mailboxes: "mailNotificationAccounts",
      name: "New mail",
      about: "Who it’s from and the subject. Muted conversations stay quiet.",
      Icon: Mail,
      tone: "var(--primary)",
    },
    {
      key: "reminderNotifications",
      mailboxes: "reminderNotificationAccounts",
      name: "Reminders and meetings",
      about: "Snoozed mail coming back, follow-ups due and meetings about to start.",
      Icon: CalendarClock,
      tone: "var(--warning)",
    },
  ],
  NOTIFICATION_SETTINGS_PATH = IS_MAC
    ? "System Settings › Notifications › Blackhole Email"
    : "Windows Settings › System › Notifications",
  codeKindLabels = {
    code: "Codes",
    "sign-in": "Sign-in links",
    "password-reset": "Password resets",
    "email-confirmation": "Email confirmations",
  };
function CodeKindToggles({ chosen, disabled, onChange }) {
  return (
    <div role="group" aria-label="Sign-in mail that notifies" className="mt-0.5 flex flex-wrap gap-1">
      {verificationItemKinds.map((l) => {
        const i = chosen.includes(l),
          D2 = verificationHelpIcons[l],
          u = codeKindLabels[l];
        return (
          <button
            key={l}
            type="button"
            aria-pressed={i}
            disabled={disabled}
            title={i ? `${u} notify. Press to leave them out` : `${u} don’t notify. Press to add them`}
            onClick={() => onChange(verificationItemKinds.filter((m) => (m === l ? !i : chosen.includes(m))))}
            className={w(
              PILL_BUTTON_CLASS,
              "px-2",
              i ? "tone-pill" : "bg-foreground/[0.05] text-muted-foreground hover:text-foreground",
            )}
          >
            {<D2 aria-hidden="true" className="size-3 shrink-0" />}
            {u}
          </button>
        );
      })}
    </div>
  );
}
function NotificationsSection() {
  const settings = useAppStore((c) => c.settings),
    accounts = useAppStore((c) => c.accounts),
    profiles = useAppStore((c) => c.profiles),
    setNotificationSwitch = useAppStore((c) => c.setNotificationSwitch),
    setNotificationMailboxes = useAppStore((c) => c.setNotificationMailboxes),
    setNotificationKinds = useAppStore((c) => c.setNotificationKinds),
    showUndoBanner = useAppStore((c) => c.showUndoBanner),
    m = React.useId(),
    x = settings.notifications,
    h = normalizeVerificationItemKinds(settings.codeNotificationKinds),
    v = () => {
      centralControlApi
        .testCodeNotification?.()
        .then(() => showUndoBanner(`Test sent. Nothing showed? Check ${NOTIFICATION_SETTINGS_PATH}`))
        .catch((c) => showUndoBanner(getIpcErrorMessage(c, "Couldn’t show a notification")));
    };
  return (
    <section
      aria-labelledby="notifications-heading"
      style={{
        "--tone": "var(--primary)",
      }}
      className="home-glass flex flex-col gap-3 rounded-2xl p-4"
    >
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="soft-tone flex size-10 shrink-0 items-center justify-center rounded-xl">
          <BellRing className="size-5" strokeWidth={1.9} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 id="notifications-heading" className="text-sm font-semibold text-foreground">
            Notifications
          </h2>
          <p className="text-xs text-muted-foreground">
            {PLATFORM_NAME}
            {
              " notifications from Blackhole Email. While they’re on, problems such as an email that couldn’t be sent always show, whichever mailbox they’re in, and AI sorting that needs attention is said again every 3 minutes until it’s working."
            }
          </p>
        </div>
        <Switch
          checked={x}
          onCheckedChange={(c) => reportSettingSaveError(setNotificationSwitch("notifications", c))}
          aria-label={`${PLATFORM_NAME} notifications`}
        />
      </div>
      <ul aria-label="Kinds of notification" className="grid gap-2 md:grid-cols-3">
        {notificationChannels.map(({ key, mailboxes, name, about, Icon, tone }) => {
          const n = x && settings[key];
          return (
            <li
              key={key}
              style={{
                "--tone": tone,
              }}
              className="flex flex-col gap-1.5 rounded-xl border border-border p-3"
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={w(
                    "soft-tone flex size-7 shrink-0 items-center justify-center rounded-lg transition-opacity duration-150",
                    !x && "opacity-45",
                  )}
                >
                  {<Icon className="size-3.5" strokeWidth={2} />}
                </span>
                <h3
                  className={w(
                    "min-w-0 flex-1 truncate text-[13px] font-semibold text-foreground transition-opacity duration-150",
                    !x && "opacity-55",
                  )}
                >
                  {name}
                </h3>
                <Switch
                  checked={settings[key]}
                  disabled={!x}
                  onCheckedChange={(b) => reportSettingSaveError(setNotificationSwitch(key, b))}
                  aria-label={`${name} notifications`}
                />
              </div>
              <p
                className={w(
                  "min-h-[2lh] text-[11px] leading-relaxed text-muted-foreground transition-opacity duration-150",
                  !x && "opacity-55",
                )}
              >
                {about}
              </p>
              <label htmlFor={`${m}-${mailboxes}`} className="sr-only">
                {"Mailboxes for "}
                {name.toLowerCase()}
                {" notifications"}
              </label>
              <AccountScopePicker
                id={`${m}-${mailboxes}`}
                value={normalizeAccountIdFilter(settings[mailboxes])}
                accounts={accounts}
                profiles={profiles}
                disabled={!n}
                onChange={(b) => reportSettingSaveError(setNotificationMailboxes(mailboxes, b))}
              />
              {key === "codeNotifications" && (
                <CodeKindToggles
                  chosen={h}
                  disabled={!n}
                  onChange={(b) => reportSettingSaveError(setNotificationKinds(b))}
                />
              )}
              {key === "codeNotifications" && centralControlApi.testCodeNotification && (
                <AppButton
                  size="sm"
                  variant="outline"
                  className="mt-0.5 self-start"
                  disabled={!n || h.length === 0}
                  onClick={v}
                >
                  Send a test
                </AppButton>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
const ruleActionKeys = ["pin", "priority", "read", "mute", "archive", "trash"],
  ruleFolderKeys = ["people", "notifications", "newsletters"],
  NO_FOLDER_VALUE = "none",
  ONE_WEEK_MS = 7 * 864e5,
  builtinRuleIdSet = new Set(jobRuleIds),
  ruleActionMeta = {
    pin: {
      label: "Pin",
      Icon: Pin,
    },
    priority: {
      label: "Priority",
      Icon: Star,
    },
    read: {
      label: "Mark read",
      Icon: MailOpen,
    },
    mute: {
      label: "Mute",
      Icon: BellOff,
    },
    archive: {
      label: "Archive",
      Icon: Archive,
    },
    trash: {
      label: "Trash",
      Icon: Trash,
    },
    people: {
      label: "To People",
      Icon: FolderInput,
    },
    notifications: {
      label: "To Notifications",
      Icon: FolderInput,
    },
    newsletters: {
      label: "To Newsletters",
      Icon: FolderInput,
    },
  },
  aiRuleStyle = {
    Icon: Sparkles,
    tone: "var(--ai)",
  },
  ICON_BUTTON_CLASS =
    "pressable flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  FORM_LABEL_CLASS = "text-[11px] font-semibold text-muted-foreground",
  FORM_FIELD_CLASS = "field h-9 rounded-lg bg-background px-3 text-xs",
  activityDateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
function pluralize(s, t) {
  return `${formatNumber(s)} ${t}${s === 1 ? "" : "s"}`;
}
function ensureTrailingPunctuation(s) {
  return /[.!?…]$/.test(s) ? s : `${s}.`;
}
function describeAiSortingStatus(s, t) {
  if (!t) return "Paused. New mail stays in People, unsorted, until you turn it back on.";
  if (!s) return "Starting…";
  const a = pluralize(s.waiting, "conversation");
  if (s.error) {
    const l = s.retryAt ? ` Trying again at ${formatTime(s.retryAt)}.` : "";
    return `${ensureTrailingPunctuation(s.error)}${l}`;
  }
  return s.working ? (s.waiting ? `Sorting… ${a} to go.` : "Sorting…") : s.waiting ? `${a} waiting.` : "All caught up.";
}
function getAiSortingStatusBadge(s, t) {
  return t
    ? s?.error
      ? {
          label: "Needs attention",
          dot: "bg-destructive",
        }
      : !s || s.working
        ? {
            label: "Sorting",
            dot: "bg-ai",
            pulse: true,
          }
        : s.waiting
          ? {
              label: "Waiting",
              dot: "bg-warning",
            }
          : {
              label: "Up to date",
              dot: "bg-success",
            }
    : {
        label: "Off",
        dot: "bg-muted-foreground",
      };
}
function toRuleActionSet(s = []) {
  return new Set(s.filter((t) => ruleActionKeys.includes(t)));
}
function getRuleFolderKey(s = []) {
  return s.find((t) => ruleFolderKeys.includes(t)) ?? NO_FOLDER_VALUE;
}
function formatActivityDayLabel(s, t) {
  return Is(s, t) ? "Today" : As(s, t) ? "Yesterday" : activityDateFormatter.format(s);
}
function RuleAiProviderChooser(s) {
  const t = useDetectedAiClis();
  return <AiProviderChooser {...s} clis={t} testTarget={s.choice} />;
}
function RuleEditorForm({ rule, onDone }) {
  const a = React.useId(),
    accounts = useAppStore((o) => o.accounts),
    profiles = useAppStore((o) => o.profiles),
    settings = useAppStore((o) => o.settings),
    createNewRule = useAppStore((o) => o.createNewRule),
    updateRuleById = useAppStore((o) => o.updateRuleById),
    [x, h] = React.useState(rule?.name ?? ""),
    [v, c] = React.useState(rule?.description ?? ""),
    [j, y] = React.useState(rule?.triggerSummary ?? ""),
    [g, r] = React.useState(() => normalizeAccountIdFilter(rule?.accountScope)),
    [f, n] = React.useState(() => toRuleActionSet(rule?.actions)),
    [b, z] = React.useState(() => getRuleFolderKey(rule?.actions)),
    [S, _] = React.useState(rule?.aiProvider ?? null),
    [J, V] = React.useState(false),
    [Z, X] = React.useState(null),
    Q = getAiSelectionForTask("sorting", settings),
    O = [...ruleActionKeys.filter((o) => f.has(o)), ...ruleFolderKeys.filter((o) => o === b)],
    T = rule ? builtInMailRules[rule.id] : undefined,
    $e =
      T !== undefined &&
      x.trim() === T.name &&
      v.trim() === T.description &&
      j.trim() === T.triggerSummary &&
      O.join() === normalizeRuleActions(T.actions ?? []).join() &&
      S === null,
    ze = (o) => {
      (h(o.name),
        c(o.description),
        y(o.triggerSummary),
        n(toRuleActionSet(o.actions)),
        z(getRuleFolderKey(o.actions)),
        _(null));
    },
    De = (o) => {
      n((C) => {
        const k = new Set(C);
        return (
          k.has(o)
            ? k.delete(o)
            : (k.add(o), o === "trash" && k.delete("archive"), o === "archive" && k.delete("trash")),
          k
        );
      });
    },
    Me = async (o) => {
      o.preventDefault();
      const C = x.trim();
      if (!(!C || !j.trim() || J)) {
        (V(true), X(null));
        try {
          rule
            ? await updateRuleById(rule.id, {
                name: C,
                description: v,
                triggerSummary: j,
                accountScope: g,
                actions: O,
                aiProvider: S,
              })
            : await createNewRule({
                name: C,
                description: v.trim(),
                triggerSummary: j.trim(),
                actionSummary: summarizeRuleActions(C, O),
                actions: O,
                aiProvider: S,
                accountScope: g,
                enabled: true,
              });
        } catch (k) {
          (X(getIpcErrorMessage(k, "The rule couldn’t be saved. Try again.")), V(false));
          return;
        }
        onDone();
      }
    };
  return (
    <form
      onSubmit={(o) => {
        Me(o);
      }}
      className="mt-4 flex flex-col gap-4"
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${a}-name`} className={FORM_LABEL_CLASS}>
            Name
          </label>
          <input
            id={`${a}-name`}
            required={true}
            type="text"
            autoComplete="off"
            value={x}
            onChange={(o) => h(o.target.value)}
            placeholder="e.g. Offer Letters…"
            className={FORM_FIELD_CLASS}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${a}-scope`} className={FORM_LABEL_CLASS}>
            Mailboxes
          </label>
          <AccountScopePicker id={`${a}-scope`} value={g} accounts={accounts} profiles={profiles} onChange={r} />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${a}-description`} className={FORM_LABEL_CLASS}>
          {"Description "}
          <span className="font-normal">(optional)</span>
        </label>
        <input
          id={`${a}-description`}
          type="text"
          autoComplete="off"
          value={v}
          onChange={(o) => c(o.target.value)}
          placeholder="What this rule is for, in a few words…"
          className={FORM_FIELD_CLASS}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${a}-trigger`} className={FORM_LABEL_CLASS}>
          When
        </label>
        <textarea
          id={`${a}-trigger`}
          required={true}
          rows={3}
          value={j}
          onChange={(o) => y(o.target.value)}
          placeholder="e.g. A company sends me a job offer or a contract to sign…"
          className="field resize-none rounded-lg bg-background px-3 py-2 text-xs leading-relaxed"
        />
        <p className="text-[11px] text-muted-foreground">
          Write it in plain words. Your AI checks each new email against it.
        </p>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className={w(FORM_LABEL_CLASS, "mb-2")}>Then</legend>
        <div className="flex flex-wrap items-center gap-1.5">
          {ruleActionKeys.map((o) => {
            const C = f.has(o),
              { Icon } = ruleActionMeta[o];
            return (
              <button
                key={o}
                type="button"
                aria-pressed={C}
                onClick={() => De(o)}
                className={w(
                  "pressable inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  C
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {<Icon aria-hidden="true" className="size-3" />}
                {mailRuleActionLabels[o]}
              </button>
            );
          })}
          {
            <Select value={b} onValueChange={z}>
              <SelectTrigger size="sm" aria-label="Move to" className="w-auto bg-background">
                <SelectValue />
              </SelectTrigger>
              <AppSelectContent>
                {<AppSelectItem value={NO_FOLDER_VALUE}>Don’t move</AppSelectItem>}
                {ruleFolderKeys.map((o) => (
                  <AppSelectItem key={o} value={o}>
                    {mailRuleActionLabels[o]}
                  </AppSelectItem>
                ))}
              </AppSelectContent>
            </Select>
          }
        </div>
        <p className="text-[11px] text-muted-foreground">
          Matching mail also gets the label “{x.trim() || "rule name"}”.
        </p>
      </fieldset>
      <div className="flex flex-col gap-2 rounded-xl bg-surface-subtle p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-foreground">
            <span className="font-semibold">{"AI: "}</span>
            {S ? formatAiSelectionLabel(S) : `${formatAiSelectionLabel(Q)}, same as AI sorting`}
          </span>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            Same as AI sorting
            <Switch checked={S === null} onCheckedChange={(o) => _(o ? null : Q)} />
          </label>
        </div>
        {S && <RuleAiProviderChooser idPrefix={`${rule?.id ?? "new-rule"}-ai`} choice={S} onChoose={_} />}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
          {rule && <span>Changes apply to mail your AI sorts from now on.</span>}
          {T && !$e && (
            <button
              type="button"
              onClick={() => ze(T)}
              className="rounded font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Restore default
            </button>
          )}
        </div>
        <div className="ml-auto flex gap-2">
          <AppButton type="button" variant="ghost" onClick={onDone}>
            Cancel
          </AppButton>
          <AppButton type="submit" disabled={J}>
            {rule ? "Save Changes" : "Save Rule"}
          </AppButton>
        </div>
        {Z && (
          <p role="alert" className="w-full text-right text-xs text-destructive">
            {Z}
          </p>
        )}
      </div>
    </form>
  );
}
function RuleChip({ Icon, label, tone }) {
  return (
    <li
      className={w(
        "inline-flex h-6 max-w-full items-center gap-1 rounded-full px-2 text-[11px] font-medium",
        tone ? "soft-tone" : "bg-secondary text-secondary-foreground",
      )}
    >
      {<Icon aria-hidden="true" className="size-3 shrink-0" />}
      <span className="truncate">{label}</span>
    </li>
  );
}
function RuleIconButton({ label, danger = false, onClick, children }) {
  return jsxRuntime.jsxs(AppTooltip, {
    children: [
      jsxRuntime.jsx(AppTooltipTrigger, {
        asChild: true,
        children: (
          <button
            type="button"
            aria-label={label}
            onClick={onClick}
            className={w(ICON_BUTTON_CLASS, danger ? "hover:text-destructive" : "hover:text-foreground")}
          >
            {children}
          </button>
        ),
      }),
      <AppTooltipContent>{label}</AppTooltipContent>,
    ],
  });
}
function RuleCard({ rule, conflictsThisWeek, onEdit, onDelete }) {
  const accounts = useAppStore((g) => g.accounts),
    settings = useAppStore((g) => g.settings),
    toggleRule = useAppStore((g) => g.toggleRule),
    m = getRuleAppearance(rule.id),
    x = rule.id === CALENDAR_CONFLICT_RULE_ID,
    h = !rule.enabled,
    v = x ? conflictsThisWeek : getHitsThisWeek(rule),
    c = normalizeAccountIdFilter(rule.accountScope),
    j = describeAccountScope(c, accounts),
    y = c === "all" ? [] : accounts.filter((g) => c.includes(g.id)).map((g) => g.email);
  return (
    <article
      aria-label={rule.name}
      style={{
        "--tone": m.tone,
      }}
      className="home-glass flex h-full flex-col rounded-2xl p-4 transition-colors duration-150 hover:border-[color-mix(in_oklab,var(--tone)_40%,var(--border))]"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={w(
            "soft-tone flex size-10 shrink-0 items-center justify-center rounded-xl transition-opacity duration-150",
            h && "opacity-45",
          )}
        >
          <m.Icon className="size-5" strokeWidth={1.9} />
        </span>
        <div className={w("min-w-0 flex-1 pt-0.5 transition-opacity duration-150", h && "opacity-55")}>
          <h3 className="truncate text-sm font-semibold text-foreground">{rule.name}</h3>
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {h ? (
              "Off"
            ) : v > 0 ? (
              <>
                <span className="font-semibold text-foreground tabular-nums">{formatNumber(v)}</span>{" "}
                {x ? (v === 1 ? "conflict" : "conflicts") : "matched"}
                {" this week"}
              </>
            ) : (
              "Nothing yet this week"
            )}
            <span aria-hidden="true">{" · "}</span>
            <span
              translate="no"
              title={
                y.length > 1
                  ? y.join(`
`)
                  : undefined
              }
            >
              {j}
            </span>
          </p>
        </div>
        <Switch
          checked={rule.enabled}
          onCheckedChange={() => {
            toggleRule(rule.id);
          }}
          aria-label={`Turn ${rule.name} ${rule.enabled ? "off" : "on"}`}
        />
      </div>
      <div className={w("flex flex-col transition-opacity duration-150", h && "opacity-55")}>
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground" title={rule.triggerSummary}>
          {rule.description || rule.triggerSummary}
        </p>
        <ul aria-label="What it does" className="mt-3 flex flex-wrap gap-1.5">
          {x ? (
            <>
              <RuleChip Icon={CalendarRange} label="Coral on the calendar" tone={true} />
              <RuleChip Icon={ListChecks} label="Listed on this page" />
            </>
          ) : (
            <>
              {(rule.actions ?? []).map((g) => (
                <RuleChip key={g} Icon={ruleActionMeta[g].Icon} label={ruleActionMeta[g].label} />
              ))}
              <RuleChip Icon={Tag} label={rule.name} tone={true} />
            </>
          )}
        </ul>
      </div>
      <div className="mt-auto pt-3">
        <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground">
            {x ? (
              <>
                {<Clock aria-hidden="true" className="size-3 shrink-0" />}
                <span className="truncate">Worked out from event times</span>
              </>
            ) : (
              <>
                <Sparkles aria-hidden="true" className="size-3 shrink-0 text-ai" />
                <span className="truncate">
                  {rule.aiProvider
                    ? formatAiSelectionLabel(rule.aiProvider)
                    : `${formatAiSelectionLabel(getAiSelectionForTask("sorting", settings))}, same as AI sorting`}
                </span>
              </>
            )}
          </span>
          <div className="-mr-1.5 flex shrink-0 items-center">
            {!x && (
              <RuleIconButton label={`Edit ${rule.name}`} onClick={onEdit}>
                <Pencil aria-hidden="true" className="size-3.5" />
              </RuleIconButton>
            )}
            {
              <RuleIconButton label={`Delete ${rule.name}`} danger={true} onClick={onDelete}>
                <Trash aria-hidden="true" className="size-3.5" />
              </RuleIconButton>
            }
          </div>
        </div>
      </div>
    </article>
  );
}
function RuleSection({ id, title, rules, conflictsThisWeek, onEdit, onDelete }) {
  if (rules.length === 0) return null;
  const u = rules.filter((m) => m.enabled).length;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between gap-2 px-0.5">
        <h2 id={id} className="text-[13px] font-semibold text-foreground">
          {title}
        </h2>
        <span className="text-[11px] text-foreground/70 tabular-nums">
          {formatNumber(u)}
          {" of "}
          {formatNumber(rules.length)}
          {" on"}
        </span>
      </div>
      <div className="grid gap-3 @xl:grid-cols-2">
        {rules.map((m) => (
          <RuleCard
            key={m.id}
            rule={m}
            conflictsThisWeek={conflictsThisWeek}
            onEdit={() => onEdit(m)}
            onDelete={() => onDelete(m)}
          />
        ))}
      </div>
    </section>
  );
}
function AiSortingStatusCard() {
  const settings = useAppStore((h) => h.settings),
    aiTriage = useAppStore((h) => h.aiTriage),
    setAiSorting = useAppStore((h) => h.setAiSorting),
    openSettings = useAppStore((h) => h.openSettings),
    i = settings.aiSorting,
    d = getAiSortingStatusBadge(aiTriage, i),
    { progress } = useAiSortProgress(),
    m = i && progress.big && progress.stage !== "caught-up",
    x = i && !m && progress.stage === "caught-up" && progress.finished !== null;
  return (
    <section
      aria-label="AI sorting"
      style={{
        "--tone": "var(--ai)",
      }}
      className="home-glass flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border-ai/25 p-4"
    >
      <span aria-hidden="true" className="soft-tone flex size-10 shrink-0 items-center justify-center rounded-xl">
        <Sparkles className="size-5" strokeWidth={1.9} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="text-sm font-semibold text-foreground">AI sorting</h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
            <span aria-hidden="true" className={w("size-1.5 rounded-full", d.dot, d.pulse && "animate-pulse")} />
            {d.label}
          </span>
        </div>
        <p
          aria-live="polite"
          className={w("text-xs", i && aiTriage?.error && !m ? "text-destructive" : "text-muted-foreground")}
        >
          Files each email under Priority, People, Notifications or Newsletters and checks your rules.
          {m ? "" : ` ${describeAiSortingStatus(aiTriage, i)}`}
        </p>
        {i && aiTriage?.error && <TryAiSortNowButton className="self-start" />}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[11px] text-muted-foreground">
          {formatAiSelectionLabel(getAiSelectionForTask("sorting", settings))}
          {settings.aiSortingProvider ? "" : " (same as +ai)"}{" "}
          <button
            type="button"
            onClick={() => openSettings("ai")}
            className="rounded font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Change
          </button>
        </span>
        <Switch
          checked={i}
          onCheckedChange={(h) => reportSettingSaveError(setAiSorting(h))}
          aria-label="Sort new mail with AI"
        />
      </div>
      {m && (
        <div className="flex basis-full flex-col gap-2 border-t border-ai/15 pt-3">
          {<AiSortProgressBar progress={progress} />}
          {<AiSortProgressDetails status={aiTriage} progress={progress} />}
        </div>
      )}
      {x && progress.finished && (
        <div className="basis-full border-t border-ai/15 pt-3">
          {<AiSortFinishedSummary finished={progress.finished} />}
        </div>
      )}
    </section>
  );
}
function AiActivityLog({ entries, onOpen }) {
  const a = useRuleAppearanceByName(),
    l = React.useMemo(() => {
      const i = new Date(),
        d = [];
      for (const u of entries) {
        const m = formatActivityDayLabel(new Date(u.at), i),
          x = d[d.length - 1];
        x?.label === m
          ? x.entries.push(u)
          : d.push({
              label: m,
              entries: [u],
            });
      }
      return d;
    }, [entries]);
  return (
    <section aria-labelledby="ai-activity-heading" className="home-glass flex flex-col overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h2
          id="ai-activity-heading"
          className="inline-flex items-center gap-2 text-[13px] font-semibold text-foreground"
        >
          <Activity aria-hidden="true" className="size-3.5 text-ai" />
          Recent AI actions
        </h2>
        {entries.length > 0 && (
          <span className="rounded-full bg-secondary px-1.5 py-px text-[11px] font-semibold text-muted-foreground tabular-nums">
            {formatNumber(entries.length)}
          </span>
        )}
      </div>
      {entries.length === 0 ? (
        <EmptyState title="Nothing yet" mood="sleepy" tone="ai">
          When your AI finds mail that matches a rule, what it did shows up here.
        </EmptyState>
      ) : (
        <div className="max-h-[calc(100vh-13rem)] overflow-y-auto overscroll-contain px-2 pb-2">
          {l.map((i) => (
            <div key={i.label}>
              <div className="sticky top-0 z-10 bg-card/95 px-2 pt-3 pb-1.5 text-[11px] font-semibold text-muted-foreground backdrop-blur-sm">
                {i.label}
              </div>
              <ul className="flex flex-col">
                {i.entries.map((d) => {
                  const u = a(d.ruleName) ?? aiRuleStyle;
                  return (
                    <li key={d.id}>
                      <button
                        type="button"
                        onClick={() => onOpen(d.threadId)}
                        className="flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-(--spark-row-hover) cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            "--tone": u.tone,
                          }}
                          className="soft-tone mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg"
                        >
                          <u.Icon className="size-3.5" />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="truncate text-xs font-medium text-foreground">{d.subject}</span>
                          <span className="truncate text-[11px] text-muted-foreground">
                            <span className="font-medium text-foreground/80">{d.ruleName}</span>
                            {d.detail ? `: ${d.detail}` : ""}
                          </span>
                        </span>
                        <time dateTime={d.at} className="shrink-0 pt-px text-[11px] text-muted-foreground tabular-nums">
                          {formatTime(d.at)}
                        </time>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
function CalendarConflictsList({ conflicts, accountEmail, onOpen }) {
  const l = useCalendarTimeZone();
  return (
    <section aria-labelledby="conflicts-heading" className="home-glass flex flex-col overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h2 id="conflicts-heading" className="inline-flex items-center gap-2 text-[13px] font-semibold text-foreground">
          {<AlertTriangle aria-hidden="true" className="size-3.5 text-(--cal-coral-bar)" />}
          Calendar conflicts
        </h2>
        <span className="rounded-full bg-secondary px-1.5 py-px text-[11px] font-semibold text-muted-foreground tabular-nums">
          {formatNumber(conflicts.length)}
        </span>
      </div>
      <ul className="max-h-64 overflow-y-auto overscroll-contain p-2">
        {conflicts.map((i) => (
          <li key={`${i.first.id}|${i.second.id}`}>
            <button
              type="button"
              onClick={() => onOpen(i.first.id)}
              className="flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-(--spark-row-hover) cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <span
                aria-hidden="true"
                style={{
                  "--tone": "var(--cal-coral-bar)",
                }}
                className="soft-tone mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg"
              >
                <CalendarRange className="size-3.5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-xs font-medium text-foreground">
                  {i.first.title}
                  {" and "}
                  {i.second.title}
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {formatMonthDayTime(rs(i.startAt, l).toISOString())}
                  {","} {formatTimeRangeWithZone(i.startAt, i.endAt, l)}
                </span>
                <span translate="no" className="truncate text-[11px] text-muted-foreground">
                  {accountEmail(i.first.accountId)}
                  {" and "}
                  {accountEmail(i.second.accountId)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
function DeleteRuleDialog({ rule, onClose }) {
  const deleteRuleById = useAppStore((i) => i.deleteRuleById),
    l = rule?.id === CALENDAR_CONFLICT_RULE_ID;
  return (
    <DialogRoot open={rule !== null} onOpenChange={(i) => !i && onClose()}>
      <AppDialogContent className="max-w-sm">
        {rule && (
          <>
            {
              <DialogHeader>
                <DialogTitle>Delete “{rule.name}”?</DialogTitle>
                <DialogDescription className="leading-relaxed">
                  {l
                    ? "Overlapping events will no longer be shown in coral or listed here."
                    : `Your AI stops running this rule. Mail it already labeled keeps the label “${rule.name}”.`}{" "}
                  {"To keep it for later, turn it off instead."}
                </DialogDescription>
              </DialogHeader>
            }
            <div className="mt-5 flex justify-end gap-2">
              <AppButton variant="ghost" onClick={onClose}>
                Cancel
              </AppButton>
              <AppButton
                variant="destructive"
                onClick={() => {
                  (deleteRuleById(rule.id), onClose());
                }}
              >
                Delete Rule
              </AppButton>
            </div>
          </>
        )}
      </AppDialogContent>
    </DialogRoot>
  );
}
function RulesWorkspace() {
  const rules = useAppStore((n) => n.rules),
    accounts = useAppStore((n) => n.accounts),
    aiActivity = useAppStore((n) => n.aiActivity),
    setSurface = useAppStore((n) => n.setSurface),
    openSettings = useAppStore((n) => n.openSettings),
    selectThread = useAppStore((n) => n.selectThread),
    inspectEvent = useAppStore((n) => n.inspectEvent),
    m = useCalendarConflicts(),
    [x, h] = React.useState(null),
    [v, c] = React.useState(null),
    { thisWeek, upcoming } = React.useMemo(() => {
      const n = new Date(),
        z = new Date(n.getFullYear(), n.getMonth(), n.getDate() - n.getDay()).getTime();
      return {
        thisWeek: m.filter((S) => {
          const _ = Date.parse(S.startAt);
          return _ >= z && _ < z + ONE_WEEK_MS;
        }).length,
        upcoming: m.filter((S) => Date.parse(S.endAt) > n.getTime()),
      };
    }, [m]),
    g = rules.filter((n) => builtinRuleIdSet.has(n.id)),
    r = rules.filter((n) => !builtinRuleIdSet.has(n.id)),
    f = (n) => accounts.find((b) => b.id === n)?.email ?? "another account";
  return (
    <main
      aria-label="AI Agents"
      className="spark-canvas-surface relative isolate flex h-full flex-1 flex-col overflow-hidden"
    >
      <HomeSky daypart={getDaypart(new Date().getHours())} />
      <header className="app-drag-region relative flex h-12 shrink-0 items-center justify-between px-6 pt-2">
        <div className="app-no-drag flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Back to Inbox"
            onClick={() => setSurface("mail")}
            className="home-glass pressable flex size-7 items-center justify-center rounded-full text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
          </button>
          <span className="text-[13px] font-semibold text-foreground">AI Agents</span>
        </div>
        <div className="app-no-drag flex items-center gap-2">
          <AppButton size="sm" variant="outline" onClick={() => openSettings("ai")}>
            <Settings2 aria-hidden="true" className="size-3.5" />
            <span>AI Settings</span>
          </AppButton>
          <TitleBarActions />
        </div>
      </header>
      <div className="cc-scroll-page relative flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-6 pt-4 pb-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="type-display text-[24px] font-semibold text-foreground">AI Agents</h1>
              <p className="mt-1.5 max-w-[64ch] text-[13px] leading-relaxed text-foreground/70">
                {"Your AI reads new mail across all "}
                {pluralize(accounts.length, "account")}
                {" and runs these rules. Switch a rule off any time, or edit what it looks for."}
              </p>
            </div>
            <AppButton onClick={() => h({})}>
              {<Plus aria-hidden="true" className="size-3.5" />}
              <span>New Rule</span>
            </AppButton>
          </div>
          {<AiSortingStatusCard />}
          {<NotificationsSection />}
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="@container flex min-w-0 flex-col gap-6">
              {rules.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-[26px] border-2 border-dashed border-border bg-card/60 px-6 py-12 text-center">
                  <div className="mascot-pop mascot-cheer">
                    <Mascot size={52} blink={true} />
                  </div>
                  <p className="text-sm font-bold text-foreground">No rules yet</p>
                  <p className="max-w-[44ch] text-xs text-muted-foreground">
                    Describe in plain words which emails to catch and what to do with them. Your AI checks every new
                    email against your rules.
                  </p>
                  <AppButton size="sm" onClick={() => h({})}>
                    {<Plus aria-hidden="true" className="size-3.5" />}
                    <span>New Rule</span>
                  </AppButton>
                </div>
              ) : (
                <>
                  {
                    <RuleSection
                      id="job-rules-heading"
                      title="Job search"
                      rules={g}
                      conflictsThisWeek={thisWeek}
                      onEdit={(n) =>
                        h({
                          rule: n,
                        })
                      }
                      onDelete={c}
                    />
                  }
                  {
                    <RuleSection
                      id="other-rules-heading"
                      title="Other rules"
                      rules={r}
                      conflictsThisWeek={thisWeek}
                      onEdit={(n) =>
                        h({
                          rule: n,
                        })
                      }
                      onDelete={c}
                    />
                  }
                </>
              )}
              {upcoming.length > 0 && (
                <CalendarConflictsList
                  conflicts={upcoming}
                  accountEmail={f}
                  onOpen={(n) => {
                    (setSurface("calendar"), inspectEvent(n));
                  }}
                />
              )}
            </div>
            <aside aria-label="Recent activity" className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-4">
              {
                <AiActivityLog
                  entries={aiActivity}
                  onOpen={(n) => {
                    (setSurface("mail"), selectThread(n));
                  }}
                />
              }
              <p className="flex items-start gap-2 px-1 text-[11px] leading-relaxed text-foreground/70">
                <ShieldCheck aria-hidden="true" className="mt-px size-3.5 shrink-0 text-success" />
                <span>Blackhole Email keeps its copy of your mail, rules and AI results on this PC.</span>
              </p>
            </aside>
          </div>
        </div>
      </div>
      {
        <DialogRoot open={x !== null} onOpenChange={(n) => !n && h(null)}>
          <AppDialogContent className="max-h-[calc(100vh-2rem)] max-w-xl overflow-y-auto">
            {x && (
              <>
                {
                  <DialogHeader>
                    <DialogTitle>{x.rule ? `Edit “${x.rule.name}”` : "New Rule"}</DialogTitle>
                    <DialogDescription>Tell your AI which emails to catch and what to do with them.</DialogDescription>
                  </DialogHeader>
                }
                {<RuleEditorForm rule={x.rule} onDone={() => h(null)} />}
              </>
            )}
          </AppDialogContent>
        </DialogRoot>
      }
      {<DeleteRuleDialog rule={v} onClose={() => c(null)} />}
    </main>
  );
}
export { RulesWorkspace };
