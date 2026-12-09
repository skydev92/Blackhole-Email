import {
  ExternalLink,
  Gauge,
  RefreshCw,
  Info,
  TrendingUp,
  TrendingDown,
  Clock3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  PhoneCall,
  Code2,
  BriefcaseBusiness,
  Users2,
  Flag,
  MessagesSquare,
  CalendarClock,
  Hourglass,
  Timer,
  Workflow,
  Users,
  Building,
  Target,
  Check,
  CornerDownRight,
  Send,
  Sunrise,
  Coffee,
  Sun,
  Sunset,
  MoonStar,
  BarChart4,
  Globe,
  X as Hs,
  Landmark,
  Flame,
  Inbox,
  Briefcase,
  Plus,
  MapPin,
  Copy,
  Pencil,
  Mail,
  Pin,
  Bookmark,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import { useShallow } from "zustand/shallow";
import {
  ah as Kn,
  formatTime,
  formatWeekdayShort,
  formatMonthDayTime,
  ad as k,
  af as Vn,
  centralControlApi,
  formatNumber,
  shouldAnimate,
  getCssEasing,
  aq as ns,
  getMinutesOfDayInTimeZone,
  formatDateKey,
  reinterpretLocalDateInTimeZone,
  parseLabeledLines,
  AppTooltip,
  AppTooltipTrigger,
  AppTooltipContent,
  formatCount,
  ActiveIndicator,
  useCurrentMinute,
  useAnimatedHeight,
  animateSlideIn,
  getInitials,
  DialogRoot,
  AppDialogContent,
  useAppStore,
  useCalendarTimeZone,
  useDayChangeTimestamp,
  groupProfilesByAccountId,
  getTimeZoneCityName,
  getTimeZoneAbbreviation,
  getLocalTimeZone,
  DialogTitle,
  DialogDescription,
  DialogCloseTrigger,
  getRuleAppearance,
  builtInMailRules,
  a_ as gs,
  buildGoogleMapsUrl,
  formatAddressSummary,
  Mascot,
  SleepZzIndicator,
  Sparkle,
  EmptyState,
  SenderLogo,
  formatTimeOrDate,
  formatTimeRangeWithZone,
  summarizeThreads,
  getDaypart as ks,
  b8 as Is,
  applyTimeZoneToDate,
  resolveMainMailAccount,
  HomeSky,
  TitleBarActions,
  AccountsNeedSignInNotice,
} from "../main.jsx";
import { WeatherBadge } from "./ProfileWeatherCard.jsx";
import { useCalendarColorResolver, getEventSwatchProps, getEventColorStyle } from "./event-colors.jsx";
const USAGE_REFRESH_INTERVAL_MS = 5 * 6e4,
  USAGE_CACHE_TTL_MS = 6e4;
let aiUsageCache = null;
function formatUsageResetText(t) {
  if (t.resetText) return `Resets ${t.resetText}`;
  if (!t.resetsAt) return null;
  const n = new Date(t.resetsAt);
  return Kn(n, new Date())
    ? `Resets ${formatTime(t.resetsAt)}`
    : n.getTime() - Date.now() < 7 * 864e5
      ? `Resets ${formatWeekdayShort(n)} ${formatTime(t.resetsAt)}`
      : `Resets ${formatMonthDayTime(t.resetsAt)}`;
}
function UsageMeterRow({ meter, reset }) {
  const s = meter.usedPercent === null ? null : Math.min(100, Math.max(0, meter.usedPercent));
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="shrink-0 font-medium text-foreground">{meter.label}</span>
        <span className="min-w-0 text-right tabular-nums text-muted-foreground">
          {meter.amount ?? `${Math.round(s ?? 0)}% used`}
        </span>
      </div>
      {s !== null ? (
        <div
          role="progressbar"
          aria-label={`${meter.label} used`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(s)}
          className="h-1.5 overflow-hidden rounded-full bg-secondary"
        >
          <div
            className={k(
              "h-full rounded-full",
              s >= 90 ? "bg-destructive" : s >= 70 ? "bg-warning" : "bg-linear-to-r from-primary to-ai",
            )}
            style={{
              width: `${s}%`,
            }}
          />
        </div>
      ) : null}
      {reset ? <span className="text-[11px] text-muted-foreground">{reset}</span> : null}
    </div>
  );
}
function ProviderUsageCard({ usage }) {
  const n = Vn[usage.id],
    s = usage.meters.map(formatUsageResetText),
    a = s.length > 1 && s[0] && s.every((r) => r === s[0]) ? s[0] : null;
  return (
    <div
      role="group"
      aria-label={`${n} usage`}
      className="flex min-w-0 flex-col gap-3 rounded-xl border border-border/70 bg-card/70 px-3.5 py-3"
    >
      <h3 className="flex min-h-5 items-center justify-between gap-2 text-xs font-semibold text-foreground">
        <span>{n}</span>
        {usage.plan ? (
          <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
            {usage.plan}
          </span>
        ) : null}
      </h3>
      {usage.meters.map((r, o) => (
        <UsageMeterRow key={r.label} meter={r} reset={a ? null : s[o]} />
      ))}
      {a ? <p className="text-[11px] text-muted-foreground">{a}</p> : null}
      {usage.error ? <p className="text-[11px] text-destructive">{usage.error}</p> : null}
      {usage.note ? <p className="text-[11px] text-muted-foreground">{usage.note}</p> : null}
      {usage.detailsUrl ? (
        <a
          href={usage.detailsUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-auto inline-flex w-fit items-center gap-1 rounded text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>
            Open usage page
            <span className="sr-only">
              {" for "}
              {n}
            </span>
          </span>
          <ExternalLink aria-hidden="true" className="size-3" />
        </a>
      ) : null}
    </div>
  );
}
function AiUsageSection() {
  const [t, n] = React.useState(() => aiUsageCache?.report ?? null),
    [s, a] = React.useState(false),
    r = React.useCallback(async (o) => {
      if (centralControlApi.readAiUsage) {
        if (!o && aiUsageCache && Date.now() - aiUsageCache.at < USAGE_CACHE_TTL_MS) {
          n(aiUsageCache.report);
          return;
        }
        a(true);
        try {
          const l = await centralControlApi.readAiUsage(o);
          ((aiUsageCache = {
            report: l,
            at: Date.now(),
          }),
            n(l));
        } finally {
          a(false);
        }
      }
    }, []);
  return (
    React.useEffect(() => {
      r(false);
      const o = () => {
          document.visibilityState === "visible" && r(true);
        },
        l = () => {
          document.visibilityState === "visible" && r(false);
        },
        c = setInterval(o, USAGE_REFRESH_INTERVAL_MS);
      return (
        document.addEventListener("visibilitychange", l),
        () => {
          (clearInterval(c), document.removeEventListener("visibilitychange", l));
        }
      );
    }, [r]),
    !centralControlApi.readAiUsage || t?.tools.length === 0 ? null : (
      <section aria-labelledby="home-ai-usage" className="home-glass overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5">
          <h2 id="home-ai-usage" className="inline-flex items-center gap-2 text-[13px] font-semibold text-foreground">
            <span
              aria-hidden="true"
              style={{
                "--tone": "var(--ai)",
              }}
              className="soft-tone flex size-6 items-center justify-center rounded-lg"
            >
              <Gauge className="size-3.5" />
            </span>
            <span>AI usage</span>
          </h2>
          <button
            type="button"
            onClick={() => {
              r(true);
            }}
            disabled={s}
            className="inline-flex items-center gap-1.5 rounded text-[11px] text-muted-foreground hover:text-foreground disabled:cursor-default cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span aria-hidden="true" className={k("inline-flex", s && "animate-spin")}>
              <RefreshCw className="size-3" />
            </span>
            <span aria-live="polite">{s ? "Checking…" : t ? `Updated ${formatTime(t.checkedAt)}` : "Refresh"}</span>
          </button>
        </div>
        {t ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(15.5rem,1fr))] gap-2 border-t border-border p-2">
            {t.tools.map((o) => (
              <ProviderUsageCard key={o.id} usage={o} />
            ))}
          </div>
        ) : (
          <p className="border-t border-border px-4 py-3.5 text-xs text-muted-foreground">Checking your AI tools…</p>
        )}
      </section>
    )
  );
}
function AnimatedCounter({ value }) {
  const n = React.useRef(null),
    s = React.useRef(null);
  return (
    React.useLayoutEffect(() => {
      const a = n.current;
      if (!a) return;
      const r = (f) => {
          ((s.current = f), (a.textContent = formatNumber(f)));
        },
        o = s.current;
      if (o === null || o === value || !shouldAnimate()) {
        r(value);
        return;
      }
      const l = a.animate([], {
        duration: 450,
        easing: getCssEasing("ease-out"),
      });
      let c = requestAnimationFrame(function f() {
        const y = l.effect?.getComputedTiming().progress;
        if (l.playState !== "running" || y == null) {
          r(value);
          return;
        }
        (r(Math.round(o + (value - o) * y)), (c = requestAnimationFrame(f)));
      });
      return () => {
        (cancelAnimationFrame(c), l.cancel());
      };
    }, [value]),
    (
      <>
        <span ref={n} aria-hidden="true" />
        <span className="sr-only">{formatNumber(value)}</span>
      </>
    )
  );
}
function resolveProfileMailboxes(t, n, s, a) {
  const r = t.find((f) => f.id === s) ?? null;
  if (!r)
    return {
      profile: null,
      mailboxes: [],
      mailbox: null,
      accountIds: null,
    };
  const o = new Map(n.map((f) => [f.id, f])),
    l = [...new Set(r.accountIds)].flatMap((f) => {
      const y = o.get(f);
      return y ? [y] : [];
    }),
    c = l.find((f) => f.id === a) ?? null;
  return {
    profile: r,
    mailboxes: l,
    mailbox: c,
    accountIds: new Set(c ? [c.id] : r.accountIds),
  };
}
const analysisRangeOptions = [
  {
    id: "today",
    label: "Today",
    days: 1,
  },
  {
    id: "7d",
    label: "7 days",
    days: 7,
  },
  {
    id: "30d",
    label: "30 days",
    days: 30,
  },
  {
    id: "90d",
    label: "90 days",
    days: 90,
  },
];
function toZonedClock(t, n) {
  return n ? ns(t, n) : new Date(t);
}
function getZonedMinuteOfDay(t, n) {
  if (n) return getMinutesOfDayInTimeZone(t, n);
  const s = new Date(t);
  return s.getHours() * 60 + s.getMinutes();
}
function buildTimeMoment(t, n) {
  const s = toZonedClock(t, n);
  return {
    at: t,
    clock: s,
    minute: getZonedMinuteOfDay(t, n),
    day: formatDateKey(s),
  };
}
function getZonedDayStart(t, n, s = 0) {
  const a = toZonedClock(t, n);
  return new Date(a.getFullYear(), a.getMonth(), a.getDate() + s);
}
function getThreadFirstSentAt(t) {
  let n = Number.POSITIVE_INFINITY;
  for (const s of t.messages) {
    const a = Date.parse(s.sentAt);
    a < n && (n = a);
  }
  return Number.isFinite(n) ? n : Date.parse(t.lastMessageAt);
}
function collectLabelEvents(t, n, s) {
  const a = n.toLowerCase(),
    r = [];
  for (const o of t) {
    if (o.mailbox === "trash" || o.mailbox === "spam" || !o.labels?.some((c) => c.toLowerCase() === a)) continue;
    const l = getThreadFirstSentAt(o);
    Number.isNaN(l) ||
      r.push({
        ...buildTimeMoment(l, s),
        threadId: o.id,
        accountId: o.accountId,
        sender: o.senderName || o.senderEmail,
        senderEmail: o.senderEmail,
        senderInitials: o.senderInitials,
        senderColor: o.senderColor,
        subject: o.subject,
      });
  }
  return r.sort((o, l) => o.at - l.at);
}
function buildApplicationAnalysis(t, n, s, a) {
  const r = (m) => getZonedDayStart(s, a, -m),
    o = [],
    l = new Map();
  for (let m = 0; m < n; m++) {
    const N = r(m),
      T = {
        day: formatDateKey(N),
        date: N,
        hours: new Array(24).fill(0),
        total: 0,
      };
    (o.push(T), l.set(T.day, T));
  }
  const c = new Set();
  for (let m = n; m < n * 2; m++) c.add(formatDateKey(r(m)));
  const f = [],
    y = new Array(24).fill(0),
    b = Array.from(
      {
        length: 7,
      },
      () => new Array(24).fill(0),
    ),
    D = new Set();
  let C = 0;
  for (const m of t) {
    D.add(m.day);
    const N = l.get(m.day);
    if (!N) {
      c.has(m.day) && C++;
      continue;
    }
    const T = Math.floor(m.minute / 60);
    (N.hours[T]++, N.total++, y[T]++, b[m.clock.getDay()][T]++, f.push(m));
  }
  let p = null;
  for (let m = 0; m < 24; m++) {
    const N = y[m] + y[(m + 1) % 24];
    N &&
      (!p || N > p.count || (N === p.count && y[m] > y[p.hour])) &&
      (p = {
        hour: m,
        count: N,
      });
  }
  let O = null;
  for (const m of o) m.total && (!O || m.total > O.total) && (O = m);
  let j = 0,
    h = D.has(formatDateKey(r(0))) ? 0 : 1;
  for (; D.has(formatDateKey(r(h)));) (j++, h++);
  return {
    days: o,
    items: f,
    total: f.length,
    previousTotal: C,
    activeDays: o.filter((m) => m.total > 0).length,
    hourTotals: y,
    weekdayHours: b,
    peak: p,
    busiestDay: O,
    streak: j,
  };
}
function getRangeStartTime(t, n, s) {
  const a = getZonedDayStart(n, s, -(t - 1));
  return (s ? reinterpretLocalDateInTimeZone(a, s) : a).getTime();
}
function countLabelsInRange(t, n, s) {
  const a = new Map();
  for (const r of t)
    if (
      !(!r.labels?.length || r.mailbox === "trash" || r.mailbox === "spam") &&
      !(s && !s.has(r.accountId)) &&
      !(Date.parse(r.lastMessageAt) < n)
    )
      for (const o of r.labels) {
        const l = o.toLowerCase();
        a.set(l, (a.get(l) ?? 0) + 1);
      }
  return a;
}
const jobPlatformNames = {
    "myworkday.com": "Workday",
    "myworkdayjobs.com": "Workday",
    "greenhouse.io": "Greenhouse",
    "greenhouse-mail.io": "Greenhouse",
    "lever.co": "Lever",
    "ashbyhq.com": "Ashby",
    "icims.com": "iCIMS",
    "smartrecruiters.com": "SmartRecruiters",
    "jobvite.com": "Jobvite",
    "taleo.net": "Taleo",
    "successfactors.com": "SuccessFactors",
    "workable.com": "Workable",
    "bamboohr.com": "BambooHR",
    "linkedin.com": "LinkedIn",
    "indeed.com": "Indeed",
    "indeedemail.com": "Indeed",
    "ziprecruiter.com": "ZipRecruiter",
    "glassdoor.com": "Glassdoor",
    "dice.com": "Dice",
    "wellfound.com": "Wellfound",
    "jobright.ai": "Jobright",
  },
  secondLevelSuffixes = new Set(["co", "com", "org", "net", "ac", "gov", "edu"]);
function getRegistrableDomain(t) {
  const s = (t.split("@").pop() ?? "").trim().toLowerCase().split(".").filter(Boolean),
    a = s.length > 2 && s[s.length - 1].length === 2 && secondLevelSuffixes.has(s[s.length - 2]) ? 3 : 2;
  return s.slice(-a).join(".");
}
function getTopSenderSites(t, n = 5) {
  const s = new Map();
  for (const a of t) {
    const r = getRegistrableDomain(a.senderEmail);
    r && s.set(r, (s.get(r) ?? 0) + 1);
  }
  return [...s]
    .sort((a, r) => r[1] - a[1] || a[0].localeCompare(r[0]))
    .slice(0, n)
    .map(([a, r]) => ({
      site: a,
      name: jobPlatformNames[a] ?? a,
      count: r,
    }));
}
function getDaypart(t) {
  return t >= 5 && t < 9
    ? "early"
    : t >= 9 && t < 12
      ? "morning"
      : t >= 12 && t < 17
        ? "afternoon"
        : t >= 17 && t < 21
          ? "evening"
          : "night";
}
function assignMinuteLanes(t, n, s) {
  const a = [];
  return t.map((r) => {
    let o = a.findIndex((l) => r - l >= n);
    return (o === -1 && (o = Math.min(a.length, s - 1)), (a[o] = r), o);
  });
}
const interviewStageOrder = ["screen", "technical", "manager", "panel", "final", "other"],
  MIN_INTERVIEW_MINUTES = 5,
  MAX_INTERVIEW_MINUTES = 540,
  INTERVIEW_TITLE_PATTERN =
    /\b(interview(s|ing)?|screen(ing)?|recruiter|hiring (manager|lead|team)|panel|loop|on-?site|super ?day|round \d|(1st|2nd|3rd|first|second|third|next|final) round|technical|tech (chat|screen|call|interview)|coding|system design|behaviou?ral|case study|live coding|pair programming|whiteboard|intro(ductory)? call|meet the team|talent (acquisition|partner))\b/i,
  NON_INTERVIEW_TITLE_PATTERN =
    /\b(debrief|prep|prepare|preparing|preparation|practice|mock|rehears(al|e|ing)|hold|block|busy|focus time|ooo|out of office|availability|onboarding|orientation|training|webinar|info(rmation)? session|open house|career fair|job fair|learn more|office hours|reminder|canceled|cancelled)\b/i,
  NOT_AN_INTERVIEW_NOTE_PATTERN = /^not an interview\b/i,
  recruitingPlatformDomains = new Set([
    "goodtime.io",
    "greenhouse.io",
    "greenhouse-mail.io",
    "lever.co",
    "ashbyhq.com",
    "paradox.ai",
    "calendly.com",
    "modernloop.io",
    "gem.com",
    "myworkday.com",
    "myworkdayjobs.com",
    "icims.com",
    "smartrecruiters.com",
    "jobvite.com",
    "hirevue.com",
    "workable.com",
    "bamboohr.com",
    "recruitee.com",
    "teamtailor.com",
    "breezy.hr",
    "jazzhr.com",
    "karat.io",
    "karat.com",
    "coderpad.io",
    "codesignal.com",
    "hackerrank.com",
    "prelude.co",
    "yello.co",
    "avature.net",
  ]),
  personalMailDomains = new Set([
    "gmail.com",
    "googlemail.com",
    "outlook.com",
    "hotmail.com",
    "live.com",
    "msn.com",
    "yahoo.com",
    "ymail.com",
    "icloud.com",
    "me.com",
    "mac.com",
    "aol.com",
    "proton.me",
    "protonmail.com",
    "pm.me",
    "gmx.com",
    "gmx.net",
    "zoho.com",
    "yandex.com",
    "mail.com",
    "fastmail.com",
    "hey.com",
  ]),
  interviewStagePatterns = [
    ["final", /\b(final|super ?day|on-?site|executive|vp|cto|ceo|coo|founders?)\b/i],
    ["panel", /\b(panel|loop)\b/i],
    [
      "technical",
      /\b(technical|tech|coding|code|system design|architecture|live cod(e|ing)|pair(ing)?|whiteboard|take-?home|case (study|interview))\b/i,
    ],
    ["manager", /\b(hiring (manager|lead)|manager|director|team lead|head of)\b/i],
    [
      "screen",
      /\b(screen(ing)?|recruiter|recruiting|talent|hr|phone|intro(ductory|duction)?|initial|(first|1st) round)\b/i,
    ],
  ],
  INVITATION_PREFIX_PATTERN =
    /^\s*(updated invitation|invitation|new event|accepted|tentatively accepted|fwd?|re)\s*:\s*/i,
  titleStopWords = new Set(
    "interview interviews interviewing virtual video phone call chat screen screening recruiter recruiting hiring manager lead panel loop onsite on-site technical tech coding system design architecture behavioral behavioural final round initial intro introductory introduction first second third next 1st 2nd 3rd meeting sync conversation discussion zoom teams google meet microsoft webex with and the for your my our a an of to x w/ minute minutes min mins hour hours between".split(
      " ",
    ),
  ),
  TRAILING_ROLE_WORD_PATTERN =
    /(^|\s)(team|recruiters?|recruiting|managers?|lead|interviewers?|panel|candidates?|engineers?|founders?|hr|talent|(talent|hiring) partners?|me|us|you|them)$/i,
  EMAIL_ADDRESS_PATTERN = /[^\s<>(),;:"']+@[^\s<>(),;:"']+\.[a-z]{2,}/i;
function buildCandidateNameMatchers(t) {
  const n = [],
    s = [],
    a = new Set();
  for (const r of new Set(
    t.map((o) =>
      o
        .replace(/\([^)]*\)/g, " ")
        .trim()
        .toLowerCase(),
    ),
  )) {
    const o = r.split(/\s+/).filter(Boolean);
    if (o.length < 2) continue;
    const l = `(?<![\\p{L}\\p{N}])${o.map(escapeRegExp).join("\\s+")}(?![\\p{L}\\p{N}])`;
    (n.push(new RegExp(l, "iu")), s.push(new RegExp(l, "giu")), a.add(o[0]));
  }
  return {
    find: n,
    strip: s,
    first: a,
  };
}
function escapeRegExp(t) {
  return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function parseInterviewNote(t) {
  let n = null,
    s = null,
    a = false;
  for (const r of t ? parseLabeledLines(t) : []) {
    const o = r.label?.toLowerCase();
    o === "stage"
      ? (n ??= r.text)
      : o === "company" || o === "employer"
        ? (s ??= r.text)
        : !o && NOT_AN_INTERVIEW_NOTE_PATTERN.test(r.text) && (a = true);
  }
  return {
    stage: n,
    company: s,
    leftOut: a,
  };
}
function getOrganizerDomain(t) {
  const n = t ? EMAIL_ADDRESS_PATTERN.exec(t)?.[0] : undefined;
  if (!n || n.toLowerCase().endsWith("calendar.google.com")) return null;
  const s = getRegistrableDomain(n);
  return s && !personalMailDomains.has(s) ? s : null;
}
function detectInterviewStage(t) {
  for (const [n, s] of interviewStagePatterns) if (s.test(t)) return n;
  return null;
}
function cleanCompanyName(t, n) {
  const s = t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").replace(/\s+/g, " ");
  return !new RegExp("\\p{L}", "u").test(s) ||
    s.split(" ").length > 4 ||
    TRAILING_ROLE_WORD_PATTERN.test(s) ||
    n.first.has(s.toLowerCase())
    ? null
    : s;
}
function extractCompanyFromTitle(t, n) {
  let s = t
    .replace(INVITATION_PREFIX_PATTERN, "")
    .replace(/\s*[([{][^)\]}]*[)\]}]/g, " ")
    .replace(/\s@\s.*$/, "");
  for (const r of n.strip) s = s.replace(r, " ");
  const a = /\b(?:with|at)\s+(.+)$/i.exec(s);
  if (a) {
    const r = cleanCompanyName(a[1], n);
    if (r) return r;
    s = s.slice(0, a.index);
  }
  for (const r of s.split(/\s+[-–—|/]\s+|:\s+/)) {
    if (r.includes("<>")) continue;
    const o = r.split(/\s+/).filter((c) => !titleStopWords.has(c.toLowerCase())),
      l = cleanCompanyName(o.join(" "), n);
    if (l) return l;
  }
  return null;
}
function isInterviewEvent(t, n, s, a) {
  if (NON_INTERVIEW_TITLE_PATTERN.test(t.title) || (n && NON_INTERVIEW_TITLE_PATTERN.test(n))) return false;
  if (
    n ||
    INTERVIEW_TITLE_PATTERN.test(t.title) ||
    (t.linkedThreadId && s.interviewThreadIds.has(t.linkedThreadId)) ||
    a.find.some((o) => o.test(t.title))
  )
    return true;
  const r = getOrganizerDomain(t.organizer);
  return r !== null && recruitingPlatformDomains.has(r);
}
function extractInterviews(t, n, s) {
  const a = buildCandidateNameMatchers(n.candidateNames),
    r = [];
  for (const o of t) {
    if (o.isAllDay || o.rsvp === "declined") continue;
    const l = Date.parse(o.startAt),
      c = Date.parse(o.endAt),
      f = Math.round((c - l) / 6e4);
    if (!(f >= MIN_INTERVIEW_MINUTES && f <= MAX_INTERVIEW_MINUTES)) continue;
    const y = parseInterviewNote(n.notes.get(o.id));
    if (y.leftOut || !isInterviewEvent(o, y.stage, n, a)) continue;
    const b = getOrganizerDomain(o.organizer);
    r.push({
      ...buildTimeMoment(l, s),
      eventId: o.id,
      accountId: o.accountId,
      title: o.title,
      endAt: c,
      minutes: f,
      stage: (y.stage && detectInterviewStage(y.stage)) || detectInterviewStage(o.title) || "other",
      stageNote: y.stage,
      company:
        y.company?.trim() || extractCompanyFromTitle(o.title, a) || (b && !recruitingPlatformDomains.has(b) ? b : null),
      rsvp: o.rsvp,
      iCalUid: o.iCalUid,
    });
  }
  return r.sort((o, l) => o.at - l.at);
}
function dedupeInterviews(t, n) {
  const s = [],
    a = new Map();
  for (const r of t) {
    const o = r.iCalUid ? `uid|${r.iCalUid}|${r.at}` : `title|${r.title.trim().toLowerCase()}|${r.at}|${r.endAt}`,
      l = a.get(o);
    l === undefined ? (a.set(o, s.length), s.push(r)) : n && !n(s[l]) && n(r) && (s[l] = r);
  }
  return s;
}
function countInterviewsByStage(t) {
  const n = Object.fromEntries(interviewStageOrder.map((s) => [s, 0]));
  for (const s of t) n[s.stage]++;
  return n;
}
const COMPANY_SUFFIX_PATTERN = /\b(inc|llc|ltd|limited|corp|corporation|co|company|gmbh|plc|holdings?)\b\.?/gi;
function isDomainLike(t) {
  return !/\s/.test(t) && t.includes(".");
}
function normalizeCompanyKey(t) {
  return (isDomainLike(t) ? getRegistrableDomain(t).split(".")[0] : t.toLowerCase())
    .replace(COMPANY_SUFFIX_PATTERN, "")
    .replace(/[^\p{L}\p{N}]+/gu, "");
}
function getTopCompanies(t, n = 5) {
  const s = new Map();
  for (const { company } of t) {
    const o = company ? normalizeCompanyKey(company) : "";
    if (!company || !o) continue;
    const l = s.get(o) ?? {
      names: new Map(),
      count: 0,
    };
    (l.count++, l.names.set(company, (l.names.get(company) ?? 0) + 1), s.set(o, l));
  }
  const a = [...s]
    .map(([r, { names: o, count: l }]) => {
      const [c] = [...o].sort(([f, y], [b, D]) => Number(isDomainLike(f)) - Number(isDomainLike(b)) || D - y)[0];
      return {
        key: r,
        name: c,
        count: l,
      };
    })
    .sort((r, o) => o.count - r.count || r.name.localeCompare(o.name));
  return {
    rows: a.slice(0, n),
    total: a.length,
  };
}
function assignRangeLanes(t, n, s) {
  const a = [];
  return t.map(({ start, end }) => {
    let l = a.findIndex((c) => start >= c);
    return (l === -1 && (l = Math.min(a.length, s - 1)), (a[l] = Math.max(a[l] ?? 0, end, start + n)), l);
  });
}
const timeFormatter = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }),
  hourFormatter = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
  }),
  shortWeekdayDateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }),
  longWeekdayDateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }),
  shortMonthDayFormatter = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }),
  shortWeekdayFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
  }),
  longWeekdayFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
  }),
  decimalFormatter = new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 1,
  }),
  USES_12_HOUR_CLOCK = /^h1[12]$/.test(hourFormatter.resolvedOptions().hourCycle ?? ""),
  weekdayReferenceDate = new Date(2023, 0, 1),
  accentColors = ["var(--primary)", "var(--ai)", "var(--accent-pink)", "var(--tone-teal)", "var(--warning)"];
function getReferenceDateAtHour(t) {
  return new Date(
    weekdayReferenceDate.getFullYear(),
    weekdayReferenceDate.getMonth(),
    weekdayReferenceDate.getDate(),
    t,
  );
}
function formatHourRange(t, n = 1) {
  const s = t + n;
  return s >= 24
    ? `${hourFormatter.format(getReferenceDateAtHour(t))} – ${hourFormatter.format(getReferenceDateAtHour(s % 24))}`
    : hourFormatter.formatRange(getReferenceDateAtHour(t), getReferenceDateAtHour(s));
}
function formatHourTick(t) {
  return USES_12_HOUR_CLOCK ? `${t % 12 || 12}${t < 12 ? "a" : "p"}` : String(t);
}
function getReferenceDateAtMinute(t) {
  return new Date(
    weekdayReferenceDate.getFullYear(),
    weekdayReferenceDate.getMonth(),
    weekdayReferenceDate.getDate(),
    0,
    t,
  );
}
function formatDuration(t) {
  const n = Math.floor(t / 60),
    s = t % 60;
  return n ? (s ? `${n} h ${s} min` : `${n} h`) : `${s} min`;
}
function formatRelativeDayLabel(t, n) {
  return t === 0 ? "Today" : t === 1 ? "Tomorrow" : t === -1 ? "Yesterday" : longWeekdayDateFormatter.format(n);
}
const axisHourTicks = [0, 3, 6, 9, 12, 15, 18, 21],
  HEATMAP_GRID_CLASS = "grid-cols-[92px_minmax(0,1fr)_36px]";
function getHeatLevel(t, n) {
  return t && n ? Math.min(4, Math.ceil((t / n) * 4)) : 0;
}
function ToneIconBadge({ tone, Icon, className }) {
  return (
    <span
      aria-hidden="true"
      style={{
        "--tone": tone,
      }}
      className={k("soft-tone flex size-7 shrink-0 items-center justify-center rounded-[10px]", className)}
    >
      {<Icon className="size-3.5" />}
    </span>
  );
}
function InitialsBadge({ color, text, size = "md" }) {
  return (
    <span
      aria-hidden="true"
      style={{
        backgroundColor: color,
      }}
      className={k(
        "flex shrink-0 items-center justify-center rounded-full font-bold text-white",
        size === "sm" ? "size-5 text-[8.5px]" : "size-6 text-[9.5px]",
      )}
    >
      <span translate="no">{text}</span>
    </span>
  );
}
function OwnerChip({ owner }) {
  return (
    <span className="inline-flex max-w-32 shrink-0 items-center gap-1 rounded-full bg-card px-2 py-0.5 text-[10.5px] font-medium text-foreground/80 ring-1 ring-border">
      <span
        aria-hidden="true"
        style={{
          backgroundColor: owner.avatarHex,
        }}
        className="size-2 shrink-0 rounded-full"
      />
      <span className="truncate">{owner.name}</span>
    </span>
  );
}
function MetricCard({ tone, Icon, label, value, note, info }) {
  return (
    <div
      style={{
        "--tone": tone,
      }}
      className="tone-card flex min-w-0 flex-col rounded-[20px] border p-4"
    >
      <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        {<ToneIconBadge tone={tone} Icon={Icon} />}
        <span className="min-w-0 truncate">{label}</span>
        {info && (
          <AppTooltip>
            <AppTooltipTrigger asChild={true}>
              <button
                type="button"
                aria-label={`What ${label} counts`}
                className="-my-1 -mr-1 ml-auto flex size-6 shrink-0 items-center justify-center rounded-full text-faint transition-colors hover:text-foreground cursor-help focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Info className="size-3.5" />
              </button>
            </AppTooltipTrigger>
            <AppTooltipContent className="max-w-64 leading-snug">{info}</AppTooltipContent>
          </AppTooltip>
        )}
      </span>
      <span className="type-display mt-3 truncate text-[26px] font-semibold text-foreground tabular-nums">{value}</span>
      <span className="mt-1 text-[11.5px] text-muted-foreground">{note}</span>
    </div>
  );
}
function ComparisonNote({ current, before, rangeDays }) {
  const a = rangeDays === 1 ? "yesterday" : `the ${rangeDays} days before`,
    r = current - before;
  if (!r)
    return (
      <>
        {"Same as "}
        {a}
      </>
    );
  const O = r > 0 ? TrendingUp : TrendingDown;
  return (
    <span className="inline-flex items-center gap-1">
      {<O aria-hidden="true" className={k("size-3.5 shrink-0", r > 0 ? "text-success" : "text-(--accent-pink)")} />}
      {formatNumber(Math.abs(r))} {r > 0 ? "more" : "fewer"}
      {" than "}
      {a}
    </span>
  );
}
function ActivityHeatmap({ analysis, rangeDays, noun, idle, byWeekday, onByWeekday, pickedDay, onPickDay }) {
  const [f, y] = React.useState(null),
    b = React.useMemo(
      () =>
        byWeekday
          ? analysis.weekdayHours.map((h, m) => {
              const N = new Date(
                weekdayReferenceDate.getFullYear(),
                weekdayReferenceDate.getMonth(),
                weekdayReferenceDate.getDate() + m,
              );
              return {
                key: `weekday-${m}`,
                label: shortWeekdayFormatter.format(N),
                hint: `${longWeekdayFormatter.format(N)}s`,
                hours: h,
                total: h.reduce((T, w) => T + w, 0),
                pickable: false,
                today: false,
              };
            })
          : analysis.days.map((h, m) => ({
              key: h.day,
              label: m === 0 ? "Today" : m === 1 ? "Yesterday" : shortWeekdayDateFormatter.format(h.date),
              hint: longWeekdayDateFormatter.format(h.date),
              hours: h.hours,
              total: h.total,
              pickable: true,
              today: m === 0,
            })),
      [analysis, byWeekday],
    ),
    D = React.useMemo(() => Math.max(0, ...b.flatMap((h) => h.hours)), [b]),
    C = React.useCallback(
      (h, m) =>
        y(
          h
            ? {
                kind: "cell",
                key: h,
                hour: m,
              }
            : null,
        ),
      [],
    ),
    p = React.useCallback(
      (h) =>
        y(
          h === null
            ? null
            : {
                kind: "hour",
                hour: h,
              },
        ),
      [],
    ),
    O = f?.kind === "cell" ? b.find((h) => h.key === f.key) : undefined,
    j =
      f?.kind === "cell" && O
        ? `${O.hint}, ${formatHourRange(f.hour)}: ${formatCount(O.hours[f.hour], noun)}`
        : f?.kind === "hour"
          ? `${formatHourRange(f.hour)}: ${formatCount(analysis.hourTotals[f.hour], noun)} ${rangeDays === 1 ? "today" : `across these ${rangeDays} days`}`
          : idle;
  return (
    <section aria-labelledby="analysis-hours" className="analysis-card rounded-[22px] border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="analysis-hours" className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
          {<ToneIconBadge tone="var(--lens)" Icon={Clock3} />}
          Hour by hour
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          {rangeDays >= 14 && (
            <div
              role="group"
              aria-label="Rows"
              className="relative inline-flex h-7 items-center rounded-full border border-border bg-surface-subtle p-0.5 text-[11px]"
            >
              <ActiveIndicator
                axis="x"
                activeKey={byWeekday ? "weekdays" : "days"}
                className="raised-pill rounded-full"
              />
              {[false, true].map((h) => (
                <button
                  key={String(h)}
                  type="button"
                  aria-pressed={byWeekday === h}
                  data-tab-active={byWeekday === h ? "" : undefined}
                  onClick={() => onByWeekday(h)}
                  className={k(
                    "pressable relative h-6 rounded-full px-2.5 font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    byWeekday === h ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {h ? "By weekday" : "Each day"}
                </button>
              ))}
            </div>
          )}
          <span aria-hidden="true" className="flex items-center gap-1 text-[10.5px] text-muted-foreground">
            Fewer
            {[0, 1, 2, 3, 4].map((h) => (
              <span key={h} data-level={h} className="heat-cell size-3 rounded-[4px]" />
            ))}
            More
          </span>
        </div>
      </div>
      <div aria-hidden="true" className={k("mt-3.5 grid gap-2 px-1.5 pb-1", HEATMAP_GRID_CLASS)}>
        <span />
        <span className="grid grid-cols-24 gap-[3px] text-[10px] text-muted-foreground">
          {axisHourTicks.map((h) => (
            <span key={h} className="col-span-3">
              {formatHourTick(h)}
            </span>
          ))}
        </span>
        <span className="text-right text-[10px] text-muted-foreground">Total</span>
      </div>
      <HeatmapRows rows={b} busiest={D} noun={noun} pickedKey={pickedDay} onPoint={C} onPick={onPickDay} />
      <HeatmapTotalsRow totals={analysis.hourTotals} peak={analysis.peak} total={analysis.total} onPoint={p} />
      <p className="mt-3 rounded-full bg-surface-subtle px-3 py-1.5 text-center text-[11.5px] text-muted-foreground tabular-nums">
        {j}
      </p>
    </section>
  );
}
const HeatmapRows = React.memo(function ({ rows, busiest, noun, pickedKey, onPoint, onPick }) {
  return (
    <div
      className={k("flex flex-col gap-0.5", rows.length > 14 && "max-h-[300px] overflow-y-auto overscroll-contain")}
      onPointerOver={(c) => {
        const f = c.target.closest("[data-hour]"),
          y = f?.closest("[data-row]")?.dataset.row;
        f && y && onPoint(y, Number(f.dataset.hour));
      }}
      onPointerLeave={() => onPoint(null, 0)}
    >
      {rows.map((c) => {
        const f = c.pickable && c.key === pickedKey,
          y = (
            <>
              <span
                className={k(
                  "truncate text-[11px]",
                  c.today ? "font-semibold text-(--lens-ink)" : "text-muted-foreground",
                )}
              >
                {c.label}
              </span>
              <span aria-hidden="true" className="grid grid-cols-24 gap-[3px]">
                {c.hours.map((D, C) => (
                  <span
                    key={C}
                    data-hour={C}
                    data-level={getHeatLevel(D, busiest)}
                    className="heat-cell flex h-[18px] items-center justify-center rounded-[5px] text-[9.5px] font-semibold tabular-nums"
                  >
                    {D || null}
                  </span>
                ))}
              </span>
              <span
                className={k(
                  "text-right text-[11px] font-semibold tabular-nums",
                  c.total ? "text-foreground" : "text-faint",
                )}
              >
                {formatNumber(c.total)}
              </span>
            </>
          ),
          b = k("grid w-full items-center gap-2 rounded-[10px] px-1.5 py-[3px]", HEATMAP_GRID_CLASS);
        return c.pickable ? (
          <button
            key={c.key}
            type="button"
            data-row={c.key}
            aria-pressed={f}
            aria-label={`${c.hint}: ${formatCount(c.total, noun)}`}
            onClick={() => onPick(c.key)}
            className={k(
              b,
              "text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              f
                ? "bg-[color-mix(in_oklab,var(--lens)_12%,var(--card))] dark:bg-[color-mix(in_oklab,var(--lens)_16%,var(--card))]"
                : "hover:bg-(--spark-row-hover)",
            )}
          >
            {y}
          </button>
        ) : (
          <div key={c.key} data-row={c.key} className={b}>
            {y}
          </div>
        );
      })}
    </div>
  );
});
function HeatmapTotalsRow({ totals, peak, total, onPoint }) {
  const r = Math.max(0, ...totals),
    o = (l) => peak !== null && (l === peak.hour || l === (peak.hour + 1) % 24);
  return (
    <div
      className={k("mt-3 grid items-end gap-2 border-t border-dashed border-border px-1.5 pt-3", HEATMAP_GRID_CLASS)}
      onPointerOver={(l) => {
        const c = l.target.closest("[data-hour]");
        c && onPoint(Number(c.dataset.hour));
      }}
      onPointerLeave={() => onPoint(null)}
    >
      <span className="pb-0.5 text-[11px] text-muted-foreground">Every day</span>
      <span aria-hidden="true" className="grid h-[76px] grid-cols-24 items-end gap-[3px]">
        {totals.map((l, c) => (
          <span key={c} data-hour={c} className="flex h-full flex-col items-center justify-end gap-1">
            {l > 0 && <span className="text-[9.5px] font-semibold text-muted-foreground tabular-nums">{l}</span>}
            <span
              data-peak={o(c) ? "" : undefined}
              data-empty={l ? undefined : ""}
              style={{
                height: l ? Math.max(4, Math.round((l / r) * 52)) : 3,
              }}
              className="hour-bar w-full rounded-t-[6px] rounded-b-[3px]"
            />
          </span>
        ))}
      </span>
      <span className="pb-0.5 text-right text-[11px] font-semibold tabular-nums">{formatNumber(total)}</span>
    </div>
  );
}
function DayNavigationHeader({ id, offset, date, olderDay, newerDay, onPickDay, children }) {
  const c = formatRelativeDayLabel(offset, date);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {<ToneIconBadge tone="var(--accent-pink)" Icon={CalendarDays} />}
        <h3 id={id} className="text-[13px] font-semibold text-foreground">
          {c}
        </h3>
        {Math.abs(offset) <= 1 && (
          <span className="text-xs text-muted-foreground">{longWeekdayDateFormatter.format(date)}</span>
        )}
        {children}
      </div>
      <div className="flex items-center gap-1">
        <DayNavigationButton label="Day before" disabled={!olderDay} onClick={() => olderDay && onPickDay(olderDay)}>
          {<ChevronLeft className="size-4" />}
        </DayNavigationButton>
        <DayNavigationButton label="Day after" disabled={!newerDay} onClick={() => newerDay && onPickDay(newerDay)}>
          {<ChevronRight className="size-4" />}
        </DayNavigationButton>
      </div>
    </div>
  );
}
function DayNavigationButton({ label, disabled, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="pressable flex size-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground disabled:opacity-40 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </button>
  );
}
function DayTrack({ height, nowMinute, children }) {
  return (
    <>
      <div
        style={{
          height,
        }}
        className="day-track relative overflow-hidden rounded-[16px]"
      >
        <div className="absolute inset-x-2.5 inset-y-0">
          {axisHourTicks.slice(1).map((a) => (
            <span
              key={a}
              aria-hidden="true"
              style={{
                left: `${(a / 24) * 100}%`,
              }}
              className="absolute inset-y-2 w-px bg-foreground/8"
            />
          ))}
          {nowMinute !== null && (
            <span
              aria-hidden="true"
              style={{
                left: `${(nowMinute / 1440) * 100}%`,
              }}
              className="absolute inset-y-1.5 w-0.5 -translate-x-1/2 rounded-full bg-(--lens-ink)/60"
            />
          )}
          {children}
        </div>
      </div>
      <div aria-hidden="true" className="relative mx-2.5 mt-1 h-3.5 text-[10px] text-muted-foreground">
        {axisHourTicks.map((a) => (
          <span
            key={a}
            style={{
              left: `${(a / 24) * 100}%`,
            }}
            className={k("absolute", a > 0 && "-translate-x-1/2")}
          >
            {formatHourTick(a)}
          </span>
        ))}
      </div>
    </>
  );
}
function BreakdownCard({ Icon, tone, title, rows, scale, empty, note }) {
  const c = scale ?? Math.max(1, ...rows.map((b) => b.count)),
    f = rows.some((b) => b.count > 0),
    y = rows.some((b) => b.share);
  return (
    <section className="analysis-card flex flex-col rounded-[22px] border p-4">
      <h3 className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
        {<ToneIconBadge tone={tone} Icon={Icon} />}
        {title}
      </h3>
      {f ? (
        <ul className="mt-3.5 flex flex-col gap-3">
          {rows.map((b) => (
            <li key={b.key}>
              <div className="flex min-w-0 items-center gap-2 text-xs">
                {b.lead}
                <span className="min-w-0 truncate text-foreground/85">{b.label}</span>
                {b.hint}
                <span className="ml-auto font-semibold text-foreground tabular-nums">{formatNumber(b.count)}</span>
                {y && (
                  <span className="w-9 shrink-0 text-right text-[11px] text-muted-foreground tabular-nums">
                    {b.share}
                  </span>
                )}
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)]">
                <div
                  style={{
                    width: `${Math.min(100, (b.count / c) * 100)}%`,
                    backgroundColor: b.color,
                  }}
                  className="h-full rounded-full"
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs text-muted-foreground">{empty}</p>
      )}
      {note && f && <p className="mt-auto pt-3.5 text-[11px] text-muted-foreground">{note}</p>}
    </section>
  );
}
const interviewStageMeta = {
    screen: {
      label: "Recruiter screen",
      tone: "var(--tone-teal)",
      Icon: PhoneCall,
    },
    technical: {
      label: "Technical",
      tone: "var(--primary)",
      Icon: Code2,
    },
    manager: {
      label: "Hiring manager",
      tone: "var(--ai)",
      Icon: BriefcaseBusiness,
    },
    panel: {
      label: "Panel",
      tone: "var(--accent-pink)",
      Icon: Users2,
    },
    final: {
      label: "Final round",
      tone: "var(--warning)",
      Icon: Flag,
    },
    other: {
      label: "Other",
      tone: "var(--faint)",
      Icon: MessagesSquare,
    },
  },
  MAX_PADDED_DAYS = 60,
  percentFormatter = new Intl.NumberFormat(undefined, {
    style: "percent",
    maximumFractionDigits: 1,
  }),
  INTERVIEWS_INFO_TEXT =
    "Events on your calendars that are interviews, by their titles, their notes, or the Interview mail they came with. Declined and all-day events, preps and debriefs aren’t counted. Write “Not an interview” in an event’s note to leave it out.";
function InterviewsAnalysis({
  analysis,
  interviews,
  rangeDays,
  applications,
  whoTitle,
  whoRows,
  byWeekday,
  onByWeekday,
  pickedDay,
  onShowDay,
  onPickDay,
  timelineRef,
  zone,
  ownerOf,
  onOpenEvent,
  onOpenCalendar,
}) {
  const h = useCurrentMinute(),
    m = React.useMemo(() => interviews.filter((v) => v.endAt > h), [interviews, h]),
    N = analysis.days[0],
    T = m.at(-1)?.day ?? null,
    w = React.useMemo(() => {
      const v = [];
      if (T && T > N.day)
        for (let B = 1; B <= MAX_PADDED_DAYS; B++) {
          const G = new Date(N.date.getFullYear(), N.date.getMonth(), N.date.getDate() + B);
          if (
            (v.unshift({
              day: formatDateKey(G),
              date: G,
            }),
            v[0].day >= T)
          )
            break;
        }
      return [...v, ...analysis.days];
    }, [T, N, analysis.days]),
    P = w.indexOf(N),
    H = React.useMemo(() => {
      const v = countInterviewsByStage(analysis.items);
      return interviewStageOrder.flatMap((B) => {
        const G = interviewStageMeta[B];
        return B === "other" && !v.other
          ? []
          : [
              {
                key: B,
                label: G.label,
                count: v[B],
                color: G.tone,
                lead: <ToneIconBadge tone={G.tone} Icon={G.Icon} className="size-6 rounded-[8px]" />,
                share: analysis.total ? `${Math.round((v[B] / analysis.total) * 100)}%` : undefined,
              },
            ];
      });
    }, [analysis.items, analysis.total]),
    K = React.useMemo(() => getTopCompanies(analysis.items), [analysis.items]),
    ee = React.useMemo(
      () =>
        K.rows.map((v, B) => ({
          key: v.key,
          label: v.name,
          count: v.count,
          color: accentColors[B % accentColors.length],
        })),
      [K],
    );
  if (!interviews.length) return <InterviewsEmptyState onOpenCalendar={onOpenCalendar} />;
  let g = w.findIndex((v) => v.day === pickedDay);
  if (g < 0) {
    const v = m.find((X) => X.day > N.day)?.day,
      B = v ? w.findIndex((X) => X.day === v) : -1,
      G = analysis.days.findIndex((X) => X.total > 0);
    g = N.total || (B < 0 && G < 0) ? P : B >= 0 ? B : P + G;
  }
  const Y = w[g],
    J = interviews.filter((v) => v.day === Y.day),
    Z = analysis.items.reduce((v, B) => v + B.minutes, 0),
    A = analysis.peak,
    _ = `${A ? `Most interviews start ${formatHourRange(A.hour, 2)}. ` : ""}Point at an hour to see how many start then${byWeekday ? "." : ", or pick a day to see them."}`;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {
          <MetricCard
            tone="var(--tone-teal)"
            Icon={CalendarClock}
            label="Interviews"
            value={formatNumber(analysis.total)}
            note={<ComparisonNote current={analysis.total} before={analysis.previousTotal} rangeDays={rangeDays} />}
            info={INTERVIEWS_INFO_TEXT}
          />
        }
        {
          <MetricCard
            tone="var(--accent-pink)"
            Icon={Hourglass}
            label="Coming up"
            value={formatNumber(m.length)}
            note={
              m.length ? (
                <NextInterviewButton interview={m[0]} now={h} today={N.date} onShow={() => onShowDay(m[0].day)} />
              ) : (
                "Nothing booked ahead yet"
              )
            }
          />
        }
        {<InterviewsPerApplicationCard interviews={analysis.total} applications={applications} />}
        {
          <MetricCard
            tone="var(--primary)"
            Icon={Timer}
            label="Time in interviews"
            value={Z ? formatDuration(Z) : "–"}
            note={
              analysis.total ? `About ${formatDuration(Math.round(Z / analysis.total))} each` : "None in these days"
            }
          />
        }
      </div>
      <ActivityHeatmap
        analysis={analysis}
        rangeDays={rangeDays}
        noun="interview"
        idle={_}
        byWeekday={byWeekday}
        onByWeekday={onByWeekday}
        pickedDay={Y.day}
        onPickDay={onShowDay}
      />
      <div className="grid gap-4 md:grid-cols-3">
        {
          <BreakdownCard
            Icon={Workflow}
            tone="var(--lens)"
            title="By stage"
            rows={H}
            scale={analysis.total || undefined}
            empty="No interviews in these days."
            note={analysis.total ? "From each event’s note, else its title." : undefined}
          />
        }
        {
          <BreakdownCard
            Icon={Users}
            tone="var(--primary)"
            title={whoTitle}
            rows={whoRows}
            empty="No interviews in these days."
          />
        }
        {
          <BreakdownCard
            Icon={Building}
            tone="var(--ai)"
            title="Companies"
            rows={ee}
            empty={analysis.total ? "Their titles and notes don’t name a company." : "No interviews in these days."}
            note={K.total > K.rows.length ? `${formatNumber(K.total)} companies in all` : undefined}
          />
        }
      </div>
      {
        <InterviewsDaySection
          timelineRef={timelineRef}
          interviews={J}
          date={Y.date}
          offset={P - g}
          now={h}
          nowMinute={g === P ? getZonedMinuteOfDay(h, zone) : null}
          olderDay={w[g + 1]?.day ?? null}
          newerDay={g > 0 ? w[g - 1].day : null}
          onPickDay={onPickDay}
          onOpen={onOpenEvent}
          ownerOf={ownerOf}
        />
      }
    </div>
  );
}
function formatInterviewStart(t, n) {
  const s = new Date(t.clock.getFullYear(), t.clock.getMonth(), t.clock.getDate()),
    a = Math.round((s.getTime() - n.getTime()) / 864e5);
  return `${a <= 1 ? formatRelativeDayLabel(a, s) : a < 7 ? shortWeekdayFormatter.format(s) : shortMonthDayFormatter.format(s)}, ${timeFormatter.format(getReferenceDateAtMinute(t.minute))}`;
}
function NextInterviewButton({ interview, now, today, onShow }) {
  const r = interview.at <= now;
  return (
    <button
      type="button"
      onClick={onShow}
      className="group inline-flex max-w-full items-center gap-1 rounded-full font-medium text-foreground/80 transition-colors hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {r && <span aria-hidden="true" className="home-live-dot text-(--accent-pink)" />}
      <span className="truncate">
        {r
          ? `On now, until ${timeFormatter.format(getReferenceDateAtMinute(interview.minute + interview.minutes))}`
          : `Next: ${formatInterviewStart(interview, today)}`}
      </span>
      {
        <ChevronRight
          aria-hidden="true"
          className="size-3 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
        />
      }
    </button>
  );
}
const INTERVIEWS_PER_APPLICATION_INFO_TEXT =
  "Interviews in these days for each application sent in them. Interviews come a while after applying, so read it as a trend.";
function InterviewsPerApplicationCard({ interviews, applications }) {
  if (applications && interviews > applications)
    return (
      <MetricCard
        tone="var(--ai)"
        Icon={Target}
        label="Per application"
        value={decimalFormatter.format(interviews / applications)}
        note={`${formatCount(interviews, "interview")} for ${formatCount(applications, "application")}`}
        info={INTERVIEWS_PER_APPLICATION_INFO_TEXT}
      />
    );
  const s = applications
    ? interviews
      ? interviews === applications
        ? `${formatCount(interviews, "interview")} for ${formatCount(applications, "application")}`
        : `About 1 in ${formatNumber(Math.round(applications / interviews))} applications`
      : `Out of ${formatCount(applications, "application")}`
    : applications === null
      ? "Turn on Application Received to compare"
      : "No applications in these days";
  return (
    <MetricCard
      tone="var(--ai)"
      Icon={Target}
      label="Interview rate"
      value={applications ? percentFormatter.format(interviews / applications) : "–"}
      note={s}
      info={INTERVIEWS_PER_APPLICATION_INFO_TEXT}
    />
  );
}
function InterviewsDaySection({
  timelineRef,
  interviews,
  date,
  offset,
  now,
  nowMinute,
  olderDay,
  newerDay,
  onPickDay,
  onOpen,
  ownerOf,
}) {
  const D = interviews.map((w) => ({
      start: w.minute,
      end: Math.min(1440, w.minute + w.minutes),
    })),
    C = assignRangeLanes(D, 23, 3),
    p = Math.max(1, ...C.map((w) => w + 1)),
    O = interviews.reduce((w, P) => w + P.minutes, 0),
    j = interviews.filter((w) => w.endAt > now).length,
    h = interviews[0],
    m = Math.max(0, ...interviews.map((w) => w.minute + w.minutes)),
    N = [];
  for (const w of interviews) {
    const P = Math.floor(w.minute / 60),
      H = N[N.length - 1];
    H?.hour === P
      ? H.interviews.push(w)
      : N.push({
          hour: P,
          interviews: [w],
        });
  }
  const T = h
    ? interviews.length === 1
      ? `One interview, ${formatInterviewTimeRange(h)}.`
      : `First at ${timeFormatter.format(getReferenceDateAtMinute(h.minute))}, last ends at ${timeFormatter.format(getReferenceDateAtMinute(m))}. ${formatDuration(O)} of interviews.`
    : null;
  return (
    <section aria-labelledby="analysis-day" className="analysis-card rounded-[22px] border p-4">
      {
        <DayNavigationHeader
          id="analysis-day"
          offset={offset}
          date={date}
          olderDay={olderDay}
          newerDay={newerDay}
          onPickDay={onPickDay}
        >
          <span
            style={{
              "--tone": "var(--lens)",
            }}
            className="tone-pill rounded-full px-2 py-px text-[11px] font-semibold tabular-nums"
          >
            {formatCount(interviews.length, "interview")}
          </span>
          {j > 0 && j < interviews.length && (
            <span
              style={{
                "--tone": "var(--accent-pink)",
              }}
              className="tone-pill rounded-full px-2 py-px text-[11px] font-semibold tabular-nums"
            >
              {formatNumber(j)}
              {" still ahead"}
            </span>
          )}
        </DayNavigationHeader>
      }
      {T && <p className="mt-1.5 text-xs text-muted-foreground tabular-nums">{T}</p>}
      <div ref={timelineRef} className="mt-3.5 scroll-mb-4">
        <DayTrack height={36 + (p - 1) * 18} nowMinute={nowMinute}>
          {interviews.map((w, P) => {
            const H = ownerOf(w.accountId);
            return (
              <AppTooltip key={w.eventId}>
                <AppTooltipTrigger asChild={true}>
                  <span
                    aria-hidden="true"
                    data-ahead={w.endAt > now ? "" : undefined}
                    onClick={() => onOpen(w.eventId)}
                    style={{
                      "--span": H?.avatarHex ?? "var(--lens)",
                      left: `${(D[P].start / 1440) * 100}%`,
                      width: `max(14px, ${((D[P].end - D[P].start) / 1440) * 100}%)`,
                      top: 11 + C[P] * 18,
                    }}
                    className="day-span absolute h-3.5 rounded-full cursor-pointer transition-transform duration-150 hover:scale-110"
                  />
                </AppTooltipTrigger>
                <AppTooltipContent>
                  {formatInterviewTimeRange(w)}
                  {", "}
                  {w.title}
                </AppTooltipContent>
              </AppTooltip>
            );
          })}
        </DayTrack>
      </div>
      {N.length ? (
        <ol className="mt-3 flex flex-col gap-2">
          {N.map(({ hour, interviews }) => (
            <li key={hour} className="rounded-[18px] bg-surface-subtle p-1.5">
              <div className="flex items-center gap-2 px-2 pt-1 pb-1">
                <span className="text-[11px] font-semibold text-foreground/80">{formatHourRange(hour)}</span>
                <span
                  style={{
                    "--tone": "var(--lens)",
                  }}
                  className="tone-pill rounded-full px-1.5 text-[10.5px] font-semibold tabular-nums"
                >
                  {formatNumber(interviews.length)}
                </span>
              </div>
              <ul>
                {interviews.map((H) => (
                  <li key={H.eventId}>
                    {
                      <InterviewRow
                        interview={H}
                        owner={ownerOf(H.accountId)}
                        now={now}
                        laterDay={offset > 0}
                        onOpen={onOpen}
                      />
                    }
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 rounded-[18px] bg-surface-subtle px-4 py-5 text-center text-xs text-muted-foreground">
          {offset > 0 ? "Nothing booked on this day." : "No interviews on this day."}
        </p>
      )}
    </section>
  );
}
function formatInterviewTimeRange(t) {
  return timeFormatter.formatRange(getReferenceDateAtMinute(t.minute), getReferenceDateAtMinute(t.minute + t.minutes));
}
function InterviewRow({ interview, owner, now, laterDay, onOpen }) {
  const o = interviewStageMeta[interview.stage],
    l = interview.stageNote ?? (interview.stage === "other" ? null : o.label),
    c = [interview.company, l].filter(Boolean).join(" · ") || formatInterviewTimeRange(interview);
  return (
    <button
      type="button"
      onClick={() => onOpen(interview.eventId)}
      className="flex w-full min-w-0 items-center gap-2.5 rounded-[13px] px-2 py-1.5 text-left transition-colors hover:bg-card cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="w-16 shrink-0 tabular-nums">
        <span className="block text-[11.5px] font-semibold text-(--lens-ink)">
          {timeFormatter.format(getReferenceDateAtMinute(interview.minute))}
        </span>
        <span className="block text-[10.5px] text-muted-foreground">{formatDuration(interview.minutes)}</span>
      </span>
      {<ToneIconBadge tone={o.tone} Icon={o.Icon} className="size-6 rounded-[8px]" />}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-semibold text-foreground">{interview.title}</span>
        <span className="block truncate text-[11px] text-muted-foreground">{c}</span>
      </span>
      {owner && <OwnerChip owner={owner} />}
      <span className="flex min-w-16 shrink-0 items-center justify-end gap-1">
        {<InterviewStatusBadge interview={interview} now={now} laterDay={laterDay} />}
      </span>
    </button>
  );
}
const TONE_PILL_CLASS =
  "tone-pill inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold";
function InterviewStatusBadge({ interview, now, laterDay }) {
  if (interview.endAt <= now)
    return (
      <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-muted-foreground">
        <Check aria-hidden="true" className="size-3 text-success" />
        Done
      </span>
    );
  if (interview.at <= now)
    return (
      <span
        style={{
          "--tone": "var(--accent-pink)",
        }}
        className={TONE_PILL_CLASS}
      >
        <span aria-hidden="true" className="home-live-dot" />
        Now
      </span>
    );
  const a = Math.ceil((interview.at - now) / 6e4),
    r = interview.rsvp === "pending" ? "Not answered" : interview.rsvp === "tentative" ? "Maybe" : null;
  return (
    <>
      {r && (
        <span
          style={{
            "--tone": "var(--warning)",
          }}
          className={TONE_PILL_CLASS}
        >
          {r}
        </span>
      )}
      <span
        style={{
          "--tone": "var(--lens)",
        }}
        className={k(TONE_PILL_CLASS, "tabular-nums")}
      >
        {laterDay ? "Booked" : a < 60 ? `In ${a} min` : `In ${Math.round(a / 60)} h`}
      </span>
    </>
  );
}
function InterviewsEmptyState({ onOpenCalendar }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span
        aria-hidden="true"
        style={{
          "--tone": "var(--lens)",
        }}
        className="soft-tone flex size-14 items-center justify-center rounded-[20px]"
      >
        <CalendarClock className="size-6" />
      </span>
      <p className="text-sm font-semibold text-foreground">No interviews on the calendar yet</p>
      <p className="max-w-sm text-xs text-muted-foreground">
        Interviews show up here once they’re booked: events named like one, such as “Interview with Acme” or “Recruiter
        screen”, ones the Interview rule’s mail came with, and ones whose note gives a stage.
      </p>
      <button
        type="button"
        onClick={onOpenCalendar}
        className="home-cta mt-1 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Open Calendar
      </button>
    </div>
  );
}
function ProfileMailboxFilter({
  noun,
  profiles,
  profile,
  mailboxes,
  mailbox,
  everyoneCount,
  countOn,
  onPickProfile,
  onPickMailbox,
}) {
  const y = React.useRef(null),
    b = React.useRef(null),
    D = mailboxes.length > 1 ? profile : null,
    C = D?.id ?? null,
    p = profile?.id ?? null;
  useAnimatedHeight(y, `${p ?? "everyone"}|${C !== null}`);
  const O = React.useRef(p);
  return (
    React.useLayoutEffect(() => {
      const j = O.current;
      if (((O.current = p), j === p)) return;
      const h = [null, ...profiles.map((m) => m.id)];
      animateSlideIn(b.current, h.indexOf(p) - h.indexOf(j), "x");
    }, [p, profiles]),
    (
      <div ref={y} className="-mx-1 -mb-1 mt-2.5 flex flex-col gap-2 overflow-hidden px-1 pt-1 pb-1">
        <div role="group" aria-label={`Whose ${noun}`} className="flex flex-wrap items-center gap-1.5">
          <FilterChip
            tier="profile"
            active={!profile}
            label="Everyone"
            count={everyoneCount}
            onClick={() => onPickProfile(null)}
          />
          {profiles.map((j) => (
            <FilterChip
              key={j.id}
              tier="profile"
              active={profile?.id === j.id}
              label={j.name}
              count={countOn(j.accountIds)}
              lead={<InitialsBadge color={j.avatarHex} text={getInitials(j.name)} size="sm" />}
              onClick={() => onPickProfile(j.id)}
            />
          ))}
        </div>
        {D && (
          <div ref={b} role="group" aria-label={`${D.name}’s emails`} className="flex items-start gap-1.5 pl-2">
            <CornerDownRight aria-hidden="true" className="mt-[5px] size-3.5 shrink-0 text-faint" />
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
              <FilterChip
                tier="email"
                active={!mailbox}
                label="All emails"
                count={countOn(D.accountIds)}
                onClick={() => onPickMailbox(null)}
              />
              {mailboxes.map((j) => (
                <FilterChip
                  key={j.id}
                  tier="email"
                  active={mailbox?.id === j.id}
                  label={j.email}
                  count={countOn([j.id])}
                  lead={<InitialsBadge color={j.avatarHex} text={j.initial} size="sm" />}
                  onClick={() => onPickMailbox(j.id)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    )
  );
}
const filterChipTierClasses = {
    profile: {
      size: "h-7 text-[11.5px]",
      withLead: "pr-2.5 pl-1",
      plain: "px-3",
      label: "max-w-32",
      picked: "bg-foreground font-semibold text-background",
      pickedCount: "opacity-70",
    },
    email: {
      size: "h-6 text-[11px]",
      withLead: "pr-2 pl-0.5",
      plain: "px-2.5",
      label: "max-w-56",
      picked: "tone-pill font-semibold",
      pickedCount: "",
    },
  },
  MAX_FILTER_LABEL_LENGTH = 34;
function FilterChip({ tier, active, label, count, lead, onClick }) {
  const l = filterChipTierClasses[tier],
    c = tier === "email";
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      style={
        c
          ? {
              "--tone": "var(--lens-ink)",
            }
          : undefined
      }
      className={k(
        "pressable inline-flex max-w-full items-center gap-1.5 rounded-full font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        l.size,
        lead ? l.withLead : l.plain,
        active ? l.picked : "bg-card/80 text-foreground/80 ring-1 ring-border hover:text-foreground",
      )}
    >
      {lead}
      <span
        translate={c ? "no" : undefined}
        title={c && label.length > MAX_FILTER_LABEL_LENGTH ? label : undefined}
        className={k("min-w-0 truncate", l.label)}
      >
        {label}
      </span>
      <span className={k("tabular-nums", active ? l.pickedCount : "text-muted-foreground")}>{formatNumber(count)}</span>
    </button>
  );
}
const APPLIED_RULE_ID = "rule-job-applied",
  INTERVIEW_RULE_ID = "rule-job-interview",
  jobRuleIds = [
    APPLIED_RULE_ID,
    "rule-job-assessment",
    INTERVIEW_RULE_ID,
    "rule-job-offer",
    "rule-job-rejected",
    "rule-job-outreach",
  ],
  analysisLensOptions = [
    {
      id: "applications",
      label: "Applications",
      Icon: Send,
      tone: "var(--primary)",
    },
    {
      id: "interviews",
      label: "Interviews",
      Icon: CalendarClock,
      tone: "var(--tone-teal)",
    },
  ],
  ANALYSIS_LENS_STORAGE_KEY = "cc-job-analysis-lens:v1";
function readStoredAnalysisLens() {
  try {
    return localStorage.getItem(ANALYSIS_LENS_STORAGE_KEY) === "interviews" ? "interviews" : "applications";
  } catch {
    return "applications";
  }
}
function storeAnalysisLens(t) {
  try {
    localStorage.setItem(ANALYSIS_LENS_STORAGE_KEY, t);
  } catch {}
}
const daypartMeta = {
  early: {
    label: "Early bird",
    Icon: Sunrise,
  },
  morning: {
    label: "Morning person",
    Icon: Coffee,
  },
  afternoon: {
    label: "Afternoon applier",
    Icon: Sun,
  },
  evening: {
    label: "Evening applier",
    Icon: Sunset,
  },
  night: {
    label: "Night owl",
    Icon: MoonStar,
  },
};
function JobAnalysisDialog({ open, onOpenChange, rangeId, profileId }) {
  return (
    <DialogRoot open={open} onOpenChange={onOpenChange}>
      <AppDialogContent
        hideClose={true}
        className="flex max-h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-w-[980px] flex-col overflow-hidden rounded-[28px] p-0"
      >
        <JobAnalysisPanel initialRangeId={rangeId} initialProfileId={profileId} onClose={() => onOpenChange(false)} />
      </AppDialogContent>
    </DialogRoot>
  );
}
function JobAnalysisPanel({ initialRangeId, initialProfileId, onClose }) {
  const threads = useAppStore((u) => u.threads),
    rules = useAppStore((u) => u.rules),
    profiles = useAppStore((u) => u.profiles),
    accounts = useAppStore((u) => u.accounts),
    events = useAppStore((u) => u.events),
    eventBriefs = useAppStore((u) => u.eventBriefs),
    selectThread = useAppStore((u) => u.selectThread),
    setSurface = useAppStore((u) => u.setSurface),
    inspectEvent = useAppStore((u) => u.inspectEvent),
    C = useCalendarTimeZone(),
    [p, O] = React.useState(readStoredAnalysisLens),
    [j, h] = React.useState(initialRangeId),
    [m, N] = React.useState(initialProfileId),
    [T, w] = React.useState(null),
    [P, H] = React.useState(false),
    [K, ee] = React.useState(null),
    g = React.useRef(null),
    Y = React.useRef(null),
    J = React.useRef(p),
    Z = React.useRef(null),
    A = useReducedMotion(),
    _ = useDayChangeTimestamp(C),
    v = analysisRangeOptions.find((u) => u.id === j) ?? analysisRangeOptions[1],
    B = rules.find((u) => u.id === APPLIED_RULE_ID),
    G = B?.enabled ? B.name : null,
    X = rules.find((u) => u.id === INTERVIEW_RULE_ID)?.name.toLowerCase() ?? null,
    se = React.useMemo(() => resolveProfileMailboxes(profiles, accounts, m, T), [profiles, accounts, m, T]),
    { profile, mailboxes, mailbox } = se,
    le = React.useMemo(() => (G ? collectLabelEvents(threads, G, C) : []), [threads, G, C]),
    ce = React.useMemo(() => buildApplicationAnalysis(le, v.days, _, C), [le, v.days, _, C]),
    te = se.accountIds,
    R = React.useMemo(
      () =>
        te
          ? buildApplicationAnalysis(
              le.filter((u) => te.has(u.accountId)),
              v.days,
              _,
              C,
            )
          : ce,
      [te, le, ce, v.days, _, C],
    ),
    ae = React.useMemo(() => groupProfilesByAccountId(profiles), [profiles]),
    ue = React.useCallback((u) => ae.get(u)?.[0] ?? null, [ae]),
    we = React.useMemo(() => {
      const u = new Set(events.flatMap((z) => (z.linkedThreadId ? [z.linkedThreadId] : []))),
        q = new Set();
      if (X && u.size)
        for (const z of threads) u.has(z.id) && z.labels?.some((oe) => oe.toLowerCase() === X) && q.add(z.id);
      return {
        notes: new Map(eventBriefs.filter((z) => z.text).map((z) => [z.eventId, z.text])),
        interviewThreadIds: q,
        candidateNames: [...profiles.map((z) => z.name), ...accounts.map((z) => z.displayName)],
      };
    }, [events, threads, X, eventBriefs, profiles, accounts]),
    i = React.useMemo(() => extractInterviews(events, we, C), [events, we, C]),
    x = React.useCallback((u) => ae.has(u.accountId), [ae]),
    $ = React.useMemo(() => dedupeInterviews(i, x), [i, x]),
    S = React.useMemo(() => (te ? dedupeInterviews(i.filter((u) => te.has(u.accountId))) : $), [te, i, $]),
    M = React.useMemo(() => buildApplicationAnalysis($, v.days, _, C), [$, v.days, _, C]),
    I = React.useMemo(() => (te ? buildApplicationAnalysis(S, v.days, _, C) : M), [te, S, M, v.days, _, C]),
    F = React.useMemo(() => {
      const u = new Set(M.days.map((q) => q.day));
      return i.filter((q) => u.has(q.day));
    }, [i, M.days]),
    W = React.useCallback(
      (u) => {
        const q = new Set(u);
        return dedupeInterviews(F.filter((z) => q.has(z.accountId))).length;
      },
      [F],
    ),
    $e = React.useMemo(() => countThreadsByAccount(ce.items), [ce.items]),
    Rn = React.useCallback((u) => u.reduce((q, z) => q + ($e.get(z) ?? 0), 0), [$e]),
    Ln = p === "interviews" ? W : Rn,
    On = React.useMemo(() => {
      const u = countLabelsInRange(threads, getRangeStartTime(v.days, _, C), te),
        q = new Map(rules.map((z) => [z.id, z]));
      return jobRuleIds.flatMap((z) => {
        const oe = q.get(z);
        if (z === INTERVIEW_RULE_ID)
          return [
            {
              id: z,
              name: oe?.name ?? "Interview",
              count: I.total,
              booked: true,
            },
          ];
        if (!oe?.enabled) return [];
        const We = z === APPLIED_RULE_ID ? R.total : (u.get(oe.name.toLowerCase()) ?? 0);
        return [
          {
            id: z,
            name: oe.name,
            count: We,
            booked: false,
          },
        ];
      });
    }, [threads, rules, te, v.days, _, C, R.total, I.total]),
    bt = React.useMemo(() => {
      if (p === "interviews") {
        const z = dedupeInterviews(F.filter((oe) => !ae.has(oe.accountId))).length;
        return buildMailboxFilterRows(se, profiles, accounts, W, z);
      }
      const u = countThreadsByAccount(R.items),
        q = R.items.filter((z) => !ae.has(z.accountId)).length;
      return buildMailboxFilterRows(se, profiles, accounts, (z) => z.reduce((oe, We) => oe + (u.get(We) ?? 0), 0), q);
    }, [p, F, R.items, se, profiles, accounts, ae, W]),
    gt = profile || !profiles.length ? "By mailbox" : "By profile",
    Pn = React.useMemo(
      () =>
        getTopSenderSites(R.items).map((u, q) => ({
          key: u.site,
          label: u.name,
          count: u.count,
          color: accentColors[q % accentColors.length],
        })),
      [R.items],
    ),
    yt = R.days.findIndex((u) => u.day === K),
    he =
      yt >= 0
        ? yt
        : Math.max(
            0,
            R.days.findIndex((u) => u.total > 0),
          ),
    Te = R.days[he],
    Fn = React.useMemo(() => R.items.filter((u) => u.day === Te.day), [R.items, Te.day]),
    Hn = (u) => {
      (onClose(), selectThread(u), setSurface("mail"));
    },
    Bn = (u) => {
      (onClose(), setSurface("calendar"), inspectEvent(u));
    },
    vt = (u) => {
      (ee(u),
        Z.current?.scrollIntoView({
          block: "nearest",
          behavior: A ? "auto" : "smooth",
        }));
    },
    Un = (u) => {
      (N(u), w(null));
    },
    jt = (u) => {
      u !== p &&
        (O(u),
        storeAnalysisLens(u),
        g.current?.scrollTo({
          top: 0,
        }));
    };
  React.useLayoutEffect(() => {
    if (J.current === p) return;
    const u =
      analysisLensOptions.findIndex((q) => q.id === p) - analysisLensOptions.findIndex((q) => q.id === J.current);
    ((J.current = p), animateSlideIn(Y.current, u, "x"));
  }, [p]);
  const Wn = R.days[R.days.length - 1],
    qn =
      v.days === 1
        ? `Today, ${shortMonthDayFormatter.format(R.days[0].date)}`
        : shortMonthDayFormatter.formatRange(Wn.date, R.days[0].date),
    Gn = `${C ? getTimeZoneCityName(C) : "Local"} · ${getTimeZoneAbbreviation(C ?? getLocalTimeZone())}`;
  return (
    <div data-lens={p} className="analysis-lens flex min-h-0 flex-1 flex-col">
      <header className="analysis-sky relative shrink-0 border-b border-border px-6 pt-5 pb-4">
        {
          <DialogTitle className="sr-only">
            {p === "interviews" ? "Interview analysis" : "Application analysis"}
          </DialogTitle>
        }
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pr-11">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="analysis-badge flex size-11 shrink-0 items-center justify-center rounded-[15px] text-white"
            >
              <BarChart4 className="size-5" />
            </span>
            {
              <AnalysisLensToggle
                value={p}
                counts={{
                  applications: R.total,
                  interviews: I.total,
                }}
                onChange={jt}
              />
            }
          </div>
          {
            <AnalysisRangeToggle
              value={v.id}
              onChange={(u) => {
                (h(u), ee(null));
              }}
            />
          }
        </div>
        {
          <DialogDescription className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 pl-14 text-[12.5px]">
            <span>
              {qn}
              {", "}
              {p === "interviews" ? "as booked on the Calendar" : "in the Calendar’s time zone"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-card/80 px-2 py-0.5 text-[11px] font-medium text-foreground/75 ring-1 ring-border">
              {<Globe aria-hidden="true" className="size-3" />}
              {Gn}
            </span>
          </DialogDescription>
        }
        {profiles.length > 0 && (
          <ProfileMailboxFilter
            noun={p === "interviews" ? "interviews" : "applications"}
            profiles={profiles}
            profile={profile}
            mailboxes={mailboxes}
            mailbox={mailbox}
            everyoneCount={p === "interviews" ? M.total : ce.total}
            countOn={Ln}
            onPickProfile={Un}
            onPickMailbox={w}
          />
        )}
        {
          <DialogCloseTrigger
            aria-label="Close analysis"
            className="pressable absolute top-[26px] right-4 flex size-8 items-center justify-center rounded-full bg-white/60 text-foreground/70 backdrop-blur-sm hover:bg-white/90 hover:text-foreground dark:bg-white/10 dark:hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Hs className="size-4" />
          </DialogCloseTrigger>
        }
      </header>
      <div ref={g} className="analysis-body min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-5 pb-6">
        <div key={p} ref={Y}>
          {p === "interviews" ? (
            <InterviewsAnalysis
              analysis={I}
              interviews={S}
              rangeDays={v.days}
              applications={G ? R.total : null}
              whoTitle={gt}
              whoRows={bt}
              byWeekday={P && v.days >= 14}
              onByWeekday={H}
              pickedDay={K}
              onShowDay={vt}
              onPickDay={ee}
              timelineRef={Z}
              zone={C}
              ownerOf={ue}
              onOpenEvent={Bn}
              onOpenCalendar={() => {
                (onClose(), setSurface("calendar"));
              }}
            />
          ) : G ? (
            <div className="flex flex-col gap-4">
              {<ApplicationStatCards analysis={R} rangeDays={v.days} />}
              <ActivityHeatmap
                analysis={R}
                rangeDays={v.days}
                noun="application"
                idle={
                  P && v.days >= 14
                    ? "Point at an hour to see how many applications went in then."
                    : "Point at an hour to see how many applications went in then, or pick a day to see its exact times."
                }
                byWeekday={P && v.days >= 14}
                onByWeekday={H}
                pickedDay={Te.day}
                onPickDay={vt}
              />
              <div className="grid gap-4 md:grid-cols-3">
                {
                  <BreakdownCard
                    Icon={Workflow}
                    tone="var(--primary)"
                    title="Pipeline"
                    rows={On.map((u) => ({
                      key: u.id,
                      label: u.name,
                      count: u.count,
                      color: u.id === APPLIED_RULE_ID ? "var(--primary)" : getRuleAppearance(u.id).tone,
                      hint: u.booked ? <CalendarShortcutBadge onShow={() => jt("interviews")} /> : undefined,
                      share: R.total && !u.booked ? `${Math.round((u.count / R.total) * 100)}%` : undefined,
                    }))}
                    scale={R.total || undefined}
                    empty="Turn on the job search rules to see each step."
                    note={R.total ? "Shares are out of the applications in these days." : undefined}
                  />
                }
                {
                  <BreakdownCard
                    Icon={Users}
                    tone="var(--tone-teal)"
                    title={gt}
                    rows={bt}
                    empty="No applications in these days."
                  />
                }
                {
                  <BreakdownCard
                    Icon={Landmark}
                    tone="var(--ai)"
                    title="Where you applied"
                    rows={Pn}
                    empty="No applications in these days."
                  />
                }
              </div>
              <ApplicationsDaySection
                timelineRef={Z}
                applications={Fn}
                date={Te.date}
                dayIndex={he}
                nowMinute={he === 0 ? getZonedMinuteOfDay(_, C) : null}
                olderDay={R.days[he + 1]?.day ?? null}
                newerDay={he > 0 ? R.days[he - 1].day : null}
                onPickDay={ee}
                onOpen={Hn}
                ownerOf={ue}
              />
            </div>
          ) : (
            <ApplicationRuleOffEmptyState
              onEditRules={() => {
                (onClose(), setSurface("agents"));
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
function countThreadsByAccount(t) {
  const n = new Map();
  for (const s of t) n.set(s.accountId, (n.get(s.accountId) ?? 0) + 1);
  return n;
}
function buildMailboxFilterRows(t, n, s, a, r) {
  const o = (c) => ({
    key: c.id,
    label: c.email,
    count: a([c.id]),
    color: c.avatarHex,
    lead: <InitialsBadge color={c.avatarHex} text={c.initial} />,
  });
  if (t.profile) return (t.mailbox ? [t.mailbox] : t.mailboxes).map(o);
  if (!n.length)
    return s
      .map(o)
      .filter((c) => c.count > 0)
      .sort((c, f) => f.count - c.count)
      .slice(0, 6);
  const l = n.map((c) => ({
    key: c.id,
    label: c.name,
    count: a(c.accountIds),
    color: c.avatarHex,
    lead: <InitialsBadge color={c.avatarHex} text={getInitials(c.name)} />,
  }));
  return (
    r &&
      l.push({
        key: "unassigned",
        label: "In no profile",
        count: r,
        color: "var(--muted-foreground)",
        lead: <InitialsBadge color="var(--muted-foreground)" text="?" />,
      }),
    l.sort((c, f) => f.count - c.count)
  );
}
function AnalysisLensToggle({ value, counts, onChange }) {
  return (
    <div
      role="group"
      aria-label="What to look at"
      className="relative inline-flex h-11 items-center gap-0.5 rounded-[16px] bg-card/60 p-1 ring-1 ring-border backdrop-blur-sm dark:bg-black/20"
    >
      <ActiveIndicator axis="x" activeKey={value} className="raised-pill rounded-[12px]" />
      {analysisLensOptions.map((a) => {
        const r = a.id === value;
        return (
          <button
            key={a.id}
            type="button"
            aria-pressed={r}
            data-tab-active={r ? "" : undefined}
            onClick={() => onChange(a.id)}
            style={{
              "--tone": a.tone,
            }}
            className={k(
              "pressable relative flex h-9 items-center gap-2 rounded-[12px] pr-2.5 pl-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              r ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span
              aria-hidden="true"
              className={k(
                "flex size-7 items-center justify-center rounded-[9px] transition-colors duration-200",
                r && "soft-tone",
              )}
            >
              <a.Icon className="size-4" />
            </span>
            <span className="type-title text-[15px] font-semibold">{a.label}</span>
            <span
              className={k(
                "min-w-6 rounded-full px-1.5 py-px text-center text-[11px] font-semibold tabular-nums transition-colors duration-200",
                r ? "tone-pill" : "bg-foreground/6 text-muted-foreground",
              )}
            >
              {<AnimatedCounter value={counts[a.id]} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
function AnalysisRangeToggle({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Days to look at"
      className="relative inline-flex h-9 items-center gap-0.5 rounded-full border border-border bg-card/75 p-1 backdrop-blur-sm"
    >
      <ActiveIndicator
        axis="x"
        activeKey={value}
        className="rounded-full bg-(--lens-fill) shadow-[0_3px_10px_-3px_color-mix(in_oklab,var(--lens-fill)_70%,transparent)] transition-[background-color,box-shadow] duration-300"
      />
      {analysisRangeOptions.map((s) => {
        const a = s.id === value;
        return (
          <button
            key={s.id}
            type="button"
            aria-pressed={a}
            data-tab-active={a ? "" : undefined}
            onClick={() => onChange(s.id)}
            className={k(
              "pressable relative h-7 rounded-full px-3 text-xs font-semibold transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              a ? "text-(--lens-fill-ink)" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
function CalendarShortcutBadge({ onShow }) {
  return (
    <AppTooltip>
      <AppTooltipTrigger asChild={true}>
        <button
          type="button"
          onClick={onShow}
          style={{
            "--tone": "var(--tone-teal)",
          }}
          className="tone-pill inline-flex h-4 shrink-0 items-center gap-0.5 rounded-full px-1.5 text-[10px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <CalendarClock aria-hidden="true" className="size-2.5" />
          Calendar
        </button>
      </AppTooltipTrigger>
      <AppTooltipContent>Interviews booked on the Calendar. See them all</AppTooltipContent>
    </AppTooltip>
  );
}
function ApplicationStatCards({ analysis, rangeDays }) {
  const s = analysis.days[0],
    a = analysis.items[0],
    r = analysis.items[analysis.items.length - 1],
    o = analysis.streak
      ? s.total
        ? "In a row, through today"
        : "Through yesterday. Apply today to keep it"
      : "Apply today to start one";
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {
        <MetricCard
          tone="var(--primary)"
          Icon={Send}
          label="Applied"
          value={formatNumber(analysis.total)}
          note={<ComparisonNote current={analysis.total} before={analysis.previousTotal} rangeDays={rangeDays} />}
        />
      }
      {rangeDays === 1 ? (
        <MetricCard
          tone="var(--tone-teal)"
          Icon={CalendarDays}
          label="First today"
          value={a ? timeFormatter.format(getReferenceDateAtMinute(a.minute)) : "–"}
          note={r ? `Last at ${timeFormatter.format(getReferenceDateAtMinute(r.minute))}` : "Nothing yet today"}
        />
      ) : (
        <MetricCard
          tone="var(--tone-teal)"
          Icon={CalendarDays}
          label="A day"
          value={decimalFormatter.format(analysis.total / rangeDays)}
          note={`Applied on ${analysis.activeDays} of ${rangeDays} days`}
        />
      )}
      {
        <MetricCard
          tone="var(--ai)"
          Icon={Clock3}
          label="Busiest time"
          value={analysis.peak ? formatHourRange(analysis.peak.hour, 2) : "–"}
          note={
            analysis.peak ? (
              <PeakHourBadge hour={analysis.peak.hour} count={analysis.peak.count} />
            ) : (
              "No applications yet"
            )
          }
        />
      }
      {
        <MetricCard
          tone="var(--accent-pink)"
          Icon={Flame}
          label="Streak"
          value={formatCount(analysis.streak, "day")}
          note={o}
        />
      }
    </div>
  );
}
function PeakHourBadge({ hour, count }) {
  const s = daypartMeta[getDaypart((hour + 1) % 24)];
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <span
        style={{
          "--tone": "var(--ai)",
        }}
        className="tone-pill inline-flex items-center gap-1 rounded-full px-2 py-px text-[11px] font-semibold"
      >
        <s.Icon aria-hidden="true" className="size-3" />
        {s.label}
      </span>
      {formatCount(count, "application")}
    </span>
  );
}
function ApplicationsDaySection({
  timelineRef,
  applications,
  date,
  dayIndex,
  nowMinute,
  olderDay,
  newerDay,
  onPickDay,
  onOpen,
  ownerOf,
}) {
  const b = applications.map((m) => m.minute),
    D = assignMinuteLanes(b, 26, 3),
    C = Math.max(1, ...D.map((m) => m + 1)),
    p = applications[0],
    O = applications[applications.length - 1],
    j = [];
  for (const m of applications) {
    const N = Math.floor(m.minute / 60),
      T = j[j.length - 1];
    T?.hour === N
      ? T.apps.push(m)
      : j.push({
          hour: N,
          apps: [m],
        });
  }
  const h = p
    ? applications.length === 1
      ? `One application, at ${timeFormatter.format(getReferenceDateAtMinute(p.minute))}.`
      : `First at ${timeFormatter.format(getReferenceDateAtMinute(p.minute))}, last at ${timeFormatter.format(getReferenceDateAtMinute(O.minute))}, ${formatDuration(O.minute - p.minute)} apart.`
    : null;
  return (
    <section aria-labelledby="analysis-day" className="analysis-card rounded-[22px] border p-4">
      {
        <DayNavigationHeader
          id="analysis-day"
          offset={-dayIndex}
          date={date}
          olderDay={olderDay}
          newerDay={newerDay}
          onPickDay={onPickDay}
        >
          <span
            style={{
              "--tone": "var(--lens)",
            }}
            className="tone-pill rounded-full px-2 py-px text-[11px] font-semibold tabular-nums"
          >
            {formatCount(applications.length, "application")}
          </span>
        </DayNavigationHeader>
      }
      {h && <p className="mt-1.5 text-xs text-muted-foreground tabular-nums">{h}</p>}
      <div ref={timelineRef} className="mt-3.5 scroll-mb-4">
        <DayTrack height={22 + C * 14} nowMinute={nowMinute}>
          {applications.map((m, N) => {
            const T = ownerOf(m.accountId);
            return (
              <AppTooltip key={m.threadId}>
                <AppTooltipTrigger asChild={true}>
                  <span
                    aria-hidden="true"
                    onClick={() => onOpen(m.threadId)}
                    style={{
                      left: `${(b[N] / 1440) * 100}%`,
                      top: 11 + D[N] * 14,
                      backgroundColor: T?.avatarHex ?? "var(--primary)",
                    }}
                    className="day-dot absolute size-3.5 -translate-x-1/2 rounded-full cursor-pointer transition-transform duration-150 hover:scale-125"
                  />
                </AppTooltipTrigger>
                <AppTooltipContent>
                  {timeFormatter.format(getReferenceDateAtMinute(m.minute))}
                  {", "}
                  {m.sender}
                </AppTooltipContent>
              </AppTooltip>
            );
          })}
        </DayTrack>
      </div>
      {j.length ? (
        <ol className="mt-3 flex flex-col gap-2">
          {j.map(({ hour, apps }) => (
            <li key={hour} className="rounded-[18px] bg-surface-subtle p-1.5">
              <div className="flex items-center gap-2 px-2 pt-1 pb-1">
                <span className="text-[11px] font-semibold text-foreground/80">{formatHourRange(hour)}</span>
                <span
                  style={{
                    "--tone": "var(--lens)",
                  }}
                  className="tone-pill rounded-full px-1.5 text-[10.5px] font-semibold tabular-nums"
                >
                  {formatNumber(apps.length)}
                </span>
              </div>
              <ul>
                {apps.map((T) => {
                  const w = ownerOf(T.accountId);
                  return (
                    <li key={T.threadId}>
                      <button
                        type="button"
                        onClick={() => onOpen(T.threadId)}
                        className="flex w-full min-w-0 items-center gap-2.5 rounded-[13px] px-2 py-1.5 text-left transition-colors hover:bg-card cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="w-16 shrink-0 text-[11.5px] font-semibold text-(--lens-ink) tabular-nums">
                          {timeFormatter.format(getReferenceDateAtMinute(T.minute))}
                        </span>
                        {<InitialsBadge color={T.senderColor} text={T.senderInitials} />}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-foreground">{T.sender}</span>
                          <span className="block truncate text-[11px] text-muted-foreground">{T.subject}</span>
                        </span>
                        {w && <OwnerChip owner={w} />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 rounded-[18px] bg-surface-subtle px-4 py-5 text-center text-xs text-muted-foreground">
          No applications on this day.
        </p>
      )}
    </section>
  );
}
function ApplicationRuleOffEmptyState({ onEditRules }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span
        aria-hidden="true"
        style={{
          "--tone": "var(--ai)",
        }}
        className="soft-tone flex size-14 items-center justify-center rounded-[20px]"
      >
        {<Inbox className="size-6" />}
      </span>
      <p className="text-sm font-semibold text-foreground">Application Received is turned off</p>
      <p className="max-w-sm text-xs text-muted-foreground">
        The analysis counts the confirmations that rule labels after you apply. Turn it on to see when you apply.
      </p>
      <button
        type="button"
        onClick={onEditRules}
        className="home-cta mt-1 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Edit rules
      </button>
    </div>
  );
}
const JOB_SEARCH_PREFS_STORAGE_KEY = "cc-job-search-prefs:v1",
  searchWindowOptions = [
    {
      id: "today",
      pillLabel: "Today",
      subtitle: "today",
      searchToken: "newer_than:today",
      days: null,
    },
    {
      id: "7d",
      pillLabel: "7d",
      subtitle: "last 7 days",
      searchToken: "newer_than:7d",
      days: 7,
    },
    {
      id: "30d",
      pillLabel: "30d",
      subtitle: "last 30 days",
      searchToken: "newer_than:30d",
      days: 30,
    },
    {
      id: "90d",
      pillLabel: "90d",
      subtitle: "last 90 days",
      searchToken: "newer_than:90d",
      days: 90,
    },
  ],
  viewModeOptions = [
    {
      id: "total",
      label: "Total",
    },
    {
      id: "profiles",
      label: "Profiles",
    },
    {
      id: "mails",
      label: "Mails",
    },
  ],
  viewModeIds = viewModeOptions.map((t) => t.id),
  progressRuleIds = ["rule-job-applied", "rule-job-assessment", "rule-job-interview", "rule-job-offer"],
  otherRuleIds = ["rule-job-outreach", "rule-job-rejected"],
  ruleLabels = {
    "rule-job-applied": "Applied",
    "rule-job-assessment": "Assessment",
    "rule-job-interview": "Interview",
    "rule-job-offer": "Offer",
    "rule-job-outreach": "Outreach",
    "rule-job-rejected": "Rejected",
  },
  INSET_FOCUS_RING_CLASS =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
function readJobSearchPrefs() {
  try {
    const t = localStorage.getItem(JOB_SEARCH_PREFS_STORAGE_KEY);
    if (!t)
      return {
        viewMode: "total",
        windowId: "7d",
      };
    const n = JSON.parse(t),
      s = n.viewMode === "profiles" || n.viewMode === "mails" ? n.viewMode : "total",
      a =
        n.windowId === "today" || n.windowId === "7d" || n.windowId === "30d" || n.windowId === "90d"
          ? n.windowId
          : "7d";
    return {
      viewMode: s,
      windowId: a,
    };
  } catch {
    return {
      viewMode: "total",
      windowId: "7d",
    };
  }
}
function saveJobSearchPrefs(t) {
  try {
    localStorage.setItem(JOB_SEARCH_PREFS_STORAGE_KEY, JSON.stringify(t));
  } catch {}
}
function getWindowStartTime(t) {
  const n = new Date();
  if (t === "today") return new Date(n.getFullYear(), n.getMonth(), n.getDate(), 0, 0, 0, 0).getTime();
  const s = t === "7d" ? 7 : t === "30d" ? 30 : 90;
  return n.getTime() - s * 864e5;
}
function JobSearchSection() {
  const rules = useAppStore((i) => i.rules),
    threads = useAppStore((i) => i.threads),
    accounts = useAppStore((i) => i.accounts),
    profiles = useAppStore((i) => i.profiles),
    jobSearchFocusProfileId = useAppStore((i) => i.jobSearchFocusProfileId),
    focusJobSearchProfile = useAppStore((i) => i.focusJobSearchProfile),
    setSurface = useAppStore((i) => i.setSurface),
    setActiveAccount = useAppStore((i) => i.setActiveAccount),
    selectThread = useAppStore((i) => i.selectThread),
    setSearchOpen = useAppStore((i) => i.setSearchOpen),
    setSearchQuery = useAppStore((i) => i.setSearchQuery),
    openSettings = useAppStore((i) => i.openSettings),
    showUndoBanner = useAppStore((i) => i.showUndoBanner),
    [p, O] = React.useState(readJobSearchPrefs),
    [j, h] = React.useState("all"),
    [m, N] = React.useState("all"),
    [T, w] = React.useState(false),
    P = (i) => {
      O((x) => {
        const $ = {
          ...x,
          ...i,
        };
        return (saveJobSearchPrefs($), $);
      });
    };
  React.useEffect(() => {
    jobSearchFocusProfileId &&
      (O((i) => {
        const x = {
          ...i,
          viewMode: "profiles",
        };
        return (saveJobSearchPrefs(x), x);
      }),
      h(jobSearchFocusProfileId),
      focusJobSearchProfile(null));
  }, [jobSearchFocusProfileId, focusJobSearchProfile]);
  const H = searchWindowOptions.find((i) => i.id === p.windowId) ?? searchWindowOptions[1],
    { pipelineMeta, besideMeta, allStageMeta } = React.useMemo(() => {
      const i = new Map(rules.map((M) => [M.id, M])),
        x = (M) =>
          M.flatMap((I) => {
            const F = i.get(I);
            if (!F?.enabled) return [];
            const W = F.name === builtInMailRules[I]?.name;
            return [
              {
                id: I,
                name: F.name,
                shortLabel: W ? ruleLabels[I] : F.name,
                key: F.name.toLowerCase(),
              },
            ];
          }),
        $ = x(progressRuleIds),
        S = x(otherRuleIds);
      return {
        pipelineMeta: $,
        besideMeta: S,
        allStageMeta: [...$, ...S],
      };
    }, [rules]),
    Y = React.useMemo(() => {
      const i = getWindowStartTime(p.windowId),
        x = new Date(i).toISOString(),
        $ = new Map();
      for (const S of threads) {
        if (!S.labels?.length || S.mailbox === "trash" || S.mailbox === "spam") continue;
        const M = S.lastMessageAt;
        if (gs(M) ? M < x : Date.parse(M) < i) continue;
        let I = $.get(S.accountId);
        I || ((I = new Map()), $.set(S.accountId, I));
        for (const F of S.labels) {
          const W = F.toLowerCase();
          I.set(W, (I.get(W) ?? 0) + 1);
        }
      }
      return $;
    }, [threads, p.windowId]),
    J = React.useMemo(() => new Map(accounts.map((i) => [i.id, i])), [accounts]),
    Z = React.useMemo(() => groupProfilesByAccountId(profiles), [profiles]),
    A = p.viewMode === "profiles" && j !== "all" ? (profiles.find((i) => i.id === j) ?? null) : null,
    _ = p.viewMode === "mails" && m !== "all" ? (J.get(m) ?? null) : null,
    v = React.useMemo(
      () => (i) => {
        const x = new Map();
        if (i === null) {
          for (const $ of Y.values()) for (const [S, M] of $) x.set(S, (x.get(S) ?? 0) + M);
          return x;
        }
        for (const $ of i) {
          const S = Y.get($);
          if (S) for (const [M, I] of S) x.set(M, (x.get(M) ?? 0) + I);
        }
        return x;
      },
      [Y],
    ),
    B = React.useMemo(() => (A ? A.accountIds : _ ? [_.id] : null), [A, _]),
    G = A
      ? {
          kind: "profile",
          profile: A,
        }
      : _
        ? {
            kind: "account",
            account: _,
          }
        : {
            kind: "all",
          },
    X = React.useMemo(() => v(B), [v, B]),
    se = React.useMemo(
      () =>
        pipelineMeta.map((i) => ({
          ...i,
          count: X.get(i.key) ?? 0,
        })),
      [pipelineMeta, X],
    ),
    Ne = React.useMemo(
      () =>
        besideMeta.map((i) => ({
          ...i,
          count: X.get(i.key) ?? 0,
        })),
      [besideMeta, X],
    ),
    Ue = React.useMemo(
      () =>
        profiles.map((i) => {
          const x = i.accountIds.filter((I) => J.has(I)),
            $ = v(x),
            S = allStageMeta.map((I) => $.get(I.key) ?? 0),
            M = S.reduce((I, F) => I + F, 0);
          return {
            profile: i,
            mailCount: x.length,
            stageCounts: S,
            total: M,
          };
        }),
      [profiles, J, v, allStageMeta],
    ),
    fe = React.useMemo(() => {
      const i = accounts.filter((M) => !Z.has(M.id)).map((M) => M.id);
      if (i.length === 0) return null;
      const x = v(i),
        $ = allStageMeta.map((M) => x.get(M.key) ?? 0),
        S = $.reduce((M, I) => M + I, 0);
      return {
        mailCount: i.length,
        stageCounts: $,
        total: S,
      };
    }, [accounts, Z, v, allStageMeta]),
    le = React.useMemo(
      () =>
        (A ? A.accountIds.map((x) => J.get(x)).filter((x) => !!x) : accounts).map((x) => {
          const $ = Y.get(x.id),
            S = allStageMeta.map((I) => $?.get(I.key) ?? 0),
            M = S.reduce((I, F) => I + F, 0);
          return {
            account: x,
            owners: Z.get(x.id) ?? [],
            stageCounts: S,
            total: M,
          };
        }),
      [A, J, accounts, Y, allStageMeta, Z],
    ),
    ce = React.useRef(null);
  useAnimatedHeight(ce, `${p.viewMode}|${A?.id ?? "all"}|${_?.id ?? "all"}`);
  const te = React.useRef(new Set()),
    R = React.useRef({
      view: p.viewMode,
      profile: A?.id ?? "all",
      mail: _?.id ?? "all",
    });
  if (
    (React.useLayoutEffect(() => {
      const i = ce.current;
      if (!i) return;
      const x = new Set(i.querySelectorAll("[data-tab-section]")),
        $ = [...x].filter((W) => !te.current.has(W));
      te.current = x;
      const S = R.current,
        M = {
          view: p.viewMode,
          profile: A?.id ?? "all",
          mail: _?.id ?? "all",
        };
      R.current = M;
      let I = 0,
        F = "x";
      if (M.view !== S.view) I = viewModeIds.indexOf(M.view) - viewModeIds.indexOf(S.view);
      else if (M.profile !== S.profile) {
        const W = ["all", ...profiles.map(($e) => $e.id)];
        I = W.indexOf(M.profile) - W.indexOf(S.profile);
      } else M.mail !== S.mail && ((I = -1), (F = "y"));
      for (const W of $) animateSlideIn(W, I, F);
    }),
    !pipelineMeta.length && !besideMeta.length)
  )
    return null;
  const ae = [...se, ...Ne].reduce((i, x) => i + x.count, 0),
    ue = (i, x = G) => {
      const $ = [`label:"${i}"`, H.searchToken, "in:active"];
      (x.kind === "account"
        ? setActiveAccount(x.account.id)
        : x.kind === "profile"
          ? x.profile.accountIds.length === 1 && J.has(x.profile.accountIds[0])
            ? setActiveAccount(x.profile.accountIds[0])
            : (setActiveAccount("all"), $.unshift(`profile:"${x.profile.name}"`))
          : x.kind === "unassigned"
            ? (setActiveAccount("all"), $.unshift("profile:unassigned"))
            : setActiveAccount("all"),
        selectThread(null),
        setSearchOpen(true),
        setSearchQuery($.join(" ")));
    },
    we = async (i) => {
      try {
        (await navigator.clipboard.writeText(i.address.formattedAddress), showUndoBanner(`Copied ${i.name}’s address`));
      } catch {
        showUndoBanner("Couldn’t copy address");
      }
    };
  return (
    <section ref={ce} aria-labelledby="home-job-search" className="home-glass overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 pt-3.5 pb-2.5">
        <h2 id="home-job-search" className="inline-flex items-baseline gap-2 text-[13px] font-semibold text-foreground">
          <span
            aria-hidden="true"
            style={{
              "--tone": "var(--tone-teal)",
            }}
            className="soft-tone flex size-6 items-center justify-center self-center rounded-lg"
          >
            <Briefcase className="size-3.5" />
          </span>
          <span>Job search</span>
          <span className="text-xs font-normal text-muted-foreground">
            {H.subtitle}
            {A ? ` · ${A.name}` : _ ? ` · ${_.email}` : ""}
          </span>
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Job search breakdown"
            className="relative inline-flex h-7 items-center rounded-full border border-border bg-secondary/55 p-0.5 text-[11px]"
          >
            <ActiveIndicator axis="x" activeKey={p.viewMode} className="raised-pill rounded-full" />
            {viewModeOptions.map((i) => {
              const x = p.viewMode === i.id;
              return (
                <button
                  key={i.id}
                  type="button"
                  aria-pressed={x}
                  data-tab-active={x ? "" : undefined}
                  onClick={() =>
                    P({
                      viewMode: i.id,
                    })
                  }
                  className={k(
                    "pressable relative h-6 rounded-full px-2.5 font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    x ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {i.label}
                </button>
              );
            })}
          </div>
          <div
            role="group"
            aria-label="Job search time range"
            className="relative inline-flex h-7 items-center rounded-full border border-border bg-secondary/55 p-0.5 text-[11px]"
          >
            <ActiveIndicator axis="x" activeKey={p.windowId} className="raised-pill rounded-full" />
            {searchWindowOptions.map((i) => {
              const x = p.windowId === i.id;
              return (
                <button
                  key={i.id}
                  type="button"
                  aria-pressed={x}
                  aria-label={`Show job search from ${i.subtitle}`}
                  data-tab-active={x ? "" : undefined}
                  onClick={() =>
                    P({
                      windowId: i.id,
                    })
                  }
                  className={k(
                    "pressable relative h-6 rounded-full px-2.5 font-semibold tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    x ? "text-primary" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {i.pillLabel}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2.5 pl-1">
            <button
              type="button"
              onClick={() => w(true)}
              style={{
                "--tone": "var(--ai)",
              }}
              className="tone-pill pressable inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <BarChart4 aria-hidden="true" className="size-3.5" />
              <span>Analysis</span>
            </button>
            <span aria-hidden="true" className="h-3 w-px bg-border" />
            <button
              type="button"
              onClick={() => openSettings("profiles")}
              className="rounded text-xs font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Manage profiles
            </button>
            <span aria-hidden="true" className="h-3 w-px bg-border" />
            <button
              type="button"
              onClick={() => setSurface("agents")}
              className="rounded text-xs font-semibold text-muted-foreground hover:text-foreground hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Edit rules
            </button>
          </div>
        </div>
      </div>
      {p.viewMode === "profiles" && profiles.length > 0 && (
        <div
          data-tab-section={true}
          className="flex flex-wrap items-center gap-1.5 border-t border-border bg-surface-subtle/60 px-4 py-2"
        >
          <button
            type="button"
            aria-pressed={j === "all"}
            onClick={() => h("all")}
            className={k(
              "pressable inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              j === "all"
                ? "bg-primary font-semibold text-primary-foreground"
                : "border border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            <span>All profiles</span>
            <span className="opacity-80 tabular-nums">{formatNumber(profiles.length)}</span>
          </button>
          {profiles.map((i) => {
            const x = A?.id === i.id,
              $ = i.accountIds.filter((S) => J.has(S)).length;
            return (
              <button
                key={i.id}
                type="button"
                aria-pressed={x}
                onClick={() => h(x ? "all" : i.id)}
                className={k(
                  "pressable inline-flex h-6 items-center gap-1.5 rounded-full py-0.5 pr-2.5 pl-1 text-[11px] font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  x
                    ? "bg-primary font-semibold text-primary-foreground"
                    : "border border-border bg-card text-foreground hover:border-primary/40",
                )}
              >
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: i.avatarHex,
                  }}
                  className="flex size-4 shrink-0 items-center justify-center rounded-full text-[8.5px] font-bold text-white"
                >
                  <span translate="no">{getInitials(i.name)}</span>
                </span>
                <span className="max-w-32 truncate">{i.name}</span>
                <span
                  className={k(
                    "text-[10.5px] tabular-nums",
                    x ? "text-primary-foreground/80" : "text-muted-foreground",
                  )}
                >
                  {formatNumber($)}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => openSettings("profiles")}
            className="pressable inline-flex h-6 items-center gap-1 rounded-full border border-dashed border-border bg-card/60 px-2 text-[11px] font-medium text-muted-foreground hover:border-primary/45 hover:text-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus aria-hidden="true" className="size-3" />
            <span>New</span>
          </button>
        </div>
      )}
      {A && (
        <div
          data-tab-section={true}
          className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-accent/35 px-4 py-2 text-xs"
        >
          <div className="flex min-w-0 items-center gap-2">
            <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-success" />
            <span className="truncate font-medium text-foreground">{A.address.formattedAddress}</span>
            <WeatherBadge weather={A.weather} />
            {
              <AppTooltip>
                <AppTooltipTrigger asChild={true}>
                  <button
                    type="button"
                    aria-label={`Copy address for ${A.name}`}
                    onClick={() => {
                      we(A);
                    }}
                    className="pressable inline-flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-card hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Copy aria-hidden="true" className="size-3" />
                  </button>
                </AppTooltipTrigger>
                <AppTooltipContent>Copy confirmed address</AppTooltipContent>
              </AppTooltip>
            }
            {
              <AppTooltip>
                <AppTooltipTrigger asChild={true}>
                  <a
                    href={buildGoogleMapsUrl(A.address)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${A.name} address in Google Maps`}
                    className="pressable inline-flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-card hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ExternalLink aria-hidden="true" className="size-3" />
                  </a>
                </AppTooltipTrigger>
                <AppTooltipContent>Open in Google Maps</AppTooltipContent>
              </AppTooltip>
            }
          </div>
          <button
            type="button"
            onClick={() => openSettings("profiles")}
            className="inline-flex shrink-0 items-center gap-1 rounded text-[11px] font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {<Pencil aria-hidden="true" className="size-3" />}
            <span>Edit profile</span>
          </button>
        </div>
      )}
      {p.viewMode === "mails" && _ && (
        <div
          data-tab-section={true}
          className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-accent/35 px-4 py-2 text-xs"
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              style={{
                backgroundColor: _.avatarHex,
              }}
              className="flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
            >
              <span translate="no">{_.initial}</span>
            </span>
            <span className="font-semibold text-foreground">{_.displayName}</span>
            <span translate="no" className="truncate text-muted-foreground">
              {_.email}
            </span>
          </div>
          <button
            type="button"
            onClick={() => N("all")}
            className="rounded text-[11px] font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Show all mails
          </button>
        </div>
      )}
      {se.length > 0 && (
        <ol
          style={{
            gridTemplateColumns: `repeat(${se.length}, minmax(0, 1fr))`,
          }}
          className="grid divide-x divide-border border-t border-border"
        >
          {se.map((i, x) => (
            <li key={i.id} className="relative flex min-w-0">
              <button
                type="button"
                aria-label={`${i.name}: ${formatNumber(i.count)} (${H.subtitle})`}
                onClick={() => ue(i.name)}
                className={k(
                  "flex min-w-0 flex-1 flex-col gap-1 px-4 pt-3 pb-3.5 text-left hover:bg-(--spark-row-hover) cursor-pointer",
                  INSET_FOCUS_RING_CLASS,
                )}
              >
                <span className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: getRuleAppearance(i.id).tone,
                    }}
                    className="size-2 shrink-0 rounded-full"
                  />
                  <span className="truncate">{i.name}</span>
                </span>
                <span
                  className={k(
                    "type-display text-[26px] font-semibold tabular-nums",
                    i.count ? "text-foreground" : "text-faint",
                  )}
                >
                  {<AnimatedCounter value={i.count} />}
                </span>
              </button>
              {x < se.length - 1 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 -right-2.5 z-10 flex size-5 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-muted-foreground"
                >
                  {<ChevronRight className="size-3" />}
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-border px-4 py-2.5 text-xs">
        {Ne.map((i) => (
          <button
            key={i.id}
            type="button"
            aria-label={`${i.name}: ${formatNumber(i.count)} (${H.subtitle})`}
            onClick={() => ue(i.name)}
            className="inline-flex items-center gap-1.5 rounded text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              aria-hidden="true"
              style={{
                backgroundColor: getRuleAppearance(i.id).tone,
              }}
              className="size-2 rounded-full"
            />
            <span>{i.name}</span>
            <span className="font-semibold text-foreground tabular-nums">{<AnimatedCounter value={i.count} />}</span>
          </button>
        ))}
        <span className="ml-auto text-[11px] text-muted-foreground">
          {ae ? (
            <>
              {<AnimatedCounter value={ae} />}
              {" labeled "}
              {ae === 1 ? "conversation" : "conversations"}
              {" ("}
              {H.subtitle})
            </>
          ) : (
            `No labeled job mail ${H.id === "today" ? "yet today" : `in the ${H.subtitle}`}`
          )}
        </span>
      </div>
      {p.viewMode === "profiles" && !A && (
        <div data-tab-section={true} className="border-t border-border">
          {profiles.length === 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-subtle/50 px-4 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                  <Users aria-hidden="true" className="size-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Create candidate profiles to track each job search separately
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Confirm each profile’s Google Maps address and map multiple mailboxes to it.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openSettings("profiles")}
                className="pressable inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus aria-hidden="true" className="size-3.5" />
                <span>Create profile</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle/70 text-[11px] font-semibold text-muted-foreground">
                    <th scope="col" className="py-2 pr-3 pl-4 font-semibold">
                      Profile
                    </th>
                    {allStageMeta.map((i) => (
                      <th key={i.id} scope="col" className="px-2 py-2 text-right font-semibold whitespace-nowrap">
                        <span className="inline-flex items-center justify-end gap-1">
                          <span
                            aria-hidden="true"
                            style={{
                              backgroundColor: getRuleAppearance(i.id).tone,
                            }}
                            className="size-1.5 rounded-full"
                          />
                          <span>{i.shortLabel}</span>
                        </span>
                      </th>
                    ))}
                    <th scope="col" className="py-2 pr-4 pl-2 text-right font-semibold">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-faint">
                  {Ue.map(({ profile, mailCount, stageCounts, total }) => (
                    <tr key={profile.id} className="group/prow hover:bg-(--spark-row-hover)">
                      <td className="py-2 pr-3 pl-4">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => h(profile.id)}
                            className="flex min-w-0 items-center gap-2.5 rounded text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span
                              aria-hidden="true"
                              style={{
                                backgroundColor: profile.avatarHex,
                              }}
                              className="flex size-7 shrink-0 items-center justify-center rounded-full text-[10.5px] font-bold text-white"
                            >
                              <span translate="no">{getInitials(profile.name)}</span>
                            </span>
                            <span className="min-w-0">
                              <span className="flex items-center gap-1.5">
                                <span className="truncate font-semibold text-foreground group-hover/prow:text-primary">
                                  {profile.name}
                                </span>
                                <span className="shrink-0 rounded bg-secondary px-1.5 py-px text-[10px] font-medium text-muted-foreground tabular-nums">
                                  {formatNumber(mailCount)} {mailCount === 1 ? "mail" : "mails"}
                                </span>
                                <WeatherBadge weather={profile.weather} />
                              </span>
                              <span
                                title={profile.address.formattedAddress}
                                className="flex items-center gap-1 truncate text-[11px] text-muted-foreground"
                              >
                                <MapPin aria-hidden="true" className="size-2.5 shrink-0 text-success" />
                                <span className="truncate">{formatAddressSummary(profile.address)}</span>
                              </span>
                            </span>
                          </button>
                          {
                            <AppTooltip>
                              <AppTooltipTrigger asChild={true}>
                                <button
                                  type="button"
                                  aria-label={`Copy address for ${profile.name}`}
                                  onClick={() => {
                                    we(profile);
                                  }}
                                  className="pressable ml-auto flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground opacity-0 group-hover/prow:opacity-100 focus-visible:opacity-100 hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  <Copy aria-hidden="true" className="size-3" />
                                </button>
                              </AppTooltipTrigger>
                              <AppTooltipContent>{profile.address.formattedAddress}</AppTooltipContent>
                            </AppTooltip>
                          }
                        </div>
                      </td>
                      {allStageMeta.map((M, I) => {
                        const F = stageCounts[I] ?? 0;
                        return (
                          <td key={M.id} className="px-1.5 py-2 text-right tabular-nums">
                            <button
                              type="button"
                              disabled={F === 0}
                              aria-label={`${profile.name} · ${M.name}: ${formatNumber(F)}`}
                              onClick={() =>
                                ue(M.name, {
                                  kind: "profile",
                                  profile,
                                })
                              }
                              className={k(
                                "inline-flex min-w-7 items-center justify-end rounded-md px-1.5 py-0.5 text-xs tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                F > 0
                                  ? "font-semibold text-foreground hover:bg-accent hover:text-primary cursor-pointer"
                                  : "text-faint cursor-default",
                              )}
                            >
                              {<AnimatedCounter value={F} />}
                            </button>
                          </td>
                        );
                      })}
                      <td className="py-2 pr-4 pl-2.5 text-right font-semibold tabular-nums">
                        <span className={total > 0 ? "text-foreground" : "text-faint"}>
                          {<AnimatedCounter value={total} />}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {fe && (
                    <tr className="bg-surface-subtle/40 hover:bg-(--spark-row-hover)">
                      <td className="py-2 pr-3 pl-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className="flex size-7 shrink-0 items-center justify-center rounded-full border border-dashed border-border bg-card text-muted-foreground"
                            >
                              <Mail className="size-3.5" />
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate font-medium text-muted-foreground">Unassigned mails</span>
                                <span className="shrink-0 rounded bg-secondary px-1.5 py-px text-[10px] font-medium text-muted-foreground tabular-nums">
                                  {formatNumber(fe.mailCount)}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => openSettings("profiles")}
                                className="rounded text-[11px] font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                Assign to a profile
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                      {allStageMeta.map((i, x) => {
                        const $ = fe.stageCounts[x] ?? 0;
                        return (
                          <td key={i.id} className="px-1.5 py-2 text-right tabular-nums">
                            <button
                              type="button"
                              disabled={$ === 0}
                              onClick={() =>
                                ue(i.name, {
                                  kind: "unassigned",
                                })
                              }
                              className={k(
                                "inline-flex min-w-7 items-center justify-end rounded-md px-1.5 py-0.5 text-xs tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                $ > 0
                                  ? "font-semibold text-foreground hover:bg-accent hover:text-primary cursor-pointer"
                                  : "text-faint cursor-default",
                              )}
                            >
                              {<AnimatedCounter value={$} />}
                            </button>
                          </td>
                        );
                      })}
                      <td className="py-2 pr-4 pl-2.5 text-right font-semibold tabular-nums text-muted-foreground">
                        {<AnimatedCounter value={fe.total} />}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      {(p.viewMode === "mails" || A !== null) && (
        <div data-tab-section={true} className="border-t border-border">
          {le.length === 0 ? (
            <div className="flex items-center justify-between gap-3 bg-surface-subtle/50 px-4 py-3.5 text-xs text-muted-foreground">
              <span>{A ? `${A.name} has no mailboxes mapped yet.` : "No mailboxes connected yet."}</span>
              <button
                type="button"
                onClick={() => openSettings(A ? "profiles" : "accounts")}
                className="rounded font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {A ? "Map mailboxes" : "Add mailbox"}
              </button>
            </div>
          ) : (
            <div className="max-h-72 overflow-x-auto overflow-y-auto overscroll-contain">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 z-[1]">
                  <tr className="border-b border-border bg-surface-subtle text-[11px] font-semibold text-muted-foreground">
                    <th scope="col" className="py-2 pr-3 pl-4 font-semibold">
                      {A
                        ? `${A.name}’s mailboxes (${formatNumber(le.length)})`
                        : `Mailbox (${formatNumber(le.length)})`}
                    </th>
                    {allStageMeta.map((i) => (
                      <th key={i.id} scope="col" className="px-2 py-2 text-right font-semibold whitespace-nowrap">
                        <span className="inline-flex items-center justify-end gap-1">
                          <span
                            aria-hidden="true"
                            style={{
                              backgroundColor: getRuleAppearance(i.id).tone,
                            }}
                            className="size-1.5 rounded-full"
                          />
                          <span>{i.shortLabel}</span>
                        </span>
                      </th>
                    ))}
                    <th scope="col" className="py-2 pr-4 pl-2 text-right font-semibold">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-faint">
                  {le.map(({ account, owners, stageCounts, total }) => {
                    const M = _?.id === account.id;
                    return (
                      <tr
                        key={account.id}
                        className={k("group/mrow hover:bg-(--spark-row-hover)", M && "bg-accent/40")}
                      >
                        <td className="py-2 pr-3 pl-4">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                p.viewMode === "mails"
                                  ? N((I) => (I === account.id ? "all" : account.id))
                                  : setActiveAccount(account.id);
                              }}
                              className="flex min-w-0 items-center gap-2.5 rounded text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <span
                                aria-hidden="true"
                                style={{
                                  backgroundColor: account.avatarHex,
                                }}
                                className="flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                              >
                                <span translate="no">{account.initial}</span>
                              </span>
                              <span className="min-w-0">
                                <span className="flex items-center gap-1.5">
                                  <span className="truncate font-semibold text-foreground group-hover/mrow:text-primary">
                                    {account.displayName}
                                  </span>
                                  {!A &&
                                    owners.map((I) => (
                                      <span
                                        key={I.id}
                                        className="inline-flex shrink-0 items-center gap-1 rounded bg-secondary px-1.5 py-px text-[10px] font-medium text-foreground/85"
                                      >
                                        <span
                                          aria-hidden="true"
                                          style={{
                                            backgroundColor: I.avatarHex,
                                          }}
                                          className="size-1.5 rounded-full"
                                        />
                                        <span className="max-w-24 truncate">{I.name}</span>
                                      </span>
                                    ))}
                                </span>
                                <span translate="no" className="block truncate text-[11px] text-muted-foreground">
                                  {account.email}
                                </span>
                              </span>
                            </button>
                          </div>
                        </td>
                        {allStageMeta.map((I, F) => {
                          const W = stageCounts[F] ?? 0;
                          return (
                            <td key={I.id} className="px-1.5 py-2 text-right tabular-nums">
                              <button
                                type="button"
                                disabled={W === 0}
                                aria-label={`${account.email} · ${I.name}: ${formatNumber(W)}`}
                                onClick={() =>
                                  ue(I.name, {
                                    kind: "account",
                                    account,
                                  })
                                }
                                className={k(
                                  "inline-flex min-w-7 items-center justify-end rounded-md px-1.5 py-0.5 text-xs tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                  W > 0
                                    ? "font-semibold text-foreground hover:bg-accent hover:text-primary cursor-pointer"
                                    : "text-faint cursor-default",
                                )}
                              >
                                {<AnimatedCounter value={W} />}
                              </button>
                            </td>
                          );
                        })}
                        <td className="py-2 pr-4 pl-2.5 text-right font-semibold tabular-nums">
                          <span className={total > 0 ? "text-foreground" : "text-faint"}>
                            {<AnimatedCounter value={total} />}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      {<JobAnalysisDialog open={T} onOpenChange={w} rangeId={p.windowId} profileId={A?.id ?? null} />}
    </section>
  );
}
const longDateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }),
  ROW_FOCUS_RING_CLASS =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
  ROW_HOVER_CLASS = "hover:bg-foreground/[0.045]",
  SCROLL_AREA_CLASS = "relative overflow-y-auto overscroll-contain",
  GLASS_PILL_BUTTON_CLASS =
    "home-glass app-no-drag pressable inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-foreground hover:brightness-[1.03] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
let HAS_PLAYED_HOME_INTRO = false;
const PINNED_PREVIEW_LIMIT = 4,
  PINNED_LIST_LIMIT = 50;
function getRiseAnimationProps(t, n) {
  return t
    ? {
        className: "home-rise",
        style: {
          "--rise": n,
        },
      }
    : {};
}
function smoothScrollOnWheel(t, n, s) {
  if (!t || s.ctrlKey || s.deltaY === 0) return;
  const a = Math.min(t.scrollHeight - t.clientHeight, Math.max(0, (n.current ?? t.scrollTop) + s.deltaY));
  ((n.current = a),
    t.scrollTo({
      top: a,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    }));
}
function getFirstName(t) {
  const n = t?.displayName.trim() ?? "";
  return n.includes("@") ? "" : (n.split(/\s+/)[0] ?? "");
}
function buildGreetingSummary(t, n, s) {
  const a =
      t > 0
        ? `${formatNumber(t)} unread across ${formatCount(n, "mailbox", "mailboxes")}`
        : `Nothing unread across ${formatCount(n, "mailbox", "mailboxes")}`,
    r = s > 0 ? `${formatCount(s, "meeting", "meetings")} today` : "no meetings today";
  return `${a}, and ${r}.`;
}
function GreetingMascot({ daypart, entering }) {
  const s = daypart === "evening";
  return (
    <div className={k("greeting-mascot relative shrink-0", entering && "mascot-pop")}>
      {<Mascot size={60} mood={s ? "sleepy" : "idle"} blink={!s} />}
      {s ? (
        jsxRuntime.jsx(SleepZzIndicator, {
          className: "top-1 -right-1 text-[14px]",
        })
      ) : (
        <Sparkle className="-top-2 -right-3 size-3.5" />
      )}
      <span aria-hidden="true" className="greeting-sparkle absolute -bottom-1 -left-2.5 size-3">
        <Sparkle className="inset-0" delay={600} color="var(--primary)" />
      </span>
    </div>
  );
}
function HomeCardHeader({ id, icon, tone, title, count, action }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 pt-3.5 pb-2.5">
      <h2 id={id} className="inline-flex items-center gap-2 text-[13px] font-semibold text-foreground">
        <span
          aria-hidden="true"
          style={{
            "--tone": tone,
          }}
          className="soft-tone flex size-6 items-center justify-center rounded-lg"
        >
          {icon}
        </span>
        <span>{title}</span>
        {count !== undefined ? (
          <span className="rounded-full bg-secondary px-1.5 py-px text-[11px] font-semibold tabular-nums text-muted-foreground">
            {formatNumber(count)}
          </span>
        ) : null}
      </h2>
      {action}
    </div>
  );
}
function PinnedFollowUpsCard({ threads, setAsideCount, onOpenThread, onOpenPins, onOpenSetAside }) {
  return (
    <section aria-labelledby="home-pinned" className="home-glass flex min-w-0 flex-col overflow-hidden rounded-2xl">
      {
        <HomeCardHeader
          id="home-pinned"
          icon={<Pin className="size-3.5 fill-current" />}
          tone="var(--spark-pin-amber)"
          title="Pinned follow-ups"
          count={threads.length}
          action={
            threads.length > 0 ? (
              <button
                type="button"
                onClick={onOpenPins}
                className="rounded text-xs font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Open Pins
              </button>
            ) : null
          }
        />
      }
      {threads.length === 0 ? (
        <EmptyState title="Nothing pinned" mood="sleepy" className="border-t border-border">
          Pin an email you need to come back to, and it waits here.
        </EmptyState>
      ) : (
        <ul
          className={k(
            SCROLL_AREA_CLASS,
            "flex max-h-[26rem] flex-col divide-y divide-border border-t border-border md:max-h-none md:min-h-48 md:grow md:basis-0",
          )}
        >
          {threads.slice(0, PINNED_LIST_LIMIT).map((o) => (
            <li key={o.id}>
              <button
                type="button"
                onClick={() => onOpenThread(o.id)}
                className={k(
                  "flex w-full items-center gap-3 px-4 py-2.5 text-left cursor-pointer",
                  ROW_HOVER_CLASS,
                  ROW_FOCUS_RING_CLASS,
                )}
              >
                <span
                  aria-hidden="true"
                  style={{
                    "--tone": o.senderColor,
                  }}
                  className="soft-tone relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-[11px] font-semibold"
                >
                  <span translate="no">{o.senderInitials}</span>
                  {o.mailbox !== "spam" && o.mailbox !== "trash" && <SenderLogo email={o.senderEmail} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    {o.isUnread ? (
                      <span className="size-1.5 shrink-0 self-center rounded-full bg-primary">
                        <span className="sr-only">Unread</span>
                      </span>
                    ) : null}
                    <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-foreground">
                      {o.senderName}
                    </span>
                    <time
                      dateTime={o.lastMessageAt}
                      className="shrink-0 text-[11px] tabular-nums text-muted-foreground"
                    >
                      {formatTimeOrDate(o.lastMessageAt)}
                    </time>
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{o.subject}</span>
                </span>
              </button>
            </li>
          ))}
          {threads.length > PINNED_LIST_LIMIT ? (
            <li>
              <button
                type="button"
                onClick={onOpenPins}
                className={k(
                  "w-full px-4 py-2.5 text-left text-xs font-semibold text-primary cursor-pointer",
                  ROW_HOVER_CLASS,
                  ROW_FOCUS_RING_CLASS,
                )}
              >
                {formatNumber(threads.length - PINNED_LIST_LIMIT)}
                {" more in Pins"}
              </button>
            </li>
          ) : null}
          {threads.length <= PINNED_PREVIEW_LIMIT ? (
            <li className="mt-auto flex items-center justify-center gap-2 px-4 pt-6 pb-4 text-[11px] text-muted-foreground">
              {<Mascot size={20} mood="happy" />}
              Pin another email you need to come back to, and it waits here too.
            </li>
          ) : null}
        </ul>
      )}
      {setAsideCount > 0 ? (
        <button
          type="button"
          onClick={onOpenSetAside}
          className={k(
            "inline-flex items-center gap-1.5 border-t border-border px-4 py-2.5 text-xs font-semibold text-primary cursor-pointer",
            ROW_HOVER_CLASS,
            ROW_FOCUS_RING_CLASS,
          )}
        >
          <Bookmark aria-hidden="true" className="size-3.5" />
          <span>{formatCount(setAsideCount, "email set aside", "emails set aside")}</span>
        </button>
      ) : null}
    </section>
  );
}
function TodayEventsCard({ events, onOpenCalendar }) {
  const s = useCurrentMinute(),
    a = useCalendarTimeZone(),
    r = useCalendarColorResolver();
  return (
    <section aria-labelledby="home-today" className="home-glass overflow-hidden rounded-2xl">
      {
        <HomeCardHeader
          id="home-today"
          icon={<Calendar className="size-3.5" />}
          tone="var(--primary)"
          title="Today"
          action={
            <button
              type="button"
              onClick={onOpenCalendar}
              className="rounded text-xs font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Open calendar
            </button>
          }
        />
      }
      {events.length === 0 ? (
        <p className="flex items-center gap-2.5 px-4 pb-4 text-xs text-muted-foreground">
          {<Mascot size={22} mood="happy" />}
          No meetings on your calendar today.
        </p>
      ) : (
        <ol className={k(SCROLL_AREA_CLASS, "max-h-52 px-2 pb-2")}>
          {events.map((o) => {
            const l = Date.parse(o.startAt) <= s && s < Date.parse(o.endAt),
              c = getEventSwatchProps(o, r);
            return (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={onOpenCalendar}
                  style={o.highlight ? getEventColorStyle(o.highlight) : undefined}
                  className={k(
                    "flex w-full items-stretch gap-3 rounded-lg px-2 py-2 text-left cursor-pointer",
                    o.highlight ? "cal-highlight-row" : ROW_HOVER_CLASS,
                    ROW_FOCUS_RING_CLASS,
                    Date.parse(o.endAt) < s && "opacity-55",
                  )}
                >
                  <span aria-hidden="true" style={c.style} className={k("w-1 shrink-0 rounded-full", c.className)} />
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold text-foreground">{o.title}</span>
                    <span className="flex items-center gap-2 text-[11px] tabular-nums text-muted-foreground">
                      {formatTimeRangeWithZone(o.startAt, o.endAt, a)}
                      {l ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-(--cal-now)">
                          <span aria-hidden="true" className="home-live-dot" />
                          Now
                        </span>
                      ) : null}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
function MailboxesCard({ accounts, onOpenAccount }) {
  return (
    <section aria-labelledby="home-mailboxes" className="home-glass grow overflow-hidden rounded-2xl">
      {
        <HomeCardHeader
          id="home-mailboxes"
          icon={<Inbox className="size-3.5" />}
          tone="var(--accent-pink)"
          title="Mailboxes"
          count={accounts.length}
        />
      }
      <ul className={k(SCROLL_AREA_CLASS, "max-h-64 px-2 pb-2")}>
        {accounts.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => onOpenAccount(s.id)}
              className={k(
                "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left cursor-pointer",
                ROW_HOVER_CLASS,
                ROW_FOCUS_RING_CLASS,
              )}
            >
              <span
                aria-hidden="true"
                style={{
                  backgroundColor: s.avatarHex,
                }}
                className="flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white"
              >
                <span translate="no">{s.initial}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-foreground">{s.displayName}</span>
                <span translate="no" className="block truncate text-[11px] text-muted-foreground">
                  {s.email}
                </span>
              </span>
              {s.needsSignIn ? (
                <span className="shrink-0 rounded-full bg-destructive-soft px-2 py-0.5 text-[11px] font-semibold text-destructive-soft-foreground">
                  Signed out
                </span>
              ) : s.syncStatus === "error" ? (
                <span title={s.syncError ?? "Sync problem"} className="inline-flex shrink-0">
                  <AlertCircle aria-hidden="true" className="size-3.5 text-destructive" />
                  <span className="sr-only">{s.syncError ? `Sync problem: ${s.syncError}` : "Sync problem"}</span>
                </span>
              ) : null}
              {s.unreadCount > 0 ? (
                <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold tabular-nums text-primary">
                  {formatNumber(s.unreadCount)}
                  <span className="sr-only">{" unread"}</span>
                </span>
              ) : (
                <span className="inline-flex shrink-0">
                  <Check aria-hidden="true" className="size-3.5 text-faint" />
                  <span className="sr-only">No unread</span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
function SparkHomeView() {
  const accounts = useAppStore((g) => g.accounts),
    n = useAppStore(useShallow((g) => summarizeThreads(g.threads).pinned)),
    setAsideCount = useAppStore((g) => summarizeThreads(g.threads).setAsideCount),
    events = useAppStore((g) => g.events),
    mainAccountId = useAppStore((g) => g.settings.mainAccountId),
    setSurface = useAppStore((g) => g.setSurface),
    setActiveAccount = useAppStore((g) => g.setActiveAccount),
    setActiveMailbox = useAppStore((g) => g.setActiveMailbox),
    selectThread = useAppStore((g) => g.selectThread),
    openSettings = useAppStore((g) => g.openSettings),
    [b] = React.useState(() => !HAS_PLAYED_HOME_INTRO);
  React.useEffect(() => {
    HAS_PLAYED_HOME_INTRO = true;
  }, []);
  const D = React.useRef(null),
    C = React.useRef(null),
    p = new Date(useCurrentMinute()),
    O = ks(p.getHours()),
    j = useCalendarTimeZone(),
    h = accounts.reduce((g, Y) => g + Y.unreadCount, 0),
    m = Is(p, j),
    N = new Date(m.getFullYear(), m.getMonth(), m.getDate()).getTime(),
    T = React.useMemo(() => {
      const g = new Date(N),
        Y = new Date(g.getFullYear(), g.getMonth(), g.getDate() + 1),
        J = applyTimeZoneToDate(g, j).getTime(),
        Z = applyTimeZoneToDate(Y, j).getTime();
      return events.filter((A) => {
        if (A.isAllDay || A.readOnly) return false;
        const _ = Date.parse(A.startAt),
          v = Math.max(Date.parse(A.endAt), _ + 1);
        return _ < Z && v > J;
      });
    }, [events, N, j]),
    w = getFirstName(resolveMainMailAccount(accounts, mainAccountId)),
    P = getRiseAnimationProps(b, 0),
    H = getRiseAnimationProps(b, 1),
    K = getRiseAnimationProps(b, 2),
    ee = getRiseAnimationProps(b, 3);
  return (
    <main
      aria-label="Home"
      className="spark-canvas-surface relative isolate flex h-full flex-1 flex-col overflow-hidden"
    >
      <HomeSky daypart={O} />
      <header className="app-drag-region relative flex h-12 shrink-0 items-center justify-end gap-2 px-6 pt-2">
        <button type="button" onClick={() => openSettings("profiles")} className={GLASS_PILL_BUTTON_CLASS}>
          <Users aria-hidden="true" className="size-3.5 text-primary" />
          <span>Profiles</span>
        </button>
        <button type="button" onClick={() => openSettings("accounts")} className={GLASS_PILL_BUTTON_CLASS}>
          <Plus aria-hidden="true" className="size-3.5" />
          <span>Add mailbox</span>
        </button>
        <TitleBarActions />
      </header>
      <div
        onWheel={(g) => smoothScrollOnWheel(D.current, C, g)}
        className="relative -mb-10 shrink-0 overflow-hidden pb-10 [scrollbar-gutter:stable]"
      >
        <section
          aria-labelledby="home-greeting"
          style={P.style}
          className={k(
            "mx-auto flex w-full max-w-5xl flex-wrap items-end justify-between gap-x-6 gap-y-4 px-8 pt-4",
            P.className,
          )}
        >
          <div className="mascot-cheer flex min-w-0 items-center gap-5">
            <GreetingMascot daypart={O} entering={b} />
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-muted-foreground">{longDateFormatter.format(p)}</p>
              <h1
                id="home-greeting"
                className="type-display mt-0.5 text-[36px] font-extrabold text-foreground text-balance"
              >
                {"Good "}
                {O}
                {w ? `, ${w}` : ""}
              </h1>
              <p className="mt-1 text-[13px] font-medium text-foreground/70">
                {buildGreetingSummary(h, accounts.length, T.length)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSurface("mail")}
            className="home-cta inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {<Inbox aria-hidden="true" className="size-4" />}
            <span>Open inbox</span>
          </button>
        </section>
      </div>
      <div
        ref={D}
        onScrollEnd={() => {
          C.current = null;
        }}
        className="cc-scroll-page relative flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-gutter:stable]"
      >
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-8 pt-6 pb-24">
          <AccountsNeedSignInNotice />
          <div style={H.style} className={k("empty:hidden", H.className)}>
            {<JobSearchSection />}
          </div>
          <div style={K.style} className={k("grid gap-4 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]", K.className)}>
            <PinnedFollowUpsCard
              threads={n}
              setAsideCount={setAsideCount}
              onOpenThread={(g) => {
                (selectThread(g), setSurface("mail"));
              }}
              onOpenPins={() => setActiveMailbox("pins", true)}
              onOpenSetAside={() => setActiveMailbox("set_aside", true)}
            />
            <div className="flex min-w-0 flex-col gap-4">
              <TodayEventsCard events={T} onOpenCalendar={() => setSurface("calendar")} />
              <MailboxesCard accounts={accounts} onOpenAccount={setActiveAccount} />
            </div>
          </div>
          <div style={ee.style} className={k("empty:hidden", ee.className)}>
            {<AiUsageSection />}
          </div>
        </div>
      </div>
    </main>
  );
}
export { SparkHomeView };
