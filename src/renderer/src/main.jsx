import "./styles/index.css";
import { useVirtualizer } from "@tanstack/react-virtual";
import { cva } from "class-variance-authority";
import { clsx } from "clsx";
import DOMPurify from "dompurify";
import {
  RotateCw,
  ArrowDownToLine,
  Moon,
  Sun,
  Command,
  Minus,
  Square,
  X as Ka,
  ChevronRight,
  Folder,
  ChevronDown,
  Ellipsis,
  FolderPlus,
  Pencil,
  Trash,
  Archive,
  Clock,
  Bookmark,
  Bell,
  Send,
  Ban,
  Plus,
  RefreshCw,
  PanelLeftClose,
  Users,
  Sparkles,
  ChevronUp,
  Check,
  PanelLeftOpen,
  AlertTriangle,
  CloudDownload,
  CheckCircle2,
  CirclePause,
  CalendarCheck2,
  ClipboardCheck,
  CalendarClock,
  PartyPopper,
  HeartCrack,
  Handshake,
  Reply,
  CalendarX2,
  Wand2,
  Star,
  VolumeX,
  Pin,
  Paperclip,
  MailCheck,
  ArchiveArrowUp,
  MailOpen,
  Mail,
  ArrowLeft,
  CheckCheck,
  ListChecks,
  Search,
  Edit,
  ChevronLeft,
  ArrowRight,
  FileImage,
  FileText,
  FileSpreadsheet,
  Presentation,
  FileArchive,
  FileAudio,
  FilePlay,
  CalendarDays,
  FileCode,
  File as xq,
  Inbox,
  UserPlus,
  StickyNote,
  KeyRound,
  LogIn,
  RotateCcwKey,
  Copy,
  ExternalLink,
  Minimize2,
  FolderInput,
  Printer,
  Box,
  Tag,
  CornerUpLeft,
  ReplyAll,
  CornerUpRight,
  CalendarPlus,
  Download,
  MessageSquarePlus,
  Video,
  Power,
  Wifi,
  Volume2,
  ShieldAlert,
  Globe,
  Edit3,
  AtSign,
  Link2,
  TextQuote,
} from "lucide-react";
import { m, AnimatePresence, useReducedMotion, LazyMotion, MotionConfig } from "motion/react";
import {
  Tooltip as TooltipPrimitive,
  Slot as SlotPrimitive,
  Popover as PopoverPrimitive,
  DropdownMenu as DropdownMenuPrimitive,
  Select as SelectPrimitive,
  Dialog as DialogPrimitive,
} from "radix-ui";
import React from "react";
import ReactDOM from "react-dom";
import ReactDOMClient from "react-dom/client";
import { Group, Panel, Separator } from "react-resizable-panels";
import jsxRuntime from "react/jsx-runtime";
import { twMerge } from "tailwind-merge";
import { create } from "zustand";
import { inMailboxView } from "../../shared/mail.js";
const TooltipProvider = TooltipPrimitive.Provider;
const TooltipRoot = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.TooltipTrigger;
const TooltipPortal = TooltipPrimitive.Portal;
const TooltipContent = TooltipPrimitive.Content;
const SlotRoot = SlotPrimitive.Root;
const Popover = PopoverPrimitive.Popover;
const PopoverTrigger = PopoverPrimitive.PopoverTrigger;
const PopoverAnchor = PopoverPrimitive.Anchor;
const PopoverPortal = PopoverPrimitive.PopoverPortal;
const PopoverContent = PopoverPrimitive.Content;
const DropdownMenu = DropdownMenuPrimitive.DropdownMenu;
const DropdownMenuTrigger = DropdownMenuPrimitive.DropdownMenuTrigger;
const DropdownMenuSub = DropdownMenuPrimitive.DropdownMenuSub;
const DropdownMenuRadioGroup = DropdownMenuPrimitive.DropdownMenuRadioGroup;
const DropdownMenuRadioItem = DropdownMenuPrimitive.DropdownMenuRadioItem;
const DropdownMenuItemIndicator = DropdownMenuPrimitive.DropdownMenuItemIndicator;
const DropdownMenuPortal = DropdownMenuPrimitive.DropdownMenuPortal;
const DropdownMenuContent = DropdownMenuPrimitive.Content;
const DropdownMenuItem = DropdownMenuPrimitive.DropdownMenuItem;
const DropdownMenuLabel = DropdownMenuPrimitive.DropdownMenuLabel;
const DropdownMenuSubTrigger = DropdownMenuPrimitive.DropdownMenuSubTrigger;
const DropdownMenuSubContent = DropdownMenuPrimitive.DropdownMenuSubContent;
const DropdownMenuSeparator = DropdownMenuPrimitive.DropdownMenuSeparator;
const SelectRoot = SelectPrimitive.Root;
const SelectGroup = SelectPrimitive.Group;
const SelectValueBase = SelectPrimitive.SelectValue;
const SelectTriggerBase = SelectPrimitive.SelectTrigger;
const SelectIcon = SelectPrimitive.Icon;
const SelectPortal = SelectPrimitive.Portal;
const SelectContent = SelectPrimitive.Content;
const SelectScrollUpButton = SelectPrimitive.ScrollUpButton;
const SelectViewport = SelectPrimitive.SelectViewport;
const SelectScrollDownButton = SelectPrimitive.ScrollDownButton;
const SelectLabel = SelectPrimitive.Label;
const SelectItem = SelectPrimitive.Item;
const SelectItemText = SelectPrimitive.ItemText;
const SelectItemIndicator = SelectPrimitive.ItemIndicator;
const SelectSeparator = SelectPrimitive.SelectSeparator;
const Dialog = DialogPrimitive.Dialog;
const DialogPortal = DialogPrimitive.DialogPortal;
const DialogClose = DialogPrimitive.Close;
const DialogOverlayBase = DialogPrimitive.DialogOverlay;
const DialogContent = DialogPrimitive.Content;
const DialogTitleBase = DialogPrimitive.DialogTitle;
const DialogDescriptionBase = DialogPrimitive.Description;
function cn2(...e) {
  return twMerge(clsx(e));
}
function shouldIgnoreHotkeyEvent(e) {
  if (e.defaultPrevented) return true;
  const t = e.target;
  return t instanceof HTMLElement
    ? t.tagName === "INPUT" ||
        t.tagName === "TEXTAREA" ||
        t.tagName === "SELECT" ||
        t.isContentEditable ||
        t.closest(
          '[role="combobox"], [role="listbox"], [role="menu"], [role="dialog"], [role="alertdialog"], [aria-label="+ai Assistant"], [aria-label="Email Composer"]',
        ) !== null
    : false;
}
function getIpcErrorMessage(e, t) {
  return (e instanceof Error ? e.message : t).replace(/^Error invoking remote method '[^']+': (?:\w+: )?/, "");
}
function Mascot({ size = 48, className }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
      }}
      className={cn2("mascot", className)}
    >
      <svg viewBox="0 0 256 256">
        <path d="M159.25 45.91A91 91 0 1 0 215.63 151.62A79 79 0 1 1 159.25 45.91Z" fill="#fdf7f0" />
        <rect x="84" y="84" width="114" height="78" rx="11" fill="#fdf7f0" />
        <polyline
          points="89,95 141,129 193,95"
          fill="none"
          stroke="#cb4c3b"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
function SleepZzIndicator({ className }) {
  return (
    <span aria-hidden="true" className={cn2("cc-zz", className)}>
      <span>z</span>
      <span>z</span>
      <span>z</span>
    </span>
  );
}
const SPARKLE_PATH = "M6 0C6.4 3.2 8.8 5.6 12 6 8.8 6.4 6.4 8.8 6 12 5.6 8.8 3.2 6.4 0 6 3.2 5.6 5.6 3.2 6 0Z";
function Sparkle({ className, delay = 0, color }) {
  return (
    <span
      aria-hidden="true"
      style={{
        "--twinkle-delay": `${delay}ms`,
        "--sparkle": color,
      }}
      className={cn2("cc-sparkle", className)}
    >
      <svg viewBox="0 0 12 12">
        <path d={SPARKLE_PATH} />
      </svg>
    </span>
  );
}
function Spinner({ size = 16, tone = "brand", className }) {
  return (
    <span
      aria-hidden="true"
      data-tone={tone === "current" ? "current" : undefined}
      style={{
        width: size,
        height: size,
        "--spinner-stroke": `${Math.max(2, Math.round(size / 8))}px`,
      }}
      className={cn2("cc-spinner", className)}
    />
  );
}
function isMailCapableAccount(e) {
  return e.authMode === "oauth" || e.authMode === "imap";
}
function canDeleteMailForever(e) {
  return e.provider !== "gmail" || !isMailCapableAccount(e) || e.canDeleteForever === true;
}
function syncAccountUnreadCounts(e, t) {
  const o = new Map();
  for (const l of t)
    l.mailbox === "inbox" && l.isUnread && !l.isSetAside && o.set(l.accountId, (o.get(l.accountId) ?? 0) + 1);
  let r = false;
  const s = e.map((l) => {
    const c = o.get(l.id) ?? 0;
    return l.unreadCount === c
      ? l
      : ((r = true),
        {
          ...l,
          unreadCount: c,
        });
  });
  return r ? s : e;
}
function sumUnreadCounts(e) {
  return e.reduce((t, o) => t + o.unreadCount, 0);
}
function resolveMainMailAccount(e, t) {
  const o = e.filter(isMailCapableAccount);
  return o.find((r) => r.id === t) ?? pickFallbackMailAccount(o);
}
function pickFallbackMailAccount(e) {
  const t = e.filter((o) => !o.addedAt);
  return t.length ? t.at(-1) : e.reduce((o, r) => (!o || (r.addedAt ?? "") < (o.addedAt ?? "") ? r : o), undefined);
}
function reorderAccountsByIds(e, t) {
  const o = new Map(e.map((s) => [s.id, s])),
    r = [];
  for (const s of t) {
    const l = o.get(s);
    l && (o.delete(s), r.push(l));
  }
  return (r.push(...o.values()), r.every((s, l) => s === e[l]) ? e : r);
}
function moveItemToIndex(e, t, o) {
  const r = e.indexOf(t),
    s = Math.max(0, Math.min(o, e.length - 1));
  if (r < 0 || r === s) return e;
  const l = e.filter((c) => c !== t);
  return [...l.slice(0, s), t, ...l.slice(s)];
}
function resolveComposeFromAccount(e, t) {
  const o = (s) => (s ? e.find((l) => l.id === s) : undefined);
  return (
    (t.defaultFromAccountId === "last-used" ? o(t.lastUsedFromAccountId) : o(t.defaultFromAccountId)) ??
    resolveMainMailAccount(e, t.mainAccountId) ??
    e[0]
  );
}
function hydrateMailState({ threadsJsonLines, ...t }) {
  let o = [];
  const r = threadsJsonLines.trim();
  if (r.length > 0)
    try {
      const s = JSON.parse(
        `[${r.replaceAll(
          `
`,
          ",",
        )}]`,
      );
      Array.isArray(s) &&
        ((o = s.filter((l) => !!(l && typeof l == "object"))),
        o.length < s.length && console.warn(`${s.length - o.length} stored conversations could not be read`));
    } catch {
      let s = 0;
      for (let l = 0; l < threadsJsonLines.length;) {
        const c = threadsJsonLines.indexOf(
            `
`,
            l,
          ),
          f = threadsJsonLines.slice(l, c === -1 ? threadsJsonLines.length : c);
        if (((l = c === -1 ? threadsJsonLines.length : c + 1), !!f.trim())) {
          s++;
          try {
            const h = JSON.parse(f);
            h && typeof h == "object" && o.push(h);
          } catch {}
        }
      }
      o.length < s && console.warn(`${s - o.length} stored conversations could not be read`);
    }
  return {
    ...t,
    threads: o,
    accounts: syncAccountUnreadCounts(t.accounts, o),
  };
}
const aiProviderLabels = {
    ollama: "Ollama",
    "claude-cli": "Claude Code",
    "codex-cli": "Codex",
    "cursor-cli": "Cursor CLI",
    chatgpt: "ChatGPT",
    "chatgpt-web": "ChatGPT (Browser)",
    openai: "OpenAI",
    anthropic: "Anthropic",
    gemini: "Gemini",
    openrouter: "OpenRouter",
    deepseek: "DeepSeek",
  },
  defaultApiModels = {
    openai: "gpt-6-luna",
    anthropic: "claude-haiku-5-5",
    gemini: "gemini-3.8-flash",
    openrouter: "openrouter/auto",
    deepseek: "deepseek-chat",
  },
  apiAiProviders = ["openai", "anthropic", "gemini", "openrouter", "deepseek"],
  OLLAMA_DEFAULT_PORT = 11434,
  OLLAMA_DEFAULT_URL = `http://localhost:${OLLAMA_DEFAULT_PORT}`;
function normalizeOllamaUrl(e) {
  let t = e.trim() || OLLAMA_DEFAULT_URL;
  if (!/^https?:\/\//i.test(t))
    try {
      const o = new URL(`http://${t}`);
      (o.port || (o.port = String(OLLAMA_DEFAULT_PORT)), (t = o.toString()));
    } catch {
      t = `http://${t}`;
    }
  return t.replace(/\/+$/, "").replace(/\/(v1|api)(\/.*)?$/i, "");
}
const cliAiProviders = ["claude-cli", "codex-cli", "cursor-cli"];
function isCliAiProvider(e) {
  return cliAiProviders.includes(e);
}
function isApiAiProvider(e) {
  return apiAiProviders.includes(e);
}
function isAiProviderAllowed(e, t, o) {
  return !t || e === o || t.includes(e);
}
function isChatgptWebProvider(e) {
  return e === "chatgpt-web";
}
function isChatgptProvider(e) {
  return e === "chatgpt";
}
const chatgptPlanLabels = {
  free: "Free",
  go: "Go",
  plus: "Plus",
  pro: "Pro",
  prolite: "Pro Lite",
  promax: "Pro Max",
  team: "Team",
  business: "Business",
  enterprise: "Enterprise",
  edu: "Edu",
};
function formatChatgptPlan(e) {
  return Object.hasOwn(chatgptPlanLabels, e) ? chatgptPlanLabels[e] : e.charAt(0).toUpperCase() + e.slice(1);
}
function getDefaultAiSelection(e) {
  return {
    provider: e.aiProvider,
    model: e.aiModel,
    effort: e.aiEffort,
    fast: e.aiFast,
  };
}
function getAiSelectionForTask(e, t) {
  return (e === "sorting" && t.aiSortingProvider) || getDefaultAiSelection(t);
}
function formatAiSelectionLabel(e) {
  const { provider } = e,
    o = e.model.trim() || (isApiAiProvider(provider) ? defaultApiModels[provider] : "");
  return o ? `${aiProviderLabels[provider]} · ${o}` : aiProviderLabels[provider];
}
const aiEffortLabels = {
  none: "None",
  minimal: "Minimal",
  low: "Low",
  medium: "Medium",
  high: "High",
  xhigh: "Extra High",
  max: "Max",
};
function formatAiEffort(e, t) {
  return e
    ? (aiEffortLabels[e] ?? e.charAt(0).toUpperCase() + e.slice(1))
    : t
      ? `Default (${formatAiEffort(t)})`
      : "Default";
}
const aiEffortLevels = ["low", "medium", "high", "xhigh", "max"];
function splitModelEffortAndFast(e) {
  let t = e;
  const o = t.endsWith("-fast");
  o && (t = t.slice(0, -5));
  const r = aiEffortLevels.find((s) => t.endsWith(`-${s}`)) ?? "";
  return (
    r && (t = t.slice(0, -(r.length + 1))),
    {
      model: t,
      effort: r,
      fast: o,
    }
  );
}
const applicationProfileSections = [
  {
    id: "personal",
    label: "Personal",
    title: "Personal Information",
  },
  {
    id: "contact",
    label: "Contact",
    title: "Contact Information",
  },
  {
    id: "resume",
    label: "Resume & Skills",
    title: "Resume, Websites & Skills",
  },
  {
    id: "work",
    label: "Work History",
    title: "Work History",
  },
  {
    id: "education",
    label: "Education",
    title: "Education History",
  },
  {
    id: "eeo",
    label: "Equal Employment",
    title: "Equal Employment Information",
  },
];
applicationProfileSections.filter((e) => e.id !== "work");
const languageProficiencyLevels = [
    {
      id: "native",
      label: "Native",
    },
    {
      id: "professional",
      label: "Professional",
    },
    {
      id: "conversational",
      label: "Conversational",
    },
    {
      id: "elementary",
      label: "Elementary",
    },
  ],
  profileWebsiteTypes = [
    {
      id: "linkedin",
      label: "LinkedIn",
      example: "linkedin.com/in/…",
    },
    {
      id: "x",
      label: "X (Twitter)",
      example: "x.com/…",
    },
    {
      id: "github",
      label: "GitHub",
      example: "github.com/…",
    },
    {
      id: "portfolio",
      label: "Personal Portfolio",
      example: "yourname.com",
    },
  ],
  educationLevels = [
    {
      id: "high-school",
      label: "High School",
    },
    {
      id: "associate",
      label: "Associate’s",
    },
    {
      id: "bachelor",
      label: "Bachelor’s",
    },
    {
      id: "master",
      label: "Master’s",
    },
    {
      id: "mba",
      label: "MBA",
    },
    {
      id: "doctorate",
      label: "Doctorate",
    },
    {
      id: "professional",
      label: "Professional (JD, MD…)",
    },
    {
      id: "certificate",
      label: "Certificate",
    },
    {
      id: "other",
      label: "Other",
    },
  ],
  DECLINE_TO_DISCLOSE_LABEL = "I choose not to disclose",
  genderOptions = [
    {
      id: "male",
      label: "Male",
    },
    {
      id: "female",
      label: "Female",
    },
    {
      id: "non-binary",
      label: "Non-Binary",
    },
    {
      id: "decline",
      label: DECLINE_TO_DISCLOSE_LABEL,
    },
  ],
  raceEthnicityOptions = [
    {
      id: "american-indian",
      label: "American Indian or Alaska Native",
    },
    {
      id: "asian",
      label: "Asian",
    },
    {
      id: "east-asian",
      label: "East Asian",
    },
    {
      id: "south-asian",
      label: "South Asian",
    },
    {
      id: "southeast-asian",
      label: "Southeast Asian",
    },
    {
      id: "black",
      label: "Black or African American",
    },
    {
      id: "hispanic",
      label: "Hispanic or Latino",
    },
    {
      id: "middle-eastern",
      label: "Middle Eastern or North African",
    },
    {
      id: "pacific-islander",
      label: "Native Hawaiian or Other Pacific Islander",
    },
    {
      id: "white",
      label: "White",
    },
    {
      id: "two-or-more",
      label: "Two or More Races",
    },
    {
      id: "decline",
      label: DECLINE_TO_DISCLOSE_LABEL,
    },
  ],
  sexualOrientationOptions = [
    {
      id: "heterosexual",
      label: "Heterosexual / Straight",
    },
    {
      id: "gay",
      label: "Gay",
    },
    {
      id: "lesbian",
      label: "Lesbian",
    },
    {
      id: "bisexual",
      label: "Bisexual / Pansexual",
    },
    {
      id: "asexual",
      label: "Asexual",
    },
    {
      id: "queer",
      label: "Queer",
    },
    {
      id: "decline",
      label: DECLINE_TO_DISCLOSE_LABEL,
    },
  ],
  pronounOptions = [
    {
      id: "he-him",
      label: "He/Him",
    },
    {
      id: "she-her",
      label: "She/Her",
    },
    {
      id: "they-them",
      label: "They/Them",
    },
    {
      id: "decline",
      label: DECLINE_TO_DISCLOSE_LABEL,
    },
  ],
  MIN_YEAR_OPTION_AGE = 16,
  MAX_YEAR_OPTION_AGE = 80;
genderOptions.map((e) => e.id);
raceEthnicityOptions.map((e) => e.id);
sexualOrientationOptions.map((e) => e.id);
pronounOptions.map((e) => e.id);
languageProficiencyLevels.map((e) => e.id);
educationLevels.map((e) => e.id);
[...profileWebsiteTypes.map((e) => e.id)];
applicationProfileSections.map((e) => e.id);
const jobSourceOptions = [
  {
    id: "craigslist",
    label: "Craigslist",
  },
  {
    id: "chatgpt",
    label: "ChatGPT",
  },
];
[...jobSourceOptions.map(({ id }) => id)];
function isKnownJobSource(e) {
  return e === "mail" || jobSourceOptions.some(({ id }) => id === e);
}
const meetingProviderLabels = {
    meet: "Google Meet",
    teams: "Microsoft Teams",
    zoom: "Zoom",
  },
  meetingHostPatterns = [
    {
      host: /(^|\.)zoom\.us$|(^|\.)zoomgov\.com$/,
      provider: "zoom",
    },
    {
      host: /^meet\.google\.com$/,
      provider: "meet",
    },
    {
      host: /^teams\.microsoft\.com$|^teams\.live\.com$/,
      provider: "teams",
    },
    {
      host: /(^|\.)webex\.com$/,
    },
    {
      host: /(^|\.)gotomeeting\.com$|^meet\.goto\.com$/,
    },
    {
      host: /^chime\.aws$/,
    },
    {
      host: /(^|\.)whereby\.com$/,
    },
    {
      host: /(^|\.)bluejeans\.com$/,
    },
  ],
  URL_PATTERN = /https?:\/\/[^\s<>"'()[\]]+/gi;
function trimTrailingPunctuation(e) {
  let t = e.length;
  for (; t > 0 && ".,;:!?".includes(e[t - 1]);) t--;
  return e.slice(0, t);
}
function extractUrls(e) {
  return (e.match(URL_PATTERN) ?? []).map(trimTrailingPunctuation);
}
function splitTextIntoLinkSegments(e) {
  const t = [];
  let o = 0;
  for (const r of e.matchAll(URL_PATTERN)) {
    const s = trimTrailingPunctuation(r[0]);
    (r.index > o &&
      t.push({
        text: e.slice(o, r.index),
      }),
      t.push({
        text: s,
        url: s,
      }),
      (o = r.index + s.length));
  }
  return (
    o < e.length &&
      t.push({
        text: e.slice(o),
      }),
    t
  );
}
function matchMeetingHost(e) {
  let t;
  try {
    t = new URL(e).hostname.toLowerCase();
  } catch {
    return;
  }
  return meetingHostPatterns.find((o) => o.host.test(t));
}
function getMeetingProvider(e) {
  return matchMeetingHost(e)?.provider;
}
function findMeetingUrl(e, t) {
  const r = [...extractUrls(e ?? ""), ...extractUrls(t ?? "")].find((l) => matchMeetingHost(l));
  if (r) return r;
  const s = e?.trim() ?? "";
  return /^https?:\/\/\S+$/i.test(s) ? s : undefined;
}
const ICS_EVENT_ID_PREFIX = "evt-ics-";
function isEventWithOrganizer(e) {
  return e.readOnly ? false : !!e.organizer || e.id.startsWith(ICS_EVENT_ID_PREFIX);
}
function isEventWithoutOrganizer(e) {
  return e.readOnly ? false : !isEventWithOrganizer(e);
}
function isEventEditable(e) {
  return !e.readOnly;
}
function getPrimaryCalendarId(e) {
  return e?.calendars?.find((t) => t.isPrimary)?.id;
}
function isEventCalendarHidden(e, t) {
  if (!t) return false;
  if (t.calendarHidden) return true;
  if (t.hiddenCalendarIds?.length) {
    const o = e.calendarId ?? getPrimaryCalendarId(t);
    return !!(o && t.hiddenCalendarIds.includes(o));
  }
  return false;
}
function getDayRangeIso(e, t = e) {
  const o = new Date(e.getFullYear(), e.getMonth(), e.getDate()).getTime(),
    r = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1).getTime();
  return {
    startAt: new Date(o).toISOString(),
    endAt: new Date(Math.max(r - 6e4, o)).toISOString(),
  };
}
function getEventEndDate(e) {
  const t = new Date(Math.max(Date.parse(e.endAt) - 1, Date.parse(e.startAt)));
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
}
const rsvpOptions = [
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
];
function isDuplicateEvent(e, t) {
  return (
    e.startAt === t.startAt && e.endAt === t.endAt && e.title.trim().toLowerCase() === t.title.trim().toLowerCase()
  );
}
function findConflictingEventGroups(e, t = new Set(), o) {
  const r = o ? new Map(o.map((c) => [c.id, c])) : null,
    s = e
      .filter(
        (c) =>
          !c.isAllDay &&
          c.rsvp !== "declined" &&
          !c.readOnly &&
          !t.has(c.accountId) &&
          (!r || !isEventCalendarHidden(c, r.get(c.accountId))),
      )
      .map((c) => ({
        event: c,
        start: Date.parse(c.startAt),
        end: Date.parse(c.endAt),
      }))
      .filter(({ start, end }) => end > start)
      .toSorted((c, f) => c.start - f.start),
    l = [];
  for (let c = 0; c < s.length; c++) {
    const f = s[c];
    for (let h = c + 1; h < s.length && s[h].start < f.end; h++) {
      const p = s[h];
      p.event.accountId === f.event.accountId ||
        isDuplicateEvent(f.event, p.event) ||
        l.push({
          first: f.event,
          second: p.event,
          startAt: new Date(Math.max(f.start, p.start)).toISOString(),
          endAt: new Date(Math.min(f.end, p.end)).toISOString(),
        });
    }
  }
  return l;
}
const alertMinuteOptions = [0, 5, 10, 15, 30, 60, 1440],
  DEFAULT_ALERT_MINUTES = 10;
function getEventAlertMinutes(e) {
  return e.alertMinutes ?? [DEFAULT_ALERT_MINUTES];
}
function formatAlertOffset(e) {
  if (e === 0) return "At time of event";
  const [t, o] = e % 1440 === 0 ? [e / 1440, "day"] : e % 60 === 0 ? [e / 60, "hour"] : [e, "minute"];
  return `${t} ${o}${t === 1 ? "" : "s"} before`;
}
const resumeTemplates = [
    {
      id: "classic",
      name: "Classic",
      blurb: "Centered, with ruled sections in black. What most US hiring teams expect.",
      font: "Calibri",
      family: "Calibri, Carlito, 'Segoe UI', Arial, sans-serif",
      accent: "#111111",
    },
    {
      id: "harvard",
      name: "Harvard",
      blurb: "The Harvard career office’s layout: each company in capitals over its title in italics.",
      font: "Times New Roman",
      family: "'Times New Roman', Times, 'Liberation Serif', serif",
      accent: "#000000",
    },
    {
      id: "technical",
      name: "Technical",
      blurb: "Small capitals and fine rules, like Jake’s Resume, the LaTeX one engineers share most.",
      font: "Cambria",
      family: "Cambria, Caladea, Georgia, 'Times New Roman', serif",
      accent: "#000000",
    },
    {
      id: "modern",
      name: "Modern",
      blurb: "Left-aligned, with its name and headings in navy over fine rules.",
      font: "Segoe UI",
      family: "'Segoe UI', Calibri, Carlito, Arial, sans-serif",
      accent: "#1F4E79",
    },
    {
      id: "clean",
      name: "Clean",
      blurb: "Simple and light: a thin name, and plain headings each marked with a stroke of blue.",
      font: "Calibri",
      family: "Calibri, Carlito, 'Helvetica Neue', Arial, sans-serif",
      accent: "#3E63DD",
    },
    {
      id: "awesome",
      name: "Awesome",
      blurb: "After Awesome-CV, the LaTeX favorite: a bold surname, red section marks, rules to the margin.",
      font: "Segoe UI",
      family: "'Segoe UI', Calibri, Carlito, Arial, sans-serif",
      accent: "#DC3522",
    },
    {
      id: "minimal",
      name: "Minimal",
      blurb: "No rules: quiet gray labels, and room to breathe.",
      font: "Arial",
      family: "Arial, 'Helvetica Neue', Helvetica, 'Liberation Sans', sans-serif",
      accent: "#1A1A1A",
    },
    {
      id: "executive",
      name: "Executive",
      blurb: "A serif with a double rule and centered headings in wine, for senior roles.",
      font: "Palatino Linotype",
      family: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
      accent: "#7A2B39",
    },
  ],
  DEFAULT_RESUME_STYLE = "classic",
  resumeTemplatesById = new Map(resumeTemplates.map((e) => [e.id, e]));
function isResumeStyleId(e) {
  return typeof e == "string" && resumeTemplatesById.has(e);
}
function normalizeResumeStyle(e) {
  return isResumeStyleId(e) ? e : DEFAULT_RESUME_STYLE;
}
function getResumeTemplate(e) {
  return resumeTemplatesById.get(e) ?? resumeTemplates[0];
}
function resolveResumeStyleSettings(e, t) {
  return {
    style: isResumeStyleId(e?.resumeStyle) ? e.resumeStyle : normalizeResumeStyle(t.resumeStyle),
    random: e?.resumeStyleRandom ?? t.resumeStyleRandom === true,
  };
}
const profileColorPalette = ["#3E63DD", "#C94114", "#0D9488", "#7C3AED", "#D62869", "#1558A8", "#2F6F28", "#EA6812"];
function pickPaletteColorForName(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++) t = (t * 31 + e.charCodeAt(o)) >>> 0;
  return profileColorPalette[t % profileColorPalette.length];
}
function getInitials(e) {
  const t = e
    .trim()
    .split(/\s+/)
    .map((o) => o.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean);
  return t.length === 0
    ? "?"
    : t.length === 1
      ? t[0].slice(0, 2).toUpperCase()
      : `${t[0][0]}${t[t.length - 1][0]}`.toUpperCase();
}
function formatAddressSummary(e) {
  const t = [e.city, e.state].filter(Boolean).join(", ");
  return t && e.postalCode ? `${t} ${e.postalCode}` : t || e.formattedAddress;
}
function buildGoogleMapsUrl(e) {
  const t = new URLSearchParams({
    api: "1",
    query: e.formattedAddress,
  });
  return (
    e.placeId &&
      !e.placeId.startsWith("demo-") &&
      !e.placeId.startsWith("census:") &&
      !e.placeId.startsWith("osm:") &&
      t.set("query_place_id", e.placeId),
    `https://www.google.com/maps/search/?${t.toString()}`
  );
}
function getGeocoderLabel(e) {
  return e === "us-census" ? "US Census Geocoder" : e === "openstreetmap" ? "OpenStreetMap" : "Google Maps";
}
function arePathsEqual(e, t) {
  if (!e || !t) return false;
  const o = (r) => r.replace(/\//g, "\\").replace(/\\+$/, "").toLowerCase();
  return o(e) === o(t);
}
function isResumeTailoringEnabled(e, t) {
  if (!e) return false;
  const o = t ? e.mailboxTailorApply?.[t] : undefined;
  return typeof o == "boolean" ? o : (e.tailorApply ?? !!(e.exportFolder || e.chatgptProject || e.resumePrompt));
}
function isResumeTailoringEnabledForAnyMailbox(e) {
  return e ? isResumeTailoringEnabled(e) || Object.values(e.mailboxTailorApply ?? {}).some((t) => t === true) : false;
}
function getResumeExportFolder(e) {
  return (isResumeTailoringEnabledForAnyMailbox(e) && e?.exportFolder) || undefined;
}
function findProfileWithSameExportFolder(e, t, o) {
  if (o) return e.find((r) => r.id !== t && arePathsEqual(getResumeExportFolder(r), o));
}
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
function groupProfilesByAccountId(e) {
  const t = new Map();
  for (const o of e)
    for (const r of o.accountIds) {
      const s = t.get(r);
      s ? s.push(o) : t.set(r, [o]);
    }
  return t;
}
const MIN_CONTRAST_RATIO = 3,
  MIN_OKLCH_LIGHTNESS = 0.4,
  MAX_OKLCH_LIGHTNESS = 0.72,
  MAX_OKLCH_CHROMA = 0.19;
function normalizeHexColor(e) {
  const t = e.trim().replace(/^#/, "");
  return /^[\da-f]{3}$/i.test(t)
    ? `#${[...t].map((o) => o + o).join("")}`.toUpperCase()
    : /^[\da-f]{6}$/i.test(t)
      ? `#${t}`.toUpperCase()
      : null;
}
function hexToRgb(e) {
  const t = Number.parseInt(e.slice(1, 7), 16);
  return [(t >> 16) & 255, (t >> 8) & 255, t & 255];
}
function srgbChannelToLinear(e) {
  const t = e / 255;
  return t <= 0.04045 ? t / 12.92 : ((t + 0.055) / 1.055) ** 2.4;
}
function linearToSrgbChannel(e) {
  const t = Math.min(1, Math.max(0, e));
  return Math.round((t <= 0.0031308 ? 12.92 * t : 1.055 * t ** (1 / 2.4) - 0.055) * 255);
}
function oklchToLinearRgb({ l: e, c: t, h: o }) {
  const r = (o * Math.PI) / 180,
    s = t * Math.cos(r),
    l = t * Math.sin(r),
    c = (e + 0.3963377774 * s + 0.2158037573 * l) ** 3,
    f = (e - 0.1055613458 * s - 0.0638541728 * l) ** 3,
    h = (e - 0.0894841775 * s - 1.291485548 * l) ** 3;
  return [
    4.0767416621 * c - 3.3077115913 * f + 0.2309699292 * h,
    -1.2684380046 * c + 2.6097574011 * f - 0.3413193965 * h,
    -0.0041960863 * c - 0.7034186147 * f + 1.707614701 * h,
  ];
}
function hexToOklch(e) {
  const [t, o, r] = hexToRgb(e).map(srgbChannelToLinear),
    s = Math.cbrt(0.4122214708 * t + 0.5363325363 * o + 0.0514459929 * r),
    l = Math.cbrt(0.2119034982 * t + 0.6806995451 * o + 0.1073969566 * r),
    c = Math.cbrt(0.0883024619 * t + 0.2817188376 * o + 0.6299787005 * r),
    f = 1.9779984951 * s - 2.428592205 * l + 0.4505937099 * c,
    h = 0.0259040371 * s + 0.7827717662 * l - 0.808675766 * c,
    p = (Math.atan2(h, f) * 180) / Math.PI;
  return {
    l: 0.2104542553 * s + 0.793617785 * l - 0.0040720468 * c,
    c: Math.hypot(f, h),
    h: p < 0 ? p + 360 : p,
  };
}
function findMaxChromaForLightnessHue(e, t) {
  let o = 0,
    r = 0.4;
  for (let s = 0; s < 18; s++) {
    const l = (o + r) / 2;
    oklchToLinearRgb({
      l: e,
      c: l,
      h: t,
    }).every((c) => c >= -1e-6 && c <= 1 + 1e-6)
      ? (o = l)
      : (r = l);
  }
  return o;
}
function oklchToHex(e) {
  const t = Math.min(1, Math.max(0, e.l));
  return `#${oklchToLinearRgb({
    l: t,
    c: Math.min(e.c, findMaxChromaForLightnessHue(t, e.h)),
    h: e.h,
  })
    .map((r) => linearToSrgbChannel(r).toString(16).padStart(2, "0"))
    .join("")}`.toUpperCase();
}
function getContrastAgainstWhite(e) {
  const [t, o, r] = hexToRgb(e).map(srgbChannelToLinear);
  return 1.05 / (0.2126 * t + 0.7152 * o + 0.0722 * r + 0.05);
}
function normalizeHue(e) {
  return Math.round(((e % 360) + 360) % 360) % 360;
}
function lightnessHueToHex(e, t) {
  return oklchToHex({
    l: e,
    c: Math.min(MAX_OKLCH_CHROMA, findMaxChromaForLightnessHue(e, t)),
    h: t,
  });
}
const baseLightnessByHue = new Map();
function getBaseLightnessForHue(e) {
  const t = baseLightnessByHue.get(e);
  if (t !== undefined) return t;
  let o = MIN_OKLCH_LIGHTNESS,
    r = MAX_OKLCH_LIGHTNESS;
  for (let s = 0; s < 18; s++) {
    const l = (o + r) / 2;
    getContrastAgainstWhite(lightnessHueToHex(l, e)) >= MIN_CONTRAST_RATIO ? (o = l) : (r = l);
  }
  return (baseLightnessByHue.set(e, o), o);
}
function getHexForHueShade(e, t) {
  const o = normalizeHue(e),
    r = getBaseLightnessForHue(o);
  return lightnessHueToHex(r - (r - MIN_OKLCH_LIGHTNESS) * Math.min(1, Math.max(0, t)), o);
}
function hexToHueShade(e, t = 264) {
  const { l: o, c: r, h } = hexToOklch(e),
    l = r < 0.02 ? normalizeHue(t) : normalizeHue(h),
    c = getBaseLightnessForHue(l);
  return {
    hue: l,
    shade: Math.min(1, Math.max(0, (c - o) / (c - MIN_OKLCH_LIGHTNESS))),
  };
}
function ensureMinimumContrast(e) {
  if (getContrastAgainstWhite(e) >= MIN_CONTRAST_RATIO) return e;
  const t = hexToOklch(e);
  let o = 0,
    r = t.l;
  for (let s = 0; s < 18; s++) {
    const l = (o + r) / 2;
    getContrastAgainstWhite(
      oklchToHex({
        ...t,
        l,
      }),
    ) >= MIN_CONTRAST_RATIO
      ? (o = l)
      : (r = l);
  }
  return oklchToHex({
    ...t,
    l: o,
  });
}
const hueColorNames = [
  [20, "rose"],
  [45, "red"],
  [70, "orange"],
  [95, "amber"],
  [125, "yellow"],
  [165, "green"],
  [190, "teal"],
  [215, "cyan"],
  [245, "azure"],
  [270, "blue"],
  [290, "indigo"],
  [315, "violet"],
  [335, "magenta"],
  [350, "pink"],
  [360, "rose"],
];
function describeHexColor(e) {
  const { l: t, c: o, h } = hexToOklch(e),
    s = o < 0.03 ? "gray" : (hueColorNames.find(([c]) => h < c) ?? hueColorNames[0])[1],
    l = t < 0.47 ? `deep ${s}` : t > 0.75 ? `light ${s}` : s;
  return l[0].toUpperCase() + l.slice(1);
}
function isCustomColor(e) {
  const t = normalizeHexColor(e);
  return t !== null && !profileColorPalette.some((o) => o === t);
}
const calendarColorSources = ["sub-calendar", "email", "profile"];
function toValidHexColor(e) {
  return typeof e == "string" ? (normalizeHexColor(e) ?? undefined) : undefined;
}
function hasMultipleCalendars(e) {
  return (e?.calendars?.length ?? 0) > 1;
}
function resolveCalendarId(e, t) {
  return !t || t === "primary" ? getPrimaryCalendarId(e) : t;
}
function getValidCalendarColors(e) {
  if (!e || !hasMultipleCalendars(e) || !e.calendarColors) return {};
  const t = new Set(e.calendars.map((r) => r.id)),
    o = {};
  for (const [r, s] of Object.entries(e.calendarColors)) {
    if (r === "__proto__" || !t.has(r)) continue;
    const l = toValidHexColor(s);
    l && (o[r] = l);
  }
  return o;
}
function countCustomCalendarColors(e) {
  let t = 0;
  for (const o of e) (toValidHexColor(o.calendarColor) && t++, (t += Object.keys(getValidCalendarColors(o)).length));
  return t;
}
function getProfileColorForAccount(e, t) {
  const o = t.find((s) => s.accountIds.includes(e)) ?? null;
  return {
    hex: o ? (toValidHexColor(o.avatarHex) ?? null) : null,
    profile: o,
  };
}
function resolveAccountColor(e, t, o) {
  const { hex, profile } = getProfileColorForAccount(e.id, t),
    l = toValidHexColor(e.calendarColor) ?? null,
    c = hex ? "profile" : "default",
    f = hex && profile ? profile.name : null;
  return l && o !== "profile"
    ? {
        hex: l,
        source: "email",
        ownHex: l,
        inheritedHex: hex,
        inheritedSource: c,
        inheritedName: f,
        paused: false,
      }
    : {
        hex,
        source: c,
        ownHex: l,
        inheritedHex: hex,
        inheritedSource: c,
        inheritedName: f,
        paused: l !== null && o === "profile",
      };
}
function resolveSubCalendarColor(e, t, o, r) {
  const s = resolveAccountColor(e, o, r),
    l = getValidCalendarColors(e),
    c = Object.hasOwn(l, t) ? l[t] : null,
    f = s.source === "email" ? "email" : s.inheritedSource,
    h = s.source === "email" ? e.email : s.inheritedName;
  return c && r === "sub-calendar"
    ? {
        hex: c,
        source: "sub-calendar",
        ownHex: c,
        inheritedHex: s.hex,
        inheritedSource: f,
        inheritedName: h,
        paused: false,
      }
    : {
        hex: s.hex,
        source: f,
        ownHex: c,
        inheritedHex: s.hex,
        inheritedSource: f,
        inheritedName: h,
        paused: c !== null && r !== "sub-calendar",
      };
}
function resolveCalendarColorSource(e, t, o, r) {
  if (!e)
    return {
      hex: null,
      source: "default",
      ownerName: null,
    };
  if (r === "sub-calendar" && hasMultipleCalendars(e)) {
    const c = resolveCalendarId(e, t);
    if (c && c !== "__proto__") {
      const f = e.calendars?.find((h) => h.id === c);
      if (f && e.calendarColors && Object.hasOwn(e.calendarColors, c)) {
        const h = toValidHexColor(e.calendarColors[c]);
        if (h)
          return {
            hex: h,
            source: "sub-calendar",
            ownerName: f.name,
          };
      }
    }
  }
  if (r !== "profile") {
    const c = toValidHexColor(e.calendarColor);
    if (c)
      return {
        hex: c,
        source: "email",
        ownerName: e.email,
      };
  }
  const { hex, profile } = getProfileColorForAccount(e.id, o);
  return hex && profile
    ? {
        hex,
        source: "profile",
        ownerName: profile.name,
      }
    : {
        hex: null,
        source: "default",
        ownerName: null,
      };
}
const MAX_SAVED_PROMPTS = 20,
  MAX_PROMPT_NAME_LENGTH = 40,
  MAX_PROMPT_LENGTH = 2e3;
function collapseWhitespace(e) {
  return e.replace(/\s+/g, " ").trim();
}
function validatePromptDraft(e, t) {
  const o = {},
    r = collapseWhitespace(e.name),
    s = e.prompt.trim();
  if (!r) o.name = "Give this prompt a short label.";
  else if (Array.from(r).length > MAX_PROMPT_NAME_LENGTH)
    o.name = `Keep the label to ${MAX_PROMPT_NAME_LENGTH} characters or fewer.`;
  else {
    const l = t.find((c) => c.name.toLowerCase() === r.toLowerCase());
    l && (o.name = `You already have a prompt named “${l.name}”.`);
  }
  return (
    s
      ? s.length > MAX_PROMPT_LENGTH &&
        (o.prompt = `Keep the prompt to ${MAX_PROMPT_LENGTH.toLocaleString("en-US")} characters or fewer.`)
      : (o.prompt = "Write what +ai should do when you click this prompt."),
    o.name || o.prompt
      ? {
          ok: false,
          errors: o,
        }
      : {
          ok: true,
          name: r,
          prompt: s,
        }
  );
}
function truncateWithEllipsis(e, t = 200) {
  const o = e.replace(/\s+/g, " ").trim(),
    r = Array.from(o);
  return r.length <= t
    ? o
    : `${r
        .slice(0, Math.max(1, t - 1))
        .join("")
        .trimEnd()}…`;
}
const mailRuleActionOrder = [
    "pin",
    "priority",
    "read",
    "mute",
    "archive",
    "trash",
    "people",
    "notifications",
    "newsletters",
  ],
  mailRuleActionLabels = {
    pin: "Pin",
    priority: "Mark Priority",
    read: "Mark Read",
    mute: "Mute",
    archive: "Archive",
    trash: "Move to Trash",
    people: "Move to People",
    notifications: "Move to Notifications",
    newsletters: "Move to Newsletters",
  },
  mailRuleCategoryActions = new Set(["people", "notifications", "newsletters"]);
function summarizeRuleActions(e, t) {
  return [...t.map((o) => mailRuleActionLabels[o]), `Label “${e}”`].join(" + ");
}
function normalizeAccountIdFilter(e) {
  const t = Array.isArray(e) ? e : [e],
    o = [...new Set(t.filter((r) => typeof r == "string" && r !== "" && r !== "all"))];
  return o.length ? o : "all";
}
function normalizeRuleActions(e) {
  const t = new Set(e),
    o = mailRuleActionOrder.findLast((r) => mailRuleCategoryActions.has(r) && t.has(r));
  return mailRuleActionOrder.filter(
    (r) => t.has(r) && (!mailRuleCategoryActions.has(r) || r === o) && !(r === "archive" && t.has("trash")),
  );
}
const CALENDAR_CONFLICT_RULE_ID = "rule-calendar-conflict",
  CRAIGSLIST_REPLY_RULE_ID = "rule-craigslist-reply";
function defineBuiltInRule(e, t, o, r) {
  return {
    name: e,
    description: t,
    triggerSummary: o,
    actions: r,
    actionSummary: summarizeRuleActions(e, r),
  };
}
const jobRuleIds = [
    "rule-job-applied",
    "rule-job-interview",
    "rule-job-assessment",
    "rule-job-offer",
    "rule-job-rejected",
    "rule-job-outreach",
  ],
  builtInMailRules = {
    "rule-job-applied": defineBuiltInRule(
      "Application Received",
      "Files the confirmations you get after applying under Notifications, so they don’t crowd your People mail.",
      "A company or job site confirms it received my job application, such as “Thank you for applying” or “We received your application”. Not interview invitations, assessments, offers or rejections.",
      ["notifications"],
    ),
    "rule-job-interview": defineBuiltInRule(
      "Interview",
      "Pins interview invitations and scheduling, so you never miss one.",
      "A recruiter, hiring manager or company invites me to an interview or phone screen, asks for my availability, proposes, confirms or reschedules interview times, or sends interview details or a calendar invite for one.",
      ["pin", "priority"],
    ),
    "rule-job-assessment": defineBuiltInRule(
      "Assessment / Next Step",
      "Marks steps you have to complete for an application as Priority.",
      "A company or recruiter asks me to complete a step for my application: a coding test, online assessment, take-home assignment, questionnaire, video screening, form or documents to send. Not interview scheduling.",
      ["priority"],
    ),
    "rule-job-offer": defineBuiltInRule(
      "Offer",
      "Pins job offers and the paperwork that follows them.",
      "A company makes me a job offer or sends offer details, an offer letter, a contract to sign, a background check, or onboarding steps after an offer.",
      ["pin", "priority"],
    ),
    "rule-job-rejected": defineBuiltInRule(
      "Rejected",
      "Files rejections under Notifications, so you can see where each application ended.",
      "A company tells me it will not move forward with my application or candidacy, for example “we decided to pursue other candidates” or “the position has been filled”.",
      ["notifications"],
    ),
    "rule-job-outreach": defineBuiltInRule(
      "Recruiter Outreach",
      "Labels recruiters and companies reaching out about roles you haven’t applied to.",
      "A recruiter or company contacts me about a job I have not applied to, such as a new role or contract, or asks if I am open to opportunities. Not automated job alerts or newsletters.",
      [],
    ),
    [CRAIGSLIST_REPLY_RULE_ID]: defineBuiltInRule(
      "Craigslist Reply",
      "Pins the answers to the emails you sent from the Browser’s queue, so you see who wrote back.",
      "A person answers an email I sent them about their Craigslist posting, or writes to me through one of Craigslist’s reply addresses (ending in craigslist.org). Not Craigslist’s own emails, such as sign-in codes, account notices or posting confirmations.",
      ["pin"],
    ),
    [CALENDAR_CONFLICT_RULE_ID]: {
      name: "Calendar Conflict Guard",
      description:
        "Marks events on different accounts’ calendars that overlap, so a double booking shows before you accept it. Worked out from the event times, not by AI.",
      triggerSummary: "Two events on different accounts’ calendars overlap",
      actionSummary: "Show both in coral on the calendar + list them on this page",
      actions: [],
    },
  };
function getWeekStartKey(e = new Date()) {
  const t = new Date(e.getFullYear(), e.getMonth(), e.getDate() - e.getDay()),
    o = String(t.getMonth() + 1).padStart(2, "0"),
    r = String(t.getDate()).padStart(2, "0");
  return `${t.getFullYear()}-${o}-${r}`;
}
function getHitsThisWeek(e, t = new Date()) {
  return e.hitsWeekOf === getWeekStartKey(t) ? e.hitsThisWeek : 0;
}
const textScalePercentOptions = [80, 90, 100, 110, 120, 130, 140, 150],
  DEFAULT_TEXT_SCALE_PERCENT = 100,
  MIN_TEXT_SCALE_PERCENT = textScalePercentOptions[0],
  MAX_TEXT_SCALE_PERCENT = textScalePercentOptions[textScalePercentOptions.length - 1];
function normalizeTextScalePercent(e) {
  if (typeof e != "number" || !Number.isFinite(e)) return DEFAULT_TEXT_SCALE_PERCENT;
  const t = Math.min(MAX_TEXT_SCALE_PERCENT, Math.max(MIN_TEXT_SCALE_PERCENT, e)),
    o = Math.round(t / 10) * 10;
  return textScalePercentOptions.find((r) => r === o) ?? DEFAULT_TEXT_SCALE_PERCENT;
}
function stepTextScalePercent(e, t) {
  const o = textScalePercentOptions.indexOf(normalizeTextScalePercent(e)),
    r = Math.min(textScalePercentOptions.length - 1, Math.max(0, o + t));
  return textScalePercentOptions[r];
}
function getTextScaleFactor(e) {
  return normalizeTextScalePercent(e) / 100;
}
const WEATHER_REFRESH_INTERVAL_MS = 30 * 6e4;
function formatTimeInTimeZone(e, t, o = false) {
  if (!t) return null;
  try {
    const r = typeof e == "string" ? new Date(e) : e;
    return new Intl.DateTimeFormat("en-US", {
      ...(o
        ? {
            weekday: "short",
            month: "short",
            day: "numeric",
          }
        : {}),
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
      timeZone: t,
    }).format(r);
  } catch {
    return null;
  }
}
function normalizePercent(e) {
  return typeof e != "number" || !Number.isFinite(e) ? null : Math.min(100, Math.max(0, Math.round(e)));
}
const DEFAULT_RESUMES_AT_A_TIME = 3,
  DEFAULT_RESUME_REPLY_MINUTES = 30,
  DEFAULT_RESUME_DELAY_SECONDS = 0,
  atsProviders = [
    {
      id: "workday",
      name: "Workday",
      sites: ["myworkdayjobs.com", "myworkdaysite.com", "workday.com"],
    },
    {
      id: "greenhouse",
      name: "Greenhouse",
      sites: ["greenhouse.io", "grnh.se"],
    },
    {
      id: "lever",
      name: "Lever",
      sites: ["lever.co"],
    },
    {
      id: "workable",
      name: "Workable",
      sites: ["workable.com"],
    },
    {
      id: "indeed",
      name: "Indeed",
      sites: ["indeed.com"],
    },
    {
      id: "icims",
      name: "iCIMS",
      sites: ["icims.com"],
    },
    {
      id: "ashby",
      name: "Ashby",
      sites: ["ashbyhq.com"],
    },
    {
      id: "other",
      name: "Any other job",
      sites: [],
    },
  ],
  cardColorOptions = [
    {
      id: "plain",
      name: "Plain",
      hue: null,
    },
    {
      id: "red",
      name: "Red",
      hue: 25,
      deep: true,
    },
    {
      id: "coral",
      name: "Coral",
      hue: 22,
    },
    {
      id: "peach",
      name: "Peach",
      hue: 55,
    },
    {
      id: "butter",
      name: "Butter",
      hue: 95,
    },
    {
      id: "lime",
      name: "Lime",
      hue: 130,
    },
    {
      id: "mint",
      name: "Mint",
      hue: 162,
    },
    {
      id: "teal",
      name: "Teal",
      hue: 198,
    },
    {
      id: "sky",
      name: "Sky",
      hue: 232,
    },
    {
      id: "blue",
      name: "Blue",
      hue: 264,
    },
    {
      id: "lavender",
      name: "Lavender",
      hue: 295,
    },
    {
      id: "orchid",
      name: "Orchid",
      hue: 325,
    },
    {
      id: "pink",
      name: "Pink",
      hue: 355,
    },
  ],
  atsCardColorById = {
    workday: "blue",
    greenhouse: "mint",
    lever: "red",
    workable: "sky",
    indeed: "peach",
    icims: "pink",
    ashby: "butter",
    other: "plain",
  };
new Map(cardColorOptions.map((e) => [e.id, e]));
const MAX_CUSTOM_JOB_CARDS = 24,
  CUSTOM_CARD_ID_PATTERN = /^card-[a-z0-9-]{1,60}$/;
function isValidJobCardId(e) {
  return CUSTOM_CARD_ID_PATTERN.test(e) || atsProviders.some((t) => t.id === e);
}
const DEFAULT_JOB_DETAILS_AT_A_TIME = 5,
  LOGO_PROTOCOL = "cc-logo",
  consumerEmailDomains = new Set([
    "gmail.com",
    "googlemail.com",
    "outlook.com",
    "hotmail.com",
    "live.com",
    "msn.com",
    "passport.com",
    "outlook.fr",
    "outlook.de",
    "outlook.es",
    "outlook.it",
    "hotmail.co.uk",
    "hotmail.fr",
    "hotmail.de",
    "hotmail.it",
    "hotmail.es",
    "live.co.uk",
    "live.fr",
    "live.de",
    "live.it",
    "live.nl",
    "live.ca",
    "live.com.au",
    "yahoo.com",
    "ymail.com",
    "rocketmail.com",
    "yahoo.co.uk",
    "yahoo.fr",
    "yahoo.de",
    "yahoo.it",
    "yahoo.es",
    "yahoo.ca",
    "yahoo.co.in",
    "yahoo.co.jp",
    "yahoo.com.au",
    "yahoo.com.br",
    "aol.com",
    "aim.com",
    "icloud.com",
    "me.com",
    "mac.com",
    "privaterelay.appleid.com",
    "proton.me",
    "protonmail.com",
    "protonmail.ch",
    "pm.me",
    "gmx.com",
    "gmx.net",
    "gmx.de",
    "gmx.at",
    "gmx.ch",
    "web.de",
    "t-online.de",
    "freenet.de",
    "mail.com",
    "email.com",
    "zoho.com",
    "zohomail.com",
    "fastmail.com",
    "hey.com",
    "tutanota.com",
    "tutanota.de",
    "tuta.io",
    "yandex.com",
    "yandex.ru",
    "ya.ru",
    "mail.ru",
    "bk.ru",
    "inbox.ru",
    "list.ru",
    "rambler.ru",
    "qq.com",
    "foxmail.com",
    "163.com",
    "126.com",
    "yeah.net",
    "sina.com",
    "naver.com",
    "daum.net",
    "hanmail.net",
    "rediffmail.com",
    "comcast.net",
    "verizon.net",
    "att.net",
    "sbcglobal.net",
    "bellsouth.net",
    "cox.net",
    "charter.net",
    "earthlink.net",
    "btinternet.com",
    "virginmedia.com",
    "wanadoo.fr",
    "laposte.net",
    "libero.it",
    "seznam.cz",
    "wp.pl",
    "o2.pl",
    "interia.pl",
    "bluewin.ch",
    "bigpond.com",
    "optusnet.com.au",
  ]),
  secondLevelDomainLabels = new Set([
    "co",
    "com",
    "net",
    "org",
    "gov",
    "edu",
    "ac",
    "or",
    "ne",
    "go",
    "gob",
    "mil",
    "ltd",
    "plc",
  ]),
  reservedTopLevelDomains = new Set([
    "local",
    "localhost",
    "internal",
    "intranet",
    "lan",
    "home",
    "corp",
    "private",
    "test",
    "example",
    "invalid",
    "arpa",
  ]),
  DOMAIN_NAME_PATTERN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/;
function getCompanyDomainFromEmail(e) {
  const t = e.lastIndexOf("@"),
    o = e
      .slice(t + 1)
      .trim()
      .toLowerCase();
  if (t < 0 || o.length > 253 || !DOMAIN_NAME_PATTERN.test(o)) return null;
  const r = o.split("."),
    s = r[r.length - 1];
  if (reservedTopLevelDomains.has(s)) return null;
  const l = r.length > 2 && s.length === 2 && secondLevelDomainLabels.has(r[r.length - 2]),
    c = r.slice(l ? -3 : -2).join(".");
  return consumerEmailDomains.has(c) || consumerEmailDomains.has(o) ? null : c;
}
function buildLogoUrl(e) {
  return `${LOGO_PROTOCOL}://logo/${e}`;
}
const usTimeZones = [
    {
      id: "America/New_York",
      name: "Eastern Time",
      city: "New York",
    },
    {
      id: "America/Chicago",
      name: "Central Time",
      city: "Chicago",
    },
    {
      id: "America/Denver",
      name: "Mountain Time",
      city: "Denver",
    },
    {
      id: "America/Phoenix",
      name: "Arizona",
      city: "Phoenix",
    },
    {
      id: "America/Los_Angeles",
      name: "Pacific Time",
      city: "Los Angeles",
    },
    {
      id: "America/Anchorage",
      name: "Alaska",
      city: "Anchorage",
    },
    {
      id: "Pacific/Honolulu",
      name: "Hawaii",
      city: "Honolulu",
    },
    {
      id: "America/Adak",
      name: "Aleutian Islands",
      city: "Adak",
    },
    {
      id: "America/Puerto_Rico",
      name: "Puerto Rico & U.S. Virgin Islands",
      city: "San Juan",
    },
    {
      id: "Pacific/Guam",
      name: "Guam & Northern Mariana Islands",
      city: "Guam",
    },
    {
      id: "Pacific/Pago_Pago",
      name: "American Samoa",
      city: "Pago Pago",
    },
  ],
  europeanTimeZones = [
    {
      id: "Europe/Vienna",
      name: "Austria",
      city: "Vienna",
    },
    {
      id: "Europe/Brussels",
      name: "Belgium",
      city: "Brussels",
    },
    {
      id: "Europe/Sofia",
      name: "Bulgaria",
      city: "Sofia",
    },
    {
      id: "Europe/Zagreb",
      name: "Croatia",
      city: "Zagreb",
    },
    {
      id: "Asia/Nicosia",
      name: "Cyprus",
      city: "Nicosia",
    },
    {
      id: "Europe/Prague",
      name: "Czechia",
      city: "Prague",
    },
    {
      id: "Europe/Copenhagen",
      name: "Denmark",
      city: "Copenhagen",
    },
    {
      id: "Europe/Tallinn",
      name: "Estonia",
      city: "Tallinn",
    },
    {
      id: "Europe/Helsinki",
      name: "Finland",
      city: "Helsinki",
    },
    {
      id: "Europe/Paris",
      name: "France",
      city: "Paris",
    },
    {
      id: "Europe/Berlin",
      name: "Germany",
      city: "Berlin",
    },
    {
      id: "Europe/Athens",
      name: "Greece",
      city: "Athens",
    },
    {
      id: "Europe/Budapest",
      name: "Hungary",
      city: "Budapest",
    },
    {
      id: "Europe/Dublin",
      name: "Ireland",
      city: "Dublin",
    },
    {
      id: "Europe/Rome",
      name: "Italy",
      city: "Rome",
    },
    {
      id: "Europe/Riga",
      name: "Latvia",
      city: "Riga",
    },
    {
      id: "Europe/Vilnius",
      name: "Lithuania",
      city: "Vilnius",
    },
    {
      id: "Europe/Luxembourg",
      name: "Luxembourg",
      city: "Luxembourg",
    },
    {
      id: "Europe/Malta",
      name: "Malta",
      city: "Valletta",
    },
    {
      id: "Europe/Amsterdam",
      name: "Netherlands",
      city: "Amsterdam",
    },
    {
      id: "Europe/Warsaw",
      name: "Poland",
      city: "Warsaw",
    },
    {
      id: "Europe/Lisbon",
      name: "Portugal",
      city: "Lisbon",
    },
    {
      id: "Atlantic/Madeira",
      name: "Portugal – Madeira",
      city: "Funchal",
    },
    {
      id: "Atlantic/Azores",
      name: "Portugal – Azores",
      city: "Ponta Delgada",
    },
    {
      id: "Europe/Bucharest",
      name: "Romania",
      city: "Bucharest",
    },
    {
      id: "Europe/Bratislava",
      name: "Slovakia",
      city: "Bratislava",
    },
    {
      id: "Europe/Ljubljana",
      name: "Slovenia",
      city: "Ljubljana",
    },
    {
      id: "Europe/Madrid",
      name: "Spain",
      city: "Madrid",
    },
    {
      id: "Atlantic/Canary",
      name: "Spain – Canary Islands",
      city: "Las Palmas",
    },
    {
      id: "Europe/Stockholm",
      name: "Sweden",
      city: "Stockholm",
    },
  ],
  curatedTimeZones = [...usTimeZones, ...europeanTimeZones],
  curatedTimeZonesById = new Map(curatedTimeZones.map((e) => [e.id, e])),
  legacyTimeZoneAliases = {
    "Africa/Asmera": "Africa/Asmara",
    "America/Buenos_Aires": "America/Argentina/Buenos_Aires",
    "America/Catamarca": "America/Argentina/Catamarca",
    "America/Coral_Harbour": "America/Atikokan",
    "America/Cordoba": "America/Argentina/Cordoba",
    "America/Godthab": "America/Nuuk",
    "America/Indianapolis": "America/Indiana/Indianapolis",
    "America/Jujuy": "America/Argentina/Jujuy",
    "America/Louisville": "America/Kentucky/Louisville",
    "America/Mendoza": "America/Argentina/Mendoza",
    "Asia/Calcutta": "Asia/Kolkata",
    "Asia/Katmandu": "Asia/Kathmandu",
    "Asia/Rangoon": "Asia/Yangon",
    "Asia/Saigon": "Asia/Ho_Chi_Minh",
    "Atlantic/Faeroe": "Atlantic/Faroe",
    "Europe/Kiev": "Europe/Kyiv",
    "Pacific/Enderbury": "Pacific/Kanton",
    "Pacific/Ponape": "Pacific/Pohnpei",
    "Pacific/Truk": "Pacific/Chuuk",
  };
function canonicalizeTimeZone(e) {
  const t = legacyTimeZoneAliases[e];
  return t && isValidTimeZone(t) ? t : e;
}
function formatTimeZoneCity(e) {
  const t = canonicalizeTimeZone(e)
      .split("/")
      .map((r) => r.replace(/_/g, " ")),
    o = t[t.length - 1];
  return t.length > 2 ? `${o}, ${t[t.length - 2]}` : o;
}
const timeZoneInfoCache = new Map();
function getTimeZoneInfo(e) {
  let t = timeZoneInfoCache.get(e);
  if (!t) {
    const o = formatTimeZoneCity(e),
      r = new Intl.DateTimeFormat("en-US", {
        timeZone: e,
        timeZoneName: "longGeneric",
      })
        .formatToParts(0)
        .find((l) => l.type === "timeZoneName")?.value,
      s = r && !/^(GMT|UTC)([+−-]|$)/.test(r) ? r : o;
    ((t = {
      id: e,
      name: s,
      city: o,
    }),
      timeZoneInfoCache.set(e, t));
  }
  return t;
}
function formatTimeZoneLabel(e) {
  return e.name === e.city ? e.city : `${e.name} (${e.city})`;
}
function findTimeZoneInfo(e) {
  const t = curatedTimeZonesById.get(e);
  return t || (e.includes("/") && isValidTimeZone(e) ? getTimeZoneInfo(e) : undefined);
}
const timeZoneRegions = [
  {
    label: "Europe",
    prefixes: ["Europe", "Arctic"],
  },
  {
    label: "Americas",
    prefixes: ["America"],
  },
  {
    label: "Asia",
    prefixes: ["Asia"],
  },
  {
    label: "Australia & Pacific",
    prefixes: ["Australia", "Pacific"],
  },
  {
    label: "Africa",
    prefixes: ["Africa"],
  },
  {
    label: "Atlantic & Indian Ocean",
    prefixes: ["Atlantic", "Indian"],
  },
  {
    label: "Antarctica",
    prefixes: ["Antarctica"],
  },
];
let groupedTimeZonesCache;
function getTimeZoneGroups() {
  if (groupedTimeZonesCache) return groupedTimeZonesCache;
  const e = typeof Intl.supportedValuesOf == "function" ? Intl.supportedValuesOf("timeZone") : [],
    t = new Map(timeZoneRegions.map((r) => [r.label, []])),
    o = new Set(curatedTimeZonesById.keys());
  for (const r of e) {
    const s = canonicalizeTimeZone(r);
    if (o.has(s)) continue;
    o.add(s);
    const l = timeZoneRegions.find((c) => c.prefixes.includes(s.split("/")[0]));
    l && t.get(l.label).push(getTimeZoneInfo(s));
  }
  return (
    (groupedTimeZonesCache = [
      {
        label: "United States",
        zones: usTimeZones,
      },
      {
        label: "European Union",
        zones: europeanTimeZones,
      },
      ...timeZoneRegions.map((r) => ({
        label: r.label,
        zones: t.get(r.label).toSorted((s, l) => formatTimeZoneLabel(s).localeCompare(formatTimeZoneLabel(l), "en")),
      })),
    ].filter((r) => r.zones.length > 0)),
    groupedTimeZonesCache
  );
}
function getLocalTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
function normalizeOtherTimeZone(e) {
  if (!e || e === getLocalTimeZone()) return null;
  try {
    return (
      new Intl.DateTimeFormat("en-US", {
        timeZone: e,
      }),
      e
    );
  } catch {
    return null;
  }
}
function getTimeZoneCityName(e) {
  return findTimeZoneInfo(e)?.city ?? (e.split("/").pop() ?? e).replace(/_/g, " ");
}
const MAX_CALENDAR_TIME_ZONES = 4;
function isValidTimeZone(e) {
  try {
    return (
      new Intl.DateTimeFormat("en-US", {
        timeZone: e,
      }),
      true
    );
  } catch {
    return false;
  }
}
function resolveTimeZone(e) {
  return e || getLocalTimeZone();
}
function getCalendarDisplayTimeZones(e, t, o) {
  const r = normalizeOtherTimeZone(e) ?? getLocalTimeZone();
  if (!o) return [r];
  const s = [];
  for (const l of t) {
    const c = resolveTimeZone(l);
    c !== r && !s.includes(c) && isValidTimeZone(c) && s.push(c);
  }
  return [...s.slice(0, MAX_CALENDAR_TIME_ZONES - 1), r];
}
function formatTimeZonePickerLabel(e) {
  if (!e) return `This PC (${getTimeZoneCityName(getLocalTimeZone())})`;
  const t = findTimeZoneInfo(e);
  return t ? formatTimeZoneLabel(t) : getTimeZoneCityName(e);
}
const dateTimeFormatterCache = new Map();
function getZonedDateParts(e, t) {
  let o = dateTimeFormatterCache.get(t);
  o ||
    ((o = new Intl.DateTimeFormat("en-US", {
      timeZone: t,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    })),
    dateTimeFormatterCache.set(t, o));
  const r = {};
  for (const s of o.formatToParts(e)) s.type !== "literal" && (r[s.type] = Number(s.value));
  return {
    year: r.year,
    month: r.month,
    day: r.day,
    hour: r.hour % 24,
    minute: r.minute,
    second: r.second,
  };
}
function getTimeZoneOffsetMs(e, t) {
  const o = getZonedDateParts(e, t),
    r = Math.floor(e / 1e3) * 1e3;
  return Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute, o.second) - r;
}
function toZonedLocalDate(e, t) {
  const o = getZonedDateParts(e, t),
    r = ((e % 1e3) + 1e3) % 1e3;
  return new Date(o.year, o.month - 1, o.day, o.hour, o.minute, o.second, r);
}
function zonedPartsToUtcMs(e, t) {
  const { year, month, day, hour, minute, second = 0, millisecond = 0 } = e,
    p = Date.UTC(year, month - 1, day, hour, minute, second, millisecond),
    y = p - getTimeZoneOffsetMs(p, t);
  return p - getTimeZoneOffsetMs(y, t);
}
function reinterpretLocalDateInTimeZone(e, t) {
  return new Date(
    zonedPartsToUtcMs(
      {
        year: e.getFullYear(),
        month: e.getMonth() + 1,
        day: e.getDate(),
        hour: e.getHours(),
        minute: e.getMinutes(),
        second: e.getSeconds(),
        millisecond: e.getMilliseconds(),
      },
      t,
    ),
  );
}
function getMinutesOfDayInTimeZone(e, t) {
  const o = getZonedDateParts(e, t);
  return o.hour * 60 + o.minute;
}
function formatZonedClockTime(e, t) {
  const { hour, minute } = getZonedDateParts(e, t),
    s = hour % 12 === 0 ? 12 : hour % 12;
  return {
    main: minute ? `${s}:${String(minute).padStart(2, "0")}` : String(s),
    meridiem: hour < 12 ? "AM" : "PM",
  };
}
function formatUtcOffset(e, t = Date.now()) {
  const o = Math.round(getTimeZoneOffsetMs(t, e) / 6e4),
    r = o < 0 ? "−" : "+",
    s = Math.floor(Math.abs(o) / 60),
    l = Math.abs(o) % 60;
  return `UTC${r}${s}${l ? `:${String(l).padStart(2, "0")}` : ""}`;
}
function getTimeZoneAbbreviation(e, t = Date.now()) {
  const o = /^(America|Pacific)\//.test(e) ? "en-US" : "en-GB",
    r = new Intl.DateTimeFormat(o, {
      timeZone: e,
      timeZoneName: "short",
    })
      .formatToParts(t)
      .find((s) => s.type === "timeZoneName")?.value;
  return r && !/^(GMT|UTC)[+−-]/.test(r) ? r : formatUtcOffset(e, t);
}
const minimumBlockMinuteOptions = [15, 30, 45, 60, 90, 120],
  dailyMinuteOptions = [30, 60, 90, 120, 180, 240, 300, 360, 480],
  totalMinuteOptions = [60, 120, 180, 240, 300, 360, 480, 600, 720, 900, 1200],
  availabilitySearchWindows = [
    {
      startMin: 600,
      endMin: 1140,
    },
    {
      startMin: 1140,
      endMin: 1260,
    },
    {
      startMin: 480,
      endMin: 600,
    },
  ],
  DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/,
  SLOT_STEP_MS = 30 * 6e4,
  SLOT_ROUNDING_MINUTES = 15,
  AVAILABILITY_LOOKAHEAD_DAYS = 21;
function parseTimeZone(e) {
  if (typeof e != "string" || !e) return null;
  try {
    return (
      new Intl.DateTimeFormat("en-US", {
        timeZone: e,
      }),
      e
    );
  } catch {
    return null;
  }
}
function formatDurationMinutes(e) {
  const t = Math.floor(e / 60),
    o = e % 60;
  return t ? (o ? `${t} h ${o} min` : `${t} h`) : `${o} min`;
}
function sumEventMinutes(e) {
  return e.reduce((t, o) => t + (Date.parse(o.endAt) - Date.parse(o.startAt)) / 6e4, 0);
}
function sumRemainingEventMinutes(e, t) {
  const o = e.reduce((r, s) => r + Math.max(0, Date.parse(s.endAt) - Math.max(t, Date.parse(s.startAt))), 0);
  return Math.floor(o / 6e4);
}
function getAvailabilityReplyState(e, t, o) {
  const r = e.sentIn;
  if (!r)
    return {
      state: e.replyThreadId ? "not-emailed" : "saved",
    };
  const s = r.slots ? !areSlotsEqual(r.slots, e.slots) : false,
    l = t.find((h) => h.id === r.threadId),
    c = l?.messages.find((h) => h.id === r.messageId);
  if (c?.deliveryStatus === "failed")
    return {
      state: "failed",
      sentIn: r,
      differs: s,
    };
  const f = !!(c && l?.scheduledSendAt && c.sentAt === l.scheduledSendAt);
  return c?.deliveryStatus || f || Date.parse(r.at) > o
    ? {
        state: "waiting",
        sentIn: r,
        differs: s,
      }
    : r.went || c
      ? {
          state: "emailed",
          sentIn: r,
          differs: s,
        }
      : {
          state: "unknown",
          sentIn: r,
          differs: s,
        };
}
function collectBusyIntervals(e, t, o, r) {
  return [
    ...e.filter((l) => !l.isAllDay && !l.readOnly && l.rsvp !== "declined"),
    ...t.flatMap((l) => {
      const c = l.calendarInvite;
      return c &&
        !c.isAllDay &&
        c.method !== "cancel" &&
        c.rsvp !== "declined" &&
        l.mailbox !== "trash" &&
        l.mailbox !== "spam"
        ? [c]
        : [];
    }),
    ...o.filter((l) => l.id !== r).flatMap((l) => l.slots),
  ]
    .map((l) => ({
      start: Date.parse(l.startAt),
      end: Date.parse(l.endAt),
    }))
    .filter((l) => l.end > l.start)
    .toSorted((l, c) => l.start - c.start);
}
function findFreeGaps(e, t) {
  const o = [];
  let r = e.start;
  for (const s of t) {
    if (s.start >= e.end) break;
    s.end <= r ||
      (s.start > r &&
        o.push({
          start: r,
          end: s.start,
        }),
      (r = Math.max(r, s.end)));
  }
  return (
    r < e.end &&
      o.push({
        start: r,
        end: e.end,
      }),
    o
  );
}
function formatDateKey(e) {
  return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}
function toIsoSlot(e, t) {
  return {
    startAt: new Date(e).toISOString(),
    endAt: new Date(t).toISOString(),
  };
}
function getCandidateDates(e, t, o) {
  const r = formatDateKey(e),
    s = [...new Set(t)].filter((l) => DATE_KEY_PATTERN.test(l) && l >= r).toSorted();
  return s.length
    ? s.map((l) => {
        const [c, f, h] = l.split("-").map(Number);
        return new Date(c, f - 1, h);
      })
    : Array.from(
        {
          length: AVAILABILITY_LOOKAHEAD_DAYS,
        },
        (l, c) => new Date(e.getFullYear(), e.getMonth(), e.getDate() + c + 1),
      ).filter((l) => l.getDay() !== 0 && l.getDay() !== 6 && !o?.has(formatDateKey(l)));
}
function mergeIntervals(e) {
  const t = [];
  for (const o of e.toSorted((r, s) => r.start - s.start)) {
    const r = t[t.length - 1];
    r && o.start <= r.end
      ? (r.end = Math.max(r.end, o.end))
      : t.push({
          ...o,
        });
  }
  return t;
}
function fitBlockInGap(e, t, o, r) {
  const s = Math.ceil(e.start / SLOT_STEP_MS) * SLOT_STEP_MS,
    l = Math.min(Math.floor((e.end - s) / 6e4 / SLOT_ROUNDING_MINUTES) * SLOT_ROUNDING_MINUTES, t);
  if (l < o) return null;
  const c = r ? Math.floor((e.end - l * 6e4) / SLOT_STEP_MS) * SLOT_STEP_MS : s;
  return {
    start: c,
    end: c + l * 6e4,
  };
}
function proposeAvailabilitySlots(e, t, o) {
  const { zone } = o,
    s = (v, b) => {
      const w = new Date(v.getFullYear(), v.getMonth(), v.getDate(), 0, b);
      return zone ? reinterpretLocalDateInTimeZone(w, zone).getTime() : w.getTime();
    },
    l = zone ? toZonedLocalDate(o.now, zone) : new Date(o.now),
    c = getCandidateDates(l, o.dates ?? [], o.daysOff),
    f = c.map(() => e.dailyMinutes),
    h = [];
  let p = mergeIntervals(t),
    y = e.totalMinutes;
  for (const [v, { endMin: b }] of availabilitySearchWindows.entries()) {
    const w = availabilitySearchWindows.slice(0, v + 1),
      S = b <= availabilitySearchWindows[0].startMin;
    for (const [C, E] of c.entries()) {
      if (y < e.minimumMinutes) break;
      let A = Math.min(f[C], y);
      if (A < e.minimumMinutes) continue;
      const M = mergeIntervals(
        w.map((_) => ({
          start: s(E, _.startMin),
          end: s(E, _.endMin),
        })),
      )
        .map((_) => ({
          start: Math.max(_.start, o.now),
          end: _.end,
        }))
        .filter((_) => _.end > _.start)
        .flatMap((_) => findFreeGaps(_, p));
      for (const _ of S ? M.toReversed() : M) {
        const R = fitBlockInGap(_, A, e.minimumMinutes, S);
        if (!R) continue;
        (h.push(R), (p = mergeIntervals([...p, R])));
        const z = (R.end - R.start) / 6e4;
        if (((f[C] -= z), (y -= z), (A -= z), A < e.minimumMinutes)) break;
      }
    }
  }
  return mergeSlots(h.map((v) => toIsoSlot(v.start, v.end)));
}
function mergeSlots(e) {
  return mergeIntervals(
    e
      .map((t) => ({
        start: Date.parse(t.startAt),
        end: Date.parse(t.endAt),
      }))
      .filter((t) => t.end > t.start),
  ).map((t) => toIsoSlot(t.start, t.end));
}
function createSlotFormatter(e) {
  const t = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: e,
    }),
    o = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      timeZone: e,
    }),
    r = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: e,
    });
  return (s) => {
    const l = Date.parse(s.startAt),
      c = Date.parse(s.endAt),
      f = t.format(l),
      h = t.format(c - 1) === f ? "" : `${o.format(c)} `;
    return {
      day: f,
      start: r.format(l),
      end: `${h}${r.format(c)}`,
      startZone: getTimeZoneAbbreviation(e, l),
      endZone: getTimeZoneAbbreviation(e, c),
    };
  };
}
function formatSlotTimes(e, t) {
  const o = createSlotFormatter(t),
    r = mergeSlots(e).map((h) => ({
      slot: h,
      ...o(h),
    })),
    s = (h) => `${h.start} – ${h.end}`,
    l = new Map();
  for (const h of r) l.set(h.day, (l.get(h.day) ?? new Set()).add(h.startZone));
  return r.some((h) => h.startZone !== h.endZone) || [...l.values()].some((h) => h.size > 1)
    ? {
        times: r.map((h) => ({
          slot: h.slot,
          day: h.day,
          span:
            h.startZone === h.endZone ? `${s(h)} ${h.endZone}` : `${h.start} ${h.startZone} – ${h.end} ${h.endZone}`,
        })),
      }
    : new Set(r.map((h) => h.startZone)).size > 1
      ? {
          times: r.map((h) => ({
            slot: h.slot,
            day: h.day,
            span: s(h),
            dayZone: h.startZone,
          })),
        }
      : {
          times: r.map((h) => ({
            slot: h.slot,
            day: h.day,
            span: s(h),
          })),
          allIn: r[0]?.startZone,
        };
}
function formatAvailabilityText(e, t) {
  const { times, allIn } = formatSlotTimes(e, t),
    s = new Map();
  for (const c of times) {
    const f = s.get(c.day) ?? {
      spans: [],
      zone: c.dayZone,
    };
    s.set(c.day, {
      ...f,
      spans: [...f.spans, c.span],
    });
  }
  const l = [...s].map(([c, f]) => `${c}: ${f.spans.join(", ")}${f.zone ? ` ${f.zone}` : ""}`);
  return (
    allIn && l.push(`All times ${allIn}`),
    l.join(`
`)
  );
}
function areSlotsEqual(e, t) {
  const o = (r) =>
    mergeSlots(r)
      .map((s) => `${s.startAt}/${s.endAt}`)
      .join(" ");
  return o(e) === o(t);
}
const AVAILABILITY_PLACEHOLDER = "{{AVAILABILITY}}";
function insertAvailabilityIntoTemplate(e, t) {
  return e.includes(AVAILABILITY_PLACEHOLDER) ? e.replace(AVAILABILITY_PLACEHOLDER, t) : null;
}
function buildAvailabilityReplyBody(e, t) {
  return [
    `Hi${e ? ` ${e}` : ""},`,
    "",
    "Thanks for reaching out! Here’s when I’m free:",
    "",
    t,
    "",
    "Let me know which time works best for you.",
  ].join(`
`);
}
function extractFirstNameFromSender(e) {
  const o = (e.includes(",") ? e.split(",")[1] : e).replace(/["']/g, "").trim().split(/\s+/)[0] ?? "";
  return o.includes("@") ? "" : o;
}
function getCompanyNameFromEmail(e) {
  const t = /[^\s<>,;"']+@[^\s<>,;"']+/.exec(e)?.[0] ?? "",
    o = getCompanyDomainFromEmail(t);
  if (!o) return "";
  const r = o.split(".")[0];
  return r.charAt(0).toUpperCase() + r.slice(1);
}
const unitedStatesCountry = {
    code: "US",
    name: "United States",
  },
  europeanCountries = [
    {
      code: "AT",
      name: "Austria",
    },
    {
      code: "BE",
      name: "Belgium",
    },
    {
      code: "BG",
      name: "Bulgaria",
    },
    {
      code: "HR",
      name: "Croatia",
    },
    {
      code: "CY",
      name: "Cyprus",
    },
    {
      code: "CZ",
      name: "Czechia",
    },
    {
      code: "DK",
      name: "Denmark",
    },
    {
      code: "EE",
      name: "Estonia",
    },
    {
      code: "FI",
      name: "Finland",
    },
    {
      code: "FR",
      name: "France",
    },
    {
      code: "DE",
      name: "Germany",
    },
    {
      code: "GR",
      name: "Greece",
    },
    {
      code: "HU",
      name: "Hungary",
    },
    {
      code: "IE",
      name: "Ireland",
    },
    {
      code: "IT",
      name: "Italy",
    },
    {
      code: "LV",
      name: "Latvia",
    },
    {
      code: "LT",
      name: "Lithuania",
    },
    {
      code: "LU",
      name: "Luxembourg",
    },
    {
      code: "MT",
      name: "Malta",
    },
    {
      code: "NL",
      name: "Netherlands",
    },
    {
      code: "PL",
      name: "Poland",
    },
    {
      code: "PT",
      name: "Portugal",
    },
    {
      code: "RO",
      name: "Romania",
    },
    {
      code: "SK",
      name: "Slovakia",
    },
    {
      code: "SI",
      name: "Slovenia",
    },
    {
      code: "ES",
      name: "Spain",
    },
    {
      code: "SE",
      name: "Sweden",
    },
  ],
  holidayCountryList = [unitedStatesCountry, ...europeanCountries],
  holidayKindOrder = ["public", "bank", "school", "authorities", "optional", "observance"],
  holidayKindLabels = {
    public: "Public holiday",
    bank: "Bank holiday",
    school: "School holiday",
    authorities: "Government closure",
    optional: "Optional day off",
    observance: "Observance",
  },
  holidayKindPluralLabels = {
    public: "Public holidays",
    bank: "Bank holidays",
    school: "School holidays",
    authorities: "Government closures",
    optional: "Optional days off",
    observance: "Observances",
  };
function normalizeHolidayKinds(e) {
  return Array.isArray(e) ? holidayKindOrder.filter((t) => e.includes(t)) : [...holidayKindOrder];
}
const holidayCountryIndexByCode = new Map(holidayCountryList.map((e, t) => [e.code, t]));
function getHolidayCountryIndex(e) {
  return holidayCountryIndexByCode.get(e) ?? holidayCountryList.length;
}
function isHolidayCountryCode(e) {
  return typeof e == "string" && holidayCountryIndexByCode.has(e);
}
function getHolidayCountryName(e) {
  return holidayCountryList[getHolidayCountryIndex(e)]?.name ?? e;
}
function normalizeHolidayCountryCodes(e) {
  return [...new Set(e)]
    .filter(isHolidayCountryCode)
    .toSorted((t, o) => getHolidayCountryIndex(t) - getHolidayCountryIndex(o));
}
function normalizeHolidayName(e) {
  return e
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "");
}
function mergeHolidayObservances(e, t, o) {
  const r = new Set(t),
    s = new Set(o),
    l = new Map();
  for (const f of e) {
    const h = f.kinds.find((v) => s.has(v));
    if (!h || !r.has(f.country)) continue;
    const p = `${f.date}|${normalizeHolidayName(f.name)}`;
    let y = l.get(p);
    (y ||
      ((y = {
        key: p,
        date: f.date,
        name: f.name,
        kind: h,
        observances: [],
      }),
      l.set(p, y)),
      !y.observances.some((v) => v.country === f.country) &&
        (y.observances.push({
          ...f,
          kind: h,
        }),
        holidayKindOrder.indexOf(h) < holidayKindOrder.indexOf(y.kind) && (y.kind = h)));
  }
  const c = new Map();
  for (const f of l.values()) {
    f.observances.sort((p, y) => getHolidayCountryIndex(p.country) - getHolidayCountryIndex(y.country));
    const h = c.get(f.date);
    h ? h.push(f) : c.set(f.date, [f]);
  }
  for (const f of c.values())
    f.sort(
      (h, p) =>
        holidayKindOrder.indexOf(h.kind) - holidayKindOrder.indexOf(p.kind) ||
        p.observances.length - h.observances.length ||
        getHolidayCountryIndex(h.observances[0].country) - getHolidayCountryIndex(p.observances[0].country),
    );
  return c;
}
function getPublicHolidayDates(e, t) {
  const o = new Set(t),
    r = new Set();
  for (const s of e) s.kinds.includes("public") && o.has(s.country) && r.add(s.date);
  return r;
}
function groupObservancesByKind(e) {
  const t = [];
  for (const { kind, country } of e.observances) {
    const s = t.find((l) => l.kind === kind);
    s
      ? s.countries.push(country)
      : t.push({
          kind,
          countries: [country],
        });
  }
  return t.toSorted((o, r) => holidayKindOrder.indexOf(o.kind) - holidayKindOrder.indexOf(r.kind));
}
function formatObservanceCountries(e) {
  const t = e.observances.map((o) => o.country);
  return t.length <= 2 ? t.join(" · ") : `${t[0]} +${t.length - 1}`;
}
function getYearsInRange(e, t) {
  const o = Number(e.slice(0, 4)),
    r = Number(t.slice(0, 4)),
    s = [];
  for (let l = o; l <= r; l++) s.push(l);
  return (t.endsWith("-12-31") && s.push(r + 1), s);
}
const defaultJobFilters = {
    workStyles: ["remote", "hybrid", "onsite"],
    places: ["us", "other"],
    maxTravel: 100,
  },
  MAX_MIN_PAY = 1e7,
  MAX_MIN_ATS_SCORE = 100,
  MAX_BANNED_COMPANIES = 500,
  MAX_BANNED_COMPANY_NAME_LENGTH = 120;
function normalizeBannedCompanies(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (const o of e) {
    if (typeof o != "string") continue;
    const r = o.replace(/\s+/g, " ").trim().slice(0, MAX_BANNED_COMPANY_NAME_LENGTH);
    if (
      (r &&
        !t.some((s) =>
          companyNamesMatch(s, r, {
            shortNames: false,
          }),
        ) &&
        t.push(r),
      t.length >= MAX_BANNED_COMPANIES)
    )
      break;
  }
  return t;
}
function normalizeDisabledCards(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (const o of e)
    if (
      (typeof o == "string" && isValidJobCardId(o) && !t.includes(o) && t.push(o),
      t.length >= atsProviders.length + MAX_CUSTOM_JOB_CARDS)
    )
      break;
  return t;
}
function normalizeJobFilters(e) {
  const t = e && typeof e == "object" && !Array.isArray(e) ? e : {},
    o = Array.isArray(t.workStyles) ? defaultJobFilters.workStyles.filter((c) => t.workStyles.includes(c)) : [],
    r = Array.isArray(t.places) ? defaultJobFilters.places.filter((c) => t.places.includes(c)) : [],
    s = typeof t.minPay == "number" && Number.isFinite(t.minPay) ? Math.round(t.minPay) : 0,
    l =
      typeof t.minAtsScore == "number" && Number.isFinite(t.minAtsScore)
        ? Math.min(MAX_MIN_ATS_SCORE, Math.max(0, Math.round(t.minAtsScore)))
        : 0;
  return {
    workStyles: o.length > 0 ? o : [...defaultJobFilters.workStyles],
    places: r.length > 0 ? r : [...defaultJobFilters.places],
    cardsOff: normalizeDisabledCards(t.cardsOff),
    noClearance: t.noClearance === true,
    onePerCompany: t.onePerCompany === true,
    minPay: Math.min(MAX_MIN_PAY, Math.max(0, s)),
    maxTravel: normalizePercent(t.maxTravel) ?? defaultJobFilters.maxTravel,
    minAtsScore: l,
    bannedCompanies: normalizeBannedCompanies(t.bannedCompanies),
  };
}
new Set(
  "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC PR".split(
    " ",
  ),
);
new Set("AB BC MB NB NL NS NT NU ON PE QC SK YT".split(" "));
const usStateNames = [
    "alabama",
    "alaska",
    "arizona",
    "arkansas",
    "california",
    "colorado",
    "connecticut",
    "delaware",
    "florida",
    "hawaii",
    "idaho",
    "illinois",
    "indiana",
    "iowa",
    "kansas",
    "kentucky",
    "louisiana",
    "maine",
    "maryland",
    "massachusetts",
    "michigan",
    "minnesota",
    "mississippi",
    "missouri",
    "montana",
    "nebraska",
    "nevada",
    "new hampshire",
    "new jersey",
    "new mexico",
    "new york",
    "north carolina",
    "north dakota",
    "ohio",
    "oklahoma",
    "oregon",
    "pennsylvania",
    "rhode island",
    "south carolina",
    "south dakota",
    "tennessee",
    "texas",
    "utah",
    "vermont",
    "virginia",
    "washington",
    "west virginia",
    "wisconsin",
    "wyoming",
    "district of columbia",
    "puerto rico",
  ],
  usLocationTerms = [
    "new york city",
    "nyc",
    "san francisco",
    "bay area",
    "silicon valley",
    "los angeles",
    "seattle",
    "boston",
    "chicago",
    "austin",
    "denver",
    "atlanta",
    "dallas",
    "houston",
    "miami",
    "phoenix",
    "san diego",
    "san jose",
    "philadelphia",
    "pittsburgh",
    "detroit",
    "minneapolis",
    "nashville",
    "charlotte",
    "raleigh",
    "salt lake city",
    "las vegas",
    "baltimore",
    "arlington",
    "reston",
    "herndon",
    "mclean",
    "chantilly",
    "huntsville",
    "colorado springs",
    "san antonio",
    "tampa",
    "orlando",
    "st louis",
    "kansas city",
    "columbus",
    "indianapolis",
    "cincinnati",
    "cleveland",
    "milwaukee",
    "sacramento",
    "oakland",
    "irvine",
    "plano",
    "portland",
    "omaha",
    "memphis",
    "louisville",
    "richmond",
    "tulsa",
    "jacksonville",
    "fort worth",
    "el paso",
    "albuquerque",
    "tucson",
    "boise",
    "spokane",
    "anchorage",
    "honolulu",
    "east coast",
    "west coast",
    "midwest",
    "nationwide",
  ],
  nonUsCountryTerms = [
    "canada",
    "mexico",
    "brazil",
    "argentina",
    "colombia",
    "chile",
    "peru",
    "costa rica",
    "uruguay",
    "uk",
    "u k",
    "united kingdom",
    "great britain",
    "england",
    "scotland",
    "wales",
    "ireland",
    "germany",
    "france",
    "spain",
    "portugal",
    "italy",
    "netherlands",
    "belgium",
    "switzerland",
    "austria",
    "poland",
    "romania",
    "ukraine",
    "czech republic",
    "czechia",
    "hungary",
    "sweden",
    "norway",
    "denmark",
    "finland",
    "estonia",
    "lithuania",
    "latvia",
    "greece",
    "turkey",
    "turkiye",
    "israel",
    "united arab emirates",
    "uae",
    "saudi arabia",
    "qatar",
    "egypt",
    "south africa",
    "nigeria",
    "kenya",
    "india",
    "pakistan",
    "bangladesh",
    "sri lanka",
    "china",
    "hong kong",
    "taiwan",
    "japan",
    "south korea",
    "korea",
    "singapore",
    "malaysia",
    "indonesia",
    "philippines",
    "vietnam",
    "thailand",
    "australia",
    "new zealand",
    "europe",
    "emea",
    "apac",
    "latam",
    "asia",
    "africa",
    "latin america",
    "south america",
    "central america",
    "middle east",
  ],
  nonUsCityTerms = [
    "london",
    "toronto",
    "vancouver",
    "montreal",
    "ottawa",
    "calgary",
    "edmonton",
    "winnipeg",
    "bengaluru",
    "bangalore",
    "hyderabad",
    "pune",
    "chennai",
    "mumbai",
    "delhi",
    "gurgaon",
    "gurugram",
    "noida",
    "kolkata",
    "dublin",
    "berlin",
    "munich",
    "hamburg",
    "frankfurt",
    "freiburg",
    "amsterdam",
    "rotterdam",
    "paris",
    "madrid",
    "barcelona",
    "lisbon",
    "warsaw",
    "krakow",
    "wroclaw",
    "bucharest",
    "prague",
    "budapest",
    "zurich",
    "geneva",
    "stockholm",
    "oslo",
    "copenhagen",
    "helsinki",
    "tallinn",
    "vilnius",
    "riga",
    "athens",
    "istanbul",
    "tel aviv",
    "dubai",
    "abu dhabi",
    "riyadh",
    "doha",
    "cairo",
    "cape town",
    "johannesburg",
    "lagos",
    "nairobi",
    "karachi",
    "lahore",
    "dhaka",
    "colombo",
    "shanghai",
    "beijing",
    "shenzhen",
    "taipei",
    "tokyo",
    "osaka",
    "seoul",
    "kuala lumpur",
    "jakarta",
    "manila",
    "cebu",
    "hanoi",
    "ho chi minh",
    "bangkok",
    "sydney",
    "melbourne",
    "brisbane",
    "auckland",
    "mexico city",
    "guadalajara",
    "monterrey",
    "sao paulo",
    "rio de janeiro",
    "buenos aires",
    "bogota",
    "medellin",
    "santiago",
    "lima",
    "tbilisi",
    "batumi",
    "kyiv",
    "kiev",
    "lviv",
    "belgrade",
    "sofia",
    "zagreb",
  ];
function buildWordListRegex(e) {
  return new RegExp(`\\b(?:${e.map((t) => t.replace(/ /g, "\\s+")).join("|")})\\b`);
}
buildWordListRegex(usStateNames);
buildWordListRegex(usLocationTerms);
buildWordListRegex(nonUsCountryTerms);
buildWordListRegex(nonUsCityTerms);
const companySuffixes = new Set([
    "inc",
    "incorporated",
    "llc",
    "llp",
    "lp",
    "ltd",
    "limited",
    "corp",
    "corporation",
    "co",
    "company",
    "plc",
    "pllc",
    "pc",
    "lc",
    "gmbh",
    "ag",
    "sa",
    "nv",
    "bv",
    "pty",
    "pvt",
    "pte",
    "srl",
    "sas",
    "spa",
    "oy",
    "ab",
    "kk",
    "sarl",
    "sl",
    "ulc",
    "com",
    "net",
    "org",
  ]),
  companyTrailingNoiseWords = new Set(["careers", "career", "jobs", "hiring", "recruiting"]),
  genericCompanyWords = new Set([
    "holdings",
    "holding",
    "group",
    "usa",
    "us",
    "america",
    "americas",
    "services",
    "service",
    "solutions",
    "technologies",
    "technology",
    "systems",
    "financial",
    "insurance",
    "mutual",
    "bank",
    "consulting",
    "labs",
    "lab",
    "laboratories",
    "software",
  ]),
  companyStopWords = new Set(["the", "and", "of"]);
function tokenizeCompanyName(e) {
  const t = e
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/['’`]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim(),
    o = [];
  let r = "";
  for (const s of t ? t.split(" ") : []) {
    if (s.length === 1 && isAlphabeticToken(s)) {
      r += s;
      continue;
    }
    (r && o.push(r), (r = ""), o.push(s));
  }
  return (r && o.push(r), o.filter((s) => !companyStopWords.has(s)));
}
function isAlphabeticToken(e) {
  return /^[a-z]+$/.test(e);
}
function parseCompanyName(e) {
  const t = tokenizeCompanyName(e),
    o = [...t];
  for (; o.length > 1 && (companySuffixes.has(o.at(-1)) || companyTrailingNoiseWords.has(o.at(-1)));) o.pop();
  return {
    all: t,
    core: o,
  };
}
function getCompanyNameVariants(e) {
  const t = [],
    o = e.replace(/\([^)]*\)/g, " ");
  for (const r of o.split(/\b(?:d\/b\/a|dba|doing business as|a\/k\/a|aka)\b/i)) t.push(r);
  for (const [, r] of e.matchAll(/\(([^)]*)\)/g)) {
    const s = /^\s*(?:formerly|previously|now)\s+(.+)$/i.exec(r);
    s ? t.push(s[1]) : isAcronymAlias(r) && t.push(r);
  }
  return t.map(parseCompanyName).filter((r) => r.core.length > 0);
}
function isAcronymAlias(e) {
  if (!/^\s*[A-Z][A-Z0-9&]{1,7}(?:\s+[A-Za-z]+)*\s*$/.test(e)) return false;
  const [, ...t] = tokenizeCompanyName(e);
  return t.every((o) => genericCompanyWords.has(o) || companySuffixes.has(o));
}
function isAcronymOfWords(e, t) {
  const o = (r, s) => {
    if (s === t.length) return r === e.length;
    for (let l = 1; l <= t[s].length && r + l <= e.length; l++)
      if (e.slice(r, r + l) === t[s].slice(0, l) && o(r + l, s + 1)) return true;
    return false;
  };
  return o(0, 0);
}
function areCompanyNamesEquivalent(e, t, o = true) {
  if (e.core.join("") === t.core.join("")) return true;
  const [r, s] = e.core.length <= t.core.length ? [e, t] : [t, e],
    l = s.core.slice(r.core.length);
  if (
    l.length > 0 &&
    r.core.every((c, f) => s.core[f] === c) &&
    l.every((c) => genericCompanyWords.has(c)) &&
    !r.core.every((c) => genericCompanyWords.has(c))
  )
    return true;
  if (!o) return false;
  for (const [c, f] of [
    [e, t],
    [t, e],
  ]) {
    const h = c.core.length === 1 ? c.core[0] : "";
    if (
      !(h.length < 3 || h.length > 6 || !isAlphabeticToken(h) || f.core.length < 2) &&
      (isAcronymOfWords(h, f.core) || isAcronymOfWords(h, f.all))
    )
      return true;
  }
  return false;
}
function companyNamesMatch(e, t, { shortNames = true } = {}) {
  const r = getCompanyNameVariants(e),
    s = getCompanyNameVariants(t);
  return r.some((l) => s.some((c) => areCompanyNamesEquivalent(l, c, shortNames)));
}
function isPlainObject(e) {
  return !!e && typeof e == "object" && !Array.isArray(e);
}
function copyJobFilterSet(e, t) {
  return {
    workStyles: [...e.workStyles],
    places: [...e.places],
    cardsOff: [...e.cardsOff],
    noClearance: e.noClearance,
    onePerCompany: e.onePerCompany,
    minPay: e.minPay,
    maxTravel: e.maxTravel,
    minAtsScore: t === "static" ? e.minAtsScore : 0,
  };
}
function normalizeJobFilterSettings(e) {
  const t = isPlainObject(e) ? e : {};
  if (!isPlainObject(t.tailored) && !isPlainObject(t.static)) {
    const o = normalizeJobFilters(e);
    return {
      tailored: copyJobFilterSet(o, "tailored"),
      static: copyJobFilterSet(o, "static"),
      bannedCompanies: o.bannedCompanies,
    };
  }
  return {
    tailored: copyJobFilterSet(normalizeJobFilters(t.tailored), "tailored"),
    static: copyJobFilterSet(normalizeJobFilters(t.static), "static"),
    bannedCompanies: normalizeJobFilters({
      bannedCompanies: t.bannedCompanies,
    }).bannedCompanies,
  };
}
normalizeJobFilterSettings(undefined);
function updateJobFilterSet(e, t, o) {
  return normalizeJobFilterSettings({
    ...e,
    [t]: {
      ...e[t],
      ...o,
    },
  });
}
function withBannedCompanies(e, t) {
  return normalizeJobFilterSettings({
    ...e,
    bannedCompanies: t,
  });
}
const MAX_FOLDER_NAME_LENGTH = 255;
function getRemoveFromInboxMailbox(e) {
  return e === "gmail" ? "archive" : "trash";
}
function getFolderPathSeparator(e) {
  return e === "gmail" ? "/" : null;
}
function getMailboxKey(e) {
  return e.mailbox === "folder" ? `folder:${e.folderId ?? ""}` : e.mailbox;
}
const compareByName = (e, t) =>
  e.name.localeCompare(t.name, undefined, {
    sensitivity: "base",
    numeric: true,
  });
function flattenFolderTree(e, t) {
  const o = e.filter((h) => h.accountId === t),
    r = new Set(o.map((h) => h.id)),
    s = new Map();
  for (const h of o) {
    const p = h.parentId && r.has(h.parentId) ? h.parentId : null;
    s.set(p, [...(s.get(p) ?? []), h]);
  }
  const l = [],
    c = new Set(),
    f = (h, p) => {
      for (const y of (s.get(h) ?? []).toSorted(compareByName)) {
        if (c.has(y.id)) continue;
        c.add(y.id);
        const v = s.get(y.id) ?? [];
        (l.push({
          folder: y,
          depth: p,
          hasChildren: v.length > 0,
        }),
          f(y.id, p + 1));
      }
    };
  return (f(null, 0), l);
}
function getFolderPath(e, t) {
  const o = new Map(e.map((s) => [s.id, s])),
    r = [];
  for (let s = o.get(t); s && !r.includes(s); s = s.parentId ? o.get(s.parentId) : undefined) r.unshift(s);
  return r;
}
function getFolderDescendantIds(e, t) {
  const o = new Set([t]);
  for (let r = true; r;) {
    r = false;
    for (const s of e) s.parentId && o.has(s.parentId) && !o.has(s.id) && (o.add(s.id), (r = true));
  }
  return o;
}
function validateFolderName(e, t, o, r) {
  const s = e.trim();
  if (!s) return "Give the folder a name";
  if (s.length > MAX_FOLDER_NAME_LENGTH) return `Keep the name to ${MAX_FOLDER_NAME_LENGTH} characters`;
  if (r && s.includes(r)) return `A folder name can’t have “${r}” in it`;
  const l = s.toLocaleLowerCase(),
    c = t.find((f) => f.id !== o && f.name.trim().toLocaleLowerCase() === l);
  return c ? `There's already a folder called “${c.name}” here` : null;
}
const MAX_VERIFICATION_SCAN_LENGTH = 6e3,
  NOT_PRECEDED_BY_ALNUM = String.raw`(?<![\p{L}\p{N}])`,
  NOT_FOLLOWED_BY_ALNUM = String.raw`(?![\p{L}\p{N}])`,
  verificationCodeLabelPatterns = [
    String.raw`(?:verification|verify|verifying|security|sign[\s-]?in|log[\s-]?in|logon|authentication|authenticator|auth|one[\s-]?time|single[\s-]?use|2fa|mfa|two[\s-]?factor|2[\s-]?step|two[\s-]?step|steam guard)[\s-]+(?:code|pin|passcode)s?`,
    String.raw`(?:one[\s-]?time|single[\s-]?use|temporary)[\s-]+pass(?:word|code)s?`,
    String.raw`pass[\s-]?codes?`,
    String.raw`otp`,
    String.raw`c[óo]digo (?:de )?(?:verificaci[óo]n|verifica[çc][ãa]o|seguridad|seguran[çc]a|acceso|acesso|confirmaci[óo]n|confirma[çc][ãa]o|un solo uso|uso [úu]nico|inicio de sesi[óo]n)`,
    String.raw`code (?:de (?:v[ée]rification|s[ée]curit[ée]|connexion|confirmation)|[àa] usage unique)`,
    String.raw`codice (?:di )?(?:verifica|sicurezza|accesso|conferma|monouso)`,
    String.raw`(?:best[äa]tigungs|verifizierungs|sicherheits|anmelde|einmal|zugangs)[\s-]?code|einmal[\s-]?passwort`,
    String.raw`(?:verificatie|beveiligings|inlog|bevestigings)[\s-]?code`,
    String.raw`kod (?:weryfikacyjny|bezpiecze[ńn]stwa|jednorazowy|potwierdzaj[ąa]cy|logowania)`,
    String.raw`код (?:подтверждения|безопасности|для входа|верификации|проверки)|одноразовый (?:код|пароль)`,
  ],
  CJK_VERIFICATION_CODE_LABELS = String.raw`验证码|驗證碼|校验码|校驗碼|动态码|動態碼|确认码|確認碼|安全码|認証コード|確認コード|検証コード|ワンタイムパスワード|セキュリティコード|인증\s?번호|인증\s?코드|보안\s?코드|확인\s?코드`,
  weakCodeLabelPatterns = [
    String.raw`(?:confirmation|activation|access|temporary|backup|recovery|reset|launch|unlock|device|login|email|unique)[\s-]+(?:code|number)s?`,
    String.raw`(?:your|the|this|following|that)\s+(?:[\p{L}.'’-]+\s+){0,2}codes?`,
    String.raw`codes?\s*(?:is|are|below|lautet|ist|est|es|è|é)`,
    String.raw`pin(?:[\s-]?(?:code|number))?`,
    String.raw`to (?:verify|confirm|sign[\s-]?in|log[\s-]?in)`,
    String.raw`c[óo]digo|codice|kod|код`,
  ],
  codeLabelRegex = new RegExp(
    `(?<sure>${NOT_PRECEDED_BY_ALNUM}(?:${verificationCodeLabelPatterns.join("|")})${NOT_FOLLOWED_BY_ALNUM}|${CJK_VERIFICATION_CODE_LABELS})|(?<maybe>${NOT_PRECEDED_BY_ALNUM}(?:(?:${weakCodeLabelPatterns.join("|")})${NOT_FOLLOWED_BY_ALNUM}|codes?\\s*:))`,
    "giu",
  ),
  codeContextHintRegex = new RegExp(
    `${NOT_PRECEDED_BY_ALNUM}(?:verif\\p{L}*|v[ée]rif\\p{L}*|sign(?:ed)?[\\s-]?in|log(?:ged)?[\\s-]?in|login|expir\\p{L}*|valid (?:for|until)|(?:don['’]?t|do not|never|not) share|(?:didn['’]?t|did not) request|security|two[\\s-]?factor|2fa|authenticat\\p{L}*|confirm(?: your)?|your account|identity|minutes?|minutos?|minuten|minuti|minut|минут\\p{L}*|bestätig\\p{L}*|anmeld\\p{L}*|connexion|accesso|accedi|zaloguj|подтвер\\p{L}*)${NOT_FOLLOWED_BY_ALNUM}|分钟|分鐘|分以内|有效|有効|분 ?(?:이내|동안)`,
    "iu",
  ),
  travelBookingRegex = new RegExp(
    `${NOT_PRECEDED_BY_ALNUM}(?:flights?|itinerar(?:y|ies)|booking|reservation|check[\\s-]?in|boarding|airlines?|e-?tickets?|pnr|hotel|confirmation number|record locator)${NOT_FOLLOWED_BY_ALNUM}`,
    "iu",
  ),
  meetingInviteRegex = new RegExp(
    `${NOT_PRECEDED_BY_ALNUM}(?:meeting id|conference id|join zoom meeting|webinar id|dial[\\s-]?in|join (?:the )?meeting|microsoft teams meeting)${NOT_FOLLOWED_BY_ALNUM}`,
    "iu",
  ),
  codeCandidateRegex = new RegExp(
    [
      String.raw`(?<spaced>(?<![\w-]|\d[ \t])\d(?:[ \t]\d){3,7}(?![ \t]?\w))`,
      String.raw`(?<grouped>(?<![\w-]|\d[ -])\d{3,4}[ -]\d{3,4}(?![ -]?\d|[\w-]))`,
      String.raw`(?<digits>(?<![\w-]|\d[ -])(?:G-)?\d{4,8}(?![\w-]|[.,]\d))`,
      String.raw`(?<mixed>(?<![\w-])(?=[A-Z\d-]*\d)(?=[A-Z\d-]*[A-Z])(?:[A-Z\d]{4,8}|[A-Z\d]{3,4}-[A-Z\d]{3,4})(?![\w-]))`,
      String.raw`(?<letters>(?<![\w-])[A-Z]{3,4}-[A-Z]{3,4}(?![\w-]))`,
    ].join("|"),
    "g",
  ),
  numberPrefixNoiseRegex =
    /(?:[#№$€£¥₹]|\b(?:order (?:number|no\.?)|invoice|acct|account|card|ending(?: in)?|ends? in|ref(?:erence)?|ticket|case|tracking|booking|reservation|phone|tel|mobile|call|fax|zip|postal|suite|ste|apt|unit|box|id|item|sku|model|serial|version|no\.|nr\.?|pull request|merge request|pr|issue|build|pipeline|job|commit|(?:error|exit|status|response) code|error))\s*[:#.]?\s*$/i,
  urlOrQueryPrefixRegex = /(?:[=/?&]|(?:https?:\/\/|www\.)\S*)$/i,
  unitSuffixRegex =
    /^\s*(?:%|(?:percent|off|px|pt|ms|kb|mb|gb|usd|eur|gbp|years?|yrs?|days?|hours?|hrs?|minutes?|mins?|seconds?|secs?|points?|pts|miles?|km|kg|lbs?)\b)/i,
  promoContextRegex = /\d\s?%|\b(?:off|discount|coupon|promo(?:tion)?|checkout|voucher|gift card|sale)\b/i,
  streetAddressSuffixRegex =
    /^\s+(?:[A-Z][\p{L}.'-]*\s+){1,3}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Way|Lane|Ln|Parkway|Pkwy|Place|Pl|Court|Ct|Square|Sq|Plaza|Suite|Ste|Highway|Hwy|Circle|Cir|Terrace)\b/u,
  stateAbbreviationPrefixRegex = /\b[A-Z]{2}\s$/,
  YEAR_PATTERN = /^(?:19|20)\d\d$/,
  COMPACT_DATE_PATTERN = /^(?:19|20)\d\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])$/,
  ZERO_WIDTH_CHARS_PATTERN = /[\u200b-\u200d\u2060\ufeff\u00ad]/g,
  FULLWIDTH_CHARS_PATTERN = /[\uff10-\uff19\uff21-\uff3a\uff41-\uff5a]/g;
function isCodeOnlyLine(e, t, o) {
  const r =
      e.lastIndexOf(
        `
`,
        t - 1,
      ) + 1,
    s = e.indexOf(
      `
`,
      o,
    ),
    l = e.slice(r, t) + e.slice(o, s === -1 ? undefined : s);
  return !/[\p{L}\p{N}]/u.test(l);
}
function looksLikeNonCodeNumber(e, t, o, r) {
  if (r && (YEAR_PATTERN.test(r) || COMPACT_DATE_PATTERN.test(r))) return true;
  const s = e.slice(Math.max(0, t - 28), t),
    l = e.slice(o, o + 48);
  return (
    numberPrefixNoiseRegex.test(s) ||
    urlOrQueryPrefixRegex.test(s) ||
    stateAbbreviationPrefixRegex.test(s) ||
    unitSuffixRegex.test(l) ||
    streetAddressSuffixRegex.test(l) ||
    promoContextRegex.test(e.slice(Math.max(0, t - 50), o + 60))
  );
}
function extractVerificationCode(e, t) {
  const o = `${e}
${t.slice(0, MAX_VERIFICATION_SCAN_LENGTH)}`
    .replace(ZERO_WIDTH_CHARS_PATTERN, "")
    .replace(FULLWIDTH_CHARS_PATTERN, (c) => String.fromCharCode(c.charCodeAt(0) - 65248))
    .replace(/[\u00a0\u2007\u202f]/g, " ");
  if (meetingInviteRegex.test(o)) return null;
  const r = [];
  for (const c of o.matchAll(codeLabelRegex))
    r.push({
      start: c.index,
      end: c.index + c[0].length,
      sure: c.groups?.sure !== undefined,
    });
  if (r.length === 0) return null;
  const s = codeContextHintRegex.test(o) && !travelBookingRegex.test(o);
  let l = null;
  for (const c of o.matchAll(codeCandidateRegex)) {
    const f = c[0],
      h = c.index,
      p = h + f.length,
      y = Object.entries(c.groups ?? {}).find(([, S]) => S !== undefined)?.[0],
      v = y === "spaced" || y === "grouped" || y === "digits",
      b = v ? f.replace(/^G-/, "").replace(/[\s-]/g, "") : f;
    if (
      (y === "grouped" && f.split(/[ -]/).some((S) => YEAR_PATTERN.test(S))) ||
      looksLikeNonCodeNumber(o, h, p, v ? b : null)
    )
      continue;
    const w = isCodeOnlyLine(o, h, p);
    for (const S of r) {
      if (!S.sure && !s) continue;
      const C = h >= S.end,
        E = C ? h - S.end : S.start - p;
      if (
        E < 0 ||
        E > (C ? 240 : 60) ||
        (!C &&
          o.slice(p, S.start).includes(`
`)) ||
        (y === "letters" && !w && E > 20)
      )
        continue;
      const A = (C ? 100 : 85) - E / 3 + (w ? 25 : 0) + (S.sure ? 10 : 0) + (v && b.length === 6 ? 5 : 0);
      (!l || A > l.score) &&
        (l = {
          code: b,
          score: A,
        });
    }
  }
  return l?.code ?? null;
}
const verificationLinkKinds = ["sign-in", "password-reset", "email-confirmation"],
  MAX_LINK_BODY_SCAN_LENGTH = 6e3,
  LINK_INTRO_SCAN_LENGTH = 600,
  SECURITY_ALERT_SCAN_LENGTH = 1e3,
  MAX_HTML_SCAN_LENGTH = 5e5,
  MAX_HTML_LINKS = 300,
  MAX_LINK_URL_LENGTH = 4e3,
  LINK_WORD_START_BOUNDARY = String.raw`(?<![\p{L}\p{N}])`,
  LINK_WORD_END_BOUNDARY = String.raw`(?![\p{L}\p{N}])`,
  SIGN_IN_PATTERN = String.raw`(?:sign|log)[\s-]?(?:in|on)`,
  strongLinkPatternsByKind = {
    "sign-in": [
      String.raw`(?:${SIGN_IN_PATTERN}|magic|one[\s-]?time|single[\s-]?use|passwordless)[\s-]+links?`,
      String.raw`magic[\s-]+(?:${SIGN_IN_PATTERN})`,
      String.raw`(?:requested|asked)\s+(?:a\s+|to\s+)?(?:${SIGN_IN_PATTERN})`,
      String.raw`request\s+to\s+(?:${SIGN_IN_PATTERN})`,
      String.raw`enlace\s+(?:de|para)\s+(?:inicio\s+de\s+sesi[óo]n|iniciar\s+sesi[óo]n|acceso|acceder)`,
      String.raw`link\s+(?:de|para)\s+(?:acesso|login|entrar)`,
      String.raw`lien\s+(?:de\s+connexion|magique)`,
      String.raw`(?:anmelde|login)[\s-]?link`,
      String.raw`link\s+(?:di|per\s+l['’]\s?)access[oi]`,
      String.raw`inlog[\s-]?link`,
      String.raw`link\s+do\s+logowania`,
      String.raw`ссылк\p{L}*\s+для\s+входа`,
    ],
    "password-reset": [
      String.raw`reset\s+(?:(?:your|my|the|a)\s+)?(?:[\p{L}\p{N}.'’-]+\s+)?password`,
      String.raw`password[\s-]+(?:reset|recovery)`,
      String.raw`password\s+change\s+request`,
      String.raw`(?:choose|create|set|pick|enter|make)\s+(?:a\s+)?new\s+password`,
      String.raw`recover\s+(?:(?:your|my)\s+)?password`,
      String.raw`restablec\p{L}*\s+(?:(?:tu|su|la)\s+)?contrase[ñn]a|restablecimiento\s+de\s+(?:la\s+|tu\s+)?contrase[ñn]a`,
      String.raw`(?:redefin|recuper)\p{L}*\s+(?:(?:a\s+)?(?:sua|tua)\s+|a\s+)?senha|redefini[çc][ãa]o\s+de\s+senha`,
      String.raw`r[ée]initialis\p{L}*\s+(?:(?:de\s+)?(?:votre|ton|le|du)\s+)?mot\s+de\s+passe`,
      String.raw`passwort\s+zur[üu]ck(?:zu)?setzen|passwort[\s-]?zur[üu]cksetzung|neues\s+passwort`,
      String.raw`reimpost\p{L}*\s+(?:la\s+)?(?:tua\s+)?password|recupero\s+(?:della\s+)?password`,
      String.raw`wachtwoord\s+(?:opnieuw\s+instellen|herstellen|resetten)|(?:herstel|reset)\s+(?:je|uw)\s+wachtwoord`,
      String.raw`(?:zresetuj|zresetowa\p{L}*|resetowani\p{L}*|odzyskiwani\p{L}*|odzyskaj)\s+has[łl]\p{L}*`,
      String.raw`(?:сброс\p{L}*|восстановлени\p{L}*|восстанов\p{L}*)\s+парол\p{L}*`,
    ],
    "email-confirmation": [
      String.raw`(?:verify|confirm|validate)\s+(?:(?:your|my|this|the|that|an?)\s+)?(?:new\s+)?(?:e-?)?mail(?:\s+address)?`,
      String.raw`(?:e-?)?mail\s+(?:address\s+)?(?:verification|confirmation|validation)`,
      String.raw`activate\s+(?:(?:your|my)\s+)?(?:new\s+)?account|account\s+activation`,
      String.raw`confirm\s+(?:that\s+)?(?:this|it)\s+is\s+your\s+(?:e-?)?mail`,
      String.raw`(?:verifica|confirma|valida)\s+(?:tu|su)\s+(?:correo|e-?mail|direcci[óo]n)|activa\s+tu\s+cuenta|(?:verificaci[óo]n|confirmaci[óo]n)\s+de\s+(?:tu\s+)?(?:correo|e-?mail|cuenta)`,
      String.raw`(?:confirme|verifique|confirmar|verificar)\s+(?:o\s+)?(?:seu\s+)?(?:e-?mail|endere[çc]o)|ative\s+(?:a\s+)?sua\s+conta`,
      String.raw`(?:confirm|v[ée]rifi|valid)\p{L}*\s+(?:votre\s+|ton\s+|l['’]\s?)?(?:adresse|e-?mail|courriel)|activ\p{L}*\s+(?:votre|ton)\s+compte`,
      String.raw`e-?mail(?:-adresse)?\s+(?:best[äa]tigen|verifizieren)|best[äa]tig\p{L}*\s+(?:deine|ihre|die)\s+e-?mail|(?:dein|ihr)\s+konto\s+(?:zu\s+)?aktivieren`,
      String.raw`(?:conferma|verifica)\s+(?:(?:il\s+tuo|la\s+tua|il|l['’])\s?)?(?:indirizzo|e-?mail)|attiva\s+il\s+tuo\s+account`,
      String.raw`bevestig\s+(?:je|uw)\s+e-?mail(?:adres)?|e-?mailadres\s+bevestigen|activeer\s+(?:je|uw)\s+account`,
      String.raw`potwierd[źz]\s+(?:sw[óo]j\s+)?(?:adres\s+)?e-?mail|aktywuj\s+(?:swoje\s+)?konto`,
      String.raw`подтверд\p{L}*\s+(?:(?:ваш|свой|вашу|свою)\s+)?(?:адрес|e-?mail|почт\p{L}*|электронн\p{L}*)|активируйте\s+(?:ваш\s+|свой\s+)?аккаунт`,
    ],
  },
  cjkStrongLinkPatterns = {
    "sign-in": "登录链接|登入連結|登錄鏈接|ログインリンク|로그인\\s?링크",
    "password-reset":
      "重置密码|重設密碼|重新设置密码|找回密码|忘记密码|忘記密碼|パスワード(?:の|を)?(?:再設定|リセット)|비밀번호\\s?(?:재설정|찾기)",
    "email-confirmation":
      "验证(?:您的)?(?:邮箱|电子邮件|邮件地址)|确认(?:您的)?(?:邮箱|电子邮件)|激活(?:您的)?(?:账户|帐户|账号)|驗證(?:您的)?(?:電子郵件|信箱)|メールアドレス(?:の|を)?(?:確認|認証)|이메일\\s?(?:인증|확인)",
  },
  weakLinkPatternsByKind = {
    "sign-in": [
      String.raw`(?:link|button)s?\s+(?:below\s+|above\s+)?to\s+(?:securely\s+)?(?:${SIGN_IN_PATTERN})`,
      String.raw`(?:click|tap|press)\s+(?:below|here)\s+to\s+(?:securely\s+)?(?:${SIGN_IN_PATTERN})`,
      String.raw`(?:complete|finish)\s+(?:your\s+|the\s+)?(?:${SIGN_IN_PATTERN})`,
      String.raw`(?:your|a)\s+(?:${SIGN_IN_PATTERN})\s+request`,
    ],
    "password-reset": [
      String.raw`forgot(?:ten)?\s+(?:(?:your|my|the)\s+)?password`,
      String.raw`(?:change|update)\s+(?:(?:your|my|the)\s+)?password|password\s+change`,
      String.raw`recover\s+(?:(?:your|my)\s+)?account|account\s+recovery`,
      String.raw`olvidaste\s+(?:tu\s+)?contrase[ñn]a|esqueceu\s+(?:a\s+)?(?:sua\s+)?senha|mot\s+de\s+passe\s+oubli[ée]|passwort\s+vergessen|password\s+dimenticata|wachtwoord\s+vergeten|nie\s+pami[ęe]tasz\s+has[łl]a|забыли\s+пароль`,
    ],
    "email-confirmation": [
      String.raw`(?:verify|confirm)\s+(?:(?:your|my)\s+)?account`,
      String.raw`confirm\s+(?:(?:your|my)\s+)?(?:registration|sign[\s-]?up|subscription)`,
      String.raw`(?:finish|complete)\s+(?:(?:your|the)\s+)?(?:sign(?:ing)?[\s-]?up|registration|account\s+(?:setup|creation))`,
    ],
  };
function mapLinkKinds(e) {
  return Object.fromEntries(verificationLinkKinds.map((t) => [t, e(t)]));
}
const linkKindRegexes = mapLinkKinds(
    (e) =>
      new RegExp(
        `(?<sure>${LINK_WORD_START_BOUNDARY}(?:${strongLinkPatternsByKind[e].join("|")})${LINK_WORD_END_BOUNDARY}|${cjkStrongLinkPatterns[e]})|(?<maybe>${LINK_WORD_START_BOUNDARY}(?:${weakLinkPatternsByKind[e].join("|")})${LINK_WORD_END_BOUNDARY})`,
        "giu",
      ),
  ),
  signInToSiteRegex = new RegExp(
    String.raw`^(?:\[[^\]]{1,40}\]\s*)?(?:${SIGN_IN_PATTERN})\s+(?:to|into)\s+` +
      String.raw`(?!(?:view|see|read|check|claim|access|get|review|manage|update|download|pay|redeem|unlock|join|watch|reply|respond|find|start|continue)${LINK_WORD_END_BOUNDARY})` +
      String.raw`\S+(?:\s+\S+){0,2}\s*[.!]?$`,
    "iu",
  ),
  unsolicitedNoticeRegex = new RegExp(
    `${LINK_WORD_START_BOUNDARY}(?:${[String.raw`(?:didn['’]?t|did\s+not|don['’]?t|do\s+not)\s+(?:request|ask|make\s+this|try|sign\s+up|create|recogni[sz]e\s+this)`, String.raw`(?:you|someone)\s+(?:recently\s+|just\s+)?(?:requested|asked)`, String.raw`(?:received|got)\s+(?:a|your)\s+request`, String.raw`ignore\s+(?:this|the)\s+(?:e-?mail|message)`, String.raw`no\s+further\s+action`, String.raw`expir\p{L}*`, String.raw`valid\s+(?:for|until)`, String.raw`(?:only\s+)?(?:be\s+)?used\s+once`, String.raw`single[\s-]?use`, String.raw`(?:copy|paste)\s+(?:and\s+paste\s+)?(?:this|the\s+following|the)\s+(?:link|url|address)`, String.raw`(?:button|link)\s+(?:not\s+working|doesn['’]?t\s+work)`, String.raw`having\s+trouble\s+(?:clicking|with\s+the\s+(?:button|link))`, String.raw`caduca\p{L}*|expira\p{L}*|abl[äa]uf\p{L}*|g[üu]ltig|scad\p{L}*|verloopt|wygas\p{L}*|истека\p{L}*`, String.raw`ignor\p{L}*\s+(?:este|esta|cet|ce|diese|questa|deze|t[eę]|это)`].join("|")})${LINK_WORD_END_BOUNDARY}|有效|有効|유효`,
    "iu",
  ),
  newDeviceAlertRegex = new RegExp(
    `${LINK_WORD_START_BOUNDARY}(?:${[String.raw`(?:new|unrecogni[sz]ed|unknown|unusual|different)\s+(?:device|location|browser|computer|phone|ip(?:\s+address)?)`, String.raw`(?:${SIGN_IN_PATTERN})\s+(?:attempt|verification)`, String.raw`verify\s+(?:(?:your|this|the|a)\s+)?(?:${SIGN_IN_PATTERN}|device|browser)`, String.raw`authori[sz]e\s+(?:(?:this|the|a|new|your)\s+)?(?:device|${SIGN_IN_PATTERN}|logging|access|request|browser|computer)`, String.raw`approve\s+(?:(?:this|the|a|your)\s+)?(?:${SIGN_IN_PATTERN}|request|device|access)`, String.raw`(?:someone|somebody)\s+(?:is\s+)?(?:tried|trying|attempted|attempting)\s+to\s+(?:${SIGN_IN_PATTERN})`, String.raw`(?:it\s+was|it['’]?s|that\s+was|that['’]?s|this\s+was|this\s+is)\s+me`, String.raw`(?:was|is)\s+(?:this|that|it)\s+you\s*\?`, String.raw`trust\s+this\s+(?:device|browser|computer)`].join("|")})${LINK_WORD_END_BOUNDARY}`,
    "iu",
  ),
  securityNoticeRegex = new RegExp(
    `${LINK_WORD_START_BOUNDARY}(?:${[String.raw`security\s+(?:alert|notice|notification)`, String.raw`new\s+(?:${SIGN_IN_PATTERN})\s+(?:from|on|to|detected|activity|alert)`, String.raw`(?:unusual|suspicious)\s+(?:activity|${SIGN_IN_PATTERN})`, String.raw`password\s+(?:was|has\s+been)\s+(?:successfully\s+)?(?:changed|reset|updated)`, String.raw`password\s+(?:changed|updated)`, String.raw`password\s+(?:reset|change)\s+(?:was\s+|is\s+)?(?:successful|complete|completed|confirmed)`, String.raw`(?:was|has\s+been)\s+(?:successfully\s+)?(?:verified|confirmed|activated)`].join("|")})${LINK_WORD_END_BOUNDARY}`,
    "iu",
  ),
  conditionalDisclaimerRegex =
    /\b(?:if|in\s+case|should)\b[^.!?\n]{0,80}?(?:\bnot\b|n['’]t\b|\bnever\b)|\b(?:otherwise|unless)\b|\b(?:si|se)\s+(?:usted\s+|tu\s+|vous\s+|voc[êe]\s+)?n(?:o\b|on\b|ão|ao\b|e\b|['’])|\b(?:falls|wenn)\b[^.!?\n]{0,60}\bnicht\b|\bals\b[^.!?\n]{0,40}\bniet\b|je[śs]li\s+nie|если\s+(?:вы\s+)?не/iu,
  negationRegex = /\bnot\b|n['’]t\b|\bnever\b|\bno\b/i,
  linkLabelPatterns = {
    "sign-in": [
      SIGN_IN_PATTERN,
      String.raw`(?:sign|log)\s+me\s+in`,
      String.raw`magic\s+link`,
      String.raw`inicia(?:r)?\s+sesi[óo]n|acceder|entrar|(?:se|me)\s+connecter|connexion|(?:jetzt\s+)?(?:anmelden|einloggen)|accedi|inloggen|zaloguj(?:\s+si[ęe])?|войти`,
    ],
    "password-reset": [
      String.raw`reset\s+(?:(?:your|my|the)\s+)?(?:[\p{L}\p{N}.'’-]+\s+)?password`,
      String.raw`password\s+reset`,
      String.raw`(?:choose|create|set|pick)\s+(?:a\s+)?new\s+password`,
      String.raw`(?:change|update)\s+(?:(?:your|my|the)\s+)?password`,
      String.raw`confirm\s+(?:the\s+)?password\s+change`,
      String.raw`restablecer\s+(?:la\s+|tu\s+)?contrase[ñn]a|redefinir\s+(?:a\s+|sua\s+)?senha|r[ée]initialiser\s+(?:le\s+|votre\s+|mon\s+)?mot\s+de\s+passe|passwort\s+zur[üu]cksetzen|(?:neues\s+)?passwort\s+festlegen|reimposta(?:re)?\s+(?:la\s+)?password|wachtwoord\s+(?:opnieuw\s+instellen|herstellen|resetten)|zresetuj\s+has[łl]o|сбросить\s+пароль`,
    ],
    "email-confirmation": [
      String.raw`(?:verify|confirm|validate|activate)\s+(?:(?:your|my|this|the)\s+)?(?:new\s+)?(?:(?:e-?)?mail(?:\s+address)?|address|account|registration|sign[\s-]?up|subscription)`,
      String.raw`(?:verificar|confirmar|validar)\s+(?:(?:mi|tu|el)\s+)?(?:correo|e-?mail|cuenta|direcci[óo]n)|activar\s+(?:mi\s+|tu\s+)?cuenta`,
      String.raw`(?:confirmar|verificar)\s+(?:o\s+|meu\s+)?(?:e-?mail|endere[çc]o|conta)|ativar\s+(?:a\s+|minha\s+)?conta`,
      String.raw`(?:confirmer|v[ée]rifier|valider)\s+(?:mon\s+|votre\s+|l['’]\s?)?(?:adresse|e-?mail|courriel|compte)|activer\s+(?:mon\s+|votre\s+)?compte`,
      String.raw`e-?mail(?:-adresse)?\s+(?:best[äa]tigen|verifizieren)|(?:jetzt\s+)?best[äa]tigen|konto\s+aktivieren`,
      String.raw`(?:conferma|verifica)\s+(?:(?:il\s+tuo|la\s+tua|l['’])\s?)?(?:indirizzo|e-?mail|account)|attiva\s+(?:il\s+(?:tuo\s+)?)?account`,
      String.raw`(?:e-?mailadres\s+)?bevestigen|bevestig\s+(?:je\s+|uw\s+)?e-?mail(?:adres)?|account\s+activeren`,
      String.raw`potwierd[źz]\s+(?:adres\s+)?e-?mail|aktywuj\s+konto`,
      String.raw`подтвердить\s+(?:адрес|e-?mail|почту)|активировать\s+аккаунт`,
    ],
  },
  cjkLinkLabelPatterns = {
    "sign-in": "登录|登入|登錄|ログイン|로그인",
    "password-reset": "重置密码|重設密碼|パスワードを?(?:再設定|リセット)|비밀번호\\s?재설정",
    "email-confirmation":
      "验证邮箱|验证电子邮件|确认邮箱|激活账户|激活帐户|驗證電子郵件|メールアドレスを?確認|이메일\\s?인증",
  },
  linkLabelRegexes = mapLinkKinds(
    (e) =>
      new RegExp(
        `^(?:(?:click|tap)\\s+(?:here\\s+)?to\\s+)?(?:(?:${linkLabelPatterns[e].join("|")})${LINK_WORD_END_BOUNDARY}|${cjkLinkLabelPatterns[e]})`,
        "iu",
      ),
  ),
  genericLinkLabelRegex = new RegExp(
    `^(?:${[String.raw`(?:click|tap|press)(?:\s+here)?`, String.raw`here|(?:this|the)\s+link|link|open(?:\s+(?:the\s+)?link)?`, String.raw`continue(?:\s+to\s+\S+(?:\s+\S+)?)?|proceed|confirm|verify|validate|activate`, String.raw`go|get\s+started|let['’]?s\s+go|start|submit|yes|ok(?:ay)?`, String.raw`aqu[íi]|haz\s+clic\s+aqu[íi]|clic\s+aqu[íi]|clique\s+aqui|cliquez\s+ici|ici|hier(?:\s+klicken)?|klicken\s+sie\s+hier|clicca\s+qui|qui|klik\s+hier|kliknij\s+tutaj|tutaj|здесь|нажмите\s+здесь`, "点击这里|點擊這裡|这里|這裡|こちら|여기"].join("|")})[\\s.!:>→»›]*$`,
    "iu",
  ),
  bareUrlRegex = /^(?:https?:\/\/|www\.)\S+$/i,
  linkContextRegexes = {
    "sign-in": new RegExp(
      `${LINK_WORD_START_BOUNDARY}(?:${SIGN_IN_PATTERN}|magic\\s+link|iniciar\\s+sesi[óo]n|acceder|se\\s+connecter|connexion|anmelden|einloggen|accedi|inloggen|zaloguj\\p{L}*|войти)${LINK_WORD_END_BOUNDARY}|登录|登入|ログイン|로그인`,
      "iu",
    ),
    "password-reset": new RegExp(
      `${LINK_WORD_START_BOUNDARY}(?:passwords?|contrase[ñn]a|senha|mot\\s+de\\s+passe|passwort|wachtwoord|has[łl]\\p{L}*|парол\\p{L}*)${LINK_WORD_END_BOUNDARY}|密码|密碼|パスワード|비밀번호`,
      "iu",
    ),
    "email-confirmation": new RegExp(
      `${LINK_WORD_START_BOUNDARY}(?:verif\\p{L}*|confirm\\p{L}*|validat\\p{L}*|activat\\p{L}*|v[ée]rifi\\p{L}*|best[äa]tig\\p{L}*|bevestig\\p{L}*|potwierd\\p{L}*|подтверд\\p{L}*)${LINK_WORD_END_BOUNDARY}|验证|驗證|确认|確認|激活|認証|인증`,
      "iu",
    ),
  },
  linkUrlHintRegexes = {
    "sign-in": /magic|log-?in|sign-?in|auth|callback|session|sso|passwordless|one_click/i,
    "password-reset": /reset|passw|forgot|recover/i,
    "email-confirmation": /verif|confirm|activat|validat|regist|sign-?up/i,
  },
  TRACKING_PARAM_PATTERN = /^(?:utm_\w+|mc_[ce]id|_hs\w+|fbclid|gclid|dclid|msclkid|mkt_tok|lang|locale|hl)$/i,
  SECRET_PARAM_PATTERN =
    /^(?:code|token|key|otp|ticket|hash|sig|signature|nonce|secret|auth|oobcode|(?:verification|confirmation|activation|reset|magic|login|access)_?(?:code|token|key)?)$/i,
  UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  INVISIBLE_CHARS_PATTERN = /[\u200b-\u200d\u2060\ufeff\u00ad]/g,
  htmlEntityMap = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
  };
function decodeHtmlEntities(e) {
  return e.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,8});/gi, (t, o) => {
    if (o[0] !== "#") return htmlEntityMap[o.toLowerCase()] ?? t;
    const r = o[1] === "x" || o[1] === "X" ? parseInt(o.slice(2), 16) : Number(o.slice(1));
    return r > 0 && r <= 1114111 ? String.fromCodePoint(r) : t;
  });
}
function stripHtmlTags(e) {
  return decodeHtmlEntities(
    e
      .replace(/^[\s\S]*<\/(?:style|script)\s*>/i, " ")
      .replace(/^[^<]*>/, " ")
      .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
      .replace(/<[^<>]{0,2000}>/g, " ")
      .replace(/<[^<>]*$/, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}
function cleanLinkLabel(e) {
  return e
    .replace(INVISIBLE_CHARS_PATTERN, "")
    .replace(/\s+/g, " ")
    .replace(/^[\s→»›>]+|[\s→»›>]+$/g, "")
    .slice(0, 120);
}
const ANCHOR_OPEN_PATTERN = /<a\s[^>]{0,4000}>/gi,
  ANCHOR_CLOSE_PATTERN = /<\/a\s*>/gi,
  HREF_PATTERN = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i,
  ALT_PATTERN = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i,
  ARIA_LABEL_PATTERN = /\b(?:aria-label|title)\s*=\s*(?:"([^"]*)"|'([^']*)')/i,
  MAX_ANCHOR_INNER_LENGTH = 3e3;
function extractHtmlLinks(e) {
  const t = e.slice(0, MAX_HTML_SCAN_LENGTH),
    o = [];
  let r = -1,
    s = -1;
  ANCHOR_OPEN_PATTERN.lastIndex = 0;
  for (let l = ANCHOR_OPEN_PATTERN.exec(t); l && o.length < MAX_HTML_LINKS; l = ANCHOR_OPEN_PATTERN.exec(t)) {
    const c = l.index,
      f = ANCHOR_OPEN_PATTERN.lastIndex;
    if (r !== 1 / 0 && r < f) {
      ANCHOR_CLOSE_PATTERN.lastIndex = f;
      const E = ANCHOR_CLOSE_PATTERN.exec(t);
      ((r = E ? E.index : 1 / 0), (s = E ? ANCHOR_CLOSE_PATTERN.lastIndex : 1 / 0));
    }
    const h = r - f <= MAX_ANCHOR_INNER_LENGTH,
      p = h ? r : Math.min(t.length, f + MAX_ANCHOR_INNER_LENGTH),
      y = h ? s : f;
    h && (ANCHOR_OPEN_PATTERN.lastIndex = s);
    const v = HREF_PATTERN.exec(l[0]),
      b = v ? (v[1] ?? v[2] ?? v[3] ?? "") : "";
    if (!/^\s*https?:/i.test(b)) continue;
    const w = t.slice(f, p),
      S = ALT_PATTERN.exec(w) ?? ARIA_LABEL_PATTERN.exec(l[0]),
      C = cleanLinkLabel(stripHtmlTags(w) || decodeHtmlEntities(S?.[1] ?? S?.[2] ?? ""));
    o.push({
      url: decodeHtmlEntities(b).trim(),
      label: C,
      around: () =>
        `${stripHtmlTags(t.slice(Math.max(0, c - 1500), c)).slice(-200)} ${C} ${stripHtmlTags(t.slice(y, y + 800)).slice(0, 100)}`,
    });
  }
  return o;
}
const URL_IN_TEXT_PATTERN = /https?:\/\/[^\s<>"'()[\]{}]{2,4000}/gi,
  TRAILING_PUNCTUATION_PATTERN = /[.,;:!?'"’”]+$/;
function extractTextLinks(e) {
  const t = [];
  for (const o of e.matchAll(URL_IN_TEXT_PATTERN)) {
    const r = o[0].replace(TRAILING_PUNCTUATION_PATTERN, ""),
      s = o.index,
      l = s + r.length,
      c =
        e.lastIndexOf(
          `
`,
          s - 1,
        ) + 1,
      f = e.indexOf(
        `
`,
        l,
      ),
      h = e.slice(c, s),
      p = e.slice(l, f === -1 ? undefined : f),
      v =
        /^[\s\])>.,;:!?]*$/.test(p) && h.trim().split(/\s+/).length <= 6
          ? cleanLinkLabel(h.replace(/[\s[(<:\-–—]+$/, ""))
          : "";
    if (
      (t.push({
        url: r,
        label: v,
        around: () => `${e.slice(Math.max(0, s - 200), s)} ${e.slice(l, l + 100)}`,
      }),
      t.length >= MAX_HTML_LINKS)
    )
      break;
  }
  return t;
}
function looksLikeTokenString(e) {
  if (UUID_PATTERN.test(e)) return true;
  for (const t of e.split(/[^A-Za-z0-9]+/)) {
    if (t.length < 16) continue;
    if (/\d/.test(t) && /[A-Za-z]/.test(t)) return true;
    let o = 0;
    for (let r = 1; r < t.length; r++) t[r] >= "a" != t[r - 1] >= "a" && o++;
    if (o * 4 >= t.length) return true;
  }
  return false;
}
function urlContainsToken(e) {
  for (const [o, r] of e.searchParams)
    if (!TRACKING_PARAM_PATTERN.test(o) && ((SECRET_PARAM_PATTERN.test(o) && r.length >= 4) || looksLikeTokenString(r)))
      return true;
  if (e.pathname.split("/").some(looksLikeTokenString)) return true;
  const t = e.hash.slice(1);
  if (!t) return false;
  if (looksLikeTokenString(t)) return true;
  for (const [o, r] of new URLSearchParams(t)) if (SECRET_PARAM_PATTERN.test(o) && r.length >= 4) return true;
  return false;
}
function sanitizeActionLinkUrl(e) {
  if (e.length > MAX_LINK_URL_LENGTH) return null;
  let t;
  try {
    t = new URL(e);
  } catch {
    return null;
  }
  return t.protocol !== "https:" && t.protocol !== "http:" ? null : urlContainsToken(t) ? t.href : null;
}
function isNegatedContext(e, t) {
  const o = e.slice(Math.max(0, t - 160), t);
  let r = 0;
  for (let l = o.length - 1; l >= 0; l--) {
    const c = o[l];
    if (
      c ===
        `
` ||
      ((c === "." || c === "!" || c === "?") && /\s/.test(o[l + 1] ?? " "))
    ) {
      r = l + 1;
      break;
    }
  }
  if (conditionalDisclaimerRegex.test(o.slice(r))) return true;
  const s = o.slice(0, r).trimEnd();
  return s.endsWith("?") ? negationRegex.test(s.slice(s.search(/[^.!?\n]*\?$/))) : false;
}
function detectLinkKindScores(e, t, o) {
  const r = new Map();
  for (const s of verificationLinkKinds) {
    let l = 0;
    for (const c of [e, t]) {
      for (const f of c.matchAll(linkKindRegexes[s]))
        if (!isNegatedContext(c, f.index) && ((l = Math.max(l, f.groups?.sure !== undefined ? 2 : o ? 1 : 0)), l === 2))
          break;
      if (l === 2) break;
    }
    (!l && s === "sign-in" && o && signInToSiteRegex.test(e) && (l = 1), l && r.set(s, l));
  }
  return r;
}
function removeIgnoredLines(e, t) {
  return t.size === 0
    ? e
    : e
        .split(
          `
`,
        )
        .filter((o) => !t.has(o.trim().toLowerCase())).join(`
`);
}
function classifyLink(e, t) {
  const { label } = e,
    r = verificationLinkKinds.find((f) => linkLabelRegexes[f].test(label));
  if (r)
    return t.has(r)
      ? {
          kind: r,
          score: 300,
        }
      : null;
  if (label && !genericLinkLabelRegex.test(label) && !bareUrlRegex.test(label)) return null;
  const s = e.around(),
    l = verificationLinkKinds.filter((f) => t.has(f) && linkContextRegexes[f].test(s));
  if (l.length > 0)
    return {
      kind: l.reduce((h, p) => ((t.get(p) ?? 0) > (t.get(h) ?? 0) ? p : h)),
      score: 200,
    };
  const [c] = t.keys();
  return t.size === 1 && linkUrlHintRegexes[c].test(e.url)
    ? {
        kind: c,
        score: 100,
      }
    : null;
}
function extractActionLink(e, t, o) {
  const r = e.replace(INVISIBLE_CHARS_PATTERN, "").replace(/[\u00a0\u2007\u202f]/g, " "),
    s = t
      .slice(0, MAX_LINK_BODY_SCAN_LENGTH)
      .replace(INVISIBLE_CHARS_PATTERN, "")
      .replace(/[\u00a0\u2007\u202f]/g, " "),
    l = unsolicitedNoticeRegex.test(`${r}
${s}`);
  if (
    detectLinkKindScores(r, s.slice(0, LINK_INTRO_SCAN_LENGTH), l).size === 0 ||
    meetingInviteRegex.test(`${r}
${s}`) ||
    newDeviceAlertRegex.test(`${r}
${s.slice(0, SECURITY_ALERT_SCAN_LENGTH)}`) ||
    securityNoticeRegex.test(`${r}
${s.slice(0, LINK_INTRO_SCAN_LENGTH)}`)
  )
    return null;
  const c = [...(o ? extractHtmlLinks(o) : []), ...extractTextLinks(s)];
  if (c.length === 0) return null;
  const f = new Set(c.flatMap((y) => (y.label ? [y.label.toLowerCase()] : []))),
    h = detectLinkKindScores(r, removeIgnoredLines(s, f).slice(0, LINK_INTRO_SCAN_LENGTH), l);
  if (h.size === 0) return null;
  let p = null;
  for (const [y, v] of c.entries()) {
    const b = classifyLink(v, h);
    if (!b) continue;
    const w = sanitizeActionLinkUrl(v.url);
    if (!w) continue;
    const S = b.score + (h.get(b.kind) ?? 0) * 10 + (linkUrlHintRegexes[b.kind].test(w) ? 20 : 0) - Math.min(y, 60) / 2;
    (!p || S > p.score) &&
      (p = {
        link: {
          kind: b.kind,
          url: w,
        },
        score: S,
      });
  }
  return p?.link ?? null;
}
const SAFELINKS_HOST_PATTERN = /(?:^|\.)safelinks\.protection\.outlook\.com$/i,
  GOOGLE_HOST_PATTERN = /^(?:www\.)?google\.[a-z]{2,3}(?:\.[a-z]{2})?$/i;
function unwrapRedirectUrl(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return null;
  }
  if (t.protocol !== "https:" && t.protocol !== "http:") return null;
  for (let o = 0; o < 3; o++) {
    const r = SAFELINKS_HOST_PATTERN.test(t.hostname)
      ? t.searchParams.get("url")
      : GOOGLE_HOST_PATTERN.test(t.hostname) && t.pathname === "/url"
        ? (t.searchParams.get("q") ?? t.searchParams.get("url"))
        : null;
    if (!r) break;
    try {
      const s = new URL(r);
      if (s.protocol !== "https:" && s.protocol !== "http:") break;
      t = s;
    } catch {
      break;
    }
  }
  return t;
}
function getLinkHostname(e) {
  const t = unwrapRedirectUrl(e);
  return t ? t.hostname.replace(/^www\./i, "") : "";
}
const verificationItemKinds = ["code", "sign-in", "password-reset", "email-confirmation"],
  linkKindLabels = {
    "sign-in": {
      name: "Sign-in link",
      action: "Sign in",
    },
    "password-reset": {
      name: "Password reset",
      action: "Reset password",
    },
    "email-confirmation": {
      name: "Email confirmation",
      action: "Confirm email",
    },
  };
function extractVerificationItems(e, t, o) {
  const r = [],
    s = extractVerificationCode(e, t);
  s &&
    r.push({
      kind: "code",
      code: s,
    });
  const l = extractActionLink(e, t, o);
  return (l && r.push(l), r);
}
function normalizeVerificationItemKinds(e) {
  return Array.isArray(e) ? verificationItemKinds.filter((t) => e.includes(t)) : [...verificationItemKinds];
}
function isPinnedThread(e) {
  return e.isPinned && e.mailbox !== "trash";
}
function isUnreadPinnedThread(e) {
  return isPinnedThread(e) && e.isUnread;
}
const DEFAULT_KEEP_MAIL_DAYS = 90,
  keepMailDayOptions = [0, 365, 180, DEFAULT_KEEP_MAIL_DAYS];
function stripThreadBodies(e) {
  return {
    ...e,
    messages: e.messages.map((t) => ({
      ...t,
      bodyParagraphs: [],
    })),
  };
}
const compareByLastMessageDesc = (e, t) =>
    e.lastMessageAt < t.lastMessageAt ? 1 : e.lastMessageAt > t.lastMessageAt ? -1 : 0,
  MAX_THREADS_FOR_DEEP_COMPARE = 100;
function areThreadsEqual(e, t) {
  return e === t || (e.lastMessageAt === t.lastMessageAt && JSON.stringify(e) === JSON.stringify(t));
}
function mergeThreadUpdates(e, t, o = []) {
  if (t.length === 0 && o.length === 0) return e;
  const r = new Map(t.map((p) => [p.id, p])),
    s = new Set(o),
    l = t.length <= MAX_THREADS_FOR_DEEP_COMPARE;
  let c = false,
    f = false;
  const h = [];
  for (const p of e) {
    if (s.has(p.id)) {
      f = true;
      continue;
    }
    const y = r.get(p.id);
    if (!y) {
      h.push(p);
      continue;
    }
    if ((r.delete(p.id), l && areThreadsEqual(p, y))) {
      h.push(p);
      continue;
    }
    ((f = true), y.lastMessageAt !== p.lastMessageAt && (c = true), h.push(y));
  }
  for (const p of r.values()) s.has(p.id) || (h.push(p), (f = true), (c = true));
  return f ? (c ? h.sort(compareByLastMessageDesc) : h) : e;
}
function isIsoUtcTimestamp(e) {
  return e.length >= 20 && e.charCodeAt(10) === 84 && e.charCodeAt(e.length - 1) === 90;
}
let lastSummarizedThreads = null,
  lastThreadSummary = null;
function summarizeThreads(e) {
  if (e === lastSummarizedThreads && lastThreadSummary) return lastThreadSummary;
  lastSummarizedThreads = e;
  const t = [];
  let o = 0,
    r = 0,
    s = 0;
  const l = new Map();
  for (const c of e)
    (isPinnedThread(c) && t.push(c),
      isUnreadPinnedThread(c) && o++,
      c.mailbox === "spam" && c.isUnread && r++,
      c.isSetAside && c.mailbox !== "trash" && s++,
      c.mailbox === "folder" && c.folderId && c.isUnread && l.set(c.folderId, (l.get(c.folderId) ?? 0) + 1));
  return (
    (lastThreadSummary = {
      pinned: t,
      pinsUnread: o,
      spamUnread: r,
      setAsideCount: s,
      folderUnread: l,
    }),
    lastThreadSummary
  );
}
function createDefaultSettings() {
  return {
    acceptedSenders: [
      "recruiting@idexx.com",
      "headhunter@vuesol.com",
      "eellison@ceritypartners.example",
      "careers@ucsf.edu",
    ],
    blockedSenders: [],
    googleClientId: "",
    googleClientSecret: "",
    microsoftClientId: "",
    googleSignInClientId: "",
    aiProvider: "ollama",
    aiModel: "",
    aiEffort: "",
    aiFast: false,
    customReplyPrompts: [],
    ollamaUrl: OLLAMA_DEFAULT_URL,
    ollamaOptions: {
      temperature: null,
      contextLength: null,
      maxTokens: null,
      keepAlive: "",
    },
    hasAiApiKey: false,
    aiApiKeysSaved: [],
    chatgptAccount: null,
    hasGoogleMapsApiKey: false,
    googleMapsKeySource: "none",
    defaultSignatureEnabled: true,
    blockRemoteImages: false,
    senderLogos: true,
    keepMailDays: DEFAULT_KEEP_MAIL_DAYS,
    calendarTimeZone: "",
    calendarMultiZone: false,
    calendarOtherZones: [],
    calendarShowAvailability: true,
    calendarColorLevel: "sub-calendar",
    holidayCountries: ["US"],
    holidayKinds: [...holidayKindOrder],
    aiSorting: true,
    aiSortingProvider: null,
    eventNotes: true,
    shortcuts: {},
    notifications: true,
    codeNotifications: true,
    codeNotificationKinds: [...verificationItemKinds],
    mailNotifications: true,
    reminderNotifications: true,
    codeNotificationAccounts: [],
    mailNotificationAccounts: [],
    reminderNotificationAccounts: [],
    mainAccountId: "",
    defaultFromAccountId: "",
    lastUsedFromAccountId: "",
    craigslistAccountIds: [],
    queueMinSeconds: 30,
    queueMaxSeconds: 90,
    hideTaggedPostings: false,
    closeAction: "ask",
    textScale: DEFAULT_TEXT_SCALE_PERCENT,
    appIconBadge: true,
    autoUpdate: true,
    jobCardColors: {
      ...atsCardColorById,
    },
    jobCards: [],
    jobDetailsAtATime: DEFAULT_JOB_DETAILS_AT_A_TIME,
    jobDetailsDelaySeconds: 0,
    jobDetailsProvider: null,
    applyDraftModel: "",
    applyWriterProvider: null,
    applyWriterPrompt: "",
    applyAgentEnabled: true,
    applyAgentProvider: null,
    applyNotice: "immediately",
    jobDetailsRemoveClosed: true,
    atsProvider: null,
    resumesAtATime: DEFAULT_RESUMES_AT_A_TIME,
    resumeReplyMinutes: DEFAULT_RESUME_REPLY_MINUTES,
    resumeDelaySeconds: DEFAULT_RESUME_DELAY_SECONDS,
    resumeStyle: DEFAULT_RESUME_STYLE,
    resumeStyleRandom: false,
    jobClean: normalizeJobFilterSettings(undefined),
    jobCleanAfterDetails: true,
  };
}
function getPlatform() {
  if (typeof location > "u" || typeof navigator > "u") return "win32";
  const e = new URLSearchParams(location.search).get("platform");
  return e === "darwin" || e === "win32" || e === "linux" ? e : /^Mac/.test(navigator.platform) ? "darwin" : "win32";
}
const LABELED_LINE_PATTERN = new RegExp("^(\\p{L}[\\p{L}\\p{M}' &/.-]{0,23}?)\\s*:\\s+(\\S.*)$", "u"),
  MAX_SUMMARY_LENGTH = 600,
  MAX_SUMMARY_LINES = 8;
function parseLabeledLines(e) {
  return e
    .split(/\r?\n/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => {
      const o = LABELED_LINE_PATTERN.exec(t);
      return o
        ? {
            label: o[1].trim(),
            text: o[2].trim(),
          }
        : {
            label: null,
            text: t,
          };
    });
}
function condenseSummaryText(e) {
  return e
    .split(/\r?\n/)
    .map((t) => t.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, MAX_SUMMARY_LINES)
    .join(
      `
`,
    )
    .slice(0, MAX_SUMMARY_LENGTH)
    .trim();
}
new AbortController();
new AbortController();
const MAX_ATTACHMENT_BYTES = 25e6;
function getAttachmentSizeBytes(e) {
  const t = e.contentBase64;
  if (!t) return e.sizeBytes;
  const o = t.endsWith("==") ? 2 : t.endsWith("=") ? 1 : 0;
  return Math.floor((t.length * 3) / 4) - o;
}
function sumAttachmentBytes(e) {
  return e.reduce((t, o) => t + getAttachmentSizeBytes(o), 0);
}
function formatMegabytes(e) {
  return `${(e / 1e6).toFixed(1)} MB`;
}
function selectAttachmentsWithinLimit(e, t) {
  let o = MAX_ATTACHMENT_BYTES - sumAttachmentBytes(e);
  const r = [],
    s = [];
  for (const l of t) {
    const c = getAttachmentSizeBytes(l);
    c > MAX_ATTACHMENT_BYTES
      ? s.push({
          filename: l.filename,
          sizeBytes: c,
          reason: "too-big",
        })
      : c > o
        ? s.push({
            filename: l.filename,
            sizeBytes: c,
            reason: "no-room",
          })
        : (r.push(l), (o -= c));
  }
  return {
    kept: r,
    refused: s,
  };
}
function getAttachmentLimitError(e) {
  const t = e.find((r) => getAttachmentSizeBytes(r) > MAX_ATTACHMENT_BYTES);
  if (t) return `“${t.filename}” is larger than 25 MB, too big to send by email.`;
  const o = sumAttachmentBytes(e);
  return o > MAX_ATTACHMENT_BYTES
    ? `Its files come to ${formatMegabytes(o)}, more than the 25 MB an email can carry. Remove some to send it.`
    : null;
}
const refusedAttachmentMessages = {
    "too-big": (e) => `“${e.filename}” is ${formatMegabytes(e.sizeBytes)}, more than the 25 MB an email can carry.`,
    "no-room": (e) => `“${e.filename}” would take the email past the 25 MB of files it can carry.`,
    folder: (e) => `“${e.filename}” is a folder. Zip it to attach it.`,
    unreadable: (e) => `“${e.filename}” couldn’t be read.`,
  },
  refusedAttachmentGroupMessages = {
    "too-big": (e) => `${e} files are each more than the 25 MB an email can carry.`,
    "no-room": (e) => `${e} files would take the email past the 25 MB of files it can carry.`,
    folder: (e) => `${e} folders weren’t attached. Zip them to attach them.`,
    unreadable: (e) => `${e} files couldn’t be read.`,
  };
function buildAttachmentNotice(e, t) {
  const o = e > 0 ? `Attached ${e} ${e === 1 ? "file" : "files"}` : "";
  if (t.length === 0) return o;
  const r = new Set(t.map((l) => l.reason)),
    s =
      t.length === 1
        ? refusedAttachmentMessages[t[0].reason](t[0])
        : r.size === 1
          ? refusedAttachmentGroupMessages[t[0].reason](t.length)
          : `${t.length} files weren’t attached.`;
  return o ? `${o}. ${s}` : s;
}
function addAttachmentsWithinLimit(e, t) {
  const { kept, refused } = selectAttachmentsWithinLimit(e, t.attachments);
  return {
    kept,
    message: buildAttachmentNotice(kept.length, [...t.refused, ...refused]),
  };
}
function withAttachmentSource(e, t, o = t.attachments ?? []) {
  return o.map((r) => ({
    ...r,
    source: {
      threadId: e.id,
      messageId: t.id,
      accountId: e.accountId,
    },
  }));
}
const mimeTypesByExtension = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  bmp: "image/bmp",
  heic: "image/heic",
  svg: "image/svg+xml",
  txt: "text/plain",
  md: "text/markdown",
  csv: "text/csv",
  html: "text/html",
  htm: "text/html",
  json: "application/json",
  xml: "application/xml",
  rtf: "application/rtf",
  ics: "text/calendar",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  odt: "application/vnd.oasis.opendocument.text",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ods: "application/vnd.oasis.opendocument.spreadsheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  odp: "application/vnd.oasis.opendocument.presentation",
  zip: "application/zip",
  "7z": "application/x-7z-compressed",
  rar: "application/vnd.rar",
  gz: "application/gzip",
  tar: "application/x-tar",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  ogg: "audio/ogg",
  mp4: "video/mp4",
  mov: "video/quicktime",
  avi: "video/x-msvideo",
  webm: "video/webm",
  mkv: "video/x-matroska",
};
function getFileExtension(e) {
  const t = e.lastIndexOf(".");
  return t > 0 && t < e.length - 1 ? e.slice(t + 1).toLowerCase() : "";
}
function getMimeTypeFromFilename(e) {
  return mimeTypesByExtension[getFileExtension(e)] ?? "application/octet-stream";
}
const attachmentKindByExtension = {
  doc: "document",
  docx: "document",
  odt: "document",
  rtf: "document",
  pages: "document",
  xls: "spreadsheet",
  xlsx: "spreadsheet",
  ods: "spreadsheet",
  csv: "spreadsheet",
  numbers: "spreadsheet",
  ppt: "presentation",
  pptx: "presentation",
  odp: "presentation",
  key: "presentation",
  zip: "archive",
  "7z": "archive",
  rar: "archive",
  gz: "archive",
  tar: "archive",
  js: "code",
  ts: "code",
  py: "code",
  json: "code",
  xml: "code",
  html: "code",
  htm: "code",
  css: "code",
  sql: "code",
};
function getAttachmentKind(e, t) {
  const o = getFileExtension(e),
    r = t.toLowerCase();
  if (r === "application/pdf" || o === "pdf") return "pdf";
  if (r === "text/calendar" || o === "ics") return "calendar";
  const s = attachmentKindByExtension[o];
  return (
    s ||
    (r.startsWith("image/")
      ? "image"
      : r.startsWith("audio/")
        ? "audio"
        : r.startsWith("video/")
          ? "video"
          : r.startsWith("text/")
            ? "text"
            : "other")
  );
}
function hasDraggedFiles(e) {
  return !!(e && Array.from(e.types).includes("Files"));
}
function getDroppedFiles(e) {
  const t = [],
    o = new Set(),
    r = Array.from(e.items).filter((s) => s.kind === "file");
  for (const s of r) {
    const l = s.getAsFile();
    l && (s.webkitGetAsEntry?.()?.isDirectory && o.add(l), t.push(l));
  }
  return r.length > 0
    ? {
        files: t,
        folders: o,
      }
    : {
        files: Array.from(e.files),
      };
}
function padTwoDigits(e) {
  return String(e).padStart(2, "0");
}
function getPastedFiles(e, t = new Date()) {
  return !e || e.files.length === 0 || Array.from(e.types).includes("text/plain")
    ? []
    : Array.from(e.files).map((o) => {
        if (!/^image\.\w+$/i.test(o.name)) return o;
        const r = `${t.getFullYear()}-${padTwoDigits(t.getMonth() + 1)}-${padTwoDigits(t.getDate())}`,
          s = `${padTwoDigits(t.getHours())}.${padTwoDigits(t.getMinutes())}.${padTwoDigits(t.getSeconds())}`;
        return new File([o], `Pasted image ${r} at ${s}.${getFileExtension(o.name)}`, {
          type: o.type,
        });
      });
}
async function fileToBase64(e) {
  const t = new Uint8Array(await e.arrayBuffer()),
    o = [];
  for (let r = 0; r < t.length; r += 32768) o.push(String.fromCharCode(...t.subarray(r, r + 32768)));
  return btoa(o.join(""));
}
async function readFilesAsAttachments({ files, folders }) {
  const o = {
    attachments: [],
    refused: [],
  };
  for (const r of files) {
    if (folders?.has(r)) {
      o.refused.push({
        filename: r.name,
        sizeBytes: 0,
        reason: "folder",
      });
      continue;
    }
    if (r.size > MAX_ATTACHMENT_BYTES) {
      o.refused.push({
        filename: r.name,
        sizeBytes: r.size,
        reason: "too-big",
      });
      continue;
    }
    try {
      o.attachments.push({
        id: `att-${crypto.randomUUID()}`,
        filename: r.name,
        mimeType: r.type || getMimeTypeFromFilename(r.name),
        sizeBytes: r.size,
        contentBase64: await fileToBase64(r),
      });
    } catch {
      o.refused.push({
        filename: r.name,
        sizeBytes: r.size,
        reason: "unreadable",
      });
    }
  }
  return o;
}
const labelColorOptions = [
  {
    name: "Red",
    hex: "#E5484D",
  },
  {
    name: "Orange",
    hex: "#F76B15",
  },
  {
    name: "Amber",
    hex: "#E9A23B",
  },
  {
    name: "Lime",
    hex: "#7CB342",
  },
  {
    name: "Green",
    hex: "#30A46C",
  },
  {
    name: "Teal",
    hex: "#12A594",
  },
  {
    name: "Sky",
    hex: "#0EA5E9",
  },
  {
    name: "Blue",
    hex: "#3E63DD",
  },
  {
    name: "Violet",
    hex: "#8E4EC6",
  },
  {
    name: "Pink",
    hex: "#E93D82",
  },
  {
    name: "Gray",
    hex: "#8B8D98",
  },
];
function isCustomLabelColor(e) {
  return !labelColorOptions.some((t) => t.hex === e);
}
function getLabelColorName(e) {
  return labelColorOptions.find((t) => t.hex === e)?.name ?? describeHexColor(e);
}
const MS_PER_DAY = 864e5,
  weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  weekdayShortNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  ordinalWeekNames = ["first", "second", "third", "fourth"],
  repeatFrequencies = ["daily", "weekly", "monthly", "yearly"],
  MAX_REPEAT_YEARS = 200,
  MAX_REPEAT_COUNT = 999,
  MAX_REPEAT_INTERVAL = 99;
function dateToCalendarDay(e) {
  return {
    year: e.getFullYear(),
    month: e.getMonth(),
    day: e.getDate(),
  };
}
function formatCalendarDay({ year, month, day }) {
  return `${String(year).padStart(4, "0")}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
function parseCalendarDay(e) {
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(e);
  if (!t) return null;
  const o = utcMsToCalendarDay(Date.UTC(Number(t[1]), Number(t[2]) - 1, Number(t[3])));
  return formatCalendarDay(o) === e ? o : null;
}
function calendarDayToUtcMs({ year, month, day }) {
  return Date.UTC(year, month, day);
}
function utcMsToCalendarDay(e) {
  const t = new Date(e);
  return {
    year: t.getUTCFullYear(),
    month: t.getUTCMonth(),
    day: t.getUTCDate(),
  };
}
function addDaysToCalendarDay(e, t) {
  return utcMsToCalendarDay(calendarDayToUtcMs(e) + t * MS_PER_DAY);
}
function getCalendarDayWeekday(e) {
  return new Date(calendarDayToUtcMs(e)).getUTCDay();
}
function getDaysInMonth(e, t) {
  return new Date(Date.UTC(e, t + 1, 0)).getUTCDate();
}
function getCalendarDayDiffMs(e, t) {
  return calendarDayToUtcMs(e) - calendarDayToUtcMs(t);
}
function getWeekOfMonth(e) {
  return Math.ceil(e.day / 7);
}
function isLastWeekOfMonth(e) {
  return e.day + 7 > getDaysInMonth(e.year, e.month);
}
function getRepeatWeekdays(e, t) {
  const o = [...new Set(e.weekdays ?? [])].filter((r) => Number.isInteger(r) && r >= 0 && r <= 6).sort();
  return o.length ? o : [getCalendarDayWeekday(t)];
}
function getNthWeekdayOfMonth(e, t, o, r) {
  if (r === -1) {
    const s = getDaysInMonth(e, t);
    return (
      s -
      ((getCalendarDayWeekday({
        year: e,
        month: t,
        day: s,
      }) -
        o +
        7) %
        7)
    );
  }
  return (
    1 +
    ((o -
      getCalendarDayWeekday({
        year: e,
        month: t,
        day: 1,
      }) +
      7) %
      7) +
    (r - 1) * 7
  );
}
function* generateRepeatDates(e, t) {
  const o = Math.max(1, Math.floor(e.interval)),
    r = t.year + MAX_REPEAT_YEARS;
  if (e.freq === "daily") for (let s = t; s.year <= r; s = addDaysToCalendarDay(s, o)) yield s;
  else if (e.freq === "weekly") {
    const s = getRepeatWeekdays(e, t),
      l = addDaysToCalendarDay(t, -getCalendarDayWeekday(t));
    for (let c = 0; ; c += o) {
      const f = addDaysToCalendarDay(l, c * 7);
      if (f.year > r) return;
      for (const h of s) {
        const p = addDaysToCalendarDay(f, h);
        getCalendarDayDiffMs(p, t) >= 0 && (yield p);
      }
    }
  } else if (e.freq === "monthly")
    for (let s = t.month; ; s += o) {
      const l = t.year + Math.floor(s / 12),
        c = s % 12;
      if (l > r) return;
      const f = e.monthWeek ? getNthWeekdayOfMonth(l, c, getCalendarDayWeekday(t), e.monthWeek) : t.day;
      if (f > getDaysInMonth(l, c)) continue;
      const h = {
        year: l,
        month: c,
        day: f,
      };
      getCalendarDayDiffMs(h, t) >= 0 && (yield h);
    }
  else
    for (let s = t.year; s <= r; s += o)
      t.day <= getDaysInMonth(s, t.month) &&
        (yield {
          year: s,
          month: t.month,
          day: t.day,
        });
}
function* iterateRepeatOccurrences(e, t) {
  const o = e.until ? parseCalendarDay(e.until) : null;
  let r = 0;
  for (const s of generateRepeatDates(e, t)) {
    if ((o && getCalendarDayDiffMs(s, o) > 0) || (e.count && r >= e.count)) return;
    (r++, yield s);
  }
}
function formatOrdinal(e) {
  const t = e % 100,
    o = t >= 11 && t <= 13 ? "th" : (["th", "st", "nd", "rd"][e % 10] ?? "th");
  return `${e}${o}`;
}
function joinWithAnd(e) {
  return e.length < 2 ? e.join("") : `${e.slice(0, -1).join(", ")} and ${e.at(-1)}`;
}
function getRepeatPresets(e) {
  const t = getCalendarDayWeekday(e),
    o = weekdayShortNames[t],
    r = getWeekOfMonth(e);
  return [
    {
      label: "Every day",
      repeat: {
        freq: "daily",
        interval: 1,
      },
    },
    {
      label: "Every weekday",
      detail: "Mon – Fri",
      repeat: {
        freq: "weekly",
        interval: 1,
        weekdays: [1, 2, 3, 4, 5],
      },
    },
    {
      label: "Every week",
      detail: `on ${o}`,
      repeat: {
        freq: "weekly",
        interval: 1,
        weekdays: [t],
      },
    },
    {
      label: "Every 2 weeks",
      detail: `on ${o}`,
      repeat: {
        freq: "weekly",
        interval: 2,
        weekdays: [t],
      },
    },
    {
      label: "Every month",
      detail: `on the ${formatOrdinal(e.day)}`,
      repeat: {
        freq: "monthly",
        interval: 1,
      },
    },
    ...(r <= 4
      ? [
          {
            label: "Every month",
            detail: `on the ${formatOrdinal(r)} ${o}`,
            repeat: {
              freq: "monthly",
              interval: 1,
              monthWeek: r,
            },
          },
        ]
      : []),
    ...(isLastWeekOfMonth(e)
      ? [
          {
            label: "Every month",
            detail: `on the last ${o}`,
            repeat: {
              freq: "monthly",
              interval: 1,
              monthWeek: -1,
            },
          },
        ]
      : []),
    {
      label: "Every year",
      detail: `on ${monthNames[e.month].slice(0, 3)} ${e.day}`,
      repeat: {
        freq: "yearly",
        interval: 1,
      },
    },
  ];
}
function describeRepeat(e, t) {
  const o = e.interval,
    r = (c) => (o === 1 ? `Every ${c}` : `Every ${o} ${c}s`);
  let s;
  if (e.freq === "daily") s = r("day");
  else if (e.freq === "weekly") {
    const c = getRepeatWeekdays(e, t);
    o === 1 && c.join() === "1,2,3,4,5"
      ? (s = "Every weekday")
      : o === 1 && c.length === 7
        ? (s = "Every day")
        : (s = `${r("week")} on ${c.length === 1 ? weekdayNames[c[0]] : joinWithAnd(c.map((f) => weekdayShortNames[f]))}`);
  } else if (e.freq === "monthly") {
    const c = e.monthWeek
      ? `${e.monthWeek === -1 ? "last" : ordinalWeekNames[e.monthWeek - 1]} ${weekdayNames[getCalendarDayWeekday(t)]}`
      : formatOrdinal(t.day);
    s = `${r("month")} on the ${c}`;
  } else s = `${r("year")} on ${monthNames[t.month]} ${t.day}`;
  const l = e.until ? parseCalendarDay(e.until) : null;
  return l
    ? `${s}, until ${monthNames[l.month].slice(0, 3)} ${l.day}, ${l.year}`
    : e.count
      ? `${s}, ${e.count === 1 ? "once" : `${e.count} times`}`
      : s;
}
function normalizeRepeatRule(e) {
  if (!e || typeof e != "object") return;
  const t = e,
    o = repeatFrequencies.find((h) => h === t.freq);
  if (!o) return;
  const r = Number.isInteger(t.interval) ? Math.min(MAX_REPEAT_INTERVAL, Math.max(1, t.interval)) : 1,
    s = Array.isArray(t.weekdays)
      ? [...new Set(t.weekdays.filter((h) => Number.isInteger(h) && h >= 0 && h <= 6))].sort()
      : [],
    l = [1, 2, 3, 4, -1].find((h) => h === t.monthWeek),
    c = typeof t.until == "string" && parseCalendarDay(t.until) ? t.until : undefined,
    f = Number.isInteger(t.count) ? Math.min(MAX_REPEAT_COUNT, Math.max(1, t.count)) : undefined;
  return {
    freq: o,
    interval: r,
    ...(o === "weekly" && s.length
      ? {
          weekdays: s,
        }
      : {}),
    ...(o === "monthly" && l
      ? {
          monthWeek: l,
        }
      : {}),
    ...(c
      ? {
          until: c,
        }
      : f
        ? {
            count: f,
          }
        : {}),
  };
}
function rebaseRepeatOnNewStart(e, t, o) {
  let r = e;
  if (e.freq === "weekly") {
    const l = getRepeatWeekdays(e, t);
    l.length === 1 &&
      l[0] === getCalendarDayWeekday(t) &&
      (r = {
        ...e,
        weekdays: [getCalendarDayWeekday(o)],
      });
  } else if (e.freq === "monthly" && e.monthWeek) {
    const l = getWeekOfMonth(o);
    r = {
      ...e,
      monthWeek: e.monthWeek === -1 && isLastWeekOfMonth(o) ? -1 : l <= 4 ? l : -1,
    };
  }
  const s = r.until ? parseCalendarDay(r.until) : null;
  return (
    s &&
      getCalendarDayDiffMs(s, o) < 0 &&
      (r = {
        ...r,
        until: formatCalendarDay(
          addDaysToCalendarDay(s, Math.round((calendarDayToUtcMs(o) - calendarDayToUtcMs(t)) / MS_PER_DAY)),
        ),
      }),
    r
  );
}
const MAX_REPEAT_SAMPLE_OCCURRENCES = 60;
function getMinimumRepeatGapDays(e, t) {
  let o = null,
    r = null,
    s = 0;
  for (const l of iterateRepeatOccurrences(e, t)) {
    if (r) {
      const c = Math.round((calendarDayToUtcMs(l) - calendarDayToUtcMs(r)) / MS_PER_DAY);
      o = o === null ? c : Math.min(o, c);
    }
    if (((r = l), ++s >= MAX_REPEAT_SAMPLE_OCCURRENCES)) break;
  }
  return o;
}
function doesEventFitRepeatInterval(e, t, o, r) {
  const s = getMinimumRepeatGapDays(e, t);
  return s === null ? true : r ? Math.round(o / MS_PER_DAY) <= s : o < s * MS_PER_DAY;
}
function formatDaysAsInterval(e) {
  return e === 1
    ? "a day"
    : e === 7
      ? "a week"
      : e % 7 === 0 && e < 28
        ? `${e / 7} weeks`
        : e === 365 || e === 366
          ? "a year"
          : `${e} days`;
}
function areRepeatRulesEqual(e, t, o) {
  const r = (s) =>
    JSON.stringify({
      ...normalizeRepeatRule(s),
      ...(s.freq === "weekly"
        ? {
            weekdays: getRepeatWeekdays(s, o),
          }
        : {}),
    });
  return r(e) === r(t);
}
const REPEAT_EXPANSION_WINDOW_MS = 400 * 864e5,
  MAX_EXPANDED_OCCURRENCES = 500,
  SERIES_ID_PREFIX = "series-",
  SERIES_EVENT_ID_PREFIX = `evt-${SERIES_ID_PREFIX}`,
  DAY_IN_MS = 864e5;
function getSeriesDay(e, t) {
  const o = Date.parse(t);
  return dateToCalendarDay(e.event.isAllDay ? new Date(o) : toZonedLocalDate(o, e.timeZone));
}
function getSeriesStartDay(e) {
  return getSeriesDay(e, e.event.startAt);
}
function buildOccurrenceId(e, t) {
  return `${SERIES_EVENT_ID_PREFIX}${e.id.slice(SERIES_ID_PREFIX.length)}-${formatCalendarDay(t)}`;
}
function getOccurrenceRange(e, t) {
  const { event, timeZone } = e,
    s = Date.parse(event.startAt);
  if (event.isAllDay) {
    const f = Math.round((getEventEndDate(event).getTime() - new Date(s).setHours(0, 0, 0, 0)) / DAY_IN_MS);
    return getDayRangeIso(new Date(t.year, t.month, t.day), new Date(t.year, t.month, t.day + Math.max(0, f)));
  }
  const l = toZonedLocalDate(s, timeZone),
    c = zonedPartsToUtcMs(
      {
        year: t.year,
        month: t.month + 1,
        day: t.day,
        hour: l.getHours(),
        minute: l.getMinutes(),
      },
      timeZone,
    );
  return {
    startAt: new Date(c).toISOString(),
    endAt: new Date(c + Date.parse(event.endAt) - s).toISOString(),
  };
}
function expandEventSeries(e, t, o) {
  if (!e.series?.repeat) return [e];
  const r = {
    id: e.series.id,
    accountId: e.accountId,
    event: e,
    repeat: e.series.repeat,
    timeZone: t,
    except: [],
  };
  return expandSeriesOccurrences(r, null, Math.max(o, Date.parse(e.startAt)) + REPEAT_EXPANSION_WINDOW_MS);
}
function expandSeriesOccurrences(e, t, o, r = MAX_EXPANDED_OCCURRENCES) {
  const s = [],
    l = new Set(e.except);
  for (const c of iterateRepeatOccurrences(e.repeat, getSeriesStartDay(e))) {
    const f = getOccurrenceRange(e, c);
    if (Date.parse(f.startAt) > o) break;
    if (
      !l.has(f.startAt) &&
      (s.push({
        ...e.event,
        id: buildOccurrenceId(e, c),
        ...f,
        series: {
          id: e.id,
          repeat: e.repeat,
        },
      }),
      s.length >= r)
    )
      break;
  }
  return s;
}
getPlatform();
function wrapBridgeApi(e) {
  return {
    ...e,
    getBootstrap: async () => hydrateMailState(await e.getBootstrap()),
    signOutAllAccounts: async () => hydrateMailState(await e.signOutAllAccounts()),
    clearDemoAccounts: async () => hydrateMailState(await e.clearDemoAccounts()),
  };
}
const unavailableBridgeApi = new Proxy(
    {},
    {
      get: (e, t) => {
        if (!(typeof t != "string" || t === "then"))
          return /^on[A-Z]/.test(t)
            ? () => () => {}
            : () => Promise.reject(new Error("Blackhole Email didn’t start properly. Close it and open it again."));
      },
    },
  ),
  centralControlApi =
    typeof window < "u" && window.centralControl ? wrapBridgeApi(window.centralControl) : unavailableBridgeApi,
  IS_MAC = centralControlApi.platform === "darwin",
  PLATFORM_NAME = IS_MAC ? "macOS" : "Windows",
  BACKGROUND_BEHAVIOR_LABEL = IS_MAC ? "Keep in the Dock" : "Minimize to tray";
function isDeleteKey(e) {
  return e === "Delete" || (IS_MAC && e === "Backspace");
}
const shortcutModifierMarks = {
    ctrl: {
      mark: "⌘",
      order: 3,
    },
    alt: {
      mark: "⌥",
      order: 1,
    },
    shift: {
      mark: "⇧",
      order: 2,
    },
    enter: {
      mark: "↩",
      order: 4,
    },
    esc: {
      mark: "⎋",
      order: 4,
    },
  },
  shortcutModifierKeys = new Set(["ctrl", "alt", "shift"]);
function formatShortcut(e, t) {
  const o = e.trim().split(/\s*\+\s*|\s+/);
  return !t || !o.some((r) => shortcutModifierKeys.has(r.toLowerCase()))
    ? e
    : o
        .map(
          (r, s) =>
            shortcutModifierMarks[r.toLowerCase()] ?? {
              mark: r,
              order: 4 + s,
            },
        )
        .toSorted((r, s) => r.order - s.order)
        .map((r) => r.mark)
        .join("");
}
function formatShortcutForPlatform(e) {
  return formatShortcut(e, IS_MAC);
}
const TOOLTIP_DELAY_MS = 180,
  TOOLTIP_SKIP_DELAY_MS = 350,
  TOOLTIP_CLOSE_DELAY_MS = 120,
  TOOLTIP_ANCHOR_GAP = 8,
  TOOLTIP_VIEWPORT_MARGIN = 8,
  TOOLTIP_OPEN_EVENT = "tooltip.open",
  TIP_TRIGGER_SELECTOR = "[data-tip-trigger]";
class TitleAttributeStash {
  held = new Map();
  textOf(t) {
    const o = this.held.get(t);
    if (o !== undefined) return o;
    if (t.tagName === "IFRAME") return null;
    const r = t.getAttribute("title");
    return r?.trim() ? r : null;
  }
  titled(t) {
    const o = [];
    for (let r = t; r; r = r.parentElement) this.textOf(r) && o.push(r);
    return o;
  }
  holdOnly(t) {
    for (const o of [...this.held.keys()]) t.includes(o) || this.giveBack(o);
    for (const o of t) {
      const r = o.getAttribute("title");
      this.held.has(o) || r === null || (this.held.set(o, r), o.setAttribute("title", ""));
    }
  }
  release(t = () => true) {
    for (const o of [...this.held.keys()]) t(o) && this.giveBack(o);
  }
  noticeChange(t) {
    if (!this.held.has(t)) return false;
    const o = t.getAttribute("title");
    return (o === null ? this.held.delete(t) : o !== "" && (this.held.set(t, o), t.setAttribute("title", "")), true);
  }
  giveBack(t) {
    const o = this.held.get(t);
    (this.held.delete(t), o !== undefined && t.getAttribute("title") === "" && t.setAttribute("title", o));
  }
}
function computeTooltipPosition(e, t, o) {
  const r = e.top - TOOLTIP_ANCHOR_GAP - t.height,
    s = e.top + e.height + TOOLTIP_ANCHOR_GAP,
    l = r < TOOLTIP_VIEWPORT_MARGIN && s + t.height <= o.height - TOOLTIP_VIEWPORT_MARGIN ? "bottom" : "top",
    c = e.left + e.width / 2 - t.width / 2;
  return {
    left: Math.max(TOOLTIP_VIEWPORT_MARGIN, Math.min(c, o.width - TOOLTIP_VIEWPORT_MARGIN - t.width)),
    top: l === "top" ? Math.max(TOOLTIP_VIEWPORT_MARGIN, r) : s,
    side: l,
  };
}
function getAnchorRect({ anchor, frame }) {
  const o = anchor.getBoundingClientRect(),
    r = frame?.getBoundingClientRect();
  return {
    left: o.left + (r && frame ? r.left + frame.clientLeft : 0),
    top: o.top + (r && frame ? r.top + frame.clientTop : 0),
    width: o.width,
    height: o.height,
  };
}
let TooltipController = class {
  tip = null;
  listeners = new Set();
  held = new TitleAttributeStash();
  pages = new Map();
  pointerOn = null;
  anchor = null;
  byFocus = false;
  open = false;
  closedAt = Number.NEGATIVE_INFINITY;
  opening = 0;
  keys = 0;
  touch = false;
  announcing = false;
  anchorGone = null;
  subscribe = (t) => (this.listeners.add(t), () => this.listeners.delete(t));
  current = () => this.tip;
  watch(t, o = null) {
    const r = t.defaultView;
    if (!r || this.pages.has(t)) return () => {};
    this.pages.set(t, o);
    const s = (C) => {
        this.touch || this.hover(C.target);
      },
      l = (C) => {
        ((this.touch = C.pointerType === "touch"), s(C));
      },
      c = (C) => {
        !C.relatedTarget && this.pointerOn?.ownerDocument === t && this.hover(null);
      },
      f = (C) => {
        ((this.touch = C.pointerType === "touch"), this.close(false));
      },
      h = () => this.close(false),
      p = (C) => {
        this.moves(C.target) && this.close(true);
      },
      y = () => this.close(true),
      v = (C) => {
        const E = C.target;
        E.matches?.(":focus-visible") && this.focus(E);
      },
      b = (C) => {
        this.byFocus && this.anchor?.contains(C.target) && this.aim(null);
      },
      w = () => {
        this.announcing || this.close(false);
      },
      S = new r.MutationObserver((C) => this.titlesChanged(C));
    return (
      S.observe(t.documentElement, {
        attributes: true,
        attributeFilter: ["title"],
        subtree: true,
      }),
      t.addEventListener("pointerover", l, true),
      t.addEventListener("mouseover", s, true),
      t.addEventListener("mouseout", c, true),
      t.addEventListener("pointerdown", f, true),
      t.addEventListener("keydown", h, true),
      t.addEventListener("scroll", p, {
        capture: true,
        passive: true,
      }),
      t.addEventListener("dragstart", y, true),
      t.addEventListener("focusin", v),
      t.addEventListener("focusout", b),
      o || (t.addEventListener(TOOLTIP_OPEN_EVENT, w), r.addEventListener("resize", y)),
      () => {
        (S.disconnect(),
          t.removeEventListener("pointerover", l, true),
          t.removeEventListener("mouseover", s, true),
          t.removeEventListener("mouseout", c, true),
          t.removeEventListener("pointerdown", f, true),
          t.removeEventListener("keydown", h, true),
          t.removeEventListener("scroll", p, {
            capture: true,
          }),
          t.removeEventListener("dragstart", y, true),
          t.removeEventListener("focusin", v),
          t.removeEventListener("focusout", b),
          t.removeEventListener(TOOLTIP_OPEN_EVENT, w),
          r.removeEventListener("resize", y),
          this.pages.delete(t),
          this.held.release((C) => C.ownerDocument === t),
          this.pointerOn?.ownerDocument === t && (this.pointerOn = null),
          this.anchor?.ownerDocument === t && this.aim(null));
      }
    );
  }
  hover(t) {
    this.pointerOn = t;
    const o = this.holdUnder(t);
    (this.byFocus && !o) || this.aim(o);
  }
  focus(t) {
    const o = this.tipFor(t, this.held.titled(t));
    o && this.aim(o, true);
  }
  holdUnder(t) {
    if (!t) return (this.held.holdOnly([]), null);
    const o = this.held.titled(t);
    return (this.held.holdOnly(o), this.tipFor(t, o));
  }
  tipFor(t, o) {
    return t.closest(TIP_TRIGGER_SELECTOR) ? null : (o[0] ?? null);
  }
  aim(t, o = false) {
    if (t === this.anchor) {
      this.refresh();
      return;
    }
    const r = this.open;
    (this.close(false),
      (this.anchor = t),
      (this.byFocus = o),
      t &&
        (o || r || performance.now() - this.closedAt < TOOLTIP_SKIP_DELAY_MS
          ? this.show("instant-open")
          : (this.opening = window.setTimeout(() => this.show("delayed-open"), TOOLTIP_DELAY_MS))));
  }
  show(t) {
    const o = this.anchor;
    if (!o?.isConnected || !o.checkVisibility()) return;
    const r = this.held.textOf(o);
    if (r) {
      ((this.open = true),
        (this.tip = {
          key: ++this.keys,
          text: r,
          anchor: o,
          frame: this.pages.get(o.ownerDocument) ?? null,
          state: t,
        }),
        this.watchAnchor(o),
        (this.announcing = true));
      try {
        document.dispatchEvent(new CustomEvent(TOOLTIP_OPEN_EVENT));
      } finally {
        this.announcing = false;
      }
      this.emit();
    }
  }
  close(t) {
    if (
      (window.clearTimeout(this.opening),
      this.anchorGone?.disconnect(),
      (this.anchorGone = null),
      t && (this.closedAt = Number.NEGATIVE_INFINITY),
      !this.open || !this.tip)
    )
      return;
    ((this.open = false), t || (this.closedAt = performance.now()));
    const o = {
      ...this.tip,
      state: "closed",
    };
    ((this.tip = o),
      this.emit(),
      window.setTimeout(() => {
        this.tip === o && ((this.tip = null), this.emit());
      }, TOOLTIP_CLOSE_DELAY_MS));
  }
  refresh() {
    if (!this.open || !this.tip || !this.anchor) return;
    const t = this.held.textOf(this.anchor);
    t
      ? t !== this.tip.text &&
        ((this.tip = {
          ...this.tip,
          text: t,
        }),
        this.emit())
      : this.close(false);
  }
  titlesChanged(t) {
    let o = false;
    for (const { target } of t) {
      const l = target;
      (this.held.noticeChange(l), (l === this.anchor || (this.pointerOn && l.contains(this.pointerOn))) && (o = true));
    }
    if (!o) return;
    const r = this.holdUnder(this.pointerOn);
    this.byFocus ? this.refresh() : this.aim(r);
  }
  moves(t) {
    const o = this.anchor;
    if (!o) return false;
    const r = this.pages.get(o.ownerDocument);
    return t.contains(o) || !!(r && t.contains(r));
  }
  watchAnchor(t) {
    const o = t.ownerDocument,
      r = new (o.defaultView?.MutationObserver ?? MutationObserver)(() => {
        t.isConnected || (this.close(false), (this.anchor = null));
      });
    (r.observe(o.body ?? o.documentElement, {
      childList: true,
      subtree: true,
    }),
      (this.anchorGone = r));
  }
  emit() {
    for (const t of this.listeners) t();
  }
};
const tooltipController = new TooltipController(),
  TOOLTIP_CLASS_NAME =
    "cc-tip z-[80] inline-flex items-center gap-2.5 rounded-[11px] border border-white/8 bg-tooltip px-2.5 py-1.5 text-xs font-semibold text-tooltip-foreground shadow-[0_8px_22px_hsl(var(--shadow-color)/0.34)]";
function AppTooltipProvider({
  delayDuration = TOOLTIP_DELAY_MS,
  skipDelayDuration = TOOLTIP_SKIP_DELAY_MS,
  children,
  ...r
}) {
  return (
    <TooltipProvider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      skipDelayDuration={skipDelayDuration}
      {...r}
    >
      {children}
      <TooltipOverlay />
    </TooltipProvider>
  );
}
const AppTooltip = TooltipRoot;
function AppTooltipTrigger(e) {
  return <TooltipTrigger data-tip-trigger="" {...e} />;
}
function AppTooltipContent({ className, sideOffset = 8, shortcut, children, ...s }) {
  return (
    <TooltipPortal>
      <TooltipContent
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn2(TOOLTIP_CLASS_NAME, "origin-(--radix-tooltip-content-transform-origin)", className)}
        {...s}
      >
        <span>{children}</span>
        {shortcut && (
          <kbd className="rounded-[6px] bg-white/12 px-1.5 py-px font-sans text-[11px] font-semibold text-tooltip-foreground/75">
            {formatShortcutForPlatform(shortcut)}
          </kbd>
        )}
      </TooltipContent>
    </TooltipPortal>
  );
}
function TooltipOverlay() {
  const e = React.useSyncExternalStore(tooltipController.subscribe, tooltipController.current),
    t = React.useRef(null);
  return (
    React.useEffect(() => tooltipController.watch(document), []),
    React.useLayoutEffect(() => {
      const o = t.current;
      if (!o || !e || e.state === "closed") return;
      const r = getAnchorRect(e),
        s = computeTooltipPosition(
          r,
          {
            width: o.offsetWidth,
            height: o.offsetHeight,
          },
          {
            width: window.innerWidth,
            height: window.innerHeight,
          },
        );
      ((o.style.left = `${s.left}px`),
        (o.style.top = `${s.top}px`),
        (o.style.transformOrigin = `${r.left + r.width / 2 - s.left}px ${s.side === "top" ? "100%" : "0"}`),
        (o.dataset.side = s.side));
    }, [e]),
    e
      ? ReactDOM.createPortal(
          <div
            key={e.key}
            ref={t}
            data-slot="tooltip-content"
            data-state={e.state}
            aria-hidden="true"
            className={cn2(TOOLTIP_CLASS_NAME, "pointer-events-none fixed top-0 left-0 max-w-80 leading-snug")}
          >
            <span className="whitespace-pre-line">{e.text}</span>
          </div>,
          document.body,
        )
      : null
  );
}
function LazyComponentHost({ what, props, fallback = null }) {
  const R = what.loaded(),
    [, s] = React.useState(0),
    [l, c] = React.useState(null);
  if (
    (React.useEffect(() => {
      if (R) return;
      let f = true;
      return (
        what.preload().then(
          () => f && s((h) => h + 1),
          (h) => f && c(h),
        ),
        () => {
          f = false;
        }
      );
    }, [R, what]),
    l)
  )
    throw l;
  return R ? <R {...(props ?? {})} /> : fallback;
}
function createLazyLoader(e) {
  let t, o;
  return {
    preload: () =>
      (o ??= e().then(
        (s) => (t = s),
        (s) => {
          throw ((o = undefined), s);
        },
      )),
    loaded: () => t,
  };
}
const calendarScreenLoader = createLazyLoader(() =>
    import("./chunks/SparkCalendarView.jsx").then((e) => e.SparkCalendarView),
  ),
  calendarDialogLoader = createLazyLoader(() =>
    import("./chunks/SparkCalendarView.jsx").then((e) => e.CalendarInDialog),
  ),
  emptyScreenLoader = createLazyLoader(() => Promise.resolve(() => null)),
  agentRequestsLoader = createLazyLoader(() => import("./chunks/AgentRequests.jsx").then((e) => e.AgentRequests)),
  homeScreenLoader = createLazyLoader(() => import("./chunks/SparkHomeView.jsx").then((e) => e.SparkHomeView)),
  composerDockLoader = createLazyLoader(() =>
    import("./chunks/SparkComposerDock.jsx").then((e) => e.SparkComposerDock),
  ),
  agentsWorkspaceLoader = createLazyLoader(() => import("./chunks/RulesWorkspace.jsx").then((e) => e.RulesWorkspace)),
  browserScreenLoader = emptyScreenLoader,
  jobsScreenLoader = emptyScreenLoader,
  settingsModalLoader = createLazyLoader(() =>
    import("./chunks/SparkSettingsModal.jsx").then((e) => e.SparkSettingsModal),
  ),
  commandPaletteLoader = createLazyLoader(() => import("./chunks/CommandPalette.jsx").then((e) => e.CommandPalette)),
  inviteCardLoader = createLazyLoader(() => import("./chunks/InviteCard.jsx").then((e) => e.InviteCard)),
  selectionPanelLoader = createLazyLoader(() => import("./chunks/SelectionPanel.jsx").then((e) => e.SelectionPanel)),
  aiAssistantPanelLoader = createLazyLoader(() =>
    import("./chunks/AiAssistantPanel.jsx").then((e) => e.AiAssistantPanel),
  );
function preloadChunksWhenIdle() {
  const e = [
    inviteCardLoader,
    selectionPanelLoader,
    calendarScreenLoader,
    calendarDialogLoader,
    homeScreenLoader,
    commandPaletteLoader,
    settingsModalLoader,
    aiAssistantPanelLoader,
    jobsScreenLoader,
    browserScreenLoader,
    agentsWorkspaceLoader,
  ];
  let t = 0,
    o = false;
  const r = () => {
    const s = e.shift();
    !s ||
      o ||
      (t = requestIdleCallback(
        () => {
          s.preload()
            .catch(() => {})
            .finally(r);
        },
        {
          timeout: 1e4,
        },
      ));
  };
  return (
    r(),
    () => {
      ((o = true), cancelIdleCallback(t));
    }
  );
}
function MountOnFirstOpen({ open, children }) {
  const [o, r] = React.useState(open);
  return (open && !o && r(true), o ? children : null);
}
const buttonVariants = cva(
  'pressable inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*="size-"])]:size-3.5 cursor-pointer',
  {
    variants: {
      variant: {
        default: "cc-puffy bg-primary text-primary-foreground hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground",
        outline:
          "border border-border bg-card text-foreground shadow-[0_1px_2px_hsl(var(--shadow-color)/0.06)] hover:bg-accent hover:text-accent-foreground",
        ghost: "text-muted-foreground hover:bg-accent/75 hover:text-foreground",
        destructive:
          "cc-puffy bg-destructive font-bold text-destructive-foreground [--puffy-glow:var(--destructive)] hover:bg-destructive/90",
      },
      size: {
        default: "h-8 px-3.5 py-1.5",
        sm: "h-7 px-3 text-xs",
        lg: "h-9 px-4.5 text-[13px]",
        icon: "size-7",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
function AppButton({ className, variant, size, asChild = false, ...s }) {
  const L = asChild ? SlotRoot : "button";
  return (
    <L
      data-slot="button"
      className={cn2(
        buttonVariants({
          variant,
          size,
          className,
        }),
      )}
      {...s}
    />
  );
}
const AppPopover = Popover,
  AppPopoverTrigger = PopoverTrigger,
  AppPopoverAnchor = PopoverAnchor;
function AppPopoverContent({ className, align = "center", sideOffset = 6, ...r }) {
  return (
    <PopoverPortal>
      <PopoverContent
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn2(
          "app-no-drag cc-pop z-[60] w-64 origin-(--radix-popover-content-transform-origin) rounded-2xl border border-border bg-popover p-2 text-popover-foreground spark-floating-shadow overscroll-contain focus-visible:outline-none",
          className,
        )}
        {...r}
      />
    </PopoverPortal>
  );
}
const USER_LOCALE = typeof navigator < "u" && navigator.languages?.length ? navigator.languages[0] : "en-US",
  timeFormatter = new Intl.DateTimeFormat(USER_LOCALE, {
    hour: "numeric",
    minute: "2-digit",
  }),
  monthDayFormatter = new Intl.DateTimeFormat(USER_LOCALE, {
    month: "short",
    day: "numeric",
  }),
  weekdayMonthDayFormatter = new Intl.DateTimeFormat(USER_LOCALE, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }),
  monthDayTimeFormatter = new Intl.DateTimeFormat(USER_LOCALE, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }),
  monthDayYearTimeFormatter = new Intl.DateTimeFormat(USER_LOCALE, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }),
  monthNameFormatter = new Intl.DateTimeFormat(USER_LOCALE, {
    month: "long",
  }),
  yearFormatter = new Intl.DateTimeFormat(USER_LOCALE, {
    year: "numeric",
  }),
  weekdayFormatter = new Intl.DateTimeFormat(USER_LOCALE, {
    weekday: "short",
  }),
  dayOfMonthFormatter = new Intl.DateTimeFormat(USER_LOCALE, {
    day: "numeric",
  }),
  numberFormatter = new Intl.NumberFormat(USER_LOCALE),
  decimalNumberFormatter = new Intl.NumberFormat(USER_LOCALE, {
    maximumFractionDigits: 1,
  });
function isSameDay(e, t) {
  return e.getFullYear() === t.getFullYear() && e.getMonth() === t.getMonth() && e.getDate() === t.getDate();
}
function isYesterday(e, t = new Date()) {
  const o = new Date(t.getFullYear(), t.getMonth(), t.getDate() - 1);
  return isSameDay(e, o);
}
function formatTimeOrDate(e) {
  const t = new Date(e);
  return isSameDay(t, new Date()) ? timeFormatter.format(t) : monthDayFormatter.format(t);
}
function formatMonthDayTime(e) {
  return monthDayTimeFormatter.format(new Date(e));
}
function formatWeekdayDate(e) {
  return weekdayMonthDayFormatter.format(e);
}
function formatEventDateRange(e, t) {
  const o = new Date(e),
    r = getEventEndDate({
      startAt: e,
      endAt: t,
    }),
    s = weekdayMonthDayFormatter.format(o);
  return isSameDay(o, r) ? s : `${s} – ${weekdayMonthDayFormatter.format(r)}`;
}
function formatTimeRange(e, t) {
  const o = new Date(e),
    r = new Date(t);
  return `${timeFormatter.format(o)} – ${timeFormatter.format(r)}`;
}
function formatTimeRangeAcrossDays(e, t) {
  const o = new Date(t);
  return isSameDay(new Date(e), new Date(o.getTime() - 1))
    ? formatTimeRange(e, t)
    : `${timeFormatter.format(new Date(e))} – ${weekdayFormatter.format(o)} ${timeFormatter.format(o)}`;
}
function formatTime(e) {
  return timeFormatter.format(new Date(e));
}
function formatMinutesAsTime(e) {
  return timeFormatter.format(new Date(2e3, 0, 1, 0, e));
}
function formatFullDateTime(e) {
  return monthDayYearTimeFormatter.format(e);
}
function formatMonthAndYear(e) {
  return {
    month: monthNameFormatter.format(e),
    year: yearFormatter.format(e),
  };
}
function formatWeekdayShort(e) {
  return weekdayFormatter.format(e);
}
function formatDayOfMonth(e) {
  return dayOfMonthFormatter.format(e);
}
function formatNumber(e) {
  return numberFormatter.format(e);
}
function formatCount(e, t, o = `${t}s`) {
  return `${formatNumber(e)} ${e === 1 ? t : o}`;
}
function formatFileSize(e) {
  return e >= 1e6
    ? `${decimalNumberFormatter.format(e / 1e6)} MB`
    : `${numberFormatter.format(Math.max(1, Math.round(e / 1e3)))} KB`;
}
function getVisibleUpdateState(e, t) {
  return e
    ? e.state === "ready" || e.state === "available"
      ? e.state
      : e.state === "downloading" && !t
        ? "downloading"
        : null
    : null;
}
function formatRelativeTime(e, t = new Date()) {
  const o = new Date(e),
    r = Math.floor((t.getTime() - o.getTime()) / 6e4);
  return r < 1
    ? "just now"
    : r < 60
      ? r === 1
        ? "a minute ago"
        : `${r} minutes ago`
      : isSameDay(o, t)
        ? `at ${formatTime(e)}`
        : isYesterday(o, t)
          ? `yesterday at ${formatTime(e)}`
          : `on ${formatTimeOrDate(e)}`;
}
function getDownloadProgress(e) {
  const { downloaded = 0, size } = e;
  if (!size) return null;
  const r = downloaded > 0 ? formatFileSize(downloaded) : "0 MB";
  return {
    fraction: Math.min(1, downloaded / size),
    text: `${r} of ${formatFileSize(size)}`,
  };
}
function describeUpdateStatus(e, t = new Date()) {
  if (e.unsupported === "dev")
    return {
      tone: "quiet",
      text: "Updates come to the installed app. This copy runs from the project folder.",
    };
  if (e.unsupported === "platform")
    return {
      tone: "quiet",
      text: "Updates aren’t made for this system.",
    };
  switch (e.state) {
    case "checking":
      return {
        tone: "busy",
        text: "Looking for a new version…",
      };
    case "downloading": {
      const o = getDownloadProgress(e);
      return {
        tone: "busy",
        text: o ? `Downloading ${e.version} · ${Math.round(o.fraction * 100)}%` : `Downloading ${e.version}…`,
      };
    }
    case "ready":
      return {
        tone: "ready",
        text: `Version ${e.version} is ready. It installs when you quit.`,
      };
    case "available": {
      if (e.unsupported === "move")
        return {
          tone: "news",
          text: `Version ${e.version} is out. Put Blackhole Email in Applications to have it update itself.`,
        };
      if (!e.error)
        return {
          tone: "news",
          text: `Version ${e.version} is out.`,
        };
      const o = getDownloadProgress(e);
      return !o || o.fraction <= 0 || o.fraction >= 1
        ? {
            tone: "problem",
            text: `Version ${e.version} is out, but downloading it failed: ${e.error}`,
          }
        : {
            tone: "problem",
            text: `Version ${e.version} is out. Its download stopped at ${Math.floor(o.fraction * 100)}%: ${e.error.replace(/\.$/, "")}. Try Again carries on from there.`,
          };
    }
    case "error":
      return {
        tone: "problem",
        text: e.error ?? "Looking for a new version failed.",
      };
    default:
      return e.checkedAt
        ? {
            tone: "ok",
            text: `Up to date · checked ${formatRelativeTime(e.checkedAt, t)}`,
          }
        : {
            tone: "quiet",
            text: "It looks for new versions 30 seconds after starting, then every 4 hours.",
          };
  }
}
let currentWindowState = null;
function setWindowState(e) {
  currentWindowState = e;
}
function getWindowState() {
  if (!currentWindowState) throw new Error("The window’s state was asked for before it was made.");
  return currentWindowState;
}
const SLOW_BUSY_THRESHOLD_MS = 100,
  surfaceLabels = {
    home: "Home",
    mail: "Mail",
    calendar: "Calendar",
    agents: "AI Agents",
    browser: "Browser",
    jobs: "Job Application",
  };
let lastActivity = null;
function markActivity(e) {
  lastActivity = {
    what: e,
    at: performance.now(),
  };
}
function describeSlowWindow(e, t) {
  if (t < SLOW_BUSY_THRESHOLD_MS) return null;
  const o = lastActivity && lastActivity.at >= e && lastActivity.at <= e + t ? `, ${lastActivity.what}` : "";
  return `[slow] the window was busy for ${Math.round(t).toLocaleString("en-US")} ms${o}`;
}
function installLongTaskLogger(e) {
  if (!PerformanceObserver.supportedEntryTypes.includes("longtask")) return;
  const t = (r, s) =>
      window.addEventListener(r, (l) => markActivity(s(l)), {
        capture: true,
        passive: true,
      }),
    o = (r) => `${r.target instanceof Element && r.target.closest('[role="dialog"]') ? "in a dialog " : ""}on ${e()}`;
  (t("pointerdown", (r) => `after a click ${o(r)}`),
    t("click", (r) => `after a click ${o(r)}`),
    t("keydown", (r) => `after a key press ${o(r)}`),
    t("wheel", () => "while scrolling"),
    new PerformanceObserver((r) => {
      for (const s of r.getEntries()) {
        const l = describeSlowWindow(s.startTime, s.duration);
        l && console.warn(l);
      }
    }).observe({
      type: "longtask",
      buffered: true,
    }));
}
const pendingEventOverrides = new Map();
function setPendingEventOverride(e) {
  pendingEventOverrides.set(e.eventId, e);
}
function clearPendingEventOverride(e) {
  pendingEventOverrides.get(e.eventId) === e && pendingEventOverrides.delete(e.eventId);
}
function mergePendingEventOverrides(e) {
  return pendingEventOverrides.size
    ? [...e.filter((t) => !pendingEventOverrides.has(t.eventId)), ...pendingEventOverrides.values()]
    : e;
}
function upsertEventById(e, t) {
  return [...e.filter((o) => o.eventId !== t.eventId), t];
}
const pendingThreadPatches = new Map();
let threadPatchCounter = 0;
function removeThreadPatch(e, t) {
  for (const o of e) {
    const r = pendingThreadPatches.get(o);
    (r?.delete(t), r?.size === 0 && pendingThreadPatches.delete(o));
  }
}
function getMergedThreadPatch(e) {
  const t = pendingThreadPatches.get(e);
  return t ? Object.assign({}, ...t.values()) : null;
}
async function applyOptimisticThreadState(
  e,
  t,
  o,
  r = () =>
    e.length === 1 ? centralControlApi.updateThreadState(e[0], t) : centralControlApi.updateThreadsState(e, t),
) {
  const s = ++threadPatchCounter;
  for (const l of e) {
    const c = pendingThreadPatches.get(l) ?? new Map();
    (c.set(s, t), pendingThreadPatches.set(l, c));
  }
  try {
    return (await r(), true);
  } catch (l) {
    return (
      removeThreadPatch(e, s),
      (await restoreStoredThreadFields(e, Object.keys(t))) || o?.(),
      reapplyPendingThreadPatches(e),
      getWindowState().getState().showUndoBanner(getIpcErrorMessage(l, "Couldn’t save that change")),
      false
    );
  } finally {
    removeThreadPatch(e, s);
  }
}
async function restoreStoredThreadFields(e, t) {
  let o;
  try {
    o = await centralControlApi.storedThreadFields([...e], t);
  } catch {
    return false;
  }
  return (
    getWindowState().setState((r) => {
      const s = r.threads.map((l) => {
        const c = o[l.id];
        return c
          ? {
              ...l,
              ...Object.fromEntries(t.map((f) => [f, c[f] ?? undefined])),
            }
          : l;
      });
      return {
        threads: s,
        accounts: syncAccountUnreadCounts(r.accounts, s),
      };
    }),
    true
  );
}
function reapplyPendingThreadPatches(e) {
  const t = e.flatMap((r) => {
    const s = getMergedThreadPatch(r);
    return s ? [[r, s]] : [];
  });
  if (!t.length) return;
  const o = new Map(t);
  getWindowState().setState((r) => {
    const s = r.threads.map((l) => {
      const c = o.get(l.id);
      return c
        ? {
            ...l,
            ...c,
          }
        : l;
    });
    return {
      threads: s,
      accounts: syncAccountUnreadCounts(r.accounts, s),
    };
  });
}
function applyPendingThreadPatches(e, t) {
  if (!t.some((s) => pendingThreadPatches.has(s.id))) return e;
  let o = false;
  const r = e.map((s) => {
    const l = getMergedThreadPatch(s.id);
    return !l || Object.keys(l).every((c) => Object.is(s[c], l[c]))
      ? s
      : ((o = true),
        {
          ...s,
          ...l,
        });
  });
  return o ? r : e;
}
function mergeThreadPatches(e) {
  getWindowState().setState((t) => {
    const o = t.threads.map((r) => {
      const s = e.get(r.id);
      return s
        ? {
            ...r,
            ...s,
          }
        : r;
    });
    return {
      threads: o,
      accounts: syncAccountUnreadCounts(t.accounts, o),
    };
  });
}
const shortcutDefinitions = {
    goHome: {
      label: "Home",
      section: "go",
      keys: ["Ctrl Shift H"],
    },
    goInbox: {
      label: "All Inboxes",
      section: "go",
      keys: ["Ctrl Shift 1"],
      hint: "Every account’s Inbox",
    },
    goMail: {
      label: "Mail",
      section: "go",
      keys: ["1"],
      hint: "As you left it",
    },
    goCalendar: {
      label: "Calendar",
      section: "go",
      keys: ["Ctrl Shift 2", "2"],
    },
    goAgents: {
      label: "AI Agents",
      section: "go",
      keys: ["Ctrl Shift 3", "3"],
    },
    goBrowser: {
      label: "Browser",
      section: "go",
      keys: ["Ctrl Shift 4", "4"],
      fullOnly: true,
    },
    goJobs: {
      label: "Job Application",
      section: "go",
      keys: ["Ctrl Shift 5", "5"],
      fullOnly: true,
    },
    goPins: {
      label: "Pins",
      section: "go",
      keys: ["Ctrl Shift P"],
    },
    goDrafts: {
      label: "Drafts",
      section: "go",
      keys: ["Ctrl Shift D"],
    },
    goSent: {
      label: "Sent",
      section: "go",
      keys: ["Ctrl Shift S"],
    },
    goTrash: {
      label: "Trash",
      section: "go",
      keys: ["Ctrl Shift T"],
    },
    goSpam: {
      label: "Spam",
      section: "go",
      keys: ["Ctrl Shift J"],
    },
    commandMenu: {
      label: "Command Menu",
      section: "app",
      keys: ["Ctrl K"],
    },
    settings: {
      label: "Settings",
      section: "app",
      keys: ["Ctrl ,"],
    },
    sidebar: {
      label: "Expand / Collapse Sidebar",
      section: "app",
      keys: ["Ctrl \\"],
    },
    zoomIn: {
      label: "Larger Text",
      section: "app",
      keys: ["Ctrl =", "Ctrl Plus"],
    },
    zoomOut: {
      label: "Smaller Text",
      section: "app",
      keys: ["Ctrl -"],
    },
    zoomReset: {
      label: "Reset Text Size",
      section: "app",
      keys: ["Ctrl 0"],
    },
    compose: {
      label: "Compose New Email",
      section: "app",
      keys: ["C"],
    },
    search: {
      label: "Search Mail",
      section: "mail",
      keys: ["/"],
    },
    nextThread: {
      label: "Next Conversation",
      section: "mail",
      keys: ["J"],
    },
    previousThread: {
      label: "Previous Conversation",
      section: "mail",
      keys: ["K"],
    },
    markDone: {
      label: "Mark Done (Archive)",
      section: "mail",
      keys: ["E"],
    },
    pin: {
      label: "Pin / Unpin",
      section: "mail",
      keys: ["P"],
    },
    snooze: {
      label: "Snooze Until Tomorrow",
      section: "mail",
      keys: ["B"],
    },
    setAside: {
      label: "Set Aside",
      section: "mail",
      keys: ["A"],
    },
    toggleRead: {
      label: "Toggle Read / Unread",
      section: "mail",
      keys: ["U"],
    },
    trash: {
      label: "Move to Trash",
      section: "mail",
      keys: ["#", "Delete"],
    },
    spam: {
      label: "Spam or Not Spam",
      section: "mail",
      keys: ["!"],
    },
    select: {
      label: "Select Conversation",
      section: "mail",
      keys: ["X"],
    },
    copyEvent: {
      label: "Copy Event Pointed At",
      section: "calendar",
      keys: ["Ctrl C"],
    },
    pasteEvent: {
      label: "Paste Event at Time Pointed At",
      section: "calendar",
      keys: ["Ctrl V"],
    },
    duplicateEvent: {
      label: "Duplicate Event",
      section: "calendar",
      keys: ["Ctrl D"],
    },
    send: {
      label: "Send",
      section: "writing",
      keys: ["Ctrl Enter"],
      hint: "An email, or an answer in Conversations",
    },
  },
  shortcutIds = Object.keys(shortcutDefinitions),
  MAX_SHORTCUT_BINDINGS = 2;
function getShortcutDefinition(e) {
  return shortcutDefinitions[e];
}
function getLiteShortcutIds(e) {
  return shortcutIds.filter((t) => !("fullOnly" in shortcutDefinitions[t]));
}
function getDefaultShortcutKeys(e) {
  return shortcutDefinitions[e].keys;
}
function getShortcutKeys(e, t) {
  return t?.[e] ?? shortcutDefinitions[e].keys;
}
function areKeyListsEqual(e, t) {
  return e.length === t.length && e.every((o, r) => o === t[r]);
}
function pruneDefaultShortcutOverrides(e, t) {
  const o = {
    ...e,
  };
  for (const r of shortcutIds) {
    if (!(r in t)) continue;
    const s = t[r];
    !s || areKeyListsEqual(s, shortcutDefinitions[r].keys) ? delete o[r] : (o[r] = s);
  }
  return o;
}
const keyNameAliases = {
    enter: "Enter",
    return: "Enter",
    delete: "Delete",
    del: "Delete",
    backspace: "Backspace",
    space: "Space",
    tab: "Tab",
    escape: "Escape",
    esc: "Escape",
    insert: "Insert",
    home: "Home",
    end: "End",
    pageup: "PageUp",
    pagedown: "PageDown",
    up: "Up",
    arrowup: "Up",
    down: "Down",
    arrowdown: "Down",
    left: "Left",
    arrowleft: "Left",
    right: "Right",
    arrowright: "Right",
    plus: "Plus",
  },
  FUNCTION_KEY_PATTERN = /^F([1-9]|1\d|2[0-4])$/i;
function normalizeKeyName(e) {
  const t = keyNameAliases[e.toLowerCase()];
  return (
    t ||
    (FUNCTION_KEY_PATTERN.test(e)
      ? e.toUpperCase()
      : [...e].length !== 1 || /[\s\p{C}]/u.test(e)
        ? null
        : e === "+"
          ? "Plus"
          : new RegExp("\\p{L}", "u").test(e)
            ? e.toUpperCase()
            : e)
  );
}
function shouldIncludeShift(e, t) {
  return /^\d$/.test(e) ? t : e === "Plus" ? false : e.length > 1 || new RegExp("\\p{L}", "u").test(e);
}
function buildShortcutCombo(e, t, o, r) {
  const s = o && shouldIncludeShift(r, e || t);
  return [e ? "Ctrl" : "", t ? "Alt" : "", s ? "Shift" : "", r].filter(Boolean).join(" ");
}
function hasCtrlOrAltModifier(e) {
  return e
    .split(" ")
    .slice(0, -1)
    .some((o) => o === "Ctrl" || o === "Alt");
}
const modifierKeyNames = new Set([
  "Control",
  "Shift",
  "Alt",
  "Meta",
  "AltGraph",
  "OS",
  "Hyper",
  "Super",
  "CapsLock",
  "NumLock",
  "ScrollLock",
  "Fn",
  "FnLock",
]);
function getShortcutFromKeyboardEvent(e, t) {
  if (e.isComposing || modifierKeyNames.has(e.key)) return null;
  const o = e.ctrlKey || e.metaKey,
    r = e.altKey,
    s = resolveKeyboardEventKey(e, o || r, t);
  return s && buildShortcutCombo(o, r, e.shiftKey, s);
}
function resolveKeyboardEventKey(e, t, o) {
  const r = /^Digit(\d)$/.exec(e.code);
  if (t && r) return r[1];
  const s = /^Key([A-Z])$/.exec(e.code);
  return t && s && !/^[a-z]$/i.test(e.key)
    ? s[1]
    : o && e.key === "Backspace"
      ? "Delete"
      : e.key === " "
        ? "Space"
        : e.key === "Dead" || e.key === "Unidentified" || e.key === "Process"
          ? null
          : normalizeKeyName(e.key);
}
const shortcutSectionScopes = {
  go: "app",
  app: "app",
  mail: "mail",
  calendar: "calendar",
  writing: "writing",
};
function areScopesOverlapping(e, t) {
  return e === t || e === "app" || t === "app";
}
function findConflictingShortcuts(e, t, o, r = shortcutIds) {
  const s = shortcutSectionScopes[shortcutDefinitions[e].section];
  return r.filter(
    (l) =>
      l !== e &&
      areScopesOverlapping(s, shortcutSectionScopes[shortcutDefinitions[l].section]) &&
      getShortcutKeys(l, o).includes(t),
  );
}
const reservedTextEditingCombos = new Set(["Ctrl A", "Ctrl C", "Ctrl V", "Ctrl X", "Ctrl Z", "Ctrl Y", "Ctrl Shift Z"]),
  reservedSystemCombos = new Set(["Ctrl Q", "Ctrl W", "Ctrl H", "Ctrl M"]);
function getReservedShortcutReason(e, t, o) {
  const r = shortcutDefinitions[e].section;
  return t === "Escape"
    ? "escape"
    : t === "Tab" || t === "Shift Tab"
      ? "tab"
      : t === "Enter" || t === "Space"
        ? "press"
        : t === "Up" || t === "Down"
          ? "arrows"
          : r !== "calendar" && reservedTextEditingCombos.has(t)
            ? "text"
            : r === "writing" && !hasCtrlOrAltModifier(t)
              ? "typing"
              : (o ? reservedSystemCombos.has(t) : t === "Alt F4")
                ? "system"
                : null;
}
const keyDisplayLabels = {
    Up: "↑",
    Down: "↓",
    Left: "←",
    Right: "→",
    Plus: "+",
    Escape: "Esc",
    PageUp: "Page Up",
    PageDown: "Page Down",
  },
  macKeySymbols = {
    Enter: "↩",
    Delete: "⌫",
    Backspace: "⌫",
    Escape: "⎋",
    Tab: "⇥",
  },
  macModifierSymbols = [
    ["Alt", "⌥"],
    ["Shift", "⇧"],
    ["Ctrl", "⌘"],
  ];
function formatShortcutParts(e, t) {
  const o = e.split(" "),
    r = o.at(-1) ?? "",
    s = o.slice(0, -1),
    l = (t ? macKeySymbols[r] : undefined) ?? keyDisplayLabels[r] ?? r;
  return t ? [...macModifierSymbols.filter(([c]) => s.includes(c)).map(([, c]) => c), l] : [...s, l];
}
function formatShortcutCompact(e, t) {
  return formatShortcutParts(e, t).join(t ? "" : " ");
}
function formatShortcutLabel(e, t) {
  return formatShortcutParts(e, t).join(t ? "" : " + ");
}
function getAccountConnectedMessage(e, t, o) {
  return t.some(isMailCapableAccount)
    ? `Connected ${e}`
    : t.some((s) => !isMailCapableAccount(s)) && !o.some((s) => !isMailCapableAccount(s))
      ? `Connected ${e} as your main account. Sample accounts were removed.`
      : `Connected ${e} as your main account.`;
}
const profileSavesInFlight = new Set();
async function saveProfileTailorSettings(e, t, o) {
  const { profiles, showUndoBanner } = getWindowState().getState(),
    l = profiles.find((h) => h.id === e);
  if (!l) return false;
  const c = (h) =>
      getWindowState().setState((p) => ({
        profiles: p.profiles.map((y) => (y.id === e ? h : y)),
      })),
    f = t.mailboxTailorApply ?? l.mailboxTailorApply;
  c({
    ...l,
    tailorApply: t.tailorApply ?? l.tailorApply,
    mailboxTailorApply: f && Object.keys(f).length > 0 ? f : undefined,
    exportFolder: t.exportFolder === undefined ? l.exportFolder : t.exportFolder || undefined,
  });
  try {
    return (
      c(
        await centralControlApi.saveProfile({
          id: l.id,
          name: l.name,
          address: l.address,
          accountIds: l.accountIds,
          ...t,
        }),
      ),
      true
    );
  } catch (h) {
    return (c(l), showUndoBanner(getIpcErrorMessage(h, o)), false);
  }
}
const notificationSettingLabels = {
  notifications: "Notifications",
  codeNotifications: "Sign-in code and link notifications",
  mailNotifications: "New mail notifications",
  reminderNotifications: "Reminder and meeting notifications",
};
let pendingSettingsUpdateCount = 0,
  settingsBeforeUpdate = null,
  latestSettingsResult = null,
  settingsUpdateSequence = 0;
async function updateAppSettings(e) {
  const { aiApiKey, aiApiKeyFor, googleMapsApiKey, ...s } = e;
  pendingSettingsUpdateCount === 0 &&
    ((settingsBeforeUpdate = getWindowState().getState().settings), (latestSettingsResult = null));
  const l = ++settingsUpdateSequence;
  (getWindowState().setState((c) => ({
    settings: {
      ...c.settings,
      ...s,
    },
  })),
    pendingSettingsUpdateCount++);
  try {
    const c = await centralControlApi.updateSettings(e);
    (!latestSettingsResult || l > latestSettingsResult.order) &&
      (latestSettingsResult = {
        order: l,
        settings: c,
      });
  } finally {
    if ((pendingSettingsUpdateCount--, pendingSettingsUpdateCount === 0)) {
      const c = latestSettingsResult?.settings ?? settingsBeforeUpdate;
      ((settingsBeforeUpdate = null),
        (latestSettingsResult = null),
        c &&
          getWindowState().setState({
            settings: c,
          }));
    }
  }
}
const createAccountsSlice = (e, t) => ({
  weatherRefreshing: false,
  aiSortAskAccountId: null,
  syncProgress: {},
  applySyncProgress: (o) =>
    e((r) => ({
      syncProgress: {
        ...r.syncProgress,
        [o.accountId]: o,
      },
    })),
  loadSyncProgress: async () => {
    const o = await centralControlApi.getSyncProgress();
    e((r) => ({
      syncProgress: {
        ...Object.fromEntries(o.map((s) => [s.accountId, s])),
        ...r.syncProgress,
      },
    }));
  },
  syncCalendars: async (o = null) => {
    try {
      await centralControlApi.syncCalendar(o);
    } catch (r) {
      t().showUndoBanner(getIpcErrorMessage(r, "Couldn’t sync the calendar"));
    }
  },
  connectImap: async (o) => {
    const r = t().accounts,
      s = await centralControlApi.connectImapAccount(o);
    (await t().bootstrap(),
      t().showUndoBanner(getAccountConnectedMessage(s.email, r, t().accounts)),
      r.some((l) => l.id === s.id) ||
        e({
          aiSortAskAccountId: s.id,
        }));
  },
  connectOAuth: async (o) => {
    const r = t().accounts,
      s = await centralControlApi.connectOAuthAccount(o);
    (await t().bootstrap(),
      t().showUndoBanner(getAccountConnectedMessage(s.email, r, t().accounts)),
      r.some((l) => l.id === s.id) ||
        e({
          aiSortAskAccountId: s.id,
        }));
  },
  answerAiSortRange: async (o) => {
    const r = t().accounts.find((s) => s.id === t().aiSortAskAccountId);
    if (
      (e({
        aiSortAskAccountId: null,
      }),
      !(!r || o === null))
    ) {
      if (o > 0) {
        const s = new Date(Date.now() - o * 864e5).toISOString();
        (e((l) => ({
          accounts: l.accounts.map((c) =>
            c.id === r.id
              ? {
                  ...c,
                  aiSortFrom: s,
                }
              : c,
          ),
        })),
          await centralControlApi.updateAccount(r.id, {
            aiSortFrom: s,
          }));
      }
      t().showUndoBanner(
        o > 0 ? `AI sorts mail in ${r.email} from the last ${o} days` : `AI sorts new mail in ${r.email} from now on`,
      );
    }
  },
  setMainAccount: async (o) => {
    let r;
    try {
      r = await centralControlApi.setMainAccount(o);
    } catch (l) {
      t().showUndoBanner(getIpcErrorMessage(l, "Couldn’t change the main account"));
      return;
    }
    e({
      settings: r,
    });
    const s = t().accounts.find((l) => l.id === o);
    s && t().showUndoBanner(`${s.email} is now your main account`);
  },
  signOutAllAccounts: async () => {
    (await t().bootstrap(await centralControlApi.signOutAllAccounts()),
      e({
        settingsOpen: false,
      }),
      t().showUndoBanner("Signed out of all accounts"));
  },
  updateAccountSettings: async (o, r) => {
    const s = t().accounts.find((l) => l.id === o);
    e((l) => ({
      accounts: l.accounts.map((c) =>
        c.id === o
          ? {
              ...c,
              ...r,
            }
          : c,
      ),
    }));
    try {
      await centralControlApi.updateAccount(o, r);
    } catch (l) {
      if (s) {
        const c = Object.fromEntries(Object.keys(r).map((f) => [f, s[f]]));
        e((f) => ({
          accounts: f.accounts.map((h) =>
            h.id === o
              ? {
                  ...h,
                  ...c,
                }
              : h,
          ),
        }));
      }
      t().showUndoBanner(getIpcErrorMessage(l, "Couldn’t save the account settings"));
      return;
    }
    t().showUndoBanner("Saved account settings");
  },
  removeAccountById: async (o) => {
    const r = t().accounts.find((s) => s.id === o);
    try {
      await centralControlApi.removeAccount(o);
    } catch (s) {
      t().showUndoBanner(getIpcErrorMessage(s, `Couldn’t remove ${r?.email ?? "the account"}`));
      return;
    }
    (await t().bootstrap(),
      r &&
        isMailCapableAccount(r) &&
        !t().accounts.some(isMailCapableAccount) &&
        e({
          settingsOpen: false,
        }),
      r && t().showUndoBanner(`Removed ${r.email}`));
  },
  moveAccount: async (o, r) => {
    const s = t().accounts.map((v) => v.id),
      l = moveItemToIndex(s, o, r);
    if (l === s) return;
    const c = t().accounts.find((v) => v.id === o)?.email ?? "the mailbox",
      f = (v) =>
        e((b) => ({
          accounts: reorderAccountsByIds(b.accounts, v),
        }));
    f(l);
    try {
      await centralControlApi.reorderAccounts(l);
    } catch (v) {
      (f(s), t().showUndoBanner(getIpcErrorMessage(v, `Couldn’t move ${c}`)));
      return;
    }
    f(l);
    const h = s.indexOf(o),
      p = l.indexOf(o),
      y = p === 0 ? "to the top" : p === l.length - 1 ? "to the bottom" : p < h ? "up" : "down";
    t().showUndoBanner(`Moved ${c} ${y}`, () => {
      t().moveAccount(o, h);
    });
  },
  clearDemoData: async () => {
    (await t().bootstrap(await centralControlApi.clearDemoAccounts()), t().showUndoBanner("Removed demo accounts"));
  },
  saveCandidateProfile: async (o) => {
    const r = await centralControlApi.saveProfile(o);
    return (
      e((s) => ({
        profiles: s.profiles.some((c) => c.id === r.id)
          ? s.profiles.map((c) => (c.id === r.id ? r : c))
          : [...s.profiles, r],
      })),
      t().showUndoBanner(`Saved profile “${r.name}”`),
      r
    );
  },
  setProfileColor: async (o, r) => {
    const s = t().profiles.find((c) => c.id === o);
    if (!s || s.avatarHex === r) return;
    const l = (c) =>
      e((f) => ({
        profiles: f.profiles.map((h) =>
          h.id === o
            ? {
                ...h,
                avatarHex: c,
              }
            : h,
        ),
      }));
    l(r);
    try {
      const c = await centralControlApi.saveProfile({
        id: s.id,
        name: s.name,
        avatarHex: r,
        address: s.address,
        accountIds: s.accountIds,
      });
      e((f) => ({
        profiles: f.profiles.map((h) => (h.id === c.id ? c : h)),
      }));
    } catch (c) {
      (l(s.avatarHex), t().showUndoBanner(getIpcErrorMessage(c, `Couldn’t change ${s.name}’s color`)));
    }
  },
  setResumeStyle: async (o, r) => {
    const s = o ? t().profiles.find((h) => h.id === o) : undefined;
    if (o && !s) return false;
    const l = resolveResumeStyleSettings(s, t().settings),
      c = {
        ...l,
        ...r,
      };
    if (c.style === l.style && c.random === l.random) return true;
    const f = s ? `${s.name}’s resumes` : "Resumes";
    try {
      if (s) {
        const h = (p) =>
          e((y) => ({
            profiles: y.profiles.map((v) => (v.id === s.id ? p : v)),
          }));
        h({
          ...s,
          resumeStyle: c.style,
          resumeStyleRandom: c.random,
        });
        try {
          h(
            await centralControlApi.saveProfile({
              id: s.id,
              name: s.name,
              address: s.address,
              accountIds: s.accountIds,
              resumeStyle: c.style,
              resumeStyleRandom: c.random,
            }),
          );
        } catch (p) {
          throw (h(s), p);
        }
      } else
        await updateAppSettings({
          resumeStyle: c.style,
          resumeStyleRandom: c.random,
        });
    } catch (h) {
      return (
        t().showUndoBanner(
          getIpcErrorMessage(h, `Couldn’t change how ${s ? `${s.name}’s resumes` : "resumes"} are styled`),
        ),
        false
      );
    }
    return (
      t().showUndoBanner(
        c.random ? `${f} get a random style for each job` : `${f} are made in ${getResumeTemplate(c.style).name} now`,
        () => {
          t().setResumeStyle(o, l);
        },
      ),
      true
    );
  },
  setTailorApply: async (o, r) => {
    const s = t().profiles.find((p) => p.id === o);
    if (!s || isResumeTailoringEnabled(s) === r) return;
    const c =
        r && !isResumeTailoringEnabledForAnyMailbox(s)
          ? findProfileWithSameExportFolder(t().profiles, o, s.exportFolder)
          : undefined,
      f = (p) => `Couldn’t turn Tailor Apply ${p ? "on" : "off"} for ${s.name}`;
    if (
      await saveProfileTailorSettings(
        o,
        c
          ? {
              tailorApply: r,
              exportFolder: "",
            }
          : {
              tailorApply: r,
            },
        f(r),
      )
    ) {
      if (c) {
        t().showUndoBanner(
          `Tailor Apply is on for ${s.name}. Its export folder is ${c.name}’s, so it’s cleared`,
          () => {
            saveProfileTailorSettings(
              o,
              {
                tailorApply: false,
                exportFolder: s.exportFolder ?? "",
              },
              f(false),
            );
          },
        );
        return;
      }
      t().showUndoBanner(
        r
          ? `Tailor Apply is on for ${s.name}`
          : `Tailor Apply is off for ${s.name}, its settings kept for when it’s back on`,
        () => {
          t().setTailorApply(o, !r);
        },
      );
    }
  },
  setMailboxTailorApply: async (o, r, s, l = false) => {
    const c = t().profiles.find((C) => C.id === o);
    if (!c) return;
    const { [r]: f, ...h } = c.mailboxTailorApply ?? {};
    if ((f ?? null) === s) return;
    const p =
        s === null
          ? h
          : {
              ...h,
              [r]: s,
            },
      y = {
        ...c,
        mailboxTailorApply: p,
      },
      v =
        !isResumeTailoringEnabledForAnyMailbox(c) && isResumeTailoringEnabledForAnyMailbox(y)
          ? findProfileWithSameExportFolder(t().profiles, o, c.exportFolder)
          : undefined,
      b = t().accounts.find((C) => C.id === r)?.email ?? "this email",
      w = isResumeTailoringEnabled(y, r) ? "on" : "off";
    if (
      await saveProfileTailorSettings(
        o,
        v
          ? {
              mailboxTailorApply: p,
              exportFolder: "",
            }
          : {
              mailboxTailorApply: p,
            },
        `Couldn’t turn Tailor Apply ${w} for ${b}`,
      )
    ) {
      if (v) {
        const C = {
          mailboxTailorApply: c.mailboxTailorApply ?? {},
          exportFolder: c.exportFolder ?? "",
        };
        t().showUndoBanner(
          `Tailor Apply is on for ${b}. ${c.name}’s export folder is ${v.name}’s, so it’s cleared`,
          () => {
            saveProfileTailorSettings(o, C, `Couldn’t turn Tailor Apply off for ${b}`);
          },
        );
        return;
      }
      l ||
        t().showUndoBanner(`Tailor Apply is ${w} for ${b}`, () => {
          t().setMailboxTailorApply(o, r, f ?? null);
        });
    }
  },
  saveTailorSetting: async (o, r) => {
    const s = t().profiles.find((c) => c.id === o);
    if (!s) throw new Error("That profile is no longer here.");
    const l = await centralControlApi.saveProfile({
      id: s.id,
      name: s.name,
      address: s.address,
      accountIds: s.accountIds,
      ...r,
    });
    e((c) => ({
      profiles: c.profiles.map((f) => (f.id === l.id ? l : f)),
    }));
  },
  deleteCandidateProfile: async (o) => {
    const r = t().profiles.find((c) => c.id === o);
    if (!r) return;
    const s = t().profiles.indexOf(r);
    e((c) => ({
      profiles: c.profiles.filter((f) => f.id !== o),
    }));
    try {
      await centralControlApi.deleteProfile(o);
    } catch (c) {
      (e((f) => ({
        profiles: f.profiles.some((h) => h.id === o)
          ? f.profiles
          : f.profiles.toSpliced(Math.min(s, f.profiles.length), 0, r),
      })),
        t().showUndoBanner(getIpcErrorMessage(c, `Couldn’t delete “${r.name}”`)));
      return;
    }
    t().showUndoBanner(`Deleted profile “${r.name}”`, () => {
      t().saveCandidateProfile({
        id: r.id,
        name: r.name,
        avatarHex: r.avatarHex,
        address: r.address,
        accountIds: r.accountIds,
        tailorApply: isResumeTailoringEnabled(r),
        mailboxTailorApply: r.mailboxTailorApply ?? {},
        exportFolder: r.exportFolder ?? "",
        resumePrompt: r.resumePrompt ?? "",
        chatgptProject: r.chatgptProject ?? "",
        resumeStyle: r.resumeStyle,
        resumeStyleRandom: r.resumeStyleRandom,
      });
    });
  },
  confirmProfileAddress: (o) => centralControlApi.confirmProfileAddress(o),
  refreshProfileWeather: async (o, r = false) => {
    e({
      weatherRefreshing: true,
    });
    try {
      const s = await centralControlApi.refreshProfileWeather(o, r);
      e({
        profiles: s,
        weatherRefreshing: false,
      });
    } catch {
      e({
        weatherRefreshing: false,
      });
    }
  },
  saveEmailTemplate: async (o) => {
    const r = await centralControlApi.saveTemplate(o);
    (e((s) => ({
      templates: s.templates.some((c) => c.id === r.id)
        ? s.templates.map((c) => (c.id === r.id ? r : c))
        : [r, ...s.templates],
    })),
      t().showUndoBanner(`Saved template “${r.name}”`));
  },
  deleteEmailTemplate: async (o) => {
    const r = t().templates;
    e((s) => ({
      templates: s.templates.filter((l) => l.id !== o),
    }));
    try {
      await centralControlApi.deleteTemplate(o);
    } catch (s) {
      (e({
        templates: r,
      }),
        t().showUndoBanner(getIpcErrorMessage(s, "Couldn’t delete the template")));
      return;
    }
    t().showUndoBanner("Deleted template");
  },
  toggleRule: async (o) => {
    const r = t().rules.find((c) => c.id === o);
    if (!r) return;
    const s = !r.enabled,
      l = (c) =>
        e((f) => ({
          rules: f.rules.map((h) =>
            h.id === o
              ? {
                  ...h,
                  enabled: c,
                }
              : h,
          ),
        }));
    l(s);
    try {
      await centralControlApi.toggleRule(o, s);
    } catch (c) {
      (l(r.enabled), t().showUndoBanner(getIpcErrorMessage(c, `Couldn’t ${s ? "turn on" : "pause"} “${r.name}”`)));
      return;
    }
    t().showUndoBanner(s ? `Enabled “${r.name}”` : `Paused “${r.name}”`);
  },
  createNewRule: async (o) => {
    const r = await centralControlApi.createRule(o);
    (e((s) => ({
      rules: [r, ...s.rules],
    })),
      t().showUndoBanner(`Created rule “${r.name}”`));
  },
  updateRuleById: async (o, r) => {
    const s = t().rules.find((h) => h.id === o),
      l = await centralControlApi.updateRule(o, r);
    if (!l) return;
    const c = s?.name,
      f = c !== undefined && c !== l.name;
    (e((h) => ({
      rules: h.rules.map((p) => (p.id === o ? l : p)),
      threads: f
        ? h.threads.map((p) =>
            p.labels?.includes(c)
              ? {
                  ...p,
                  labels: [...new Set(p.labels.map((y) => (y === c ? l.name : y)))],
                }
              : p,
          )
        : h.threads,
    })),
      t().showUndoBanner(`Saved “${l.name}”`));
  },
  deleteRuleById: async (o) => {
    const r = t().rules;
    e((s) => ({
      rules: s.rules.filter((l) => l.id !== o),
    }));
    try {
      await centralControlApi.deleteRule(o);
    } catch (s) {
      (e({
        rules: r,
      }),
        t().showUndoBanner(getIpcErrorMessage(s, "Couldn’t delete the rule")));
      return;
    }
    t().showUndoBanner("Deleted rule");
  },
  setAiSorting: async (o) => {
    (e((r) => ({
      aiTriage: r.aiTriage
        ? {
            ...r.aiTriage,
            enabled: o,
          }
        : r.aiTriage,
    })),
      await updateAppSettings({
        aiSorting: o,
      }),
      t().showUndoBanner(o ? "AI sorting is on" : "AI sorting is paused"));
  },
  setNotificationSwitch: async (o, r) => {
    (await updateAppSettings({
      [o]: r,
    }),
      t().showUndoBanner(`${notificationSettingLabels[o]} are ${r ? "on" : "off"}`));
  },
  setNotificationMailboxes: (o, r) =>
    updateAppSettings({
      [o]: r === "all" ? [] : r,
    }),
  setNotificationKinds: (o) =>
    updateAppSettings({
      codeNotificationKinds: o,
    }),
  setCalendarTimeZone: (o) => {
    const { calendarTimeZone, calendarOtherZones } = t().settings,
      l = calendarOtherZones.findIndex((c) => resolveTimeZone(c) === resolveTimeZone(o));
    return updateAppSettings(
      l === -1
        ? {
            calendarTimeZone: o,
          }
        : {
            calendarTimeZone: calendarOtherZones[l],
            calendarOtherZones: calendarOtherZones.map((c, f) => (f === l ? calendarTimeZone : c)),
          },
    );
  },
  setCalendarMultiZone: (o) =>
    updateAppSettings({
      calendarMultiZone: o,
    }),
  setCalendarShowAvailability: (o) =>
    updateAppSettings({
      calendarShowAvailability: o,
    }),
  setCalendarColorLevel: (o) =>
    updateAppSettings({
      calendarColorLevel: o,
    }),
  addCalendarZone: (o) => {
    const { calendarTimeZone, calendarOtherZones } = t().settings,
      c =
        ![
          normalizeOtherTimeZone(calendarTimeZone) ?? getLocalTimeZone(),
          ...calendarOtherZones.map(resolveTimeZone),
        ].includes(resolveTimeZone(o)) && calendarOtherZones.length < MAX_CALENDAR_TIME_ZONES - 1;
    return updateAppSettings({
      calendarMultiZone: true,
      ...(c
        ? {
            calendarOtherZones: [...calendarOtherZones, o],
          }
        : {}),
    });
  },
  removeCalendarZone: (o) =>
    updateAppSettings({
      calendarOtherZones: t().settings.calendarOtherZones.filter((r) => resolveTimeZone(r) !== resolveTimeZone(o)),
    }),
  setHolidayCountries: (o) =>
    updateAppSettings({
      holidayCountries: normalizeHolidayCountryCodes(o),
    }),
  setHolidayKinds: (o) =>
    updateAppSettings({
      holidayKinds: normalizeHolidayKinds(o),
    }),
  loadHolidays: async (o) => {
    const r = centralControlApi.listHolidays;
    if (!r) return;
    const s = t().holidayYears,
      l = (t().settings.holidayCountries ?? []).flatMap((c) =>
        o.map((f) => `${c}-${f}`).filter((f) => !(f in s) && !profileSavesInFlight.has(f)),
      );
    if (l.length !== 0) {
      for (const c of l) profileSavesInFlight.add(c);
      try {
        const c = await r({
          countries: [...new Set(l.map((f) => f.slice(0, 2)))],
          years: [...new Set(l.map((f) => Number(f.slice(3))))],
        });
        e((f) => {
          const h = {
            ...f.holidayYears,
          };
          for (const { country, year, holidays } of c) holidays && (h[`${country}-${year}`] = holidays);
          return {
            holidayYears: h,
          };
        });
      } catch {
      } finally {
        for (const c of l) profileSavesInFlight.delete(c);
      }
    }
  },
  setHideTaggedPostings: (o) =>
    updateAppSettings({
      hideTaggedPostings: o,
    }),
  setJobCardColors: (o) =>
    updateAppSettings({
      jobCardColors: o,
    }),
  setJobCards: (o) =>
    updateAppSettings({
      jobCards: o,
    }),
  setCustomReplyPrompts: (o) =>
    updateAppSettings({
      customReplyPrompts: o,
    }),
  setJobCleanRules: (o, r) =>
    updateAppSettings({
      jobClean: updateJobFilterSet(normalizeJobFilterSettings(t().settings.jobClean), o, r),
    }),
  setBannedCompanies: (o) =>
    updateAppSettings({
      jobClean: withBannedCompanies(normalizeJobFilterSettings(t().settings.jobClean), o),
    }),
  setShortcutKeys: async (o, r) => {
    const s = t().settings.shortcuts ?? {};
    (await updateAppSettings({
      shortcuts: pruneDefaultShortcutOverrides(s, o),
    }),
      t().showUndoBanner(r, () => {
        updateAppSettings({
          shortcuts: s,
        });
      }));
  },
  saveAppSettings: async (o) => {
    (await updateAppSettings(o), t().showUndoBanner("Settings saved"));
  },
});
function getCurrentAiBrief(e) {
  const t = e?.aiBrief;
  return t && t.forMessageId === e.messages.at(-1)?.id ? t : undefined;
}
const quickReplyOptions = [
    {
      kind: "interested",
      label: "Interested",
    },
    {
      kind: "notInterested",
      label: "Not interested",
    },
    {
      kind: "thanks",
      label: "Thanks",
    },
  ],
  quickReplyPrompts = {
    interested: "Reply to the latest message saying I am interested and happy to move forward.",
    notInterested: "Reply to the latest message, politely declining.",
    thanks: "Reply to the latest message with a short thank-you.",
  },
  AVAILABILITY_REPLY_PROMPT = `Reply to the latest message in a casual, friendly tone, saying I’d be glad to talk and sharing when I’m free. Put ${AVAILABILITY_PLACEHOLDER} on a line of its own where my times go, and don’t write any dates or times yourself. Ask which time works best for them.`;
let activeComposeAiRequest = null,
  composeAiDraftBody = null;
function hasComposeContent(e) {
  return !!(
    e.to.trim() ||
    e.cc.trim() ||
    e.bcc.trim() ||
    e.subject.trim() ||
    e.body.trim() ||
    e.attachments.length > 0
  );
}
function isComposeVisible(e) {
  return !e.compose.open || e.surface === "jobs" ? false : e.surface !== "browser" || e.browserTab === "mail";
}
let composeSession = {
    stored: "",
    opened: "",
    draftRevision: null,
  },
  lastSavedDraft = null,
  pendingDraftSnapshot = null,
  autosaveTimer = null,
  autosaveFirstDirtyAt = null;
const AUTOSAVE_DEBOUNCE_MS = 2e3,
  AUTOSAVE_MAX_WAIT_MS = 15e3;
let draftSaveQueue = null;
function serializeComposeContent(e) {
  return JSON.stringify([
    e.accountId,
    e.to,
    !!e.toTyped,
    e.cc,
    e.bcc,
    e.subject,
    e.body,
    e.attachments.map((t) => t.id),
    e.includeSignature,
  ]);
}
function startComposeSession(e, t) {
  (cancelAutosave(), (pendingDraftSnapshot = null));
  const { compose } = getWindowState().getState();
  compose.open && (composeSession.leftAs = getComposeWithAiBody(compose));
  const r = serializeComposeContent(e),
    s = t === "saved" ? findThreadDraft(e.replyToThreadId) : null;
  composeSession = {
    draftThreadId: e.replyToThreadId,
    stored: t === "saved" ? r : "",
    opened: t === "unsaved" ? "" : r,
    draftRevision: s ? (s.revision ?? 0) : null,
  };
}
function findThreadDraft(e) {
  return e
    ? (getWindowState()
        .getState()
        .threads.find((t) => t.id === e)?.draft ?? null)
    : null;
}
function cancelAutosave() {
  (autosaveTimer && clearTimeout(autosaveTimer), (autosaveTimer = null), (autosaveFirstDirtyAt = null));
}
function enqueueDraftSave(e) {
  const t = draftSaveQueue ? draftSaveQueue.then(e, e) : e(),
    o = t.catch(() => {});
  return (
    (draftSaveQueue = o),
    o.then(() => {
      draftSaveQueue === o && (draftSaveQueue = null);
    }),
    t
  );
}
async function waitForDraftSaves() {
  for (; draftSaveQueue;) await draftSaveQueue;
}
function saveComposeDraft(e, { quiet = false, session = composeSession } = {}) {
  const { getState, setState } = getWindowState();
  return lastSavedDraft && lastSavedDraft.session === session && lastSavedDraft.content === serializeComposeContent(e)
    ? Promise.resolve(true)
    : enqueueDraftSave(async () => {
        const l = serializeComposeContent(e);
        try {
          const c = await centralControlApi.saveDraft({
            threadId: session.draftThreadId ?? e.replyToThreadId,
            accountId: e.accountId,
            replyToMessageId: e.replyToMessageId,
            availabilityOfferId: e.availabilityOfferId,
            to: e.to.trim(),
            ...(e.toTyped
              ? {
                  toTyped: true,
                }
              : {}),
            cc: e.cc.trim() || undefined,
            bcc: e.bcc.trim() || undefined,
            subject: e.subject.trim(),
            body: e.body,
            attachments: e.attachments,
            includeSignature: e.includeSignature,
          });
          return (
            (session.draftThreadId = c.id),
            (session.stored = l),
            (session.draftRevision = c.draft?.revision ?? 0),
            setState((f) => ({
              threads: f.threads.some((h) => h.id === c.id)
                ? f.threads.map((h) => (h.id === c.id ? c : h))
                : [c, ...f.threads],
              ...(session === composeSession && f.compose.open && !f.compose.replyToThreadId
                ? {
                    compose: {
                      ...f.compose,
                      replyToThreadId: c.id,
                    },
                  }
                : {}),
            })),
            quiet || getState().showUndoBanner("Draft saved"),
            true
          );
        } catch (c) {
          return (
            (lastDraftSaveError = getIpcErrorMessage(c, "Couldn’t save draft")),
            quiet || getState().showUndoBanner(lastDraftSaveError),
            false
          );
        }
      });
}
function resolveDraftAccountId(e, t, o) {
  return e.accountId ? (o.some((r) => r.id === e.accountId) ? e.accountId : "") : t;
}
const REMOVED_ACCOUNT_MESSAGE = "The account this email was to go from was removed. Pick one to send it from.";
function openDraftInCompose(e, t) {
  const { getState } = getWindowState(),
    r = getState().threads.find((l) => l.id === e),
    s = r?.draft;
  !r ||
    !s ||
    (getState().openCompose({
      accountId: s.accountId ?? r.accountId,
      to: s.to,
      toTyped: s.toTyped,
      cc: s.cc ?? "",
      bcc: s.bcc ?? "",
      subject: s.subject ?? `Re: ${r.subject}`,
      body: s.body,
      attachments: s.attachments ?? [],
      includeSignature: s.includeSignature,
      replyToThreadId: r.id,
      replyToMessageId: s.replyToMessageId,
      availabilityOfferId: s.availabilityOfferId,
    }),
    t && getState().compose.accountId && getState().showUndoBanner(t));
}
function isComposeMatchingStoredDraft(e, t, o) {
  const r = e.replyToThreadId ? t.find((s) => s.id === e.replyToThreadId)?.draft : null;
  return r
    ? serializeComposeContent(e) ===
        serializeComposeContent({
          ...e,
          accountId: resolveDraftAccountId(r, e.accountId, o),
          to: r.to,
          toTyped: r.toTyped,
          cc: r.cc ?? "",
          bcc: r.bcc ?? "",
          subject: r.subject,
          body: r.body,
          attachments: r.attachments ?? [],
          includeSignature: r.includeSignature ?? e.includeSignature,
        })
    : false;
}
function hasUnsavedComposeChanges(e) {
  return hasComposeContent(e) && serializeComposeContent(e) !== composeSession.stored;
}
function isComposeAutosavable(e) {
  return e.open && hasUnsavedComposeChanges(e) && serializeComposeContent(e) !== composeSession.opened;
}
function scheduleAutosave() {
  const { compose } = getWindowState().getState();
  if (!isComposeAutosavable(compose)) {
    cancelAutosave();
    return;
  }
  const t = Date.now();
  ((autosaveFirstDirtyAt ??= t),
    autosaveTimer && clearTimeout(autosaveTimer),
    (autosaveTimer = setTimeout(
      runAutosave,
      Math.max(0, Math.min(AUTOSAVE_DEBOUNCE_MS, autosaveFirstDirtyAt + AUTOSAVE_MAX_WAIT_MS - t)),
    )));
}
function runAutosave() {
  autosaveTimer = null;
  const { compose, composeAiBusy, sendingMail } = getWindowState().getState();
  if (sendingMail) {
    autosaveFirstDirtyAt = null;
    return;
  }
  if (composeAiBusy) {
    autosaveTimer = setTimeout(runAutosave, AUTOSAVE_DEBOUNCE_MS);
    return;
  }
  ((autosaveFirstDirtyAt = null),
    isComposeAutosavable(compose) &&
      saveComposeDraft(compose, {
        quiet: true,
      }));
}
let lastDraftSaveError = "",
  lastUnsavedCloseContent = null;
async function confirmComposeClose() {
  cancelAutosave();
  const e = getComposeWithAiBody(getWindowState().getState().compose),
    t =
      !isComposeAutosavable(e) ||
      (await saveComposeDraft(e, {
        quiet: true,
      }));
  if ((await waitForDraftSaves(), t)) return ((lastUnsavedCloseContent = null), true);
  const o = serializeComposeContent(e);
  return lastUnsavedCloseContent === o
    ? true
    : ((lastUnsavedCloseContent = o),
      getWindowState()
        .getState()
        .showUndoBanner(
          `The email you’re writing wasn’t saved: ${lastDraftSaveError.replace(/[.\s]*$/, ".")} Close again to close without it.`,
        ),
      false);
}
function getComposeWithAiBody(e) {
  return getWindowState().getState().composeAiBusy && composeAiDraftBody !== null
    ? {
        ...e,
        body: composeAiDraftBody,
      }
    : e;
}
function resetComposeAiState() {
  ((activeComposeAiRequest = null),
    (composeAiDraftBody = null),
    getWindowState().getState().composeAiBusy &&
      getWindowState().setState({
        composeAiBusy: false,
      }));
}
function openComposeSession(e) {
  const t = getComposeWithAiBody(getWindowState().getState().compose);
  (t.open && hasComposeContent(t) && saveComposeDraft(t),
    resetComposeAiState(),
    startComposeSession(e, "unsaved"),
    getWindowState().setState({
      compose: {
        ...e,
        open: true,
      },
    }));
}
function keepClosedComposeAsDraft(e, t, o) {
  const { getState } = getWindowState();
  if ((composeSession === e && getState().compose.open) || e.leftAs === null) {
    getState().showUndoBanner(o);
    return;
  }
  ((lastSavedDraft = null),
    saveComposeDraft(e.leftAs ?? t, {
      quiet: true,
      session: e,
    }).then((s) =>
      getState().showUndoBanner(
        s
          ? `${o.replace(/[.\s]*$/, "")}. The email is kept as a draft.`
          : `${o.replace(/[.\s]*$/, "")}. ${lastDraftSaveError}`,
      ),
    ));
}
function buildSendMailRequest(e, t, o) {
  return {
    fromDraft: o,
    accountId: e.accountId,
    to: e.to.trim(),
    cc: e.cc.trim() || undefined,
    bcc: e.bcc.trim() || undefined,
    subject: e.subject.trim(),
    body: e.body.trim(),
    attachments: e.attachments,
    includeSignature: e.includeSignature,
    replyToThreadId: e.replyToThreadId,
    replyToMessageId: e.replyToMessageId,
    availabilityOfferId: e.availabilityOfferId,
    toConfirmed: true,
    scheduledSendAt: t,
    reminderAt: e.reminderAt,
  };
}
async function sendComposeMail(e, t) {
  const { getState, setState } = getWindowState();
  if (getState().sendingMail) return false;
  setState({
    sendingMail: true,
  });
  try {
    const s = await centralControlApi.sendComposeMail(e);
    setState((h) => ({
      threads: h.threads.some((y) => y.id === s.id) ? h.threads.map((y) => (y.id === s.id ? s : y)) : [s, ...h.threads],
      settings: {
        ...h.settings,
        lastUsedFromAccountId: e.accountId,
      },
      ...(t.openInReader === false
        ? {}
        : {
            selectedThreadId: s.id,
          }),
      ...((typeof t.clearComposer == "function" ? t.clearComposer(h.compose) : t.clearComposer)
        ? {
            compose: {
              open: false,
              expanded: false,
              accountId: e.accountId,
              to: "",
              cc: "",
              bcc: "",
              showCcBcc: false,
              subject: "",
              body: "",
              attachments: [],
              includeSignature: h.settings.defaultSignatureEnabled,
              scheduledSendAt: null,
              reminderAt: null,
            },
          }
        : {}),
    }));
    const l = s.messages.at(-1),
      c = centralControlApi.undoSend;
    if (l?.deliveryStatus === "sending" && c) {
      const h = async () => {
        let p;
        try {
          p = await c(s.id, l.id);
        } catch (v) {
          getState().showUndoBanner(getIpcErrorMessage(v, "Couldn’t undo the send"));
          return;
        }
        if (!p.undone) {
          getState().showUndoBanner("Too late to undo: the email is on its way");
          return;
        }
        const { thread } = p;
        (setState((v) => ({
          threads: thread
            ? v.threads.map((b) => (b.id === thread.id ? thread : b))
            : v.threads.filter((b) => b.id !== s.id),
          selectedThreadId: !thread && v.selectedThreadId === s.id ? null : v.selectedThreadId,
        })),
          t.restore(p.attachments));
      };
      return (
        getState().showUndoSendBanner(() => {
          h();
        }),
        true
      );
    }
    const f = l?.deliveryStatus === "queued";
    return (
      getState().showUndoBanner(
        e.scheduledSendAt
          ? "Scheduled for Send Later"
          : f
            ? "You're offline. The email will send automatically."
            : "Email sent",
      ),
      true
    );
  } catch (s) {
    const l = `Couldn't send: ${getIpcErrorMessage(s, "Unknown error")}`;
    return (t.onFailed ? t.onFailed(l) : getState().showUndoBanner(l), false);
  } finally {
    setState({
      sendingMail: false,
    });
  }
}
const createComposeSlice = (e, t) => ({
    composeAiBusy: false,
    compose: {
      open: false,
      expanded: false,
      accountId: "",
      to: "",
      cc: "",
      bcc: "",
      showCcBcc: false,
      subject: "",
      body: "",
      attachments: [],
      includeSignature: true,
      scheduledSendAt: null,
      reminderAt: null,
    },
    sendingMail: false,
    runComposeAiAssist: async (o, r) => {
      if (t().composeAiBusy) return false;
      const s = t().compose,
        l = crypto.randomUUID();
      ((activeComposeAiRequest = l),
        (composeAiDraftBody = s.body),
        e({
          composeAiBusy: true,
        }));
      let c = null,
        f = false;
      try {
        const h = t().accounts.find((y) => y.id === s.accountId),
          p = await centralControlApi.aiComposeAssist({
            mode: o,
            threadId: s.replyToThreadId,
            subject: s.subject,
            to: s.to,
            draftBody: s.body,
            signatureAdded: s.includeSignature && !!h?.signature?.trim(),
            ...(r
              ? {
                  customInstruction: r,
                }
              : {}),
            requestId: l,
          });
        p.error ? t().showUndoBanner(p.error) : (c = p.text);
      } catch (h) {
        t().showUndoBanner(getIpcErrorMessage(h, "+ai couldn’t write"));
      } finally {
        activeComposeAiRequest === l &&
          ((activeComposeAiRequest = null),
          (composeAiDraftBody = null),
          (f = c !== null),
          e((h) => ({
            composeAiBusy: false,
            compose: {
              ...h.compose,
              body: c ?? s.body,
            },
          })));
      }
      return f;
    },
    replyWithAvailability: async (o) => {
      const r = t().compose.replyToThreadId;
      let s;
      try {
        s = await centralControlApi.saveAvailabilityOffer({
          ...o,
          ...(r
            ? {
                replyThreadId: r,
              }
            : {}),
        });
      } catch (c) {
        return (t().showUndoBanner(getIpcErrorMessage(c, "Couldn’t add the times to the calendar")), false);
      }
      (e((c) => ({
        availabilityOffers: [s, ...c.availabilityOffers.filter((f) => f.id !== s.id)],
        ...(c.compose.open && c.compose.replyToThreadId === r
          ? {
              compose: {
                ...c.compose,
                availabilityOfferId: s.id,
              },
            }
          : {}),
      })),
        t().showUndoBanner(`Added the times for ${s.company} to the calendar`));
      const l = formatAvailabilityText(s.slots, s.timeZone);
      return (
        t()
          .runComposeAiAssist("generate", AVAILABILITY_REPLY_PROMPT)
          .then(async (c) => {
            const { greetedName } = await import("./chunks/replies.jsx"),
              { compose, threads } = t();
            if (!compose.open || compose.replyToThreadId !== r) return;
            const y = c ? insertAvailabilityIntoTemplate(compose.body, l) : null,
              v =
                !c && compose.body.trim()
                  ? `${compose.body.trimEnd()}

${l}`
                  : null,
              b = threads.find((S) => S.id === r)?.messages ?? [],
              w = greetedName(b, compose.replyToMessageId);
            t().updateComposeDraft({
              body: y ?? v ?? buildAvailabilityReplyBody(extractFirstNameFromSender(w), l),
            });
          }),
        true
      );
    },
    replyInThread: async (o, r = {}) => (await import("./chunks/replies.jsx")).openReply(o, r),
    openCompose: (o, r) => {
      const s = t().compose;
      if (s.open && hasComposeContent(s)) {
        if (o?.replyToThreadId && o.replyToThreadId === s.replyToThreadId) return false;
        saveComposeDraft(getComposeWithAiBody(s));
      }
      const l = o?.replyToThreadId ? t().threads.find((b) => b.id === o.replyToThreadId)?.draft : null,
        c = !!l?.body.trim() && l?.body !== o?.body,
        f =
          c && l
            ? {
                ...o,
                accountId: l.accountId ? resolveDraftAccountId(l, "", t().accounts) : o?.accountId,
                replyToMessageId: l.replyToMessageId ?? r?.savedDraft?.replyToMessageId,
                availabilityOfferId: l.availabilityOfferId ?? o?.availabilityOfferId,
                to: l.to || o?.to,
                toTyped: l.to ? l.toTyped : o?.toTyped,
                cc: r?.savedDraft?.cc ?? l.cc ?? "",
                bcc: l.bcc ?? "",
                subject: l.subject || o?.subject,
                body: l.body,
                attachments: l.attachments ?? [],
                includeSignature: l.includeSignature,
              }
            : o,
        h =
          t().activeAccountId === "all"
            ? (resolveComposeFromAccount(t().accounts, t().settings)?.id ?? "")
            : t().activeAccountId;
      resetComposeAiState();
      const { accounts } = t(),
        y =
          f?.accountId === "" ||
          (!!f?.accountId && accounts.length > 0 && !accounts.some((b) => b.id === f?.accountId)),
        v = {
          open: true,
          expanded: false,
          accountId: y ? "" : (f?.accountId ?? h),
          to: f?.to ?? "",
          toTyped: f?.toTyped,
          cc: f?.cc ?? "",
          bcc: f?.bcc ?? "",
          showCcBcc: !!(f?.cc || f?.bcc),
          subject: f?.subject ?? "",
          body: f?.body ?? "",
          attachments: f?.attachments ?? [],
          includeSignature: f?.includeSignature ?? t().settings.defaultSignatureEnabled,
          replyToThreadId: f?.replyToThreadId,
          replyToMessageId: f?.replyToMessageId,
          availabilityOfferId: f?.availabilityOfferId,
          scheduledSendAt: f?.scheduledSendAt ?? null,
          reminderAt: f?.reminderAt ?? null,
        };
      if (
        (startComposeSession(v, isComposeMatchingStoredDraft(v, t().threads, t().accounts) ? "saved" : "filled"),
        c && l && (composeSession.draftRevision = l.revision ?? 0),
        e({
          compose: v,
        }),
        t().surface === "browser" ? t().setBrowserTab("mail") : t().surface === "jobs" && t().setSurface("mail"),
        y)
      )
        t().showUndoBanner(REMOVED_ACCOUNT_MESSAGE);
      else if (c) {
        const b = r?.savedDraft?.note ?? "Opened your saved draft for this conversation",
          w = r?.savedDraft?.action;
        w ? t().showActionBanner(b, w) : t().showUndoBanner(b);
      }
      return !c;
    },
    toggleComposeExpanded: () =>
      e((o) => ({
        compose: {
          ...o.compose,
          expanded: !o.compose.expanded,
        },
      })),
    closeCompose: async () => {
      const o = getComposeWithAiBody(t().compose);
      if (
        o.open &&
        ((composeSession.leftAs = o),
        cancelAutosave(),
        resetComposeAiState(),
        e((r) => ({
          compose: {
            ...r.compose,
            body: o.body,
            open: false,
          },
        })),
        !!hasComposeContent(o))
      ) {
        if (!hasUnsavedComposeChanges(o)) {
          t().showUndoBanner("Draft saved");
          return;
        }
        (await saveComposeDraft(o)) ||
          e((r) => ({
            compose: {
              ...r.compose,
              open: true,
            },
          }));
      }
    },
    discardCompose: () => {
      const o = t().compose.replyToThreadId,
        r = composeSession;
      ((r.leftAs = null),
        cancelAutosave(),
        resetComposeAiState(),
        e((s) => ({
          compose: {
            ...s.compose,
            open: false,
            to: "",
            toTyped: undefined,
            cc: "",
            bcc: "",
            subject: "",
            body: "",
            attachments: [],
            scheduledSendAt: null,
            reminderAt: null,
          },
        })),
        waitForDraftSaves().then(() => {
          const s = r.draftThreadId ?? o;
          s ? t().deleteThreadDraft(s) : t().showUndoBanner("Draft discarded");
        }));
    },
    updateComposeDraft: (o) =>
      e((r) => ({
        compose: {
          ...r.compose,
          ...o,
        },
      })),
    attachFilesToCompose: async (o) => {
      const r = composeSession;
      let s;
      try {
        s = o ? await readFilesAsAttachments(o) : await centralControlApi.pickAttachments();
      } catch (f) {
        t().showUndoBanner(getIpcErrorMessage(f, "Couldn’t attach the files"));
        return;
      }
      if (!t().compose.open || composeSession !== r) return;
      const { kept, message } = addAttachmentsWithinLimit(t().compose.attachments, s);
      (kept.length > 0 &&
        e((f) => ({
          compose: {
            ...f.compose,
            attachments: [...f.compose.attachments, ...kept],
          },
        })),
        message && t().showUndoBanner(message));
    },
    removeComposeAttachment: (o) =>
      e((r) => ({
        compose: {
          ...r.compose,
          attachments: r.compose.attachments.filter((s) => s.id !== o),
        },
      })),
    saveAttachment: async (o) => {
      try {
        (await centralControlApi.saveAttachmentToDisk(o)) && t().showUndoBanner(`Saved ${o.filename}`);
      } catch (r) {
        t().showUndoBanner(getIpcErrorMessage(r, `Couldn’t save ${o.filename}`));
      }
    },
    applyTemplateToCompose: (o) => {
      const r = t().compose,
        s = t().accounts.find((f) => f.id === r.accountId),
        l = r.to ? r.to.split(/[@.\s]/)[0].replace(/^\w/, (f) => f.toUpperCase()) : "there",
        c = (f) =>
          f
            .replace(/\{\{\s*Name\s*\}\}/gi, l)
            .replace(/\{\{\s*Role\s*\}\}/gi, r.subject.replace(/^Re:\s*/i, "") || "Platform Engineer")
            .replace(/\{\{\s*Rate\s*\}\}/gi, "$95/hr W2")
            .replace(/\{\{\s*Sender\s*\}\}/gi, s?.displayName ?? "");
      (e((f) => ({
        compose: {
          ...f.compose,
          subject: f.compose.subject || c(o.subject),
          body: c(o.body),
        },
      })),
        t().showUndoBanner(`Applied template “${o.name}”`));
    },
    deleteThreadDraft: async (o) => {
      try {
        await centralControlApi.deleteDraft(o);
      } catch (r) {
        t().showUndoBanner(getIpcErrorMessage(r, "Couldn’t delete the draft"));
        return;
      }
      (e((r) => ({
        threads: r.threads
          .filter((s) => !(s.id === o && s.mailbox === "drafts" && s.messages.length === 0))
          .map((s) =>
            s.id === o
              ? {
                  ...s,
                  draft: null,
                }
              : s,
          ),
      })),
        t().showUndoBanner("Draft deleted"));
    },
    sendCompose: async (o) => {
      const r = t().compose;
      if (!r.to.trim() || !r.body.trim() || t().composeAiBusy || t().sendingMail) return;
      const s = o !== undefined ? o : r.scheduledSendAt,
        l = composeSession;
      if (
        (r.replyToThreadId ? t().threads.find((v) => v.id === r.replyToThreadId) : undefined)?.messages.length &&
        pendingDraftSnapshot !== serializeComposeContent(r)
      ) {
        e({
          sendingMail: true,
        });
        let v;
        try {
          v = await (await import("./chunks/replies.jsx")).checkBeforeSending(r);
        } finally {
          e({
            sendingMail: false,
          });
        }
        if (v.found !== "as-is") {
          scheduleAutosave();
          const b = t().compose;
          if (composeSession !== l || !b.open) return;
          if (v.found === "readdressed") {
            if (b.to !== r.to) return;
            e((w) => ({
              compose: {
                ...w.compose,
                to: v.to ?? "",
                toTyped: undefined,
              },
            }));
          } else pendingDraftSnapshot = serializeComposeContent(r);
          v.note && t().showUndoBanner(v.note);
          return;
        }
      }
      const f = serializeComposeContent(r),
        h = composeSession === l && t().compose.open;
      if (!h && l.leftAs === null) return;
      const p = h ? t().compose : (l.leftAs ?? t().compose);
      if (serializeComposeContent(p) !== f) {
        (scheduleAutosave(),
          t().showUndoBanner(
            h
              ? "The email changed while its address was checked, so it wasn’t sent. Send it again when it’s ready."
              : "The email changed while its address was checked, so it wasn’t sent. It’s kept as a draft.",
          ));
        return;
      }
      (composeSession === l && cancelAutosave(), await waitForDraftSaves());
      const y = {
        ...r,
        replyToThreadId: r.replyToThreadId ?? l.draftThreadId,
      };
      lastSavedDraft = {
        session: l,
        content: f,
      };
      try {
        await sendComposeMail(buildSendMailRequest(y, s, l.draftRevision), {
          clearComposer: (v) => composeSession === l && serializeComposeContent(v) === f,
          restore: (v) =>
            openComposeSession(
              v
                ? {
                    ...y,
                    attachments: v,
                  }
                : y,
            ),
          onFailed: (v) => keepClosedComposeAsDraft(l, y, v),
        });
      } finally {
        lastSavedDraft = null;
      }
      scheduleAutosave();
    },
    sendThreadDraft: async (o) => {
      const r = t().threads.find((f) => f.id === o),
        s = r?.draft;
      if (!r || !s?.body.trim()) return;
      if (!s.to.trim()) {
        t().showUndoBanner("This draft isn’t addressed to anyone yet. Edit it to add who it goes to.");
        return;
      }
      const l = resolveDraftAccountId(s, r.accountId, t().accounts);
      if (!l) {
        t().showUndoBanner("The account this draft was to go from was removed. Edit it to pick another.");
        return;
      }
      if (t().sendingMail) return;
      if (r.messages.length) {
        e({
          sendingMail: true,
        });
        let f;
        try {
          f = await (await import("./chunks/replies.jsx")).checkSavedDraft(o);
        } finally {
          (e({
            sendingMail: false,
          }),
            scheduleAutosave());
        }
        if (f.found !== "as-is") {
          openDraftInCompose(o, f.note);
          return;
        }
      }
      const c = {
        open: false,
        expanded: false,
        accountId: l,
        to: s.to,
        toTyped: s.toTyped,
        cc: s.cc ?? "",
        bcc: s.bcc ?? "",
        showCcBcc: !!(s.cc || s.bcc),
        subject: s.subject,
        body: s.body,
        attachments: s.attachments ?? [],
        includeSignature: s.includeSignature ?? t().settings.defaultSignatureEnabled,
        replyToThreadId: r.id,
        replyToMessageId: s.replyToMessageId,
        availabilityOfferId: s.availabilityOfferId,
        scheduledSendAt: null,
        reminderAt: null,
      };
      await sendComposeMail(buildSendMailRequest(c, null, s.revision ?? 0), {
        clearComposer: false,
        restore: (f) => {
          saveComposeDraft(
            f
              ? {
                  ...c,
                  attachments: f,
                }
              : c,
            {
              session: {
                stored: "",
                opened: "",
                draftRevision: null,
              },
            },
          );
        },
      });
    },
    editThreadDraft: async (o) => {
      const r = await (await import("./chunks/replies.jsx")).checkSavedDraft(o);
      openDraftInCompose(o, r.note);
    },
    retrySend: async (o, r) => {
      let s;
      try {
        s = await centralControlApi.retrySend(o, r);
      } catch (l) {
        t().showUndoBanner(getIpcErrorMessage(l, "Couldn’t try sending it again"));
        return;
      }
      if (!s) {
        t().showUndoBanner("This email can no longer be retried");
        return;
      }
      (e((l) => ({
        threads: l.threads.map((c) => (c.id === s.id ? s : c)),
      })),
        t().showUndoBanner("Retrying send…"));
    },
  }),
  mailboxLabels = {
    inbox: "Inbox",
    archive: "Archive",
    trash: "Trash",
    spam: "Spam",
  };
function getMailboxLabel(e, t) {
  return e.mailbox === "folder"
    ? (t.find((o) => o.id === e.folderId)?.name ?? "the folder")
    : (mailboxLabels[e.mailbox] ?? e.mailbox);
}
function toMailboxPlace(e) {
  return e.mailbox === "folder"
    ? {
        mailbox: "folder",
        folderId: e.folderId,
      }
    : {
        mailbox: e.mailbox,
      };
}
function groupThreadsByPlace(e) {
  const t = new Map();
  for (const [o, r] of e) {
    const s = getMailboxKey(r),
      l = t.get(s) ?? {
        ids: [],
        place: r,
      };
    (l.ids.push(o), t.set(s, l));
  }
  return [...t.values()].map(({ ids, place }) => [ids, toMailboxPlace(place)]);
}
function formatConversationCount(e) {
  return e === 1 ? "1 conversation" : `${e.toLocaleString()} conversations`;
}
function isMessageCollapsed(e, t, o) {
  const r = e.messages[t];
  return !r || t === e.messages.length - 1 ? false : (o?.[r.id] ?? !r.deliveryStatus);
}
const MIN_MESSAGES_TO_COLLAPSE = 6;
function getCollapsibleMessageRange(e, t) {
  const o = e.messages.length - 2;
  if (e.messages.length < MIN_MESSAGES_TO_COLLAPSE) return null;
  for (let r = 1; r < o; r++) if (!isMessageCollapsed(e, r, t)) return null;
  return {
    from: 1,
    to: o,
  };
}
function findAdjacentThreadId(e, t, o) {
  const r = o.indexOf(e);
  if (r === -1) return null;
  for (let s = r + 1; s < o.length; s++) if (!t.has(o[s])) return o[s];
  for (let s = r - 1; s >= 0; s--) if (!t.has(o[s])) return o[s];
  return null;
}
let threadNavigationStack = [];
const createThreadSelectionSlice = (e, t) => ({
  selectedThreadId: null,
  checkedThreadIds: new Set(),
  selectingThreads: false,
  collapsedMessagesByThread: {},
  threadBodies: null,
  loadThreadBodies: async (o) => {
    const [r, s] = await Promise.all([
      centralControlApi.getThreadHtml(o).catch(() => ({})),
      centralControlApi.getThreadText(o).catch(() => ({})),
    ]);
    t().selectedThreadId === o &&
      e({
        threadBodies: {
          threadId: o,
          html: r,
          text: s,
        },
      });
  },
  selectThread: (o) => {
    if (
      (e({
        selectedThreadId: o,
      }),
      !o)
    )
      return;
    const r = t().threads.find((s) => s.id === o);
    r &&
      r.isUnread &&
      (e((s) => {
        const l = s.threads.map((c) =>
          c.id === o
            ? {
                ...c,
                isUnread: false,
              }
            : c,
        );
        return {
          threads: l,
          accounts: syncAccountUnreadCounts(s.accounts, l),
        };
      }),
      applyOptimisticThreadState(
        [o],
        {
          isUnread: false,
        },
        () =>
          mergeThreadPatches(
            new Map([
              [
                o,
                {
                  isUnread: true,
                },
              ],
            ]),
          ),
      ));
  },
  setListOrder: (o) => {
    threadNavigationStack = o;
  },
  openNextInList: (o) => {
    const r = t().selectedThreadId;
    r && o.has(r) && t().selectThread(findAdjacentThreadId(r, o, threadNavigationStack));
  },
  setCheckedThreads: (o) => {
    e({
      checkedThreadIds: new Set(o),
      selectingThreads: true,
    });
  },
  toggleThreadChecked: (o) => {
    e((r) => {
      const s = new Set(r.checkedThreadIds);
      return (
        s.delete(o) || s.add(o),
        {
          checkedThreadIds: s,
          selectingThreads: true,
        }
      );
    });
  },
  startSelecting: () =>
    e({
      selectingThreads: true,
    }),
  stopSelecting: () => {
    (t().selectingThreads || t().checkedThreadIds.size) &&
      e({
        checkedThreadIds: new Set(),
        selectingThreads: false,
      });
  },
  markThreadsUnread: async (o, r) => {
    const s = new Set(o),
      l = new Set(
        t()
          .threads.filter((f) => s.has(f.id) && f.isUnread !== r)
          .map((f) => f.id),
      );
    if (!l.size) return;
    const c = (f) =>
      e((h) => {
        const p = h.threads.map((y) =>
          l.has(y.id)
            ? {
                ...y,
                isUnread: f,
              }
            : y,
        );
        return {
          threads: p,
          accounts: syncAccountUnreadCounts(h.accounts, p),
        };
      });
    (c(r),
      (await applyOptimisticThreadState(
        [...l],
        {
          isUnread: r,
        },
        () => c(!r),
      )) &&
        t().showUndoBanner(`Marked ${formatConversationCount(l.size)} as ${r ? "unread" : "read"}`, () => {
          (c(!r),
            applyOptimisticThreadState(
              [...l],
              {
                isUnread: !r,
              },
              () => c(r),
            ));
        }));
  },
  trashThreads: async (o) => {
    const r = new Set(o),
      s = new Map(
        t()
          .threads.filter((c) => r.has(c.id) && c.mailbox !== "trash")
          .map((c) => [
            c.id,
            {
              mailbox: c.mailbox,
              folderId: c.folderId,
              isPinned: c.isPinned,
            },
          ]),
      );
    if (!s.size) return;
    (t().openNextInList(new Set(s.keys())),
      e((c) => {
        const f = c.threads.map((h) =>
          s.has(h.id)
            ? {
                ...h,
                mailbox: "trash",
                isPinned: false,
              }
            : h,
        );
        return {
          threads: f,
          accounts: syncAccountUnreadCounts(c.accounts, f),
        };
      }),
      t().stopSelecting());
    const l = [...s.keys()];
    (await applyOptimisticThreadState(
      l,
      {
        mailbox: "trash",
        isPinned: false,
      },
      () => mergeThreadPatches(s),
    )) &&
      t().showUndoBanner(`Moved ${formatConversationCount(s.size)} to Trash`, () => {
        mergeThreadPatches(s);
        const c = new Map();
        for (const [f, h] of s) {
          const p = JSON.stringify(h);
          c.set(p, [...(c.get(p) ?? []), f]);
        }
        for (const [f, h] of c) applyOptimisticThreadState(h, JSON.parse(f));
      });
  },
  restoreThreads: async (o) => {
    const r = new Set(o),
      s = new Set(
        t()
          .threads.filter((c) => r.has(c.id) && c.mailbox === "trash")
          .map((c) => c.id),
      );
    if (!s.size) return;
    const l = (c) =>
      e((f) => {
        const h = f.threads.map((p) =>
          s.has(p.id)
            ? {
                ...p,
                mailbox: c,
              }
            : p,
        );
        return {
          threads: h,
          accounts: syncAccountUnreadCounts(f.accounts, h),
        };
      });
    (l("inbox"),
      t().stopSelecting(),
      (await applyOptimisticThreadState(
        [...s],
        {
          mailbox: "inbox",
        },
        () => l("trash"),
      )) &&
        t().showUndoBanner(`Restored ${formatConversationCount(s.size)} to Inbox`, () => {
          (l("trash"),
            applyOptimisticThreadState(
              [...s],
              {
                mailbox: "trash",
              },
              () => l("inbox"),
            ));
        }));
  },
  pinThreads: async (o, r) => {
    const s = new Set(o),
      l = new Set(
        t()
          .threads.filter((f) => s.has(f.id) && f.mailbox !== "trash" && f.isPinned !== r)
          .map((f) => f.id),
      );
    if (!l.size) return;
    const c = (f) =>
      e((h) => ({
        threads: h.threads.map((p) =>
          l.has(p.id)
            ? {
                ...p,
                isPinned: f,
              }
            : p,
        ),
      }));
    (c(r),
      (await applyOptimisticThreadState(
        [...l],
        {
          isPinned: r,
        },
        () => c(!r),
      )) &&
        t().showUndoBanner(`${r ? "Pinned" : "Unpinned"} ${formatConversationCount(l.size)}`, () => {
          (c(!r),
            applyOptimisticThreadState(
              [...l],
              {
                isPinned: !r,
              },
              () => c(r),
            ));
        }));
  },
  archiveThreads: async (o) => {
    const r = new Set(o),
      s = new Map(
        t()
          .threads.filter((l) => r.has(l.id) && l.mailbox !== "archive")
          .map((l) => [
            l.id,
            {
              mailbox: l.mailbox,
              folderId: l.folderId,
            },
          ]),
      );
    s.size &&
      (t().openNextInList(new Set(s.keys())),
      e((l) => {
        const c = l.threads.map((f) =>
          s.has(f.id)
            ? {
                ...f,
                mailbox: "archive",
              }
            : f,
        );
        return {
          threads: c,
          accounts: syncAccountUnreadCounts(l.accounts, c),
        };
      }),
      t().stopSelecting(),
      (await applyOptimisticThreadState(
        [...s.keys()],
        {
          mailbox: "archive",
        },
        () => mergeThreadPatches(s),
      )) &&
        t().showUndoBanner(`Marked ${formatConversationCount(s.size)} as done`, () => {
          mergeThreadPatches(s);
          for (const [l, c] of groupThreadsByPlace(s)) applyOptimisticThreadState(l, c);
        }));
  },
  markThreadsNotSpam: async (o) => {
    const r = new Set(o),
      s = new Set(
        t()
          .threads.filter((c) => r.has(c.id) && c.mailbox === "spam")
          .map((c) => c.id),
      );
    if (!s.size) return;
    const l = (c) =>
      e((f) => {
        const h = f.threads.map((p) =>
          s.has(p.id)
            ? {
                ...p,
                mailbox: c,
              }
            : p,
        );
        return {
          threads: h,
          accounts: syncAccountUnreadCounts(f.accounts, h),
        };
      });
    (t().openNextInList(s),
      l("inbox"),
      t().stopSelecting(),
      (await applyOptimisticThreadState(
        [...s],
        {
          mailbox: "inbox",
        },
        () => l("spam"),
      )) &&
        t().showUndoBanner(`Not spam · Moved ${formatConversationCount(s.size)} to Inbox`, () => {
          (l("spam"),
            applyOptimisticThreadState(
              [...s],
              {
                mailbox: "spam",
              },
              () => l("inbox"),
            ));
        }));
  },
  stepThreadSelection: (o, r, s) => {
    if (!r.length) return;
    const l = t().selectedThreadId,
      c = l ? r.indexOf(l) : -1,
      f = c !== -1 ? c + o : s === undefined ? 0 : o > 0 ? s : s - 1;
    t().selectThread(r[Math.max(0, Math.min(r.length - 1, f))]);
  },
  toggleMessageCollapsed: (o, r) => {
    e((s) => {
      const l = s.threads.find((h) => h.id === o),
        c = l?.messages.findIndex((h) => h.id === r) ?? -1;
      if (!l || c === -1) return {};
      const f = s.collapsedMessagesByThread[o] ?? {};
      return {
        collapsedMessagesByThread: {
          ...s.collapsedMessagesByThread,
          [o]: {
            ...f,
            [r]: !isMessageCollapsed(l, c, f),
          },
        },
      };
    });
  },
  toggleAllMessagesInThread: (o) => {
    const r = t().threads.find((h) => h.id === o);
    if (!r || r.messages.length <= 1) {
      t().showUndoBanner("Single message in thread");
      return;
    }
    const s = t().collapsedMessagesByThread[o] ?? {},
      l = r.messages.slice(0, -1).map((h) => h.id),
      c = l.some((h, p) => !isMessageCollapsed(r, p, s)),
      f = {};
    for (const h of l) f[h] = c;
    (e((h) => ({
      collapsedMessagesByThread: {
        ...h.collapsedMessagesByThread,
        [o]: f,
      },
    })),
      t().showUndoBanner(
        c ? `Collapsed ${l.length} earlier message${l.length > 1 ? "s" : ""}` : "Expanded all messages",
      ));
  },
});
function applyFoldersToMailboxState(e, t) {
  return e.activeMailbox === "folder" && !t.some((r) => r.id === e.activeFolderId)
    ? {
        folders: t,
        activeMailbox: "inbox",
        selectedThreadId: null,
      }
    : {
        folders: t,
      };
}
const createCoreDataSlice = (e, t) => ({
    hydrated: false,
    syncing: false,
    storageEngine: "sqlite",
    accounts: [],
    profiles: [],
    threads: [],
    events: [],
    eventBriefs: [],
    availabilityOffers: [],
    holidayYears: {},
    templates: [],
    rules: [],
    settings: createDefaultSettings(),
    aiTriage: null,
    aiActivity: [],
    mailQueue: [],
    appUpdate: null,
    setAppUpdate: (o) =>
      e({
        appUpdate: o,
      }),
    bootstrap: async (o) => {
      const r = o ?? (await centralControlApi.getBootstrap());
      markActivity(`showing ${formatConversationCount(r.threads.length)}`);
      const s = t().selectedThreadId,
        l = s && r.threads.some((b) => b.id === s),
        c = r.threads.find((b) => b.mailbox === "inbox") ?? r.threads[0] ?? null,
        { compose, activeAccountId } = t(),
        p = compose.open && r.accounts.some((b) => b.id === compose.accountId),
        y = resolveComposeFromAccount(r.accounts, r.settings),
        v = r.folders ?? [];
      (e({
        hydrated: true,
        storageEngine: r.storageEngine,
        activeAccountId:
          activeAccountId === "all" || r.accounts.some((b) => b.id === activeAccountId) ? activeAccountId : "all",
        ...applyFoldersToMailboxState(t(), v),
        accounts: r.accounts,
        profiles: r.profiles ?? [],
        threads: r.threads,
        events: r.events,
        eventBriefs: mergePendingEventOverrides(r.eventBriefs ?? []),
        availabilityOffers: r.availabilityOffers ?? [],
        templates: r.templates,
        rules: r.rules,
        settings: r.settings,
        aiTriage: r.aiTriage ?? null,
        aiActivity: r.aiActivity ?? [],
        mailQueue: r.mailQueue ?? [],
        sentQueue: r.sentQueue ?? [],
        sentQueueCount: r.sentQueueCount ?? r.sentQueue?.length ?? 0,
        queueLog: r.queueLog ?? [],
        proxies: r.proxies ?? [],
        selectedThreadId: l ? s : (c?.id ?? null),
        compose: p
          ? compose
          : {
              ...compose,
              accountId: y?.id ?? compose.accountId,
              includeSignature: r.settings.defaultSignatureEnabled,
            },
      }),
        compose.open &&
          !p &&
          hasComposeContent(compose) &&
          y &&
          t().showUndoBanner(`The account this email was from is gone. It will go from ${y.email}.`),
        (r.profiles?.length ?? 0) > 0 && t().refreshProfileWeather());
    },
    applyThreadsChanged: (o) => {
      (markActivity(
        o.threads.length > 0
          ? `applying an update of ${formatConversationCount(o.threads.length)}`
          : "applying an update",
      ),
        e((r) => {
          const s = o.threads.map((y) =>
              y.id === r.selectedThreadId || y.messages.every((v) => v.bodyParagraphs.length === 0)
                ? y
                : stripThreadBodies(y),
            ),
            l = applyPendingThreadPatches(mergeThreadUpdates(r.threads, s, o.removedThreadIds), s),
            c = o.accounts || l !== r.threads ? syncAccountUnreadCounts(o.accounts ?? r.accounts, l) : r.accounts,
            f = o.movedThreadIds ?? {},
            h = r.selectedThreadId ? f[r.selectedThreadId] : undefined,
            p = r.compose.replyToThreadId ? f[r.compose.replyToThreadId] : undefined;
          return {
            threads: l,
            accounts: c,
            ...(h
              ? {
                  selectedThreadId: h,
                }
              : {}),
            ...(p
              ? {
                  compose: {
                    ...r.compose,
                    replyToThreadId: p,
                  },
                }
              : {}),
            ...(o.profiles
              ? {
                  profiles: o.profiles,
                }
              : {}),
            ...(o.folders ? applyFoldersToMailboxState(r, o.folders) : {}),
            ...(o.events
              ? {
                  events: o.events,
                }
              : {}),
            ...(o.eventBriefs
              ? {
                  eventBriefs: mergePendingEventOverrides(o.eventBriefs),
                }
              : {}),
            ...(o.availabilityOffers
              ? {
                  availabilityOffers: o.availabilityOffers,
                }
              : {}),
            ...(o.templates
              ? {
                  templates: o.templates,
                }
              : {}),
            ...(o.rules
              ? {
                  rules: o.rules,
                }
              : {}),
            ...(o.settings && pendingSettingsUpdateCount === 0
              ? {
                  settings: o.settings,
                }
              : {}),
            ...(o.aiTriage
              ? {
                  aiTriage: o.aiTriage,
                }
              : {}),
            ...(o.aiActivity
              ? {
                  aiActivity: o.aiActivity,
                }
              : {}),
            ...(o.mailQueue
              ? {
                  mailQueue: o.mailQueue,
                }
              : {}),
          };
        }));
    },
    syncMailboxes: async (o = "all") => {
      e({
        syncing: true,
      });
      try {
        (await centralControlApi.syncAccount(o),
          e({
            syncing: false,
          }),
          t().showUndoBanner(o === "all" ? `Synced ${t().accounts.length} mailboxes` : "Mailbox synced"));
      } catch (r) {
        (e({
          syncing: false,
        }),
          t().showUndoBanner(r instanceof Error ? r.message : "Sync encountered an error"));
      }
    },
  }),
  sidebarWidthLimits = {
    least: 200,
    usual: 238,
    most: 360,
  },
  SIDEBAR_COLLAPSE_THRESHOLD = 140,
  SIDEBAR_EXPAND_THRESHOLD = 160,
  SIDEBAR_KEY_STEP = 16,
  SIDEBAR_KEY_STEP_LARGE = 64;
function clampSidebarWidth(e) {
  return typeof e == "number" && Number.isFinite(e)
    ? Math.min(sidebarWidthLimits.most, Math.max(sidebarWidthLimits.least, Math.round(e)))
    : sidebarWidthLimits.usual;
}
function resolveSidebarDrag(e, t) {
  return (t.expanded ? e < SIDEBAR_COLLAPSE_THRESHOLD : e <= SIDEBAR_EXPAND_THRESHOLD)
    ? {
        expanded: false,
        width: t.width,
      }
    : {
        expanded: true,
        width: clampSidebarWidth(e),
      };
}
function resolveSidebarKeyboardResize(e, t, o) {
  const r = t ? SIDEBAR_KEY_STEP_LARGE : SIDEBAR_KEY_STEP;
  switch (e) {
    case "ArrowLeft":
      return o.expanded
        ? o.width <= sidebarWidthLimits.least
          ? {
              expanded: false,
              width: o.width,
            }
          : {
              expanded: true,
              width: clampSidebarWidth(o.width - r),
            }
        : null;
    case "ArrowRight":
      return o.expanded
        ? {
            expanded: true,
            width: clampSidebarWidth(o.width + r),
          }
        : {
            ...o,
            expanded: true,
          };
    case "Home":
      return {
        expanded: true,
        width: sidebarWidthLimits.least,
      };
    case "End":
      return {
        expanded: true,
        width: sidebarWidthLimits.most,
      };
    case "Enter":
      return {
        ...o,
        expanded: !o.expanded,
      };
    default:
      return null;
  }
}
const SIDEBAR_STORAGE_KEY = "cc-sidebar:v1";
function loadSidebarState() {
  try {
    const e = JSON.parse(localStorage.getItem(SIDEBAR_STORAGE_KEY) ?? "null");
    return {
      expanded: e?.expanded === true,
      width: clampSidebarWidth(e?.width),
    };
  } catch {
    return {
      expanded: false,
      width: sidebarWidthLimits.usual,
    };
  }
}
function saveSidebarState(e) {
  try {
    localStorage.setItem(
      SIDEBAR_STORAGE_KEY,
      JSON.stringify({
        expanded: e.expanded,
        width: clampSidebarWidth(e.width),
      }),
    );
  } catch {}
}
function getAppBranding(e) {
  return {
    lite: e,
    name: "Blackhole Email",
  };
}
const liteHiddenSurfaces = new Set(["browser", "jobs"]),
  liteHiddenBrowserTabs = new Set(["jobs", "proxy"]);
function isSurfaceAvailable(e, t = true) {
  return !t || !liteHiddenSurfaces.has(e);
}
function isBrowserTabAvailable(e, t = true) {
  return !t || !liteHiddenBrowserTabs.has(e);
}
const BROWSER_TAB_STORAGE_KEY = "cc-browser-tab:v1";
function loadBrowserTab() {
  try {
    const e = localStorage.getItem(BROWSER_TAB_STORAGE_KEY);
    return isKnownJobSource(e) ? e : "craigslist";
  } catch {
    return "craigslist";
  }
}
function applyThemeToDocument(e) {
  if (typeof document > "u") return;
  const t = e === "dark";
  document.documentElement.classList.toggle("dark", t);
  const o = document.querySelector('meta[name="theme-color"]');
  o && o.setAttribute("content", t ? "#242424" : "#F5F3FC");
}
const THEME_STORAGE_KEY = "cc-spark-theme:v1",
  LEGACY_THEME_STORAGE_KEY = "cc-spark-theme";
function loadTheme() {
  try {
    return (localStorage.getItem(THEME_STORAGE_KEY) ?? localStorage.getItem(LEGACY_THEME_STORAGE_KEY)) === "dark"
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}
function saveTheme(e) {
  try {
    (localStorage.setItem(THEME_STORAGE_KEY, e), localStorage.removeItem(LEGACY_THEME_STORAGE_KEY));
  } catch {}
}
const initialTheme = loadTheme();
applyThemeToDocument(initialTheme);
const initialSidebarState = loadSidebarState();
function resolveAccountIdForMailbox(e, t) {
  return e === "inbox" ? t : "all";
}
const createNavigationSlice = (e, t) => ({
  theme: initialTheme,
  sidebarExpanded: initialSidebarState.expanded,
  sidebarWidth: initialSidebarState.width,
  slimAccountsOpen: false,
  inboxAccountsOpen: true,
  foldersMoreOpen: false,
  surface: "home",
  browserTab: loadBrowserTab(),
  activeAccountId: "all",
  activeMailbox: "inbox",
  inboxListMode: "simple",
  unreadFirstPlaced: null,
  setTheme: (o) => {
    (saveTheme(o),
      applyThemeToDocument(o),
      e({
        theme: o,
      }));
  },
  toggleThemeQuick: () => {
    t().setTheme(t().theme === "light" ? "dark" : "light");
  },
  setSidebarExpanded: (o) => {
    t().sidebarExpanded !== o &&
      (e({
        sidebarExpanded: o,
      }),
      saveSidebarState({
        expanded: o,
        width: t().sidebarWidth,
      }));
  },
  toggleSidebarExpanded: () => t().setSidebarExpanded(!t().sidebarExpanded),
  setSidebarWidth: (o, r = false) => {
    const s = clampSidebarWidth(o);
    (s !== t().sidebarWidth &&
      e({
        sidebarWidth: s,
      }),
      r &&
        saveSidebarState({
          expanded: t().sidebarExpanded,
          width: s,
        }));
  },
  toggleSlimAccountsOpen: () =>
    e((o) => ({
      slimAccountsOpen: !o.slimAccountsOpen,
    })),
  toggleInboxAccountsOpen: () =>
    e((o) => ({
      inboxAccountsOpen: !o.inboxAccountsOpen,
    })),
  toggleFoldersMoreOpen: () =>
    e((o) => ({
      foldersMoreOpen: !o.foldersMoreOpen,
    })),
  setSurface: (o) => {
    if (!isSurfaceAvailable(o)) return;
    const r = t().surface;
    (r !== o && markActivity(`switching from ${surfaceLabels[r]} to ${surfaceLabels[o]}`),
      e({
        surface: o,
      }));
  },
  setBrowserTab: (o) => {
    try {
      localStorage.setItem(BROWSER_TAB_STORAGE_KEY, o);
    } catch {}
    e({
      browserTab: o,
    });
  },
  showBrowserSite: (o) => {
    (t().closeSettings(), t().setAiAssistantOpen(false), t().setBrowserTab(o), t().setSurface("browser"));
  },
  setActiveAccount: (o) => {
    const { threads, selectedThreadId } = t(),
      l = (h) => h.mailbox === "inbox" && (o === "all" || h.accountId === o),
      c = selectedThreadId ? threads.find((h) => h.id === selectedThreadId) : undefined,
      f = c && l(c) ? c : threads.find(l);
    e({
      surface: "mail",
      activeMailbox: "inbox",
      activeAccountId: o,
      unreadFirstPlaced: null,
      selectedThreadId: f?.id ?? null,
    });
  },
  setActiveMailbox: (o, r = false) => {
    const { threads, activeAccountId } = t(),
      c = resolveAccountIdForMailbox(o, activeAccountId);
    let f = null;
    (r &&
      (f =
        threads.find((p) => (c !== "all" && p.accountId !== c ? false : inMailboxView(p, o)))?.id ?? null),
      e({
        surface: "mail",
        activeMailbox: o,
        unreadFirstPlaced: null,
        selectedThreadId: f,
      }));
  },
  setInboxListMode: (o) =>
    e({
      inboxListMode: o,
      unreadFirstPlaced: null,
    }),
  rememberUnreadFirstPlacement: (o) => {
    const r = t().unreadFirstPlaced,
      s = r ? o.filter((c) => !r.has(c.id)) : o;
    if (r && !s.length) return;
    const l = new Map(r);
    for (const c of s) l.set(c.id, c.isUnread);
    e({
      unreadFirstPlaced: l,
    });
  },
});
let searchRequestCounter = 0;
const SEARCH_DEBOUNCE_MS = 150,
  createSearchSlice = (e, t) => ({
    searchOpen: false,
    searchQuery: "",
    matchedSearchIds: null,
    setSearchOpen: (o) => {
      (o || searchRequestCounter++,
        e({
          searchOpen: o,
          ...(o
            ? {}
            : {
                searchQuery: "",
                matchedSearchIds: null,
                unreadFirstPlaced: null,
              }),
        }));
    },
    setSearchQuery: async (o) => {
      const r = ++searchRequestCounter;
      if (
        (e({
          searchQuery: o,
          unreadFirstPlaced: null,
        }),
        !o.trim())
      ) {
        e({
          matchedSearchIds: null,
        });
        return;
      }
      if ((await new Promise((l) => setTimeout(l, SEARCH_DEBOUNCE_MS)), r !== searchRequestCounter)) return;
      let s;
      try {
        s = await centralControlApi.searchThreads(o);
      } catch (l) {
        r === searchRequestCounter &&
          (e({
            matchedSearchIds: [],
          }),
          t().showUndoBanner(getIpcErrorMessage(l, "Search didn’t work. Try again.")));
        return;
      }
      r === searchRequestCounter &&
        e({
          matchedSearchIds: s,
        });
    },
  }),
  minuteTickListeners = new Set();
let minuteTickTimer = 0,
  wakeUnsubscribe;
function scheduleMinuteTick() {
  (window.clearTimeout(minuteTickTimer),
    (minuteTickTimer = window.setTimeout(notifyMinuteTick, 6e4 - (Date.now() % 6e4) + 50)));
}
function notifyMinuteTick() {
  scheduleMinuteTick();
  for (const e of minuteTickListeners) e();
}
function subscribeToMinuteTick(e) {
  return (
    minuteTickListeners.add(e),
    minuteTickListeners.size === 1 &&
      (document.addEventListener("visibilitychange", notifyMinuteTick),
      window.addEventListener("focus", notifyMinuteTick),
      (wakeUnsubscribe = centralControlApi.onWoke?.(notifyMinuteTick)),
      scheduleMinuteTick()),
    () => {
      (minuteTickListeners.delete(e),
        !(minuteTickListeners.size > 0) &&
          (window.clearTimeout(minuteTickTimer),
          document.removeEventListener("visibilitychange", notifyMinuteTick),
          window.removeEventListener("focus", notifyMinuteTick),
          wakeUnsubscribe?.(),
          (wakeUnsubscribe = undefined)));
    }
  );
}
function getCurrentMinute() {
  const e = Date.now();
  return e - (e % 6e4);
}
function useCurrentMinute() {
  return React.useSyncExternalStore(subscribeToMinuteTick, getCurrentMinute);
}
function useNowEverySecond(e) {
  const [t, o] = React.useState(() => Date.now());
  return (
    React.useEffect(() => {
      if (!e) return;
      o(Date.now());
      const r = window.setInterval(() => o(Date.now()), 1e3);
      return () => window.clearInterval(r);
    }, [e]),
    t
  );
}
function useDayChangeTimestamp(e) {
  const t = React.useCallback(() => formatDateKey(toTimeZoneDate(Date.now(), e)), [e]),
    o = React.useSyncExternalStore(subscribeToMinuteTick, t),
    [r, s] = React.useState(() => ({
      day: o,
      at: Date.now(),
    }));
  return (
    r.day !== o &&
      s({
        day: o,
        at: Date.now(),
      }),
    r.at
  );
}
function toTimeZoneDate(e, t) {
  const o = typeof e == "string" ? Date.parse(e) : typeof e == "number" ? e : e.getTime();
  return t ? toZonedLocalDate(o, t) : new Date(o);
}
function applyTimeZoneToDate(e, t) {
  return t ? reinterpretLocalDateInTimeZone(e, t) : e;
}
function convertEventToTimeZone(e, t) {
  return !t || e.isAllDay
    ? e
    : {
        ...e,
        startAt: toTimeZoneDate(e.startAt, t).toISOString(),
        endAt: toTimeZoneDate(e.endAt, t).toISOString(),
      };
}
function formatTimeRangeWithZone(e, t, o) {
  return o
    ? `${formatTimeRangeAcrossDays(toTimeZoneDate(e, o).toISOString(), toTimeZoneDate(t, o).toISOString())} ${getTimeZoneAbbreviation(o, Date.parse(e))}`
    : formatTimeRangeAcrossDays(e, t);
}
function formatEventWhen(e, t) {
  if (e.isAllDay) return formatEventDateRange(e.startAt, e.endAt);
  const o = toTimeZoneDate(e.startAt, t);
  if (isSameDay(o, toTimeZoneDate(Date.parse(e.endAt) - 1, t)))
    return `${formatWeekdayDate(o)}, ${formatTimeRangeWithZone(e.startAt, e.endAt, t)}`;
  const r = toTimeZoneDate(e.endAt, t),
    s = t ? ` ${getTimeZoneAbbreviation(t, Date.parse(e.startAt))}` : "";
  return `${formatWeekdayDate(o)}, ${formatTime(o.toISOString())} – ${formatWeekdayDate(r)}, ${formatTime(r.toISOString())}${s}`;
}
const MS_PER_DAY2 = 864e5;
function resolveDroppedEventTimes(e, t, o) {
  const { day } = t;
  if (e.isAllDay) {
    const h = new Date(e.startAt),
      p = Math.round(
        (getEventEndDate(e).getTime() - new Date(h.getFullYear(), h.getMonth(), h.getDate()).getTime()) / MS_PER_DAY2,
      );
    return {
      ...getDayRangeIso(day, new Date(day.getFullYear(), day.getMonth(), day.getDate() + Math.max(0, p))),
      isAllDay: true,
    };
  }
  const s = toTimeZoneDate(e.startAt, o),
    l = t.minute ?? s.getHours() * 60 + s.getMinutes(),
    c = applyTimeZoneToDate(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, l), o).getTime(),
    f = Date.parse(e.endAt) - Date.parse(e.startAt);
  return {
    startAt: new Date(c).toISOString(),
    endAt: new Date(c + f).toISOString(),
    isAllDay: false,
  };
}
function buildEventCopyInput(e, t) {
  const o =
    e.meetingUrl && (e.videoProvider === "meet" || e.videoProvider === "teams") && !findMeetingUrl(e.location, e.notes);
  return {
    accountId: e.accountId,
    ...(!e.readOnly && e.calendarId
      ? {
          calendarId: e.calendarId,
        }
      : {}),
    title: e.title,
    ...t,
    tone: e.tone,
    ...(e.location
      ? {
          location: e.location,
        }
      : {}),
    ...(e.notes
      ? {
          notes: e.notes,
        }
      : {}),
    ...(!t.isAllDay && e.alertMinutes
      ? {
          alertMinutes: e.alertMinutes,
        }
      : {}),
    ...(e.highlight
      ? {
          highlight: e.highlight,
        }
      : {}),
    ...(o && !t.isAllDay
      ? {
          videoProvider: e.videoProvider,
        }
      : {}),
  };
}
function buildEventShareText(e, t) {
  const o = [e.title, formatEventWhen(e, t)];
  return (
    e.location && e.location !== e.meetingUrl && o.push(e.location),
    e.meetingUrl && o.push(e.meetingUrl),
    o.join(`
`)
  );
}
const TWO_MINUTES_MS = 2 * 6e4;
async function restoreDeletedEvent(e) {
  const { getState, setState } = getWindowState();
  let r;
  try {
    r = await centralControlApi.undoDeleteCalendarEvent(e.id, e);
  } catch (s) {
    getState().showUndoBanner(getIpcErrorMessage(s, `Couldn’t bring back “${e.title}”`));
    return;
  }
  if (r) {
    const s = r;
    (setState((l) => ({
      events: [...l.events.filter((c) => c.id !== s.id), s].sort((c, f) => c.startAt.localeCompare(f.startAt)),
    })),
      getState().showUndoBanner(`Restored “${s.title}”`));
    return;
  }
  try {
    await getState().createEvent({
      accountId: e.accountId,
      calendarId: e.calendarId,
      title: e.title,
      startAt: e.startAt,
      endAt: e.endAt,
      isAllDay: e.isAllDay,
      tone: e.tone,
      location: e.location,
      meetingUrl: e.meetingUrl,
      attendees: e.attendees.filter((s) => s.includes("@")),
      notes: e.notes,
      alertMinutes: e.alertMinutes,
      highlight: e.highlight,
    });
  } catch (s) {
    getState().showUndoBanner(getIpcErrorMessage(s, `Couldn’t bring back “${e.title}”`));
  }
}
const compareEventsByStart = (e, t) => e.startAt.localeCompare(t.startAt);
async function undoEventCopy(e) {
  const { getState, setState } = getWindowState();
  setState((r) => ({
    events: r.events.filter((s) => s.id !== e.id),
  }));
  try {
    await centralControlApi.deleteCalendarEvent(e.id);
  } catch (r) {
    (setState((s) => ({
      events: s.events.some((l) => l.id === e.id) ? s.events : [...s.events, e].sort(compareEventsByStart),
    })),
      getState().showUndoBanner(getIpcErrorMessage(r, `Couldn’t take back the copy of “${e.title}”`)));
    return;
  }
  getState().showUndoBanner(`Took back the copy of “${e.title}”`);
}
async function restoreDeletedEventSeries(e, t) {
  const { getState, setState } = getWindowState();
  let s;
  try {
    s = await centralControlApi.undoDeleteCalendarSeries(e);
  } catch (f) {
    getState().showUndoBanner(getIpcErrorMessage(f, `Couldn’t bring back “${t}”`));
    return;
  }
  if (!s) {
    getState().showUndoBanner(`“${t}” is already off the calendar`);
    return;
  }
  const l = s,
    c = new Set(l.map((f) => f.id));
  (setState((f) => ({
    events: [...f.events.filter((h) => !c.has(h.id)), ...l].sort((h, p) => h.startAt.localeCompare(p.startAt)),
  })),
    getState().showUndoBanner(`Restored “${t}” and every repeat`));
}
function getAvailableSeriesScopes(e, t, o = false) {
  const r = e.series?.id;
  if (!r) return ["one"];
  const s =
      r.startsWith(SERIES_ID_PREFIX) &&
      e.id.startsWith(SERIES_EVENT_ID_PREFIX) &&
      !t.some((c) => c.series?.id === r && c.accountId === e.accountId && c.startAt < e.startAt),
    l = o ? [] : ["one"];
  return (s || l.push("following"), l.push("all"), l);
}
function formatEventDayLabel(e, t) {
  const o = Date.parse(e.startAt);
  return formatWeekdayDate(e.isAllDay || !t ? new Date(o) : toZonedLocalDate(o, t));
}
let pendingSeriesUndo = null;
function applySeriesChange(e) {
  const t = new Set(e.removed);
  getWindowState().setState((o) => ({
    events: [...o.events.filter((r) => !t.has(r.id)), ...e.added].sort(compareEventsByStart),
  }));
}
async function undoSeriesChange(e, t) {
  const { getState } = getWindowState();
  let r;
  try {
    r = await centralControlApi.undoCalendarSeriesChange(e.changeId);
  } catch (s) {
    getState().showUndoBanner(getIpcErrorMessage(s, `Couldn’t put “${t}” back`));
    return;
  }
  if (!r) {
    getState().showUndoBanner(`“${t}” has changed on its calendar already, so it can’t be put back`);
    return;
  }
  (applySeriesChange(r), getState().showUndoBanner(`Put “${t}” back as it was`));
}
function mergeCalendarColorSettings(e, t) {
  const o = {
    ...e,
  };
  return (
    "calendarColor" in t && (t.calendarColor ? (o.calendarColor = t.calendarColor) : delete o.calendarColor),
    "calendarColors" in t &&
      (t.calendarColors && Object.keys(t.calendarColors).length > 0
        ? (o.calendarColors = t.calendarColors)
        : delete o.calendarColors),
    o
  );
}
function hasHiddenCalendars(e) {
  const t = e.hiddenCalendarIds;
  if (!t?.length) return false;
  if (!e.calendars?.length) return true;
  const o = new Set(t);
  return e.calendars.some((r) => o.has(r.id));
}
async function persistCalendarVisibility(e) {
  const t = getWindowState()
    .getState()
    .accounts.filter((l) => {
      const c = e.get(l.id);
      return c === undefined ? false : c !== !!l.calendarHidden || (!c && (l.hiddenCalendarIds?.length ?? 0) > 0);
    });
  if (!t.length) return;
  const o = (l) =>
      getWindowState().setState((c) => ({
        accounts: c.accounts.map((f) => {
          const h = l.get(f.id);
          return h
            ? {
                ...f,
                ...h,
              }
            : f;
        }),
      })),
    r = new Map(
      t.map((l) => {
        const c = e.get(l.id),
          f = (l.hiddenCalendarIds?.length ?? 0) > 0;
        return [
          l.id,
          f
            ? {
                calendarHidden: c,
                hiddenCalendarIds: [],
              }
            : {
                calendarHidden: c,
              },
        ];
      }),
    ),
    s = new Map(
      t.map((l) => [
        l.id,
        (l.hiddenCalendarIds?.length ?? 0) > 0
          ? {
              calendarHidden: !!l.calendarHidden,
              hiddenCalendarIds: l.hiddenCalendarIds,
            }
          : {
              calendarHidden: !!l.calendarHidden,
            },
      ]),
    );
  o(r);
  try {
    await Promise.all([...r].map(([l, c]) => centralControlApi.updateAccount(l, c)));
  } catch (l) {
    (o(s), getWindowState().getState().showUndoBanner(getIpcErrorMessage(l, "Couldn’t change which calendars show")));
  }
}
const createCalendarSlice = (e, t) => ({
    calendarViewMode: "week",
    calendarRightPanelOpen: true,
    meetWithQuery: "",
    inspectedEventId: null,
    eventAlerts: [],
    setCalendarViewMode: (o) =>
      e({
        calendarViewMode: o,
      }),
    toggleCalendarRightPanel: () =>
      e((o) => ({
        calendarRightPanelOpen: !o.calendarRightPanelOpen,
      })),
    setMeetWithQuery: (o) =>
      e({
        meetWithQuery: o,
      }),
    inspectEvent: (o) =>
      e({
        inspectedEventId: o,
      }),
    showEventAlerts: (o) =>
      e((r) => {
        const s = new Set(o.map((f) => f.id)),
          l = Date.now();
        return {
          eventAlerts: [...r.eventAlerts.filter((f) => !s.has(f.id) && Date.parse(f.endAt) > l), ...o],
        };
      }),
    dismissEventAlert: (o) =>
      e((r) => ({
        eventAlerts: r.eventAlerts.filter((s) => s.id !== o),
      })),
    availabilityDraft: null,
    editAvailability: (o) =>
      e({
        availabilityDraft: o,
      }),
    changeAvailability: (o) =>
      e((r) =>
        r.availabilityDraft
          ? {
              availabilityDraft: {
                ...r.availabilityDraft,
                ...o,
              },
            }
          : {},
      ),
    saveAvailability: async () => {
      const o = t().availabilityDraft;
      if (!o) return null;
      const { handPicked, ...s } = o;
      let l;
      try {
        l = await centralControlApi.saveAvailabilityOffer(s);
      } catch (c) {
        return (t().showUndoBanner(getIpcErrorMessage(c, "Couldn’t save the availability")), null);
      }
      return (
        e((c) => ({
          availabilityDraft: null,
          availabilityOffers: [l, ...c.availabilityOffers.filter((f) => f.id !== l.id)],
        })),
        l
      );
    },
    deleteAvailability: async (o) => {
      const r = t().availabilityOffers;
      e((s) => ({
        availabilityOffers: s.availabilityOffers.filter((l) => l.id !== o),
        availabilityDraft: s.availabilityDraft?.id === o ? null : s.availabilityDraft,
      }));
      try {
        (await centralControlApi.deleteAvailabilityOffer(o), t().showUndoBanner("Deleted the availability"));
      } catch (s) {
        (e({
          availabilityOffers: r,
        }),
          t().showUndoBanner(getIpcErrorMessage(s, "Couldn’t delete the availability")));
      }
    },
    createEvent: async (o, r) => {
      const s = await centralControlApi.createCalendarEvent(o),
        l = o.timeZone ?? getLocalTimeZone(),
        c = expandEventSeries(s, l, Date.now()),
        f = new Set(c.map((y) => y.id));
      if (
        (e((y) => ({
          events: [...y.events.filter((v) => !f.has(v.id)), ...c].sort((v, b) => v.startAt.localeCompare(b.startAt)),
        })),
        r?.quiet)
      )
        return;
      const h = s.series?.repeat,
        p = h
          ? describeRepeat(
              h,
              getSeriesStartDay({
                event: s,
                timeZone: l,
              }),
            )
          : "";
      t().showUndoBanner(p ? `Scheduled “${s.title}”, ${p[0].toLowerCase()}${p.slice(1)}` : `Scheduled “${s.title}”`);
    },
    updateEvent: async (o) => {
      let r;
      try {
        r = await centralControlApi.updateCalendarEvent(o);
      } catch (s) {
        t().showUndoBanner(getIpcErrorMessage(s, "Couldn’t change the event"));
        return;
      }
      r &&
        (e((s) => ({
          events: s.events.map((l) => (l.id === r.id ? r : l)).sort((l, c) => l.startAt.localeCompare(c.startAt)),
        })),
        t().showUndoBanner(`Updated “${r.title}”`));
    },
    changeEvent: async (o, r, s) => {
      const l = t().events.find((y) => y.id === o);
      if (!l) return (t().showUndoBanner("That event is no longer on the calendar"), false);
      const c = Object.fromEntries(
          Object.keys(r).map((y) => {
            const v = l[y];
            return [y, v === undefined && (y === "location" || y === "notes") ? "" : v];
          }),
        ),
        f = (y) =>
          e((v) => ({
            events: v.events
              .map((b) =>
                b.id === o
                  ? {
                      ...b,
                      ...y,
                    }
                  : b,
              )
              .sort(compareEventsByStart),
          }));
      f(r);
      let h;
      try {
        h = await centralControlApi.updateCalendarEvent({
          id: o,
          patch: r,
        });
      } catch (y) {
        return (f(c), t().showUndoBanner(getIpcErrorMessage(y, `Couldn’t change “${l.title}”`)), false);
      }
      if (!h) return (f(c), t().showUndoBanner(`“${l.title}” is no longer on the calendar`), false);
      const p = h;
      return (
        e((y) => ({
          events: y.events.map((v) => (v.id === o ? p : v)).sort(compareEventsByStart),
        })),
        t().showUndoBanner(s, () => {
          t().changeEvent(o, c, `Put “${l.title}” back as it was`);
        }),
        true
      );
    },
    seriesChoice: null,
    chooseSeriesScope: (o) => (
      pendingSeriesUndo?.(null),
      new Promise((r) => {
        ((pendingSeriesUndo = (s) => {
          ((pendingSeriesUndo = null),
            e({
              seriesChoice: null,
            }),
            r(s));
        }),
          e({
            seriesChoice: o,
          }));
      })
    ),
    answerSeriesChoice: (o) => pendingSeriesUndo?.(o),
    changeEventAsking: async (o, r, s, l) => {
      const c = t().events.find((p) => p.id === o);
      if (!c?.series) return t().changeEvent(o, r, s("one"));
      const f = getAvailableSeriesScopes(c, t().events, !!l);
      let h = f.length === 1 ? f[0] : null;
      if (!h) {
        const p = (v) =>
          e((b) => ({
            events: b.events.map((w) => (w.id === o ? v : w)).sort(compareEventsByStart),
          }));
        p({
          ...c,
          ...r,
        });
        const y = formatEventDayLabel(c, normalizeOtherTimeZone(t().settings.calendarTimeZone));
        if (
          ((h = await t().chooseSeriesScope({
            eventId: o,
            scopes: f,
            title: c.title,
            day: y,
          })),
          p(c),
          !h)
        )
          return null;
      }
      return h === "one" ? t().changeEvent(o, r, s(h)) : t().changeEventSeries(o, r, h, s(h), l);
    },
    changeEventSeries: async (o, r, s, l, c) => {
      const f = t().events.find((y) => y.id === o);
      if (!f) return (t().showUndoBanner("That event is no longer on the calendar"), false);
      const h = (y) =>
        e((v) => ({
          events: v.events.map((b) => (b.id === o ? y : b)).sort(compareEventsByStart),
        }));
      h({
        ...f,
        ...r,
      });
      let p;
      try {
        p = await centralControlApi.changeCalendarSeries({
          id: o,
          patch: r,
          scope: s,
          ...(c
            ? {
                repeat: c,
              }
            : {}),
        });
      } catch (y) {
        return (h(f), t().showUndoBanner(getIpcErrorMessage(y, `Couldn’t change “${f.title}”`)), false);
      }
      return (
        applySeriesChange(p),
        t().showUndoBanner(l, () => {
          undoSeriesChange(p, f.title);
        }),
        true
      );
    },
    copiedEvent: null,
    copyEvent: (o) => {
      const r = t().events.find((l) => l.id === o);
      if (!r) return;
      (e({
        copiedEvent: r,
      }),
        navigator.clipboard
          ?.writeText(buildEventShareText(r, normalizeOtherTimeZone(t().settings.calendarTimeZone)))
          .catch(() => {}));
      const [s] = getShortcutKeys("pasteEvent", t().settings.shortcuts);
      t().showUndoBanner(
        s
          ? `Copied “${r.title}”. Point at a time and press ${formatShortcutLabel(s, IS_MAC)} to paste it.`
          : `Copied “${r.title}”. Right-click a time and choose Paste to paste it.`,
      );
    },
    pasteEvent: async (o, r) => {
      const s = t().accounts.find((h) => h.id === o.accountId),
        l = o.calendarId ? s?.calendars?.find((h) => h.id === o.calendarId) : undefined;
      let c = o;
      if (l && !l.canEdit) {
        const { calendarId, ...p } = o;
        c = p;
      }
      let f;
      try {
        f = await centralControlApi.createCalendarEvent(c);
      } catch (h) {
        t().showUndoBanner(getIpcErrorMessage(h, `Couldn’t paste “${o.title}”`));
        return;
      }
      (e((h) => ({
        events: [...h.events.filter((p) => p.id !== f.id), f].sort(compareEventsByStart),
      })),
        t().showUndoBanner(r, () => {
          undoEventCopy(f);
        }));
    },
    highlightEvent: async (o, r) => {
      const s = t().events.find((f) => f.id === o),
        l = s?.highlight ?? null;
      if (!s || l === r) return;
      const c = (f) =>
        e((h) => ({
          events: h.events.map((p) => {
            if (p.id !== o) return p;
            const { highlight, ...v } = p;
            return f
              ? {
                  ...v,
                  highlight: f,
                }
              : v;
          }),
        }));
      c(r);
      try {
        await centralControlApi.updateCalendarEvent({
          id: o,
          patch: {
            highlight: r ?? undefined,
          },
        });
      } catch (f) {
        (c(l), t().showUndoBanner(getIpcErrorMessage(f, `Couldn’t change the color of “${s.title}”`)));
        return;
      }
      t().showUndoBanner(
        r ? `Colored “${s.title}” ${getLabelColorName(r).toLowerCase()}` : `“${s.title}” is back to its default color`,
        () => {
          t().highlightEvent(o, l);
        },
      );
    },
    deleteEvent: async (o) => {
      const r = t().events.find((s) => s.id === o);
      if (r) {
        e((s) => ({
          events: s.events.filter((l) => l.id !== o),
        }));
        try {
          await centralControlApi.deleteCalendarEvent(o);
        } catch (s) {
          (e((l) => ({
            events: l.events.some((c) => c.id === o)
              ? l.events
              : [...l.events, r].sort((c, f) => c.startAt.localeCompare(f.startAt)),
          })),
            t().showUndoBanner(getIpcErrorMessage(s, `Couldn’t delete “${r.title}”`)));
          return;
        }
        t().showUndoBanner(`Deleted “${r.title}”`, () => {
          restoreDeletedEvent(r);
        });
      }
    },
    deleteEventSeries: async (o) => {
      const r = t().events.find((v) => v.id === o),
        s = r?.series?.id;
      if (!r || !s) return;
      const l = getPrimaryCalendarId(t().accounts.find((v) => v.id === r.accountId)),
        c = (v) => (!v || v === "primary" || v === l ? "" : v),
        f = c(r.calendarId),
        h = (v) =>
          v.series?.id === s &&
          v.accountId === r.accountId &&
          (s.startsWith(SERIES_ID_PREFIX) || c(v.calendarId) === f),
        p = t().events.filter(h);
      e((v) => ({
        events: v.events.filter((b) => !h(b)),
      }));
      let y;
      try {
        y = await centralControlApi.deleteCalendarSeries(o);
      } catch (v) {
        const b = new Set(p.map((w) => w.id));
        (e((w) => ({
          events: [...w.events.filter((S) => !b.has(S.id)), ...p].sort((S, C) => S.startAt.localeCompare(C.startAt)),
        })),
          t().showUndoBanner(getIpcErrorMessage(v, `Couldn’t delete “${r.title}”`)));
        return;
      }
      t().showUndoBanner(
        `Deleted “${r.title}” and every repeat`,
        y
          ? () => {
              restoreDeletedEventSeries(y, r.title);
            }
          : undefined,
      );
    },
    deleteEventFrom: async (o) => {
      const r = t().events.find((b) => b.id === o),
        s = r?.series?.id;
      if (!r || !s) return;
      const l = getPrimaryCalendarId(t().accounts.find((b) => b.id === r.accountId)),
        c = (b) => (!b || b === "primary" || b === l ? "" : b),
        f = c(r.calendarId),
        h = (b) =>
          b.series?.id === s &&
          b.accountId === r.accountId &&
          (s.startsWith(SERIES_ID_PREFIX) || c(b.calendarId) === f) &&
          b.startAt >= r.startAt,
        p = t().events.filter(h);
      e((b) => ({
        events: b.events.filter((w) => !h(w)),
      }));
      let y;
      try {
        y = await centralControlApi.deleteCalendarSeriesFrom(o);
      } catch (b) {
        const w = new Set(p.map((S) => S.id));
        (e((S) => ({
          events: [...S.events.filter((C) => !w.has(C.id)), ...p].sort(compareEventsByStart),
        })),
          t().showUndoBanner(getIpcErrorMessage(b, `Couldn’t delete “${r.title}”`)));
        return;
      }
      applySeriesChange(y);
      const v = formatEventDayLabel(r, normalizeOtherTimeZone(t().settings.calendarTimeZone));
      t().showUndoBanner(`Deleted “${r.title}” from ${v} on`, () => {
        undoSeriesChange(y, r.title);
      });
    },
    briefsAsked: {},
    requestEventBrief: (o) => {
      const { settings, eventBriefs, briefsAsked } = t();
      if (!settings.eventNotes || eventBriefs.some((f) => f.eventId === o)) return;
      const c = briefsAsked[o];
      (c !== undefined && Date.now() - c < TWO_MINUTES_MS) ||
        (e((f) => ({
          briefsAsked: {
            ...f.briefsAsked,
            [o]: Date.now(),
          },
        })),
        centralControlApi.requestEventBrief?.(o).catch(() => {}));
    },
    saveEventBrief: async (o, r) => {
      const s = t().eventBriefs.find((c) => c.eventId === o),
        l = {
          eventId: o,
          text: condenseSummaryText(r),
          by: "you",
          updatedAt: new Date().toISOString(),
        };
      (setPendingEventOverride(l),
        e((c) => ({
          eventBriefs: upsertEventById(c.eventBriefs, l),
        })));
      try {
        const c = await centralControlApi.saveEventBrief?.(o, r);
        return (
          c &&
            e((f) => ({
              eventBriefs: upsertEventById(f.eventBriefs, c),
            })),
          true
        );
      } catch (c) {
        return (
          e((f) => ({
            eventBriefs: s ? upsertEventById(f.eventBriefs, s) : f.eventBriefs.filter((h) => h.eventId !== o),
          })),
          t().showUndoBanner(getIpcErrorMessage(c, "Couldn’t save the note")),
          false
        );
      } finally {
        clearPendingEventOverride(l);
      }
    },
    rewriteEventBrief: async (o) => {
      const r = t().eventBriefs.find((s) => s.eventId === o);
      e((s) => ({
        eventBriefs: s.eventBriefs.filter((l) => l.eventId !== o),
        briefsAsked: {
          ...s.briefsAsked,
          [o]: Date.now(),
        },
      }));
      try {
        await centralControlApi.rewriteEventBrief?.(o);
      } catch (s) {
        (r &&
          e((l) => ({
            eventBriefs: upsertEventById(l.eventBriefs, r),
          })),
          t().showUndoBanner(getIpcErrorMessage(s, "Couldn’t write the note again")));
      }
    },
    toggleAccountCalendarVisibility: async (o) => {
      const r = t().accounts.find((l) => l.id === o);
      if (!r) return;
      const s = !r.calendarHidden && !hasHiddenCalendars(r);
      await persistCalendarVisibility(new Map([[o, s]]));
    },
    toggleSubCalendarVisibility: async (o, r) => {
      const s = t().accounts.find((v) => v.id === o),
        l = (s?.calendars ?? []).map((v) => v.id);
      if (!s || !l.length || !l.includes(r)) return;
      const c = new Set(s.hiddenCalendarIds ?? []),
        f = new Set(s.calendarHidden ? [] : l.filter((v) => !c.has(v)));
      f.delete(r) || f.add(r);
      const h = l.filter((v) => !f.has(v)),
        p =
          h.length === l.length
            ? {
                calendarHidden: true,
                hiddenCalendarIds: [],
              }
            : h.length === 0
              ? {
                  calendarHidden: false,
                  hiddenCalendarIds: [],
                }
              : {
                  calendarHidden: false,
                  hiddenCalendarIds: h,
                },
        y = {
          calendarHidden: s.calendarHidden,
          hiddenCalendarIds: s.hiddenCalendarIds,
        };
      e((v) => ({
        accounts: v.accounts.map((b) =>
          b.id === o
            ? {
                ...b,
                ...p,
              }
            : b,
        ),
      }));
      try {
        await centralControlApi.updateAccount(o, p);
      } catch (v) {
        (e((b) => ({
          accounts: b.accounts.map((w) =>
            w.id === o
              ? {
                  ...w,
                  ...y,
                }
              : w,
          ),
        })),
          t().showUndoBanner(getIpcErrorMessage(v, "Couldn’t change which calendars show")));
      }
    },
    setCalendarsShown: (o, r) => persistCalendarVisibility(new Map(o.map((s) => [s, !r]))),
    showOnlyCalendars: (o) => {
      const r = new Set(o);
      return persistCalendarVisibility(new Map(t().accounts.map((s) => [s.id, !r.has(s.id)])));
    },
    showOnlySubCalendar: async (o, r) => {
      const s = t().accounts,
        l = s.find((b) => b.id === o);
      if (!l || !l.calendars?.some((b) => b.id === r)) return;
      const c = new Map(),
        f = new Map(),
        h = l.calendars.filter((b) => b.id !== r).map((b) => b.id),
        p = l.hiddenCalendarIds ?? [];
      (l.calendarHidden || p.length !== h.length || p.some((b, w) => b !== h[w])) &&
        (c.set(l.id, {
          calendarHidden: false,
          hiddenCalendarIds: h,
        }),
        f.set(l.id, {
          calendarHidden: l.calendarHidden,
          hiddenCalendarIds: l.hiddenCalendarIds,
        }));
      for (const b of s) {
        if (b.id === o) continue;
        const w = (b.hiddenCalendarIds?.length ?? 0) > 0;
        (!b.calendarHidden || w) &&
          (c.set(
            b.id,
            w
              ? {
                  calendarHidden: true,
                  hiddenCalendarIds: [],
                }
              : {
                  calendarHidden: true,
                },
          ),
          f.set(
            b.id,
            w
              ? {
                  calendarHidden: !!b.calendarHidden,
                  hiddenCalendarIds: b.hiddenCalendarIds,
                }
              : {
                  calendarHidden: !!b.calendarHidden,
                },
          ));
      }
      if (c.size === 0) return;
      const v = (b) =>
        e((w) => ({
          accounts: w.accounts.map((S) => {
            const C = b.get(S.id);
            return C
              ? {
                  ...S,
                  ...C,
                }
              : S;
          }),
        }));
      v(c);
      try {
        await Promise.all([...c].map(([b, w]) => centralControlApi.updateAccount(b, w)));
      } catch (b) {
        (v(f), t().showUndoBanner(getIpcErrorMessage(b, "Couldn’t change which calendars show")));
      }
    },
    setAccountCalendarColor: async (o, r) => {
      const s = t().accounts.find((C) => C.id === o);
      if (!s) return;
      let l;
      if (r === null) l = null;
      else {
        const C = toValidHexColor(r);
        if (!C) return;
        l = C;
      }
      const c = toValidHexColor(s.calendarColor) ?? null,
        f = s.calendarColors
          ? {
              ...s.calendarColors,
            }
          : undefined,
        h = !hasMultipleCalendars(s) && !!(f && Object.keys(f).length > 0);
      if (c === l && !h) return;
      const p = {
          calendarColor: l,
          ...(h
            ? {
                calendarColors: null,
              }
            : {}),
        },
        y = {
          calendarColor: l ?? "",
          ...(h
            ? {
                calendarColors: {},
              }
            : {}),
        },
        v = {
          calendarColor: s.calendarColor ?? null,
          ...(h
            ? {
                calendarColors: f ?? null,
              }
            : {}),
        },
        b = {
          calendarColor: s.calendarColor ?? "",
          ...(h
            ? {
                calendarColors: f ?? {},
              }
            : {}),
        },
        w = (C) =>
          e((E) => ({
            accounts: E.accounts.map((A) => (A.id === o ? mergeCalendarColorSettings(A, C) : A)),
          }));
      w(p);
      try {
        await centralControlApi.updateAccount(o, y);
      } catch (C) {
        (w(v), t().showUndoBanner(getIpcErrorMessage(C, `Couldn’t change ${s.email}’s calendar color`)));
        return;
      }
      const S = (C) => {
        if (C) return `Colored ${s.email}’s calendar ${describeHexColor(C).toLowerCase()}`;
        const E = resolveAccountColor(s, t().profiles, t().settings.calendarColorLevel).inheritedName;
        return E ? `${s.email}’s calendar is back to ${E}’s color` : `${s.email}’s calendar is back to default color`;
      };
      t().showUndoBanner(S(l), () => {
        if (!h) {
          t().setAccountCalendarColor(o, c);
          return;
        }
        (w(v),
          centralControlApi
            .updateAccount(o, b)
            .then(() => {
              t().showUndoBanner(S(c));
            })
            .catch((C) => {
              (w(p), t().showUndoBanner(getIpcErrorMessage(C, `Couldn’t restore ${s.email}’s calendar color`)));
            }));
      });
    },
    setSubCalendarColor: async (o, r, s) => {
      const l = t().accounts.find((C) => C.id === o);
      if (!l || !hasMultipleCalendars(l)) return;
      const c = l.calendars?.find((C) => C.id === r);
      if (!c) return;
      let f;
      if (s === null) f = null;
      else {
        const C = toValidHexColor(s);
        if (!C) return;
        f = C;
      }
      const h = getValidCalendarColors(l),
        p = Object.hasOwn(h, r) ? h[r] : null;
      if (p === f) return;
      const y = {
        ...h,
      };
      f ? (y[r] = f) : delete y[r];
      const v = Object.keys(y).length > 0 ? y : undefined,
        b = l.calendarColors
          ? {
              ...l.calendarColors,
            }
          : undefined,
        w = (C) =>
          e((E) => ({
            accounts: E.accounts.map((A) =>
              A.id === o
                ? mergeCalendarColorSettings(A, {
                    calendarColors: C ?? null,
                  })
                : A,
            ),
          }));
      w(v);
      try {
        await centralControlApi.updateAccount(o, {
          calendarColors: v ?? {},
        });
      } catch (C) {
        (w(b), t().showUndoBanner(getIpcErrorMessage(C, `Couldn’t change ${c.name}’s color`)));
        return;
      }
      const S = resolveSubCalendarColor(l, r, t().profiles, t().settings.calendarColorLevel).inheritedName;
      t().showUndoBanner(
        f
          ? `Colored “${c.name}” ${describeHexColor(f).toLowerCase()}`
          : S
            ? `“${c.name}” is back to ${S}’s color`
            : `“${c.name}” is back to default color`,
        () => {
          t().setSubCalendarColor(o, r, p);
        },
      );
    },
    resetCalendarColors: async (o) => {
      const { accounts, profiles } = t(),
        l = o.kind === "account" && !!o.subCalendarsOnly;
      let c;
      if (o.kind === "all") c = accounts;
      else if (o.kind === "profile")
        c = accounts.filter((w) => getProfileColorForAccount(w.id, profiles).profile?.id === o.profileId);
      else if (o.kind === "no-profile")
        c = accounts.filter((w) => getProfileColorForAccount(w.id, profiles).profile === null);
      else {
        const w = accounts.find((S) => S.id === o.accountId);
        c = w ? [w] : [];
      }
      const f = new Map(),
        h = new Map(),
        p = new Map(),
        y = new Map();
      for (const w of c) {
        const S = !l && !!w.calendarColor,
          C = !!(w.calendarColors && Object.keys(w.calendarColors).length > 0);
        if (!S && !C) continue;
        (f.set(w.id, {
          ...(S
            ? {
                calendarColor: null,
              }
            : {}),
          ...(C
            ? {
                calendarColors: null,
              }
            : {}),
        }),
          h.set(w.id, {
            ...(S
              ? {
                  calendarColor: "",
                }
              : {}),
            ...(C
              ? {
                  calendarColors: {},
                }
              : {}),
          }));
        const E = w.calendarColors
          ? {
              ...w.calendarColors,
            }
          : null;
        (p.set(w.id, {
          ...(S
            ? {
                calendarColor: w.calendarColor ?? null,
              }
            : {}),
          ...(C
            ? {
                calendarColors: E,
              }
            : {}),
        }),
          y.set(w.id, {
            ...(S
              ? {
                  calendarColor: w.calendarColor ?? "",
                }
              : {}),
            ...(C
              ? {
                  calendarColors: E ?? {},
                }
              : {}),
          }));
      }
      if (f.size === 0) return;
      const v = (w) =>
        e((S) => ({
          accounts: S.accounts.map((C) => {
            const E = w.get(C.id);
            return E ? mergeCalendarColorSettings(C, E) : C;
          }),
        }));
      v(f);
      try {
        await Promise.all([...h].map(([w, S]) => centralControlApi.updateAccount(w, S)));
      } catch (w) {
        (v(p), t().showUndoBanner(getIpcErrorMessage(w, "Couldn’t reset calendar colors")));
        return;
      }
      const b =
        o.kind === "all"
          ? "Reset all custom calendar colors"
          : o.kind === "profile"
            ? (() => {
                const w = profiles.find((S) => S.id === o.profileId);
                return w ? `Reset ${w.name}’s custom calendar colors` : "Reset custom calendar colors";
              })()
            : o.kind === "account"
              ? l
                ? `Reset ${c[0].email}’s sub-calendar colors`
                : `Reset ${c[0].email}’s custom calendar colors`
              : "Reset custom calendar colors";
      t().showUndoBanner(b, () => {
        (v(p),
          Promise.all([...y].map(([w, S]) => centralControlApi.updateAccount(w, S)))
            .then(() => {
              t().showUndoBanner("Restored custom calendar colors");
            })
            .catch((w) => {
              (v(f), t().showUndoBanner(getIpcErrorMessage(w, "Couldn’t restore custom calendar colors")));
            }));
      });
    },
  }),
  UNDO_BANNER_TIMEOUT_MS = 1e4;
let undoBannerTimer = null,
  undoSendBannerTimer = null,
  activeAiAssistantRequest = null;
const createUiSlice = (e, t) => ({
    aiBriefPending: {},
    aiBriefErrors: {},
    commandOpen: false,
    settingsOpen: false,
    settingsTab: "accounts",
    jobSettingsPage: "details",
    profileDetails: null,
    aiAssistantOpen: false,
    aiAssistantLoading: false,
    aiAssistantPartial: null,
    aiTurns: [],
    aiPanelThreadId: null,
    undoBanner: null,
    undoSendBanner: null,
    setCommandOpen: (o) =>
      e({
        commandOpen: o,
      }),
    openSettings: (o = "accounts", r) =>
      e({
        settingsOpen: true,
        settingsTab: isBrowserTabAvailable(o) ? o : "accounts",
        profileDetails: null,
        ...(r
          ? {
              jobSettingsPage: r,
            }
          : {}),
      }),
    setJobSettingsPage: (o) =>
      e({
        jobSettingsPage: o,
      }),
    openProfileDetails: (o, r = "personal", s) => {
      (t().openSettings("profiles"),
        e({
          profileDetails: {
            profileId: o,
            section: r,
            ...(s
              ? {
                  mailbox: s,
                }
              : {}),
          },
        }));
    },
    closeProfileDetails: () =>
      e({
        profileDetails: null,
      }),
    closeSettings: () =>
      e({
        settingsOpen: false,
        profileDetails: null,
      }),
    setAiAssistantOpen: (o) => {
      (e({
        aiAssistantOpen: o,
      }),
        o && centralControlApi.prepareAi?.().catch(() => {}));
    },
    sendAiPrompt: async (o) => {
      const r = o.trim();
      if (!r) return;
      const s = {
          id: `usr-${crypto.randomUUID()}`,
          role: "user",
          content: r,
          createdAt: new Date().toISOString(),
        },
        l = crypto.randomUUID();
      activeAiAssistantRequest = l;
      const c = t()
        .aiTurns.filter((f) => !f.error)
        .slice(-8)
        .map(({ role, content }) => ({
          role,
          content,
        }));
      e((f) => ({
        aiAssistantOpen: true,
        aiAssistantLoading: true,
        aiAssistantPartial: null,
        aiTurns: [...f.aiTurns, s],
      }));
      try {
        const f = await centralControlApi.askAiAssistant({
          prompt: r,
          activeAccountId: t().activeAccountId,
          selectedThreadId: t().selectedThreadId,
          history: c,
          requestId: l,
        });
        if (activeAiAssistantRequest !== l) return;
        ((activeAiAssistantRequest = null),
          e((h) => ({
            aiAssistantLoading: false,
            aiAssistantPartial: null,
            aiTurns: [...h.aiTurns, f],
          })));
      } catch (f) {
        if (activeAiAssistantRequest !== l) return;
        ((activeAiAssistantRequest = null),
          e((h) => ({
            aiAssistantLoading: false,
            aiAssistantPartial: null,
            aiTurns: [
              ...h.aiTurns,
              {
                id: `err-${crypto.randomUUID()}`,
                role: "assistant",
                content: getIpcErrorMessage(f, "+ai couldn’t be reached. Try again."),
                error: true,
                createdAt: new Date().toISOString(),
              },
            ],
          })));
      }
    },
    retryAiPrompt: async () => {
      const o = t().aiTurns,
        r = o[o.length - 1],
        s = o[o.length - 2];
      !r?.error ||
        s?.role !== "user" ||
        (e({
          aiTurns: o.slice(0, -2),
        }),
        await t().sendAiPrompt(s.content));
    },
    clearAiChat: () => {
      ((activeAiAssistantRequest = null),
        e({
          aiTurns: [],
          aiAssistantLoading: false,
          aiAssistantPartial: null,
        }));
    },
    toggleAiPanelForThread: (o) =>
      e((r) => ({
        aiPanelThreadId: r.aiPanelThreadId === o ? null : o,
      })),
    requestAiBrief: async (o, fresh = false) => {
      const r = centralControlApi.generateThreadBrief;
      if (!r || t().aiBriefPending[o]) return;
      e((l) => {
        const { [o]: c, ...f } = l.aiBriefErrors;
        return {
          aiBriefPending: {
            ...l.aiBriefPending,
            [o]: true,
          },
          aiBriefErrors: f,
        };
      });
      let s;
      try {
        s = await r(o, fresh);
      } catch (l) {
        s = {
          thread: null,
          error: getIpcErrorMessage(l, "The summary could not be written."),
        };
      }
      e((l) => {
        const { [o]: c, ...f } = l.aiBriefPending,
          h = s.thread;
        return {
          aiBriefPending: f,
          ...(h
            ? {
                threads: l.threads.map((p) => (p.id === h.id ? h : p)),
              }
            : {}),
          ...(s.error
            ? {
                aiBriefErrors: {
                  ...l.aiBriefErrors,
                  [o]: s.error,
                },
              }
            : {}),
        };
      });
    },
    applyAiProgress: (o) => {
      o.requestId === activeAiAssistantRequest
        ? e({
            aiAssistantPartial: {
              text: o.text,
              thinking: o.thinking,
            },
          })
        : o.requestId === activeComposeAiRequest &&
          o.text &&
          e((r) => ({
            compose: {
              ...r.compose,
              body: o.text,
            },
          }));
    },
    showUndoBanner: (o, r, s = 5500) => {
      undoBannerTimer && clearTimeout(undoBannerTimer);
      const l = Date.now();
      (e({
        undoBanner: {
          id: l,
          message: o,
          onUndo: r,
        },
      }),
        (undoBannerTimer = setTimeout(() => {
          t().undoBanner?.id === l &&
            e({
              undoBanner: null,
            });
        }, s)));
    },
    showActionBanner: (o, r, s = 1e4) => {
      undoBannerTimer && clearTimeout(undoBannerTimer);
      const l = Date.now();
      (e({
        undoBanner: {
          id: l,
          message: o,
          onUndo: r.run,
          actionLabel: r.label,
        },
      }),
        (undoBannerTimer = setTimeout(() => {
          t().undoBanner?.id === l &&
            e({
              undoBanner: null,
            });
        }, s)));
    },
    dismissUndoBanner: () => {
      (undoBannerTimer && clearTimeout(undoBannerTimer),
        e({
          undoBanner: null,
        }));
    },
    showUndoSendBanner: (o) => {
      undoSendBannerTimer && clearTimeout(undoSendBannerTimer);
      const r = Date.now();
      (e({
        undoSendBanner: {
          id: r,
          message: "Sending…",
          onUndo: o,
        },
      }),
        (undoSendBannerTimer = setTimeout(() => {
          t().undoSendBanner?.id === r &&
            e({
              undoSendBanner: null,
            });
        }, UNDO_BANNER_TIMEOUT_MS)));
    },
    dismissUndoSendBanner: () => {
      (undoSendBannerTimer && clearTimeout(undoSendBannerTimer),
        e({
          undoSendBanner: null,
        }));
    },
  }),
  accessLevelPermissions = {
    send: new Set(["send", "mailbox", "delete", "calendar"]),
    triage: new Set(["mailbox", "delete", "calendar"]),
    "read-only": new Set(),
  },
  accessLevelOrder = ["send", "triage", "read-only"],
  accessLevelLabels = {
    send: "Send + Triage",
    triage: "Triage Only",
    "read-only": "Read-only",
  },
  accessLevelDescriptions = {
    send: "Sends mail, and changes the mailbox and calendar as you do here.",
    triage: "Changes the mailbox and calendar as you do here, but sends nothing.",
    "read-only": "Changes nothing in the mailbox: what you read, pin or move stays in this app.",
  };
function getAccountAccessLevel(e) {
  return e.accessLevel ?? "send";
}
function canAccountPerform(e, t) {
  return accessLevelPermissions[getAccountAccessLevel(e)].has(t);
}
function getRequiredAccessLevel(e) {
  return e === "send" ? "send" : "triage";
}
const accessActionDescriptions = {
  send: "send mail from it",
  mailbox: "change its mailbox",
  delete: "delete its mail forever",
  calendar: "change its calendar",
};
function getAccessDeniedMessage(e, t) {
  if (canAccountPerform(e, t)) return null;
  const r = getRequiredAccessLevel(t) === "send" ? "Send + Triage" : "Triage Only or Send + Triage";
  return `${e.email} is set to ${accessLevelLabels[getAccountAccessLevel(e)]} in Settings › Accounts. Set it to ${r} to ${accessActionDescriptions[t]}.`;
}
function isMatchingCalendarEvent(e, t, o) {
  if (e.readOnly) return false;
  if (e.id === o.eventId) return true;
  if (e.accountId !== t) return false;
  const sameTimes = e.title === o.title && e.startAt === o.startAt && e.endAt === o.endAt;
  if (!o.uid || e.iCalUid !== o.uid) return sameTimes;
  // An invitation to one time of a repeating meeting is that time, not the others sharing its UID.
  return !o.recurrenceId || e.recurrenceId === o.recurrenceId || e.series?.originalStartAt === o.recurrenceId || e.startAt === o.startAt;
}
const rsvpResponseLabels = {
  accepted: "Yes",
  tentative: "Maybe",
  declined: "No",
};
function formatRsvpConfirmation(e, t) {
  return t ? `Said ${rsvpResponseLabels[e]} to ${t}` : `Saved your answer: ${rsvpResponseLabels[e]}`;
}
const createMailActionsSlice = (e, t) => ({
    togglePin: async (o) => {
      const r = t().threads.find((c) => c.id === o);
      if (!r) return;
      const s = !r.isPinned;
      e((c) => ({
        threads: c.threads.map((f) =>
          f.id === o
            ? {
                ...f,
                isPinned: s,
              }
            : f,
        ),
      }));
      const l = new Map([
        [
          o,
          {
            isPinned: r.isPinned,
          },
        ],
      ]);
      (await applyOptimisticThreadState(
        [o],
        {
          isPinned: s,
        },
        () => mergeThreadPatches(l),
      )) &&
        t().showUndoBanner(s ? "Pinned conversation" : "Unpinned conversation", () => {
          (mergeThreadPatches(l),
            applyOptimisticThreadState([o], {
              isPinned: r.isPinned,
            }));
        });
    },
    togglePriority: async (o) => {
      const r = t().threads.find((h) => h.id === o);
      if (!r) return;
      const s = !r.isPriority,
        l = s ? "priority" : "people";
      e((h) => ({
        threads: h.threads.map((p) =>
          p.id === o
            ? {
                ...p,
                isPriority: s,
                smartCategory: l,
              }
            : p,
        ),
      }));
      const c = new Map([
        [
          o,
          {
            isPriority: r.isPriority,
            smartCategory: r.smartCategory,
          },
        ],
      ]);
      (await applyOptimisticThreadState(
        [o],
        {
          isPriority: s,
          smartCategory: l,
        },
        () => mergeThreadPatches(c),
      )) &&
        t().showUndoBanner(s ? "Marked as Priority" : "Removed Priority mark", () => {
          (mergeThreadPatches(c),
            applyOptimisticThreadState([o], {
              isPriority: r.isPriority,
              smartCategory: r.smartCategory,
            }));
        });
    },
    toggleMute: async (o) => {
      const r = t().threads.find((c) => c.id === o);
      if (!r) return;
      const s = !r.isMuted;
      e((c) => ({
        threads: c.threads.map((f) =>
          f.id === o
            ? {
                ...f,
                isMuted: s,
              }
            : f,
        ),
      }));
      const l = new Map([
        [
          o,
          {
            isMuted: r.isMuted,
          },
        ],
      ]);
      (await applyOptimisticThreadState(
        [o],
        {
          isMuted: s,
        },
        () => mergeThreadPatches(l),
      )) &&
        t().showUndoBanner(s ? "Muted thread notifications" : "Unmuted thread", () => {
          (mergeThreadPatches(l),
            applyOptimisticThreadState([o], {
              isMuted: r.isMuted,
            }));
        });
    },
    toggleSetAside: async (o) => {
      const r = t().threads.find((c) => c.id === o);
      if (!r) return;
      const s = !r.isSetAside;
      (s && t().openNextInList(new Set([o])),
        e((c) => {
          const f = c.threads.map((h) =>
            h.id === o
              ? {
                  ...h,
                  isSetAside: s,
                }
              : h,
          );
          return {
            threads: f,
            accounts: syncAccountUnreadCounts(c.accounts, f),
          };
        }));
      const l = new Map([
        [
          o,
          {
            isSetAside: r.isSetAside,
          },
        ],
      ]);
      (await applyOptimisticThreadState(
        [o],
        {
          isSetAside: s,
        },
        () => mergeThreadPatches(l),
      )) &&
        t().showUndoBanner(s ? "Set aside for later" : "Returned from Set Aside", () => {
          (mergeThreadPatches(l),
            e({
              selectedThreadId: o,
            }),
            applyOptimisticThreadState([o], {
              isSetAside: r.isSetAside,
            }));
        });
    },
    toggleUnread: async (o) => {
      const r = t().threads.find((c) => c.id === o);
      if (!r) return;
      const s = !r.isUnread;
      e((c) => {
        const f = c.threads.map((h) =>
          h.id === o
            ? {
                ...h,
                isUnread: s,
              }
            : h,
        );
        return {
          threads: f,
          accounts: syncAccountUnreadCounts(c.accounts, f),
        };
      });
      const l = new Map([
        [
          o,
          {
            isUnread: r.isUnread,
          },
        ],
      ]);
      (await applyOptimisticThreadState(
        [o],
        {
          isUnread: s,
        },
        () => mergeThreadPatches(l),
      )) &&
        t().showUndoBanner(s ? "Marked as unread" : "Marked as read", () => {
          (mergeThreadPatches(l),
            applyOptimisticThreadState([o], {
              isUnread: r.isUnread,
            }));
        });
    },
    markAllInboxRead: async () => {
      const { threads, activeAccountId } = t(),
        s = threads.filter(
          (f) =>
            f.mailbox === "inbox" &&
            f.isUnread &&
            !f.isSetAside &&
            (activeAccountId === "all" || f.accountId === activeAccountId),
        );
      if (!s.length) return;
      const l = new Set(s.map((f) => f.id));
      e((f) => {
        const h = f.threads.map((p) =>
          l.has(p.id)
            ? {
                ...p,
                isUnread: false,
              }
            : p,
        );
        return {
          threads: h,
          accounts: syncAccountUnreadCounts(f.accounts, h),
        };
      });
      const c = new Map(
        [...l].map((f) => [
          f,
          {
            isUnread: true,
          },
        ]),
      );
      (await applyOptimisticThreadState(
        [...l],
        {
          isUnread: false,
        },
        () => mergeThreadPatches(c),
      )) &&
        t().showUndoBanner("Marked all as read", () => {
          (mergeThreadPatches(c),
            applyOptimisticThreadState([...l], {
              isUnread: true,
            }));
        });
    },
    archiveThread: async (o) => {
      await t().moveThreadToFolder(o, "archive", "Marked as done");
    },
    moveThreadToFolder: async (o, r, s) => {
      const l = t().threads.find((f) => f.id === o);
      if (!l) return;
      (t().openNextInList(new Set([o])),
        e((f) => {
          const h = f.threads.map((p) =>
            p.id === o
              ? {
                  ...p,
                  mailbox: r,
                }
              : p,
          );
          return {
            threads: h,
            accounts: syncAccountUnreadCounts(f.accounts, h),
          };
        }));
      const c = new Map([
        [
          o,
          {
            mailbox: l.mailbox,
            folderId: l.folderId,
          },
        ],
      ]);
      (await applyOptimisticThreadState(
        [o],
        {
          mailbox: r,
        },
        () => mergeThreadPatches(c),
      )) &&
        t().showUndoBanner(s ?? `Moved to ${r}`, () => {
          (mergeThreadPatches(c),
            e({
              selectedThreadId: o,
            }),
            applyOptimisticThreadState([o], toMailboxPlace(l)));
        });
    },
    trashThread: async (o) => {
      const r = t().threads.find((c) => c.id === o);
      if (!r) return;
      (t().openNextInList(new Set([o])),
        e((c) => {
          const f = c.threads.map((h) =>
            h.id === o
              ? {
                  ...h,
                  mailbox: "trash",
                  isPinned: false,
                }
              : h,
          );
          return {
            threads: f,
            accounts: syncAccountUnreadCounts(c.accounts, f),
          };
        }));
      const s = new Map([
        [
          o,
          {
            mailbox: r.mailbox,
            folderId: r.folderId,
            isPinned: r.isPinned,
          },
        ],
      ]);
      (await applyOptimisticThreadState(
        [o],
        {
          mailbox: "trash",
          isPinned: false,
        },
        () => mergeThreadPatches(s),
      )) &&
        t().showUndoBanner("Moved to Trash", () => {
          (mergeThreadPatches(s),
            e({
              selectedThreadId: o,
            }),
            applyOptimisticThreadState([o], {
              ...toMailboxPlace(r),
              isPinned: r.isPinned,
            }));
        });
    },
    spamThread: async (o) => {
      await t().moveThreadToFolder(o, "spam", "Reported as spam");
    },
    markNotSpam: async (o) => {
      await t().moveThreadToFolder(o, "inbox", "Not spam · Moved to Inbox");
    },
    toggleSpam: async (o) => {
      const r = t().threads.find((s) => s.id === o);
      r && (r.mailbox === "spam" ? await t().markNotSpam(o) : await t().spamThread(o));
    },
    deleteAllSpam: async () => {
      const { threads, activeAccountId } = t(),
        s = resolveAccountIdForMailbox("spam", activeAccountId),
        l = threads.filter((h) => h.mailbox === "spam" && (s === "all" || h.accountId === s));
      if (!l.length) return;
      const c = new Set(l.map((h) => h.id)),
        f = (h) => {
          e((p) => {
            const y = p.threads.map((v) =>
              c.has(v.id)
                ? {
                    ...v,
                    mailbox: h,
                  }
                : v,
            );
            return {
              threads: y,
              accounts: syncAccountUnreadCounts(p.accounts, y),
            };
          });
        };
      (t().openNextInList(c),
        f("trash"),
        (await applyOptimisticThreadState(
          [...c],
          {
            mailbox: "trash",
          },
          () => f("spam"),
        )) &&
          t().showUndoBanner(
            l.length === 1 ? "Moved 1 spam conversation to Trash" : `Moved ${l.length} spam conversations to Trash`,
            () => {
              (f("spam"),
                applyOptimisticThreadState(
                  [...c],
                  {
                    mailbox: "spam",
                  },
                  () => f("trash"),
                ));
            },
          ));
    },
    deleteForever: async (o) => {
      if (!o.length) return;
      let r;
      try {
        r = await centralControlApi.deleteThreadsForever(o);
      } catch (y) {
        t().showUndoBanner(getIpcErrorMessage(y, "Couldn’t delete it forever. Try again."));
        return;
      }
      const { deleted, needsReconnect, heldByAccess } = r,
        f = new Set(deleted);
      (t().openNextInList(f),
        e((y) => ({
          threads: y.threads.filter((v) => !f.has(v.id)),
        })));
      const h = t().accounts.find((y) => heldByAccess.includes(y.id)),
        p = t().accounts.find((y) => needsReconnect.includes(y.id));
      deleted.length
        ? t().showUndoBanner(
            deleted.length === 1
              ? "Deleted 1 conversation forever"
              : `Deleted ${deleted.length.toLocaleString()} conversations forever`,
          )
        : h
          ? t().showUndoBanner(getAccessDeniedMessage(h, "delete") ?? `Couldn’t delete ${h.email}’s mail forever`)
          : p && t().showUndoBanner(`Reconnect ${p.email} to delete its mail forever`);
    },
    snoozeThread: async (o, r, s = "Snoozed") => {
      const l = t().threads.find((h) => h.id === o);
      if (!l) return;
      (t().openNextInList(new Set([o])),
        e((h) => {
          const p = h.threads.map((y) =>
            y.id === o
              ? {
                  ...y,
                  mailbox: "snoozed",
                  snoozedUntil: r,
                }
              : y,
          );
          return {
            threads: p,
            accounts: syncAccountUnreadCounts(h.accounts, p),
          };
        }));
      const c = new Map([
        [
          o,
          {
            mailbox: l.mailbox,
            folderId: l.folderId,
            snoozedUntil: l.snoozedUntil,
          },
        ],
      ]);
      (await applyOptimisticThreadState(
        [o],
        {
          mailbox: "snoozed",
          snoozedUntil: r,
        },
        () => mergeThreadPatches(c),
      )) &&
        t().showUndoBanner(s, () => {
          (mergeThreadPatches(c),
            e({
              selectedThreadId: o,
            }),
            applyOptimisticThreadState([o], {
              ...toMailboxPlace(l),
              snoozedUntil: l.snoozedUntil,
            }));
        });
    },
    snoozeThreadTomorrow: async (o) => {
      const r = new Date();
      (r.setDate(r.getDate() + 1),
        r.setHours(9, 0, 0, 0),
        await t().snoozeThread(o, r.toISOString(), "Snoozed until tomorrow 9:00 AM"));
    },
    setThreadReminder: async (o, r, s) => {
      const l = new Map([
        [
          o,
          {
            reminderAt: t().threads.find((c) => c.id === o)?.reminderAt ?? null,
          },
        ],
      ]);
      (e((c) => ({
        threads: c.threads.map((f) =>
          f.id === o
            ? {
                ...f,
                reminderAt: r,
              }
            : f,
        ),
      })),
        (await applyOptimisticThreadState(
          [o],
          {
            reminderAt: r,
          },
          () => mergeThreadPatches(l),
        )) && t().showUndoBanner(r ? (s ?? "Follow-up reminder set") : "Follow-up reminder cleared"));
    },
    changeThreadCategory: async (o, r) => {
      const s = t().threads.find((f) => f.id === o);
      if (!s) return;
      e((f) => ({
        threads: f.threads.map((h) =>
          h.id === o
            ? {
                ...h,
                smartCategory: r,
                isPriority: r === "priority",
              }
            : h,
        ),
      }));
      const l = new Map([
        [
          o,
          {
            smartCategory: s.smartCategory,
            isPriority: s.isPriority,
          },
        ],
      ]);
      (await applyOptimisticThreadState(
        [o],
        {
          smartCategory: r,
          isPriority: r === "priority",
        },
        () => mergeThreadPatches(l),
      )) &&
        t().showUndoBanner(`Moved to ${r}`, () => {
          (mergeThreadPatches(l),
            applyOptimisticThreadState([o], {
              smartCategory: s.smartCategory,
              isPriority: s.isPriority,
            }));
        });
    },
    blockSender: async (o) => {
      const r = t().threads.find((p) => p.id === o);
      if (!r) return;
      const s = r.senderEmail.toLowerCase(),
        l = t()
          .threads.filter((p) => p.senderEmail.toLowerCase() === s && p.mailbox !== "blocked")
          .map((p) => ({
            id: p.id,
            mailbox: p.mailbox,
            folderId: p.folderId,
          })),
        c = new Set(l.map((p) => p.id));
      (t().openNextInList(c),
        e((p) => {
          const y = p.threads.map((v) =>
            c.has(v.id)
              ? {
                  ...v,
                  mailbox: "blocked",
                }
              : v,
          );
          return {
            threads: y,
            accounts: syncAccountUnreadCounts(p.accounts, y),
          };
        }));
      const f = new Map(
        l.map((p) => [
          p.id,
          {
            mailbox: p.mailbox,
            folderId: p.folderId,
          },
        ]),
      );
      (await applyOptimisticThreadState(
        [...c],
        {
          mailbox: "blocked",
        },
        () => mergeThreadPatches(f),
        async () => {
          (await centralControlApi.runContactAction("blockContact", s),
            await centralControlApi.updateThreadsState([...c], {
              mailbox: "blocked",
            }));
        },
      )) &&
        (e({
          settings: await centralControlApi.updateSettings({}),
        }),
        t().showUndoBanner(`Blocked ${r.senderEmail}`, () => {
          (mergeThreadPatches(f),
            e({
              selectedThreadId: o,
            }),
            t().unblockSender(s));
          for (const [p, y] of groupThreadsByPlace(f)) applyOptimisticThreadState(p, y);
        }));
    },
    unblockSender: async (o) => {
      try {
        (await centralControlApi.runContactAction("acceptContact", o),
          e({
            settings: await centralControlApi.updateSettings({}),
          }));
      } catch (r) {
        t().showUndoBanner(getIpcErrorMessage(r, `Couldn’t unblock ${o}`));
      }
    },
    addCommentToThread: async (o, r) => {
      let s;
      try {
        s = await centralControlApi.addThreadComment(o, r);
      } catch (c) {
        return (t().showUndoBanner(getIpcErrorMessage(c, "Couldn’t save the note. It’s still in its box.")), false);
      }
      if (!s) return false;
      const l = s;
      return (
        e((c) => ({
          threads: c.threads.map((f) => (f.id === o ? l : f)),
        })),
        t().showUndoBanner("Added private note to thread"),
        true
      );
    },
    assignThreadTo: async (o, r) => {
      const s = t().threads.find((c) => c.id === o)?.assignment,
        l = (c) =>
          e((f) => ({
            threads: f.threads.map((h) =>
              h.id === o
                ? {
                    ...h,
                    assignment: c,
                  }
                : h,
            ),
          }));
      l(r);
      try {
        await centralControlApi.assignThread(o, r);
      } catch (c) {
        (l(s), t().showUndoBanner(getIpcErrorMessage(c, "Couldn’t save the assignment")));
        return;
      }
      t().showUndoBanner(r ? `Assigned to ${r.assigneeEmail}` : "Cleared assignment");
    },
    updateInviteRsvp: async (o, r) => {
      const s = t().threads.find((f) => f.id === o),
        l = s?.calendarInvite;
      if (!s || !l) return;
      const c = new Map(
        t()
          .events.filter((f) => isMatchingCalendarEvent(f, s.accountId, l))
          .map((f) => [f.id, f.rsvp]),
      );
      e((f) => ({
        threads: f.threads.map((h) =>
          h.id === o
            ? {
                ...h,
                calendarInvite: {
                  ...l,
                  rsvp: r,
                },
              }
            : h,
        ),
        events: f.events.map((h) =>
          isMatchingCalendarEvent(h, s.accountId, l)
            ? {
                ...h,
                rsvp: r,
              }
            : h,
        ),
      }));
      try {
        await centralControlApi.updateInviteRsvp(o, r);
      } catch (f) {
        (e((h) => ({
          threads: h.threads.map((p) =>
            p.id === o && p.calendarInvite
              ? {
                  ...p,
                  calendarInvite: {
                    ...p.calendarInvite,
                    rsvp: l.rsvp,
                  },
                }
              : p,
          ),
          events: h.events.map((p) => {
            const y = c.get(p.id);
            return y === undefined
              ? p
              : {
                  ...p,
                  rsvp: y,
                };
          }),
        })),
          t().showUndoBanner(getIpcErrorMessage(f, "Couldn’t send your answer")));
        return;
      }
      r !== "pending" &&
        t().showUndoBanner(formatRsvpConfirmation(r, l.method === "publish" ? null : l.organizerName || l.organizer));
    },
    respondToEvent: async (o, r) => {
      const s = t().events.find((c) => c.id === o);
      if (!s) return;
      const l = new Map(
        t().threads.flatMap((c) =>
          c.calendarInvite && (c.id === s.linkedThreadId || isMatchingCalendarEvent(s, c.accountId, c.calendarInvite))
            ? [[c.id, c.calendarInvite.rsvp]]
            : [],
        ),
      );
      e((c) => ({
        events: c.events.map((f) =>
          f.id === o
            ? {
                ...f,
                rsvp: r,
              }
            : f,
        ),
        threads: c.threads.map((f) =>
          f.calendarInvite && l.has(f.id)
            ? {
                ...f,
                calendarInvite: {
                  ...f.calendarInvite,
                  rsvp: r,
                },
              }
            : f,
        ),
      }));
      try {
        await centralControlApi.respondToEvent(o, r);
      } catch (c) {
        (e((f) => ({
          events: f.events.map((h) =>
            h.id === o
              ? {
                  ...h,
                  rsvp: s.rsvp,
                }
              : h,
          ),
          threads: f.threads.map((h) => {
            const p = l.get(h.id);
            return p === undefined || !h.calendarInvite
              ? h
              : {
                  ...h,
                  calendarInvite: {
                    ...h.calendarInvite,
                    rsvp: p,
                  },
                };
          }),
        })),
          t().showUndoBanner(getIpcErrorMessage(c, "Couldn’t send your answer")));
        return;
      }
      t().showUndoBanner(formatRsvpConfirmation(r, s.organizer ?? null));
    },
  }),
  QUOTED_ATTRIBUTE = "data-cc-quoted",
  SHOW_QUOTED_ATTRIBUTE = "data-cc-show-quoted",
  ON_WROTE_PATTERN = /^On\b[\s\S]{4,300}\bwrote:$/i,
  FROM_SENT_SUBJECT_PATTERN = /^From:[\s\S]{1,500}?(?:Sent|Date):[\s\S]{1,500}?Subject:/i,
  ORIGINAL_MESSAGE_PATTERN = /^-{2,}\s*Original Message\s*-{2,}/i,
  FORWARDED_MESSAGE_PATTERN = /Forwarded message|Begin forwarded message|Subject:\s*(?:FW|Fwd):/i,
  OUTLOOK_QUOTE_SELECTOR = "#appendonsend, #divRplyFwdMsg",
  GMAIL_QUOTE_SELECTOR = ".gmail_quote, .yahoo_quoted",
  CITE_BLOCKQUOTE_SELECTOR = 'blockquote[type="cite"]',
  blockElementNames = new Set(["DIV", "P", "TD", "LI", "SECTION", "ARTICLE", "TABLE", "BLOCKQUOTE", "HR"]),
  normalizeWhitespace = (e) => (e ?? "").replace(/\s+/g, " ").trim();
function pickEarlierQuoteRange(e, t) {
  return !e || !t ? (e ?? t) : e.start.compareDocumentPosition(t.start) & Node.DOCUMENT_POSITION_PRECEDING ? t : e;
}
function isBlankNode(e) {
  return e.nodeType === Node.TEXT_NODE ? !normalizeWhitespace(e.nodeValue) : e.nodeName === "BR";
}
function getPrecedingInlineNodes(e) {
  const t = [];
  for (let o = e.previousSibling; o; o = o.previousSibling)
    if (!(isBlankNode(o) && !t.length)) {
      if (o.nodeName === "BR" || blockElementNames.has(o.nodeName)) {
        !t.length && o.nodeName !== "BR" && o.nodeName !== "HR" && t.unshift(o);
        break;
      }
      t.unshift(o);
    }
  return t;
}
function findWroteBlockquote(e) {
  for (const t of e.querySelectorAll("blockquote")) {
    if (t.parentElement?.closest("blockquote")) continue;
    const o = getPrecedingInlineNodes(t);
    if (o.length && ON_WROTE_PATTERN.test(normalizeWhitespace(o.map((r) => r.textContent).join(""))))
      return {
        start: o[0],
        end: t,
      };
  }
  return null;
}
function findOriginalMessageHeader(e, t) {
  const o = e.createTreeWalker(t, NodeFilter.SHOW_TEXT);
  for (let r = o.nextNode(); r; r = o.nextNode()) {
    const s = normalizeWhitespace(r.nodeValue);
    if (!/^(?:From:|-{2,}\s*Original)/i.test(s)) continue;
    const l = r.parentElement?.closest("div, p") ?? null;
    if (!l || l === t || !t.contains(l)) continue;
    const c = normalizeWhitespace(l.textContent).slice(0, 2e3);
    if (c.startsWith(s.slice(0, 5)) && (FROM_SENT_SUBJECT_PATTERN.test(c) || ORIGINAL_MESSAGE_PATTERN.test(c)))
      return {
        start: l,
        end: null,
      };
  }
  return null;
}
function hoistQuoteStart(e, t) {
  let o = e;
  for (; o.parentNode && o.parentNode !== t;) {
    let r = o.previousSibling;
    for (; r && isBlankNode(r);) r = r.previousSibling;
    if (r) break;
    o = o.parentNode;
  }
  return o;
}
function findQuotedRange(e, t) {
  const o = detectQuoteRange(e, t);
  return (
    o && {
      start: hoistQuoteStart(o.start, t),
      end: o.end,
    }
  );
}
function detectQuoteRange(e, t) {
  let o = null;
  const r = t.querySelector(OUTLOOK_QUOTE_SELECTOR);
  r &&
    (o = {
      start: (r.previousElementSibling?.nodeName === "HR" ? r.previousElementSibling : null) ?? r,
      end: null,
    });
  const s = t.querySelector(GMAIL_QUOTE_SELECTOR);
  s &&
    (o = pickEarlierQuoteRange(o, {
      start: s,
      end: s,
    }));
  const l = [...t.querySelectorAll(CITE_BLOCKQUOTE_SELECTOR)].filter(
    (c) => !c.parentElement?.closest(CITE_BLOCKQUOTE_SELECTOR),
  );
  if (l.length) {
    const c = t.querySelector(".moz-cite-prefix"),
      f = c && c.compareDocumentPosition(l[0]) & Node.DOCUMENT_POSITION_FOLLOWING ? c : l[0];
    o = pickEarlierQuoteRange(o, {
      start: f,
      end: l[l.length - 1],
    });
  }
  return pickEarlierQuoteRange(pickEarlierQuoteRange(o, findWroteBlockquote(t)), findOriginalMessageHeader(e, t));
}
function hasVisibleContent(e) {
  return normalizeWhitespace(e.toString()) ? true : !!e.cloneContents().querySelector("img, picture, video, svg");
}
function markQuotedNodes(e, t) {
  const o = (r) => {
    if (r.nodeType === Node.ELEMENT_NODE) r.setAttribute(QUOTED_ATTRIBUTE, "");
    else if (r.nodeType === Node.TEXT_NODE && normalizeWhitespace(r.nodeValue)) {
      const s = r.ownerDocument.createElement("span");
      (s.setAttribute(QUOTED_ATTRIBUTE, ""), r.parentNode.insertBefore(s, r), s.appendChild(r));
    }
  };
  for (let r = e, s = true; r && r !== t; r = r.parentNode, s = false)
    for (let l = s ? r : r.nextSibling; l;) {
      const c = l.nextSibling;
      (o(l), (l = c));
    }
}
function markQuotedContent(e) {
  const t = e.body;
  if (!t) return false;
  const o = findQuotedRange(e, t);
  if (!o) return false;
  const r = e.createRange();
  return (
    r.setStart(t, 0),
    r.setEndBefore(o.start),
    !hasVisibleContent(r) ||
    (r.setStartBefore(o.start),
    r.setEnd(t, t.childNodes.length),
    FORWARDED_MESSAGE_PATTERN.test(normalizeWhitespace(r.toString()).slice(0, 300))) ||
    (o.end && (r.setStartAfter(o.end), hasVisibleContent(r)))
      ? false
      : (markQuotedNodes(o.start, t), true)
  );
}
function isQuotedPlainText(e) {
  const t = e
    .split(
      `
`,
    )
    .filter((o) => o.trim());
  return t.length > 0 && t.every((o) => o.trimStart().startsWith(">"));
}
function splitQuotedMessageParts(e) {
  const t = {
    shown: [...e],
    quoted: [],
  };
  for (let o = 1; o < e.length; o++) {
    const r = e[o].trim().split(`
`),
      s = r.findIndex((v) => v.trimStart().startsWith(">")),
      l = normalizeWhitespace((s === -1 ? r : r.slice(0, s)).join(" ")),
      c = normalizeWhitespace(e[o]),
      f = FROM_SENT_SUBJECT_PATTERN.test(c) || ORIGINAL_MESSAGE_PATTERN.test(c),
      h =
        ON_WROTE_PATTERN.test(l) &&
        (s === -1 ||
          isQuotedPlainText(
            r.slice(s).join(`
`),
          ));
    if (!f && !h && !isQuotedPlainText(e[o])) continue;
    const p = e.slice(0, o),
      y = e.slice(o);
    return !p.some((v) => normalizeWhitespace(v)) ||
      FORWARDED_MESSAGE_PATTERN.test(normalizeWhitespace(y.join(" ")).slice(0, 300)) ||
      (!f && !y.slice(1).every((v) => !normalizeWhitespace(v) || isQuotedPlainText(v)))
      ? t
      : {
          shown: p,
          quoted: y,
        };
  }
  return t;
}
const FOLDER_TREE_STORAGE_KEY = "cc-folder-tree:v1";
function loadFolderTreeState() {
  try {
    const e = JSON.parse(localStorage.getItem(FOLDER_TREE_STORAGE_KEY) ?? "{}");
    return e && typeof e == "object" ? e : {};
  } catch {
    return {};
  }
}
const createFoldersSlice = (e, t) => {
  const o = (l) => {
      const c = t().accounts.find((h) => h.id === l),
        f = c ? getAccessDeniedMessage(c, "mailbox") : null;
      return (f && t().showUndoBanner(f), !!f);
    },
    r = (l) => {
      try {
        localStorage.setItem(FOLDER_TREE_STORAGE_KEY, JSON.stringify(l));
      } catch {}
    },
    s = (l, c) => {
      const f = t().folders,
        h = {
          ...t().folderTreeOpen,
          [l]: true,
        };
      for (let p = c; p; p = f.find((y) => y.id === p)?.parentId ?? null) h[p] = true;
      (e({
        folderTreeOpen: h,
        inboxAccountsOpen: true,
      }),
        r(h));
    };
  return {
    folders: [],
    activeFolderId: null,
    folderTreeOpen: loadFolderTreeState(),
    folderNaming: null,
    folderToDelete: null,
    draggingMail: null,
    sidebarPeek: false,
    folderDialog: null,
    setDraggingMail: (l) =>
      e({
        draggingMail: l,
      }),
    setSidebarPeek: (l) => {
      t().sidebarPeek !== l &&
        e({
          sidebarPeek: l,
        });
    },
    openFolderDialog: (l) =>
      e({
        folderDialog: l,
      }),
    closeFolderDialog: () =>
      e({
        folderDialog: null,
      }),
    openFolder: (l) => {
      e({
        surface: "mail",
        activeMailbox: "folder",
        activeFolderId: l,
        unreadFirstPlaced: null,
        selectedThreadId: null,
      });
    },
    setFolderTreeOpen: (l, c) => {
      const f = {
        ...t().folderTreeOpen,
        [l]: c,
      };
      (e({
        folderTreeOpen: f,
      }),
        r(f));
    },
    startNamingFolder: (l) => {
      const c = l.kind === "rename" ? t().folders.find((h) => h.id === l.folderId) : undefined,
        f = l.kind === "new" ? l.accountId : c?.accountId;
      !f ||
        o(f) ||
        (l.kind === "new" ? s(l.accountId, l.parentId) : c && s(c.accountId, c.parentId),
        e({
          folderNaming: l,
        }),
        t().setSidebarExpanded(true));
    },
    stopNamingFolder: () =>
      e({
        folderNaming: null,
      }),
    createFolder: async (l, c, f) => {
      try {
        const h = await centralControlApi.createMailFolder(l, c, f);
        return (
          e((p) => ({
            folders: p.folders.some((y) => y.id === h.id) ? p.folders : [...p.folders, h],
            folderNaming: null,
          })),
          {
            ok: true,
            folder: h,
          }
        );
      } catch (h) {
        return {
          ok: false,
          error: getIpcErrorMessage(h, "Couldn’t make the folder"),
        };
      }
    },
    renameFolder: async (l, c) => {
      try {
        const f = await centralControlApi.renameMailFolder(l, c);
        return (
          e((h) => ({
            folders: h.folders.map((p) => (p.id === l ? f : p)),
            activeFolderId: h.activeFolderId === l ? f.id : h.activeFolderId,
            folderNaming: null,
          })),
          {
            ok: true,
            folder: f,
          }
        );
      } catch (f) {
        return {
          ok: false,
          error: getIpcErrorMessage(f, "Couldn’t rename the folder"),
        };
      }
    },
    askToDeleteFolder: (l) => {
      const c = t().folders.find((f) => f.id === l);
      (c && o(c.accountId)) ||
        e({
          folderToDelete: l,
        });
    },
    deleteFolder: async (l) => {
      const { folders, threads, accounts } = t(),
        p = folders.find((E) => E.id === l),
        y = accounts.find((E) => E.id === p?.accountId)?.provider;
      if (!p || !y) return;
      const v = getRemoveFromInboxMailbox(y),
        b = getFolderDescendantIds(folders, l),
        w = threads.filter((E) => E.mailbox === "folder" && E.folderId && b.has(E.folderId)),
        S = new Map(
          w.map((E) => [
            E.id,
            {
              mailbox: E.mailbox,
              folderId: E.folderId,
            },
          ]),
        ),
        C = t().activeMailbox === "folder" && b.has(t().activeFolderId ?? "");
      e((E) => {
        const A = E.threads.map((j) =>
          S.has(j.id)
            ? {
                ...j,
                mailbox: v,
              }
            : j,
        );
        return {
          folders: E.folders.filter((j) => !b.has(j.id)),
          threads: A,
          accounts: syncAccountUnreadCounts(E.accounts, A),
          folderToDelete: null,
          ...(C
            ? {
                activeMailbox: "inbox",
                activeAccountId: p.accountId,
                selectedThreadId: null,
              }
            : {}),
        };
      });
      try {
        (await centralControlApi.deleteMailFolder(l),
          t().showUndoBanner(
            w.length
              ? `Deleted “${p.name}” · ${formatConversationCount(w.length)} moved to ${v === "trash" ? "Trash" : "Archive"}`
              : `Deleted “${p.name}”`,
          ));
      } catch (E) {
        (e((A) => ({
          folders: [...A.folders.filter((j) => !b.has(j.id)), ...folders.filter((j) => b.has(j.id))],
        })),
          mergeThreadPatches(S),
          t().showUndoBanner(getIpcErrorMessage(E, "Couldn’t delete the folder")));
      }
    },
    moveThreadsTo: async (l, c) => {
      const { threads, folders } = t(),
        p = getMailboxKey(c),
        y = c.mailbox === "folder" ? folders.find((E) => E.id === c.folderId) : undefined;
      if (c.mailbox === "folder" && !y) return;
      const v = new Set(l),
        b = threads.filter((E) => v.has(E.id) && getMailboxKey(E) !== p);
      if (!b.length) return;
      if (y && b.some((E) => E.accountId !== y.accountId)) {
        t().showUndoBanner("Mail moves only to folders of its own account");
        return;
      }
      const w = new Map(
          b.map((E) => [
            E.id,
            {
              mailbox: E.mailbox,
              folderId: E.folderId,
            },
          ]),
        ),
        S = {
          mailbox: c.mailbox,
          folderId: y?.id,
        };
      (t().openNextInList(new Set(w.keys())),
        e((E) => {
          const A = E.threads.map((j) =>
            w.has(j.id)
              ? {
                  ...j,
                  ...S,
                }
              : j,
          );
          return {
            threads: A,
            accounts: syncAccountUnreadCounts(E.accounts, A),
          };
        }),
        t().stopSelecting());
      const C = [...w.keys()];
      (await applyOptimisticThreadState(C, toMailboxPlace(S), () => mergeThreadPatches(w))) &&
        t().showUndoBanner(`Moved ${formatConversationCount(C.length)} to ${getMailboxLabel(S, t().folders)}`, () => {
          mergeThreadPatches(w);
          for (const [E, A] of groupThreadsByPlace(w)) applyOptimisticThreadState(E, A);
        });
    },
  };
};
function getInitialJobsState() {
  return {
    queueAccounts: {},
    queueMail: {
      subject: "",
      body: "",
      attachments: [],
    },
    queueRun: "idle",
    queueStatus: "",
    queueProgress: null,
    sentQueue: [],
    sentQueueCount: 0,
    queueLog: [],
    jobs: [],
    jobsLoaded: false,
    jobsLoadFailed: false,
    jobsFor: null,
    activeJobId: null,
    listedJobIds: [],
    jobTabs: [],
    activeJobTabId: null,
    jobsApplicant: "",
    jobsRange: "all",
    jobDetailsRun: null,
    startRun: null,
    resumeRun: null,
    inspectingResume: false,
    atsRun: null,
    applicantDocs: {},
    applicantDocsRead: false,
    proxies: [],
    proxiesChecking: [],
  };
}
const useAppStore = create()((...e) => ({
  ...createCoreDataSlice(...e),
  ...createNavigationSlice(...e),
  ...createThreadSelectionSlice(...e),
  ...createSearchSlice(...e),
  ...createCalendarSlice(...e),
  ...createUiSlice(...e),
  ...createMailActionsSlice(...e),
  ...createComposeSlice(...e),
  ...createAccountsSlice(...e),
  ...getInitialJobsState(),
  ...createFoldersSlice(...e),
}));
setWindowState(useAppStore);
useAppStore.subscribe((e, t) => {
  e.compose !== t.compose && scheduleAutosave();
});
function reportSettingSaveError(e, t = "Couldn’t save that setting") {
  e.catch((o) => useAppStore.getState().showUndoBanner(getIpcErrorMessage(o, t)));
}
const LITE_APP_NAME = getAppBranding(true).name;
function UpdateDownloadProgressBar({ fraction, className }) {
  return (
    <div
      role="progressbar"
      aria-label="Downloading the update"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(fraction * 100)}
      className={cn2("h-1.5 overflow-hidden rounded-full bg-secondary", className)}
    >
      <div
        className="sorting-fill h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
        style={{
          width: `${Math.max(3, fraction * 100)}%`,
        }}
      />
    </div>
  );
}
function AppUpdateButton() {
  const appUpdate = useAppStore((C) => C.appUpdate),
    autoUpdate = useAppStore((C) => C.settings.autoUpdate),
    setAppUpdate = useAppStore((C) => C.setAppUpdate),
    showUndoBanner = useAppStore((C) => C.showUndoBanner),
    [s, l] = React.useState(false),
    c = getVisibleUpdateState(appUpdate, autoUpdate);
  if (!appUpdate || !c) return null;
  const f = c === "downloading" ? getDownloadProgress(appUpdate) : null,
    h = f ? `${Math.round(f.fraction * 100)}%` : "",
    p = appUpdate.unsupported === "move",
    y = c === "downloading" ? h || "…" : "Update",
    v =
      c === "ready"
        ? `Restart to install ${appUpdate.version}`
        : c === "downloading"
          ? `Downloading ${appUpdate.version}`
          : `${appUpdate.version} is out`,
    b =
      c === "ready"
        ? "Ready to install. Restart now, or it goes in the next time you quit; what you’re writing is kept."
        : c === "downloading"
          ? (f?.text ?? "Downloading…")
          : p
            ? `Out now. Move ${LITE_APP_NAME} into Applications and open it from there: it updates itself.`
            : appUpdate.error
              ? `Downloading it failed: ${appUpdate.error}`
              : "Out now. Download it, and it goes in the next time you quit.",
    w = () => {
      centralControlApi
        .downloadUpdate?.()
        .then((C) => {
          C && setAppUpdate(C);
        })
        .catch((C) => showUndoBanner(getIpcErrorMessage(C, "The update couldn’t be downloaded")));
    },
    S = () => {
      (l(false),
        centralControlApi
          .restartToUpdate?.()
          .catch((C) => showUndoBanner(getIpcErrorMessage(C, "The app couldn’t restart to update"))));
    };
  return (
    <AppPopover open={s} onOpenChange={l}>
      {
        <AppTooltip>
          <AppTooltipTrigger asChild={true}>
            <AppPopoverTrigger asChild={true}>
              <button
                type="button"
                aria-label={`${v}: ${LITE_APP_NAME}`}
                className="pressable mr-1 flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-primary/12 px-2.5 text-[11.5px] font-bold whitespace-nowrap text-primary tabular-nums hover:bg-primary/18 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {c === "ready" ? (
                  <RotateCw aria-hidden="true" className="size-3.5" />
                ) : (
                  <ArrowDownToLine aria-hidden="true" className="size-3.5" />
                )}
                {y}
              </button>
            </AppPopoverTrigger>
          </AppTooltipTrigger>
          {!s && <AppTooltipContent side="bottom">{v}</AppTooltipContent>}
        </AppTooltip>
      }
      <AppPopoverContent align="end" sideOffset={8} collisionPadding={12} className="w-72 p-3.5">
        <div className="flex items-start gap-3">
          <Mascot size={36} />
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-foreground">
              {LITE_APP_NAME} {appUpdate.version}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{b}</p>
          </div>
        </div>
        {f && <UpdateDownloadProgressBar fraction={f.fraction} className="mt-3" />}
        <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-border pt-3">
          {
            <AppButton size="sm" variant="ghost" onClick={() => l(false)}>
              {p ? "OK" : "Later"}
            </AppButton>
          }
          {c === "ready" ? (
            <AppButton size="sm" onClick={S}>
              Restart Now
            </AppButton>
          ) : c === "available" && !p ? (
            <AppButton size="sm" onClick={w}>
              {appUpdate.error ? "Try Again" : "Download"}
            </AppButton>
          ) : null}
        </div>
      </AppPopoverContent>
    </AppPopover>
  );
}
function getKeyComboFromEvent(e) {
  return getShortcutFromKeyboardEvent(e, IS_MAC);
}
function isShortcutPressed(e, t) {
  return e !== null && getShortcutKeys(t, useAppStore.getState().settings.shortcuts).includes(e);
}
function useShortcutLabel() {
  const shortcuts = useAppStore((t) => t.settings.shortcuts);
  return React.useCallback(
    (t, o = false) => {
      const [r] = getShortcutKeys(t, shortcuts);
      if (r !== undefined) return o ? formatShortcutLabel(r, IS_MAC) : formatShortcutCompact(r, IS_MAC);
    },
    [shortcuts],
  );
}
const TITLEBAR_BUTTON_CLASS =
  "pressable flex size-7 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
function TitleBarActions() {
  const theme = useAppStore((l) => l.theme),
    toggleThemeQuick = useAppStore((l) => l.toggleThemeQuick),
    setCommandOpen = useAppStore((l) => l.setCommandOpen),
    r = useShortcutLabel(),
    s = theme === "light" ? "Switch to Dark Theme" : "Switch to Light Theme";
  return (
    <div className="app-no-drag flex items-center gap-0.5 text-muted-foreground">
      {<AppUpdateButton />}
      {
        <AppTooltip>
          <AppTooltipTrigger asChild={true}>
            <button
              type="button"
              aria-label={s}
              onClick={toggleThemeQuick}
              className={cn2(TITLEBAR_BUTTON_CLASS, "hover:bg-secondary hover:text-foreground")}
            >
              {theme === "light" ? (
                <Moon aria-hidden="true" className="size-3.5" />
              ) : (
                <Sun aria-hidden="true" className="size-3.5" />
              )}
            </button>
          </AppTooltipTrigger>
          <AppTooltipContent side="bottom">{s}</AppTooltipContent>
        </AppTooltip>
      }
      {
        <AppTooltip>
          <AppTooltipTrigger asChild={true}>
            <button
              type="button"
              aria-label="Open Quick Command Menu"
              onClick={() => setCommandOpen(true)}
              className={cn2(TITLEBAR_BUTTON_CLASS, "hover:bg-secondary hover:text-foreground")}
            >
              {<Command aria-hidden="true" className="size-3.5" />}
            </button>
          </AppTooltipTrigger>
          <AppTooltipContent side="bottom" shortcut={r("commandMenu")}>
            Command Menu
          </AppTooltipContent>
        </AppTooltip>
      }
      {IS_MAC ? null : <WindowControls />}
    </div>
  );
}
let isWindowMaximized = false;
const windowMaximizedListeners = new Set();
let windowMaximizedUnsubscribe;
function subscribeToWindowMaximized(e) {
  if ((windowMaximizedListeners.add(e), !windowMaximizedUnsubscribe)) {
    const t = (o) => {
      if (o !== isWindowMaximized) {
        isWindowMaximized = o;
        for (const r of windowMaximizedListeners) r();
      }
    };
    ((windowMaximizedUnsubscribe = centralControlApi.onWindowMaximized?.(t) ?? (() => {})),
      centralControlApi
        .isWindowMaximized?.()
        .then(t)
        .catch(() => {}));
  }
  return () => {
    (windowMaximizedListeners.delete(e),
      windowMaximizedListeners.size === 0 &&
        (windowMaximizedUnsubscribe?.(), (windowMaximizedUnsubscribe = undefined)));
  };
}
function RestoreWindowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-3"
    >
      <rect x="2" y="8" width="14" height="14" rx="2" />
      <path d="M8 8V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2v10c0 1.1-.9 2-2 2h-4" />
    </svg>
  );
}
function WindowControls() {
  const e = React.useSyncExternalStore(subscribeToWindowMaximized, () => isWindowMaximized),
    t = e ? "Restore Window" : "Maximize Window";
  return (
    <>
      <span aria-hidden="true" className="mx-1 h-4 w-px bg-border" />
      <button
        type="button"
        aria-label="Minimize Window"
        title="Minimize"
        onClick={() => {
          centralControlApi.windowControl("minimize");
        }}
        className={cn2(TITLEBAR_BUTTON_CLASS, "hover:bg-secondary hover:text-foreground")}
      >
        {<Minus aria-hidden="true" className="size-3.5" />}
      </button>
      <button
        type="button"
        aria-label={t}
        title={e ? "Restore Down" : "Maximize"}
        onClick={() => {
          centralControlApi.windowControl("maximize");
        }}
        className={cn2(TITLEBAR_BUTTON_CLASS, "hover:bg-secondary hover:text-foreground")}
      >
        {e ? <RestoreWindowIcon /> : <Square aria-hidden="true" className="size-3" />}
      </button>
      <button
        type="button"
        aria-label="Close Window"
        title="Close"
        onClick={() => {
          centralControlApi.windowControl("close");
        }}
        className={cn2(TITLEBAR_BUTTON_CLASS, "hover:bg-destructive hover:text-white")}
      >
        {<Ka aria-hidden="true" className="size-3.5" />}
      </button>
    </>
  );
}
function isDynamicImportError(e) {
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
    e.message,
  );
}
class ErrorBoundary extends React.Component {
  state = {
    error: null,
  };
  static getDerivedStateFromError(t) {
    return {
      error: t,
    };
  }
  componentDidCatch(t, o) {
    console.error(`[${this.props.label}] crashed`, t, o.componentStack);
  }
  componentDidUpdate(t) {
    this.state.error &&
      t.resetKey !== this.props.resetKey &&
      this.setState({
        error: null,
      });
  }
  render() {
    if (!this.state.error) return this.props.children;
    const t = isDynamicImportError(this.state.error),
      o = t ? "The app’s files changed while it was open. Reload to pick them up." : this.state.error.message,
      r = () => {
        t
          ? window.location.reload()
          : this.setState({
              error: null,
            });
      },
      s = t ? "Reload" : "Try Again";
    return this.props.overlay ? (
      <div
        role="alert"
        className="fixed top-16 right-4 z-[70] flex max-w-xs items-start gap-3 rounded-2xl border border-border bg-card p-3 text-xs spark-floating-shadow"
      >
        <Mascot size={28} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground">
            {this.props.label}
            {" ran into a problem."}
          </p>
          <p className="mt-0.5 break-words text-muted-foreground">{o}</p>
        </div>
        <button
          type="button"
          onClick={r}
          className="cc-puffy pressable shrink-0 rounded-full bg-primary px-3 py-1 font-bold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          {s}
        </button>
      </div>
    ) : (
      <div role="alert" className="spark-canvas-surface flex h-full min-w-0 flex-1 flex-col">
        <div className="app-drag-region flex h-9 shrink-0 items-center justify-end px-3">{<TitleBarActions />}</div>
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
          <Mascot size={60} className="mb-2" />
          <p className="text-sm font-bold text-foreground">
            {this.props.label}
            {" ran into a problem."}
          </p>
          <p className="max-w-sm text-xs text-muted-foreground">{o}</p>
          <button
            type="button"
            onClick={r}
            className="cc-puffy pressable mt-2 rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            {s}
          </button>
        </div>
      </div>
    );
  }
}
function HomeRailIcon({ size = 18, className, ...o }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} {...o}>
      <path
        d="M3.5 8.4L9.15 3.65a1.3 1.3 0 0 1 1.7 0L16.5 8.4c.32.27.5.66.5 1.08V15.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15.5V9.48c0-.42.18-.81.5-1.08Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 17v-4.2a2 2 0 0 1 4 0V17"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function InboxRailIcon({ size = 18, className, ...o }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} {...o}>
      <rect x="3" y="3" width="14" height="14" rx="3.2" stroke="currentColor" strokeWidth="1.45" />
      <path d="M6.8 7h6.4M7.8 9.6h4.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M3.2 12.6h3.6c.35 0 .66.22.78.55a2.55 2.55 0 0 0 4.84 0 .83.83 0 0 1 .78-.55h3.6"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function CalendarDayIcon({ day, active = false, size = 18, className, ...s }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} {...s}>
      <rect x="2.75" y="3" width="14.5" height="14.25" rx="3.2" stroke="currentColor" strokeWidth="1.45" />
      <path d="M3 6.6h14" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <text
        x="10"
        y="14.5"
        textAnchor="middle"
        fill="currentColor"
        fontSize="7.8"
        fontWeight={active ? "800" : "700"}
        fontFamily="-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
      >
        {day}
      </text>
    </svg>
  );
}
function TriageRailIcon({ size = 18, className, ...o }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} {...o}>
      <path
        d="M10.2 15.8H5.2A2.2 2.2 0 0 1 3 13.6V6.4A2.2 2.2 0 0 1 5.2 4.2h9.6A2.2 2.2 0 0 1 17 6.4v4.1"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M8.2 6.8l.72 1.78L10.7 9.3l-1.78.72-.72 1.78-.72-1.78L5.7 9.3l1.78-.72.72-1.78Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M11.6 14.4h1.35l.95-2.1 1.3 4.1.95-2h1.35"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function FlaskRailIcon({ size = 18, className, ...o }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} {...o}>
      <path
        d="M6.8 3.5h6.4M7.6 3.5v3.6c0 .8-.45 1.55-1.15 1.95L5.2 9.8a.75.75 0 0 0-.38.65v.8h10.36v-.8a.75.75 0 0 0-.38-.65l-1.25-.75A2.26 2.26 0 0 1 12.4 7.1V3.5M10 11.25v5.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function DocumentRailIcon({ size = 18, className, ...o }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} {...o}>
      <path
        d="M5.5 3.2h6.1L15 6.6v9.2a1.6 1.6 0 0 1-1.6 1.6H6.6A1.6 1.6 0 0 1 5 15.8V4.8a1.6 1.6 0 0 1 1.5-1.6Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M11.4 3.3v3.1a.6.6 0 0 0 .6.6h2.9"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function SendRailIcon({ size = 18, className, ...o }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} {...o}>
      <path
        d="M16.6 3.6L3.3 9.15c-.48.2-.46.88.03 1.05l5.12 1.78 1.78 5.12c.17.49.85.51 1.05.03L16.85 3.85a.2.2 0 0 0-.25-.25Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M8.5 11.9L16.5 3.9" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}
function TrashRailIcon({ size = 18, className, ...o }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} {...o}>
      <path
        d="M4 5.5h12M7.8 5.5V4.2a.9.9 0 0 1 .9-.9h2.6a.9.9 0 0 1 .9.9v1.3M5.4 5.5l.75 10.1a1.4 1.4 0 0 0 1.4 1.3h4.9a1.4 1.4 0 0 0 1.4-1.3L14.6 5.5M8.5 8.5v5.2M11.5 8.5v5.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function SpamRailIcon({ size = 18, className, ...o }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} {...o}>
      <path
        d="M7.2 3.1h5.6l4.1 4.1v5.6l-4.1 4.1H7.2l-4.1-4.1V7.2z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M10 6.6v4.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="10" cy="13.3" r="0.85" fill="currentColor" />
    </svg>
  );
}
const AppDropdownMenu = DropdownMenu,
  AppDropdownMenuTrigger = DropdownMenuTrigger,
  AppDropdownMenuSub = DropdownMenuSub,
  AppDropdownMenuRadioGroup = DropdownMenuRadioGroup,
  AppDropdownMenuRadioItem = DropdownMenuRadioItem,
  AppDropdownMenuItemIndicator = DropdownMenuItemIndicator;
function AppDropdownMenuContent({ className, sideOffset = 6, ...o }) {
  return (
    <DropdownMenuPortal>
      <DropdownMenuContent
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        className={cn2(
          "app-no-drag cc-pop z-[60] min-w-[190px] origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground spark-floating-shadow",
          className,
        )}
        {...o}
      />
    </DropdownMenuPortal>
  );
}
function AppDropdownMenuItem({ className, inset, ...o }) {
  return (
    <DropdownMenuItem
      data-slot="dropdown-menu-item"
      className={cn2(
        "relative flex cursor-pointer items-center justify-between gap-2 rounded-[10px] px-2.5 py-1.5 text-xs font-medium text-foreground outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-45 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
        inset && "pl-7",
        className,
      )}
      {...o}
    />
  );
}
function AppDropdownMenuLabel({ className, ...t }) {
  return (
    <DropdownMenuLabel
      data-slot="dropdown-menu-label"
      className={cn2("px-2.5 pt-1.5 pb-1 text-[11px] font-semibold text-muted-foreground", className)}
      {...t}
    />
  );
}
function AppDropdownMenuSubTrigger({ className, children, ...o }) {
  return (
    <DropdownMenuSubTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn2(
        "flex cursor-pointer items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-xs font-medium text-foreground outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-45 data-[highlighted]:bg-accent data-[state=open]:bg-accent",
        className,
      )}
      {...o}
    >
      <span className="flex min-w-0 flex-1 items-center justify-between gap-3">{children}</span>
      <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
    </DropdownMenuSubTrigger>
  );
}
function AppDropdownMenuSubContent({ className, sideOffset = 6, ...o }) {
  return (
    <DropdownMenuPortal>
      <DropdownMenuSubContent
        data-slot="dropdown-menu-sub-content"
        sideOffset={sideOffset}
        className={cn2(
          "app-no-drag cc-pop z-[60] min-w-[150px] origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground spark-floating-shadow",
          className,
        )}
        {...o}
      />
    </DropdownMenuPortal>
  );
}
function DropdownMenuShortcut({ className, ...t }) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn2("shrink-0 pl-3 text-[11px] font-medium tracking-wide text-muted-foreground", className)}
      {...t}
    />
  );
}
function AppDropdownMenuSeparator({ className, ...t }) {
  return (
    <DropdownMenuSeparator
      data-slot="dropdown-menu-separator"
      className={cn2("-mx-1 my-1 h-px bg-border", className)}
      {...t}
    />
  );
}
let animationsEnabled = false;
typeof window < "u" &&
  (window.addEventListener("pointerdown", () => (animationsEnabled = true), {
    capture: true,
    passive: true,
  }),
  window.addEventListener("keydown", () => (animationsEnabled = false), {
    capture: true,
    passive: true,
  }));
function shouldAnimate() {
  return animationsEnabled && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
const cssEasingCache = new Map();
function getCssEasing(e) {
  let t = cssEasingCache.get(e);
  return (
    t ||
      ((t = getComputedStyle(document.documentElement).getPropertyValue(`--${e}`).trim() || "ease-out"),
      cssEasingCache.set(e, t)),
    t
  );
}
function useAnimatedHeight(e, t) {
  const o = React.useRef(null),
    r = React.useRef(null),
    s = React.useRef(t);
  (React.useLayoutEffect(() => {
    const l = s.current !== t;
    s.current = t;
    const c = e.current;
    if (!l || !c) return;
    const f = r.current?.playState === "running" ? c.offsetHeight : o.current;
    r.current?.cancel();
    const h = c.offsetHeight;
    ((o.current = h),
      !(f === null || Math.abs(h - f) < 1 || !shouldAnimate()) &&
        (r.current = c.animate(
          [
            {
              height: `${f}px`,
            },
            {
              height: `${h}px`,
            },
          ],
          {
            duration: 300,
            easing: getCssEasing("ease-out"),
          },
        )));
  }, [t, e]),
    React.useEffect(() => {
      const l = e.current;
      if (!l) return;
      const c = new ResizeObserver(() => {
        r.current?.playState !== "running" && (o.current = l.offsetHeight);
      });
      return (c.observe(l), () => c.disconnect());
    }, [e]));
}
function useScrollPositionMemory(e, { restore, shown = true, of = "" } = {}) {
  const s = React.useRef({
    of,
    top: 0,
  });
  React.useLayoutEffect(() => {
    const l = e.current;
    if (!shown || !l) return;
    s.current.of !== of
      ? ((s.current = {
          of,
          top: 0,
        }),
        (l.scrollTop = 0))
      : s.current.top > 0 && (restore ? restore(s.current.top) : (l.scrollTop = s.current.top));
    const c = () => {
      l.clientHeight > 0 &&
        (s.current = {
          of,
          top: l.scrollTop,
        });
    };
    return (
      l.addEventListener("scroll", c, {
        passive: true,
      }),
      () => l.removeEventListener("scroll", c)
    );
  }, [e, restore, shown, of]);
}
function animateSlideIn(e, t, o = "y") {
  if (!e || t === 0 || !shouldAnimate()) return;
  const r = `${t > 0 ? 10 : -10}px`;
  e.animate(
    [
      {
        opacity: 0,
        transform: o === "y" ? `translateY(${r})` : `translateX(${r})`,
      },
      {
        opacity: 1,
        transform: "none",
      },
    ],
    {
      duration: 240,
      easing: getCssEasing("ease-out"),
    },
  );
}
function getOffsetRect(e, t) {
  let o = 0,
    r = 0;
  for (let s = e; s && s !== t; s = s.offsetParent) ((o += s.offsetLeft), (r += s.offsetTop));
  return {
    x: o,
    y: r,
    w: e.offsetWidth,
    h: e.offsetHeight,
  };
}
function areRectsEqual(e, t) {
  return e.x === t.x && e.y === t.y && e.w === t.w && e.h === t.h;
}
const elementRectCache = new Map();
function animateSquashStretch(e, t, o) {
  const r = Math.min(0.18, o / 500);
  if (r < 0.02) return;
  const s = (f, h) => (t === "y" ? `scale(${h}, ${f})` : `scale(${f}, ${h})`),
    l = getCssEasing("ease-out"),
    c = getCssEasing("ease-in-out");
  e.animate(
    [
      {
        transform: "none",
        easing: l,
      },
      {
        transform: s(1 + r, 1 - r / 2),
        offset: 0.3,
        easing: c,
      },
      {
        transform: s(1 - r / 2, 1 + r / 3),
        offset: 0.62,
        easing: c,
      },
      {
        transform: s(1 + r / 6, 1 - r / 8),
        offset: 0.82,
        easing: l,
      },
      {
        transform: "none",
      },
    ],
    {
      duration: 340,
    },
  );
}
function animateIconPop(e) {
  const t = getCssEasing("ease-in-out");
  e?.animate(
    [
      {
        transform: "none",
        transformOrigin: "center",
        easing: t,
      },
      {
        transform: "scale(1.18) rotate(-8deg)",
        transformOrigin: "center",
        offset: 0.35,
        easing: t,
      },
      {
        transform: "scale(0.96) rotate(4deg)",
        transformOrigin: "center",
        offset: 0.68,
        easing: t,
      },
      {
        transform: "none",
        transformOrigin: "center",
      },
    ],
    {
      duration: 320,
      delay: 60,
    },
  );
}
function ActiveIndicator({ activeKey, axis = "y", className, handoff }) {
  const s = React.useRef(null),
    l = React.useRef(null),
    c = React.useRef(null),
    f = React.useRef({
      activeKey,
      axis,
      handoff,
    });
  React.useLayoutEffect(() => {
    f.current = {
      activeKey,
      axis,
      handoff,
    };
  });
  const h = React.useCallback(() => {
    const p = s.current,
      y = l.current,
      v = p?.parentElement;
    if (!p || !y || !v) return;
    const { activeKey, axis, handoff } = f.current,
      C = v.querySelector("[data-tab-active]");
    if (!C) {
      ((p.style.opacity = "0"), (c.current = null));
      return;
    }
    const E = getOffsetRect(C, v),
      A = c.current;
    if (A && A.key === activeKey && areRectsEqual(A.spot, E)) return;
    c.current = {
      key: activeKey,
      spot: E,
    };
    const j = handoff ? elementRectCache.get(handoff) : undefined,
      M = !A && j && j.pill !== p && j.key !== activeKey && j.pill.isConnected ? j.pill : null;
    handoff &&
      elementRectCache.set(handoff, {
        pill: p,
        key: activeKey,
      });
    const _ = (A !== null ? A.key !== activeKey : M !== null) && shouldAnimate(),
      R = getComputedStyle(p);
    let z = {
        transform: R.transform,
        width: R.width,
        height: R.height,
      },
      O = A?.spot ?? E;
    if (M) {
      const U = M.getBoundingClientRect(),
        se = v.getBoundingClientRect();
      ((O = {
        x: U.left - se.left - v.clientLeft + v.scrollLeft,
        y: U.top - se.top - v.clientTop + v.scrollTop,
        w: U.width,
        h: U.height,
      }),
        (z = {
          transform: `translate(${O.x}px, ${O.y}px)`,
          width: `${O.w}px`,
          height: `${O.h}px`,
        }));
    }
    for (const U of [...p.getAnimations(), ...y.getAnimations()]) U instanceof CSSAnimation || U.cancel();
    const I = {
      transform: `translate(${E.x}px, ${E.y}px)`,
      width: `${E.w}px`,
      height: `${E.h}px`,
    };
    (Object.assign(p.style, I, {
      opacity: "1",
    }),
      _ &&
        (p.animate([z, I], {
          duration: 220,
          easing: getCssEasing("ease-out"),
        }),
        animateSquashStretch(y, axis, Math.hypot(E.x - O.x, E.y - O.y)),
        animateIconPop(C.querySelector("svg"))));
  }, []);
  return (
    React.useLayoutEffect(h, [activeKey, h]),
    React.useLayoutEffect(() => {
      const p = s.current,
        y = p?.parentElement;
      if (!y) return;
      const v = new ResizeObserver(h),
        b = () => {
          (v.disconnect(), v.observe(y));
          for (const S of y.children) S !== p && v.observe(S);
        };
      b();
      const w = new MutationObserver(b);
      return (
        w.observe(y, {
          childList: true,
        }),
        () => {
          (w.disconnect(), v.disconnect());
        }
      );
    }, [h]),
    (
      <span ref={s} aria-hidden="true" data-tab-pill="" className="pointer-events-none absolute top-0 left-0 opacity-0">
        <span ref={l} className={cn2("block size-full", className)} />
      </span>
    )
  );
}
function getWithDefault(e, t, o) {
  return e[t] ?? o;
}
function flattenFolderTree2(e, t, o) {
  const r = [];
  let s = 1 / 0;
  for (const l of flattenFolderTree(e, t)) {
    if (l.depth > s) continue;
    s = 1 / 0;
    const c = l.hasChildren && getWithDefault(o, l.folder.id, false);
    (l.hasChildren && !c && (s = l.depth),
      r.push({
        ...l,
        open: c,
      }));
  }
  return r;
}
function getFolderUnreadCounts(e) {
  return summarizeThreads(e).folderUnread;
}
const systemMailboxNames = new Set(["inbox", "archive", "trash", "spam"]);
function getDropTargetKey(e) {
  return e.kind === "folder"
    ? `folder:${e.folderId}`
    : e.kind === "account"
      ? `account:${e.accountId}`
      : `mailbox:${e.mailbox}`;
}
function parseDropTargetKey(e) {
  if (!e) return null;
  const t = e.indexOf(":"),
    o = e.slice(0, t),
    r = e.slice(t + 1);
  return r
    ? o === "folder"
      ? {
          kind: o,
          folderId: r,
        }
      : o === "account"
        ? {
            kind: o,
            accountId: r,
          }
        : o === "mailbox" && systemMailboxNames.has(r)
          ? {
              kind: o,
              mailbox: r,
            }
          : null
    : null;
}
function resolveDropTarget(e, t, o, r) {
  const s = (h) => {
    if (t.every((y) => y.accountId === h)) return null;
    const p = r.find((y) => y.id === h)?.email;
    return p ? `Only ${p} mail goes here` : "Only its own account’s mail goes here";
  };
  let l;
  if (e.kind === "folder") {
    const h = o.find((y) => y.id === e.folderId);
    if (!h)
      return {
        ok: false,
        label: "That folder is gone",
      };
    const p = s(h.accountId);
    if (p)
      return {
        ok: false,
        label: p,
      };
    l = {
      mailbox: "folder",
      folderId: h.id,
    };
  } else if (e.kind === "account") {
    const h = s(e.accountId);
    if (h)
      return {
        ok: false,
        label: h,
      };
    l = {
      mailbox: "inbox",
    };
  } else
    l = {
      mailbox: e.mailbox,
    };
  const c = getMailboxLabel(l, o),
    f = getMailboxKey(l);
  return t.every((h) => getMailboxKey(h) === f)
    ? {
        ok: false,
        label: `Already in ${c}`,
      }
    : {
        ok: true,
        place: l,
        label: `Move to ${c}`,
      };
}
function applyRangeSelection(e, t, o, r, s) {
  const l = t.slice(Math.min(o, r), Math.max(o, r) + 1);
  if (s) return [...new Set([...e, ...l])];
  const c = new Set(l);
  return [...e].filter((f) => !c.has(f));
}
const DRAG_SCROLL_EDGE_SIZE = 48,
  DRAG_SCROLL_MAX_SPEED = 22;
function getDragScrollSpeed(e, t, o) {
  const r = (s) => Math.ceil(Math.min(s / DRAG_SCROLL_EDGE_SIZE, 1) * DRAG_SCROLL_MAX_SPEED);
  return e < t + DRAG_SCROLL_EDGE_SIZE
    ? -r(t + DRAG_SCROLL_EDGE_SIZE - e)
    : e > o - DRAG_SCROLL_EDGE_SIZE
      ? r(e - (o - DRAG_SCROLL_EDGE_SIZE))
      : 0;
}
const DRAG_START_DISTANCE = 5,
  DRAG_EXPAND_DELAY_MS = 650,
  DRAG_SETTLE_DURATION_MS = 180,
  DRAG_RETURN_DURATION_MS = 420,
  dragGhostOffset = {
    x: 14,
    y: 10,
  };
let activeMailDrag = null;
const mailDragListeners = new Set();
function setActiveMailDrag(e) {
  activeMailDrag = e;
  for (const t of mailDragListeners) t();
}
function subscribeToMailDrag(e) {
  return (mailDragListeners.add(e), () => mailDragListeners.delete(e));
}
function useMailDrag() {
  return React.useSyncExternalStore(subscribeToMailDrag, () => activeMailDrag);
}
const dragGhostRef = {
  current: null,
};
function positionDragGhost(e, t) {
  const o = `translate(${e + dragGhostOffset.x}px, ${t + dragGhostOffset.y}px)`;
  return (dragGhostRef.current && (dragGhostRef.current.style.transform = o), o);
}
const prefersReducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
let dragGhostAnimation = null;
function animateDragGhost(e, t) {
  const o = dragGhostRef.current;
  if (!o || prefersReducedMotion()) {
    setActiveMailDrag(null);
    return;
  }
  const r = o.animate(e, {
    ...t,
    fill: "forwards",
  });
  dragGhostAnimation = r;
  const s = () => {
    dragGhostAnimation === r && ((dragGhostAnimation = null), setActiveMailDrag(null), r.cancel());
  };
  (r.finished.catch(() => {}).then(s), setTimeout(s, Number(t.duration ?? 0) + Number(t.delay ?? 0) + 120));
}
function startMailDrag({ threadIds, pointerId, x, y: r }) {
  const s = useAppStore.getState(),
    l = new Set(threadIds),
    c = s.threads.filter((H) => l.has(H.id));
  if (!c.length) return;
  const f = c.map((H) => H.id),
    h = c.find((H) => H.id === threadIds[0]) ?? c[0],
    p = document.documentElement;
  let y = null,
    v = null,
    b = null,
    w = 0,
    S = null,
    C = r,
    E = 0;
  const A = dragGhostAnimation;
  ((dragGhostAnimation = null), A?.cancel());
  let j = positionDragGhost(x, r);
  (document.getSelection()?.removeAllRanges(),
    (p.dataset.mailDragging = ""),
    s.setDraggingMail({
      threadIds: l,
      accountIds: [...new Set(c.map((H) => H.accountId))],
    }),
    setActiveMailDrag({
      top: h,
      count: c.length,
      answer: null,
    }));
  const M = (H) => {
      if (H === y) return;
      (y && delete y.dataset.dropOver, (y = H));
      const ne = parseDropTargetKey(H?.dataset.drop),
        { folders, accounts } = useAppStore.getState();
      ((v = H && ne ? resolveDropTarget(ne, c, folders, accounts) : null),
        H && v && (H.dataset.dropOver = v.ok ? "yes" : "no"),
        (p.dataset.mailDragging = v && !v.ok ? "no" : ""),
        setActiveMailDrag({
          top: h,
          count: c.length,
          answer: v,
        }));
    },
    _ = (H) => {
      if (H === b) return;
      (clearTimeout(w), b && delete b.dataset.dropArming, (b = H));
      const ne = H?.dataset.dropOpens;
      !H ||
        !ne ||
        ((H.dataset.dropArming = ""),
        (w = window.setTimeout(
          () => {
            delete H.dataset.dropArming;
            const ue = useAppStore.getState();
            ne === "sidebar"
              ? ue.setSidebarPeek(true)
              : ne === "accounts"
                ? ue.inboxAccountsOpen || ue.toggleInboxAccountsOpen()
                : ue.setFolderTreeOpen(ne, true);
          },
          ne === "sidebar" ? DRAG_SETTLE_DURATION_MS : DRAG_EXPAND_DELAY_MS,
        )));
    },
    R = () => {
      if (((E = 0), !S)) return;
      const H = S.getBoundingClientRect(),
        ne = getDragScrollSpeed(C, H.top, H.bottom);
      ne !== 0 && ((S.scrollTop += ne), (E = requestAnimationFrame(R)));
    },
    z = (H) => {
      if (H.pointerId !== pointerId) return;
      if ((H.buttons & 1) === 0) {
        Z(false);
        return;
      }
      ((C = H.clientY), (j = positionDragGhost(H.clientX, H.clientY)));
      const ne = document.elementFromPoint(H.clientX, H.clientY);
      (M(ne?.closest("[data-drop]") ?? null),
        _(ne?.closest("[data-drop-opens]") ?? null),
        (S = ne?.closest("[data-drop-scroll]") ?? null),
        S && !E && (E = requestAnimationFrame(R)));
    },
    O = (H) => {
      H.pointerId === pointerId && Z(true);
    },
    I = (H) => {
      H.key === "Escape" && (H.preventDefault(), H.stopPropagation(), Z(false));
    },
    U = () => Z(false),
    se = () => {
      const H = document.querySelector(`[data-thread-row="${CSS.escape(h.id)}"]`)?.getBoundingClientRect();
      return H && H.bottom > 0 && H.top < window.innerHeight
        ? `translate(${H.left + 8}px, ${H.top + 4}px) scale(0.94)`
        : `${j} scale(0.94)`;
    },
    Z = (H) => {
      (window.removeEventListener("pointermove", z),
        window.removeEventListener("pointerup", O),
        window.removeEventListener("pointercancel", U),
        window.removeEventListener("keydown", I, true),
        window.removeEventListener("blur", U),
        clearTimeout(w),
        cancelAnimationFrame(E),
        b && delete b.dataset.dropArming,
        delete p.dataset.mailDragging);
      const ne = (ye) => {
        (ye.preventDefault(), ye.stopPropagation());
      };
      (window.addEventListener("click", ne, {
        capture: true,
        once: true,
      }),
        setTimeout(
          () =>
            window.removeEventListener("click", ne, {
              capture: true,
            }),
          0,
        ));
      const ue = useAppStore.getState();
      ue.setDraggingMail(null);
      const ce = y;
      ce && delete ce.dataset.dropOver;
      const Y = H && v?.ok ? v : null;
      if (
        (ue.sidebarPeek &&
          (Y
            ? setTimeout(() => useAppStore.getState().setSidebarPeek(false), DRAG_RETURN_DURATION_MS)
            : ue.setSidebarPeek(false)),
        !Y || !ce)
      ) {
        H && v && !v.ok
          ? animateDragGhost(
              [
                {
                  transform: j,
                  opacity: 1,
                  offset: 0,
                },
                {
                  transform: `${j} translateX(-7px)`,
                  offset: 0.12,
                },
                {
                  transform: `${j} translateX(6px)`,
                  offset: 0.25,
                },
                {
                  transform: `${j} translateX(-3px)`,
                  offset: 0.37,
                },
                {
                  transform: j,
                  opacity: 1,
                  offset: 0.48,
                },
                {
                  transform: se(),
                  opacity: 0,
                  offset: 1,
                },
              ],
              {
                duration: 520,
                easing: "ease-in-out",
              },
            )
          : animateDragGhost(
              [
                {
                  transform: j,
                  opacity: 1,
                },
                {
                  transform: se(),
                  opacity: 0,
                },
              ],
              {
                duration: 240,
                easing: "cubic-bezier(0.23, 1, 0.32, 1)",
              },
            );
        return;
      }
      const oe = ce.getBoundingClientRect();
      (animateDragGhost(
        [
          {
            transform: j,
            opacity: 1,
          },
          {
            transform: `translate(${oe.left + Math.min(oe.width / 2, 40)}px, ${oe.top + oe.height / 2 - 6}px) scale(0.18)`,
            opacity: 0,
          },
        ],
        {
          duration: 280,
          easing: "cubic-bezier(0.55, 0, 0.7, 0.35)",
        },
      ),
        setTimeout(
          () => {
            ((ce.dataset.dropLanded = ""), setTimeout(() => delete ce.dataset.dropLanded, 600));
          },
          prefersReducedMotion() ? 0 : 200,
        ));
      const { place } = Y;
      place.mailbox === "trash"
        ? ue.trashThreads(f)
        : place.mailbox === "archive"
          ? ue.archiveThreads(f)
          : ue.moveThreadsTo(f, place);
    };
  (window.addEventListener("pointermove", z),
    window.addEventListener("pointerup", O),
    window.addEventListener("pointercancel", U),
    window.addEventListener("keydown", I, true),
    window.addEventListener("blur", U));
}
const REORDER_ANIMATION_MS = 220,
  isReducedMotionPreferred = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  getAccountOrderKey = (e) =>
    e.accounts.map((t) => t.id).join(`
`),
  getReorderItems = (e) => [...e.querySelectorAll("[data-reorder-item]")];
function captureReorderPositions(e) {
  return e
    ? new Map(getReorderItems(e).map((t) => [t.dataset.reorderItem ?? "", t.getBoundingClientRect().top]))
    : null;
}
let reorderActiveCounter = 0;
const reorderActiveTokens = new WeakMap();
function markReorderActive(e, t) {
  const o = e.closest("[data-tab-group]");
  if (!o || !e.querySelector("[data-reorder-item] [data-tab-active]")) return;
  const r = ++reorderActiveCounter;
  (reorderActiveTokens.set(o, r),
    (o.dataset.reorderActive = ""),
    t !== null && setTimeout(() => clearReorderActive(o, r), t));
}
function clearReorderActive(e, t) {
  reorderActiveTokens.get(e) === t && delete e.dataset.reorderActive;
}
function animateReorderFlip(e, t) {
  const o = getReorderItems(e);
  for (const s of o) (delete s.dataset.reorderShifting, delete s.dataset.reorderLifted, (s.style.transform = ""));
  let r = false;
  for (const s of o) {
    const l = t.get(s.dataset.reorderItem ?? "");
    if (l === undefined) continue;
    const c = l - s.getBoundingClientRect().top;
    Math.abs(c) < 0.5 ||
      isReducedMotionPreferred() ||
      ((r = true),
      s.animate(
        [
          {
            transform: `translateY(${c}px)`,
          },
          {
            transform: "none",
          },
        ],
        {
          duration: REORDER_ANIMATION_MS,
          easing: getCssEasing("ease-out"),
        },
      ));
  }
  if (r) markReorderActive(e, REORDER_ANIMATION_MS + 40);
  else {
    const s = e.closest("[data-tab-group]");
    s && clearReorderActive(s, reorderActiveTokens.get(s) ?? 0);
  }
}
function createReorderDragController(e, t, o, r) {
  const s = getReorderItems(e),
    l = s.indexOf(t);
  if (l < 0 || s.length < 2) return null;
  const c = e.closest("[data-drop-scroll]"),
    f = () => c?.scrollTop ?? 0,
    h = f(),
    p = s.map((R) => {
      const z = R.getBoundingClientRect();
      return {
        el: R,
        top: z.top + h,
        height: z.height,
      };
    }),
    y = p[l],
    v = p[p.length - 1],
    b = y.height + (p[1].top - (p[0].top + p[0].height)),
    w = p[0].top - y.top,
    S = v.top + v.height - (y.top + y.height);
  let C = l,
    E = o,
    A = 0;
  ((document.documentElement.dataset.reordering = ""), (t.dataset.reorderLifted = ""));
  for (const R of p) R.el !== t && (R.el.dataset.reorderShifting = "");
  markReorderActive(e, null);
  const j = () => {
      const R = Math.min(S, Math.max(w, E + f() - (o + h)));
      t.style.transform = `translateY(${R}px)`;
      const z = y.top + R + y.height / 2;
      ((C = p.filter((O) => O.el !== t && O.top + O.height / 2 < z).length),
        p.forEach((O, I) => {
          if (O.el === t) return;
          const U = l < I && I <= C ? -b : C <= I && I < l ? b : 0;
          O.el.style.transform = U ? `translateY(${U}px)` : "";
        }));
    },
    M = () => {
      if (((A = 0), !c)) return;
      const R = c.getBoundingClientRect(),
        z = getDragScrollSpeed(E, R.top, R.bottom);
      z !== 0 && ((c.scrollTop += z), j(), (A = requestAnimationFrame(M)));
    },
    _ = () => {
      (cancelAnimationFrame(A), delete document.documentElement.dataset.reordering);
    };
  return {
    follow(R) {
      ((E = R), j(), c && !A && (A = requestAnimationFrame(M)));
    },
    drop() {
      (_(), C === l ? animateReorderFlip(e, captureReorderPositions(e) ?? new Map()) : r(C));
    },
    putBack() {
      (_(), animateReorderFlip(e, captureReorderPositions(e) ?? new Map()));
    },
  };
}
function suppressNextClick() {
  const e = (t) => {
    (t.preventDefault(), t.stopPropagation());
  };
  (window.addEventListener("click", e, {
    capture: true,
    once: true,
  }),
    setTimeout(
      () =>
        window.removeEventListener("click", e, {
          capture: true,
        }),
      0,
    ));
}
function useAccountReorder(e, shownIds) {
  const t = useAppStore(getAccountOrderKey),
    moveAccount = useAppStore((l) => l.moveAccount),
    r = React.useRef(null),
    s = React.useRef(null),
    order = () => {
      const all = useAppStore.getState().accounts.map((y) => y.id);
      return { all, shown: shownIds ?? all };
    },
    moveToShownIndex = (id, index) => {
      const { all, shown } = order();
      moveAccount(id, all.indexOf(shown[index]));
    };
  return (
    React.useEffect(
      () =>
        useAppStore.subscribe((l, c) => {
          l.accounts !== c.accounts &&
            getAccountOrderKey(l) !== getAccountOrderKey(c) &&
            (r.current = captureReorderPositions(e.current));
        }),
      [e],
    ),
    React.useLayoutEffect(() => {
      const l = r.current;
      r.current = null;
      const c = e.current;
      if (!c) return;
      l && animateReorderFlip(c, l);
      const f = s.current;
      ((s.current = null), f && c.querySelector(`[data-reorder-item="${CSS.escape(f)}"] button`)?.focus());
    }, [t, e]),
    {
      onPointerDown(l, c) {
        const f = e.current,
          h = l.target.closest("[data-reorder-item]");
        if (l.button !== 0 || !f || h?.dataset.reorderItem !== c) return;
        const { pointerId, clientX, clientY } = l;
        let b = null;
        const w = (M) => {
            if (M.pointerId === pointerId) {
              if ((M.buttons & 1) === 0) return j(false);
              if (!b) {
                if (
                  Math.abs(M.clientY - clientY) < DRAG_START_DISTANCE &&
                  Math.abs(M.clientX - clientX) < DRAG_START_DISTANCE
                )
                  return;
                if (
                  ((b = createReorderDragController(f, h, clientY, (_) => {
                    moveToShownIndex(c, _);
                  })),
                  !b)
                )
                  return A();
              }
              b.follow(M.clientY);
            }
          },
          S = (M) => {
            M.pointerId === pointerId && j(true);
          },
          C = (M) => {
            M.key !== "Escape" || !b || (M.preventDefault(), M.stopPropagation(), j(false));
          },
          E = () => j(false);
        function A() {
          (window.removeEventListener("pointermove", w),
            window.removeEventListener("pointerup", S),
            window.removeEventListener("pointercancel", E),
            window.removeEventListener("keydown", C, true),
            window.removeEventListener("blur", E));
        }
        function j(M) {
          (A(), b && (suppressNextClick(), M ? b.drop() : b.putBack()));
        }
        (window.addEventListener("pointermove", w),
          window.addEventListener("pointerup", S),
          window.addEventListener("pointercancel", E),
          window.addEventListener("keydown", C, true),
          window.addEventListener("blur", E));
      },
      onKeyDown(l, c) {
        if (!l.altKey || (l.key !== "ArrowUp" && l.key !== "ArrowDown")) return;
        l.preventDefault();
        const f = order().shown,
          h = f.indexOf(c),
          p = h + (l.key === "ArrowUp" ? -1 : 1);
        h < 0 || p < 0 || p >= f.length || ((s.current = c), moveToShownIndex(c, p));
      },
    }
  );
}
function SidebarProfileGroup({ profile, label, accounts, renderAccount }) {
  const ref = React.useRef(null),
    reorder = useAccountReorder(
      ref,
      accounts.map((a) => a.id),
    );
  return (
    <div role="group" aria-label={label ?? undefined} className="flex flex-col gap-0.5">
      {label && (
        <div
          aria-hidden="true"
          className="flex h-6 shrink-0 items-end gap-1.5 pr-2 pb-0.5 pl-2.5 text-[11px] font-semibold text-(--spark-rail-muted)"
        >
          {profile && (
            <span
              style={{
                backgroundColor: profile.avatarHex,
              }}
              className="mb-1 size-1.5 shrink-0 rounded-full"
            />
          )}
          <span translate="no" className="min-w-0 truncate">
            {label}
          </span>
        </div>
      )}
      <div ref={ref} className="flex flex-col gap-0.5">
        {accounts.map((a) => renderAccount(a, reorder))}
      </div>
    </div>
  );
}
const ICON_STROKE_WIDTH = 1.75,
  RAIL_FOCUS_CLASS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--spark-rail-focus)",
  ROW_HOVER_REVEAL_CLASS =
    "opacity-0 group-hover/row:opacity-100 group-has-[:focus-visible]/row:opacity-100 data-[state=open]:opacity-100",
  ROW_HOVER_HIDE_CLASS =
    "group-hover/row:opacity-0 group-has-[:focus-visible]/row:opacity-0 group-has-[[data-state=open]]/row:opacity-0";
function getRailIconButtonClass(e) {
  return cn2(
    "pressable flex size-6 items-center justify-center rounded-md cursor-pointer",
    RAIL_FOCUS_CLASS,
    e
      ? "text-(--spark-rail-active-fg)/80 hover:bg-(--spark-rail-active-fg)/15 hover:text-(--spark-rail-active-fg)"
      : "text-(--spark-rail-muted) hover:bg-(--spark-rail-hover) hover:text-white",
  );
}
function SidebarRow({
  icon,
  label,
  count,
  active = false,
  onClick,
  indent = false,
  inset,
  trailing,
  action,
  drop,
  onContextMenu,
  onKeyDown,
  onPointerDown,
  keyShortcuts,
}) {
  return (
    <div
      onContextMenu={onContextMenu}
      data-drop-refused={drop?.refused ? "" : undefined}
      className="group/row relative flex shrink-0 items-center transition-opacity duration-150 data-[drop-refused]:opacity-40"
    >
      <button
        type="button"
        aria-current={active ? "page" : undefined}
        data-tab-active={active ? "" : undefined}
        data-drop={drop?.target}
        data-drop-opens={drop?.opens}
        aria-keyshortcuts={keyShortcuts}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        style={
          inset === undefined
            ? undefined
            : {
                paddingLeft: inset,
              }
        }
        className={cn2(
          "sidebar-drop pressable flex h-8 min-w-0 flex-1 items-center gap-2.5 rounded-lg text-left text-[13px] cursor-pointer",
          RAIL_FOCUS_CLASS,
          inset === undefined && (indent ? "pl-7" : "pl-2.5"),
          trailing ? "pr-8" : "pr-2.5",
          active
            ? "font-semibold text-(--spark-rail-active-fg)"
            : "text-(--spark-rail-text) hover:bg-(--spark-rail-hover) hover:text-white",
        )}
      >
        <span className="flex size-4 shrink-0 items-center justify-center">{icon}</span>
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {count !== undefined && count > 0 && (
          <span
            className={cn2(
              "shrink-0 rounded-full px-1.5 py-px text-[11px] font-bold tabular-nums",
              action && ROW_HOVER_HIDE_CLASS,
              active
                ? "bg-(--spark-rail-active-fg)/18 text-(--spark-rail-active-fg)"
                : "bg-white/8 text-(--spark-rail-text)",
            )}
          >
            {formatNumber(count)}
            <span className="sr-only">{" unread"}</span>
          </span>
        )}
      </button>
      {action && <div className={cn2("absolute flex items-center", trailing ? "right-7" : "right-1")}>{action}</div>}
      {trailing && <div className="absolute right-1 flex items-center">{trailing}</div>}
    </div>
  );
}
function SidebarResizeHandle({ shellId, onResizing }) {
  const sidebarExpanded = useAppStore((b) => b.sidebarExpanded),
    sidebarWidth = useAppStore((b) => b.sidebarWidth),
    setSidebarExpanded = useAppStore((b) => b.setSidebarExpanded),
    setSidebarWidth = useAppStore((b) => b.setSidebarWidth),
    c = React.useRef(null),
    [f, h] = React.useState(false),
    p = (b, w) => {
      (setSidebarWidth(b.width, w), setSidebarExpanded(b.expanded));
    },
    y = (b) => {
      const w = c.current;
      if (!w) return;
      if (((c.current = null), h(false), onResizing(false), b)) return p(b, true);
      const S = useAppStore.getState();
      setSidebarWidth(S.sidebarExpanded ? S.sidebarWidth : w.started.width, true);
    },
    v = React.useEffectEvent((b) => {
      b.key === "Escape" && (b.preventDefault(), b.stopImmediatePropagation(), y(c.current?.started ?? null));
    });
  return (
    React.useEffect(() => {
      if (!f) return;
      const b = (w) => v(w);
      return (window.addEventListener("keydown", b, true), () => window.removeEventListener("keydown", b, true));
    }, [f]),
    (
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Sidebar width"
        aria-controls={shellId}
        aria-valuemin={0}
        aria-valuemax={sidebarWidthLimits.most}
        aria-valuenow={sidebarExpanded ? sidebarWidth : 0}
        aria-valuetext={sidebarExpanded ? `${sidebarWidth} pixels wide` : "Folded into the rail"}
        tabIndex={0}
        title="Drag to make the sidebar wider or narrower · Double-click for its usual width"
        data-dragging={f ? "" : undefined}
        onPointerDown={(b) => {
          if (b.button !== 0) return;
          const w = document.getElementById(shellId);
          w &&
            (b.preventDefault(),
            b.currentTarget.setPointerCapture(b.pointerId),
            (c.current = {
              pointerId: b.pointerId,
              fromX: b.clientX,
              fromWidth: w.getBoundingClientRect().width,
              started: {
                expanded: sidebarExpanded,
                width: sidebarWidth,
              },
            }),
            h(true),
            onResizing(true));
        }}
        onPointerMove={(b) => {
          const w = c.current;
          if (!w || b.pointerId !== w.pointerId) return;
          const S = useAppStore.getState(),
            C = resolveSidebarDrag(w.fromWidth + b.clientX - w.fromX, {
              expanded: S.sidebarExpanded,
              width: S.sidebarWidth,
            });
          p(C, false);
        }}
        onPointerUp={() => y(null)}
        onPointerCancel={() => y(null)}
        onLostPointerCapture={() => y(null)}
        onDoubleClick={() =>
          p(
            {
              expanded: true,
              width: sidebarWidthLimits.usual,
            },
            true,
          )
        }
        onKeyDown={(b) => {
          const w = resolveSidebarKeyboardResize(b.key, b.shiftKey, {
            expanded: sidebarExpanded,
            width: sidebarWidth,
          });
          w && (b.preventDefault(), p(w, true));
        }}
        className="sidebar-edge app-no-drag absolute inset-y-0 -right-1 z-30 w-2 cursor-col-resize touch-none focus-visible:outline-none"
      >
        <span aria-hidden="true" className="sidebar-edge-line" />
        <span aria-hidden="true" className="sidebar-edge-nub" />
      </div>
    )
  );
}
function isDraggingFromOtherAccount(e, t) {
  return e !== null && (e.accountIds.length !== 1 || e.accountIds[0] !== t);
}
const FOLDER_INDENT_STEP = 14,
  MAX_FOLDER_INDENT_DEPTH = 5,
  FOLDER_ROW_INSET = 26;
function getFolderInset(e, t) {
  return e + Math.min(t, MAX_FOLDER_INDENT_DEPTH) * FOLDER_INDENT_STEP;
}
function findNewFolderInsertPosition(e, t) {
  if (t === null)
    return {
      at: e.length,
      depth: 0,
    };
  const o = e.findIndex((l) => l.folder.id === t);
  if (o === -1) return null;
  const { depth } = e[o];
  let s = o + 1;
  for (; s < e.length && e[s].depth > depth;) s++;
  return {
    at: s,
    depth: depth + 1,
  };
}
function FolderTree({ accountId, inset }) {
  const folders = useAppStore((h) => h.folders),
    folderTreeOpen = useAppStore((h) => h.folderTreeOpen),
    folderNaming = useAppStore((h) => h.folderNaming),
    l = flattenFolderTree2(folders, accountId, folderTreeOpen),
    c =
      folderNaming?.kind === "new" && folderNaming.accountId === accountId
        ? findNewFolderInsertPosition(l, folderNaming.parentId)
        : null,
    f = c && folderNaming && <FolderNameInput naming={folderNaming} inset={getFolderInset(inset, c.depth)} />;
  return (
    <>
      {l.map((h, p) => (
        <React.Fragment key={h.folder.id}>
          {c?.at === p && f}
          {folderNaming?.kind === "rename" && folderNaming.folderId === h.folder.id ? (
            <FolderNameInput naming={folderNaming} inset={getFolderInset(inset, h.depth)} />
          ) : (
            <FolderRow row={h} inset={getFolderInset(inset, h.depth)} />
          )}
        </React.Fragment>
      ))}
      {c?.at === l.length && f}
    </>
  );
}
function FolderRow({ row, inset }) {
  const { folder, hasChildren, open } = row,
    l = useAppStore((S) => S.surface === "mail" && S.activeMailbox === "folder" && S.activeFolderId === folder.id),
    c = useAppStore((S) => getFolderUnreadCounts(S.threads).get(folder.id) ?? 0),
    f = useAppStore((S) => isDraggingFromOtherAccount(S.draggingMail, folder.accountId)),
    openFolder = useAppStore((S) => S.openFolder),
    setFolderTreeOpen = useAppStore((S) => S.setFolderTreeOpen),
    startNamingFolder = useAppStore((S) => S.startNamingFolder),
    askToDeleteFolder = useAppStore((S) => S.askToDeleteFolder),
    [b, w] = React.useState(false);
  return (
    <SidebarRow
      icon={
        <Folder
          aria-hidden="true"
          strokeWidth={ICON_STROKE_WIDTH}
          fill={l ? "currentColor" : "none"}
          fillOpacity={0.28}
          className="size-4"
        />
      }
      label={folder.name}
      count={c}
      active={l}
      inset={inset}
      onClick={() => openFolder(folder.id)}
      onKeyDown={(S) => {
        S.key === "F2"
          ? (S.preventDefault(),
            startNamingFolder({
              kind: "rename",
              folderId: folder.id,
            }))
          : isDeleteKey(S.key) && (S.preventDefault(), askToDeleteFolder(folder.id));
      }}
      onContextMenu={(S) => {
        (S.preventDefault(), w(true));
      }}
      drop={{
        target: getDropTargetKey({
          kind: "folder",
          folderId: folder.id,
        }),
        opens: hasChildren && !open ? folder.id : undefined,
        refused: f,
      }}
      action={<FolderActionsMenu folder={folder} active={l} open={b} onOpenChange={w} />}
      trailing={
        hasChildren ? (
          <FolderToggleButton
            open={open}
            what={folder.name}
            active={l}
            onToggle={() => setFolderTreeOpen(folder.id, !open)}
          />
        ) : undefined
      }
    />
  );
}
function FolderToggleButton({ open, what, active, onToggle }) {
  return (
    <button
      type="button"
      aria-label={open ? `Hide the folders in ${what}` : `Show the folders in ${what}`}
      aria-expanded={open}
      onClick={onToggle}
      className={getRailIconButtonClass(active)}
    >
      {
        <ChevronDown
          aria-hidden="true"
          strokeWidth={ICON_STROKE_WIDTH}
          className={cn2("size-3.5 transition-transform duration-150 ease-out", !open && "-rotate-90")}
        />
      }
    </button>
  );
}
function FolderMenuTrigger({ label, active }) {
  return (
    <AppDropdownMenuTrigger asChild={true}>
      <button type="button" aria-label={label} className={cn2(getRailIconButtonClass(active), ROW_HOVER_REVEAL_CLASS)}>
        {<Ellipsis aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-4" />}
      </button>
    </AppDropdownMenuTrigger>
  );
}
function useFolderMenuFocusGuard() {
  const e = React.useRef(false);
  return {
    willName: () => {
      e.current = true;
    },
    onCloseAutoFocus: (t) => {
      e.current && ((e.current = false), t.preventDefault());
    },
  };
}
function useIsMailboxReadOnly(e) {
  return useAppStore((t) => {
    const o = t.accounts.find((r) => r.id === e);
    return !!(o && !canAccountPerform(o, "mailbox"));
  });
}
function ReadOnlyFolderNotice() {
  return (
    <p className="px-2 py-1.5 text-[11px] leading-snug text-muted-foreground">
      Read-only in Settings › Accounts, so its folders can’t be changed here.
    </p>
  );
}
function FolderActionsMenu({ folder, active, open, onOpenChange }) {
  const startNamingFolder = useAppStore((h) => h.startNamingFolder),
    askToDeleteFolder = useAppStore((h) => h.askToDeleteFolder),
    c = useIsMailboxReadOnly(folder.accountId),
    f = useFolderMenuFocusGuard();
  return (
    <AppDropdownMenu open={open} onOpenChange={onOpenChange}>
      {<FolderMenuTrigger label={`More for ${folder.name}`} active={active} />}
      <AppDropdownMenuContent
        side="right"
        align="start"
        sideOffset={10}
        className="w-48"
        onCloseAutoFocus={f.onCloseAutoFocus}
      >
        {c && <ReadOnlyFolderNotice />}
        {
          <AppDropdownMenuItem
            disabled={c}
            onSelect={() => {
              (f.willName(),
                startNamingFolder({
                  kind: "new",
                  accountId: folder.accountId,
                  parentId: folder.id,
                }));
            }}
          >
            <span className="flex items-center gap-2">
              {<FolderPlus aria-hidden="true" className="size-3.5 text-muted-foreground" />}
              <span>New Subfolder</span>
            </span>
          </AppDropdownMenuItem>
        }
        {
          <AppDropdownMenuItem
            disabled={c}
            onSelect={() => {
              (f.willName(),
                startNamingFolder({
                  kind: "rename",
                  folderId: folder.id,
                }));
            }}
          >
            <span className="flex items-center gap-2">
              {<Pencil aria-hidden="true" className="size-3.5 text-muted-foreground" />}
              <span>Rename</span>
            </span>
            <kbd className="font-sans text-[11px] text-muted-foreground">F2</kbd>
          </AppDropdownMenuItem>
        }
        <AppDropdownMenuSeparator />
        {
          <AppDropdownMenuItem
            disabled={c}
            onSelect={() => askToDeleteFolder(folder.id)}
            className="text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
          >
            <span className="flex items-center gap-2">
              {<Trash aria-hidden="true" className="size-3.5" />}
              <span>Delete Folder</span>
            </span>
            <kbd className="font-sans text-[11px] opacity-70">Del</kbd>
          </AppDropdownMenuItem>
        }
      </AppDropdownMenuContent>
    </AppDropdownMenu>
  );
}
function AccountFolderActionsMenu({ accountId, what, active, open, onOpenChange }) {
  const startNamingFolder = useAppStore((h) => h.startNamingFolder),
    c = useIsMailboxReadOnly(accountId),
    f = useFolderMenuFocusGuard();
  return (
    <AppDropdownMenu open={open} onOpenChange={onOpenChange}>
      {<FolderMenuTrigger label={`More for ${what}`} active={active} />}
      <AppDropdownMenuContent
        side="right"
        align="start"
        sideOffset={10}
        className="w-48"
        onCloseAutoFocus={f.onCloseAutoFocus}
      >
        {c && <ReadOnlyFolderNotice />}
        {
          <AppDropdownMenuItem
            disabled={c}
            onSelect={() => {
              (f.willName(),
                startNamingFolder({
                  kind: "new",
                  accountId,
                  parentId: null,
                }));
            }}
          >
            <span className="flex items-center gap-2">
              {<FolderPlus aria-hidden="true" className="size-3.5 text-muted-foreground" />}
              <span>New Folder</span>
            </span>
          </AppDropdownMenuItem>
        }
      </AppDropdownMenuContent>
    </AppDropdownMenu>
  );
}
function FolderNameInput({ naming, inset }) {
  const folders = useAppStore((O) => O.folders),
    createFolder = useAppStore((O) => O.createFolder),
    renameFolder = useAppStore((O) => O.renameFolder),
    stopNamingFolder = useAppStore((O) => O.stopNamingFolder),
    showUndoBanner = useAppStore((O) => O.showUndoBanner),
    f = naming.kind === "rename" ? folders.find((O) => O.id === naming.folderId) : undefined,
    h = naming.kind === "new" ? naming.accountId : (f?.accountId ?? ""),
    p = naming.kind === "new" ? naming.parentId : (f?.parentId ?? null),
    [y, v] = React.useState(f?.name ?? ""),
    [b, w] = React.useState(false),
    [S, C] = React.useState(null),
    E = React.useRef(false),
    A = React.useRef(null),
    j = folders.filter((O) => O.accountId === h && O.parentId === p),
    M = y.trim() ? validateFolderName(y, j, f?.id) : null,
    _ = M ?? S,
    R = `folder-name-problem-${f?.id ?? "new"}`,
    z = async (O) => {
      if (E.current) return;
      const I = y.trim();
      if (!I || I === f?.name) {
        stopNamingFolder();
        return;
      }
      if (M) {
        if (!O) return;
        (stopNamingFolder(), showUndoBanner(M));
        return;
      }
      ((E.current = true), w(true));
      const U = f ? await renameFolder(f.id, I) : await createFolder(h, p, I);
      ((E.current = false),
        w(false),
        !U.ok &&
          (O
            ? (stopNamingFolder(), showUndoBanner(U.error))
            : (C(U.error), requestAnimationFrame(() => A.current?.focus()))));
    };
  return (
    <div className="flex shrink-0 flex-col">
      <div
        style={{
          paddingLeft: inset,
        }}
        className="folder-name-field flex h-8 items-center gap-2.5 rounded-lg bg-(--spark-rail-hover) pr-2 ring-1 ring-(--spark-rail-focus)/70 ring-inset"
      >
        <span className="flex size-4 shrink-0 items-center justify-center text-(--spark-rail-muted)">
          {b ? (
            <Spinner size={16} tone="current" />
          ) : (
            <Folder aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-4" />
          )}
        </span>
        <input
          ref={A}
          autoFocus={true}
          value={y}
          maxLength={MAX_FOLDER_NAME_LENGTH}
          readOnly={b}
          aria-label={f ? `New name for ${f.name}` : "Name of the new folder"}
          aria-invalid={_ ? true : undefined}
          aria-describedby={_ ? R : undefined}
          placeholder="New folder"
          onFocus={(O) => O.currentTarget.select()}
          onChange={(O) => {
            (v(O.target.value), C(null));
          }}
          onKeyDown={(O) => {
            O.key === "Enter"
              ? (O.preventDefault(), z(false))
              : O.key === "Escape" && (O.preventDefault(), O.stopPropagation(), E.current || stopNamingFolder());
          }}
          onBlur={() => {
            z(true);
          }}
          className="min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-(--spark-rail-muted)"
        />
      </div>
      {_ && (
        <p
          id={R}
          role="alert"
          style={{
            paddingLeft: inset + FOLDER_ROW_INSET,
          }}
          className="pt-1 pr-2 pb-1.5 text-[11px] leading-snug text-(--spark-rail-alert)"
        >
          {_}
        </p>
      )}
    </div>
  );
}
const systemFolderItems = [
    {
      id: "pins",
      label: "Pins",
      shortcut: "goPins",
      Icon: FlaskRailIcon,
    },
    {
      id: "drafts",
      label: "Drafts",
      shortcut: "goDrafts",
      Icon: DocumentRailIcon,
    },
    {
      id: "sent",
      label: "Sent",
      shortcut: "goSent",
      Icon: SendRailIcon,
    },
    {
      id: "trash",
      label: "Trash",
      shortcut: "goTrash",
      Icon: TrashRailIcon,
    },
    {
      id: "spam",
      label: "Spam",
      shortcut: "goSpam",
      Icon: SpamRailIcon,
    },
  ],
  moreMailboxItems = [
    {
      id: "archive",
      label: "Archive",
      Icon: Archive,
    },
    {
      id: "snoozed",
      label: "Snoozed",
      Icon: Clock,
    },
    {
      id: "set_aside",
      label: "Set Aside",
      Icon: Bookmark,
    },
    {
      id: "reminders",
      label: "Reminders",
      Icon: Bell,
    },
    {
      id: "scheduled",
      label: "Send Later",
      Icon: Send,
    },
    {
      id: "blocked",
      label: "Blocked",
      Icon: Ban,
    },
  ],
  moreMailboxIds = new Set(moreMailboxItems.map((e) => e.id)),
  moreMailboxItemsWithoutArchive = moreMailboxItems.filter((e) => e.id !== "archive"),
  RAIL_BUTTON_MUTED_CLASS =
    "text-(--spark-rail-muted) hover:bg-(--spark-rail-hover) hover:text-white aria-expanded:bg-(--spark-rail-hover) aria-expanded:text-white",
  ACCOUNT_REORDER_KEYSHORTCUTS = "Alt+ArrowUp Alt+ArrowDown",
  RAIL_ACTIVE_BACKGROUND_CLASS =
    "rounded-[13px] bg-(--spark-rail-active) shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_12px_-3px_color-mix(in_oklab,var(--spark-rail-active)_75%,transparent)]";
function getRailButtonClass(e) {
  return cn2(
    "pressable relative flex size-9 shrink-0 items-center justify-center rounded-[13px] cursor-pointer",
    RAIL_FOCUS_CLASS,
    e ? "text-(--spark-rail-active-fg)" : RAIL_BUTTON_MUTED_CLASS,
  );
}
function formatBadgeCount(e) {
  return e > 99 ? "99+" : String(e);
}
function getAccountUnreadLabel(e, t) {
  return t > 0 ? `${e}, ${formatNumber(t)} unread` : e;
}
function RailButton({ label, ariaLabel = label, shortcut, active = false, onClick, children, overlay, drop }) {
  return (
    <AppTooltip>
      <AppTooltipTrigger asChild={true}>
        <button
          type="button"
          aria-label={ariaLabel}
          aria-current={active ? "page" : undefined}
          data-tab-active={active ? "" : undefined}
          data-drop={drop?.target}
          data-drop-opens={drop?.opens}
          onClick={onClick}
          className={cn2("rail-drop", getRailButtonClass(active))}
        >
          {children}
          {overlay}
        </button>
      </AppTooltipTrigger>
      <AppTooltipContent side="right" shortcut={shortcut}>
        {label}
      </AppTooltipContent>
    </AppTooltip>
  );
}
function UnreadBadge({ count }) {
  const [t, o] = React.useState(count),
    [r, s] = React.useState(0);
  return (
    count !== t && (o(count), count > t && s((l) => l + 1)),
    count <= 0 ? null : (
      <span
        key={r}
        aria-hidden="true"
        className={cn2(
          "pointer-events-none absolute -top-1 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-(--spark-badge-bg) px-1 text-[10px] leading-none font-extrabold text-(--spark-badge-fg) tabular-nums ring-2 ring-(--spark-rail-bg)",
          r > 0 && "cc-badge-pop",
        )}
      >
        {formatBadgeCount(count)}
      </span>
    )
  );
}
function AlertDot() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1 right-1 size-2 rounded-full bg-(--spark-rail-alert) ring-2 ring-(--spark-rail-bg)"
    />
  );
}
function RailDivider() {
  return <div aria-hidden="true" className="my-1.5 h-px w-6 shrink-0 bg-(--spark-rail-line)" />;
}
function AccountRailButton({ account, selected, onSelect, onPointerDown, onKeyDown }) {
  return (
    <AppTooltip>
      <AppTooltipTrigger asChild={true}>
        <button
          type="button"
          aria-label={getAccountUnreadLabel(account.email, account.unreadCount)}
          aria-current={selected ? "page" : undefined}
          aria-keyshortcuts={ACCOUNT_REORDER_KEYSHORTCUTS}
          data-drop={getDropTargetKey({
            kind: "account",
            accountId: account.id,
          })}
          onClick={onSelect}
          onPointerDown={onPointerDown}
          onKeyDown={onKeyDown}
          style={{
            backgroundColor: account.avatarHex,
          }}
          className={cn2(
            "avatar-drop pressable relative flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white cursor-pointer ring-offset-2 ring-offset-(--spark-rail-capsule)",
            RAIL_FOCUS_CLASS,
            selected ? "ring-2 ring-white" : "opacity-85 hover:opacity-100",
          )}
        >
          <span translate="no">{account.initial}</span>
          {account.unreadCount > 0 && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-(--spark-badge-bg) ring-2 ring-(--spark-rail-capsule)"
            />
          )}
        </button>
      </AppTooltipTrigger>
      <AppTooltipContent
        side="right"
        shortcut={account.unreadCount > 0 ? formatNumber(account.unreadCount) : undefined}
      >
        <span translate="no">{account.email}</span>
      </AppTooltipContent>
    </AppTooltip>
  );
}
function AccountAvatar({ account, size }) {
  return (
    <span
      aria-hidden="true"
      style={{
        backgroundColor: account?.avatarHex ?? "var(--primary)",
      }}
      className={cn2(
        "flex shrink-0 items-center justify-center rounded-full font-semibold text-white",
        size === "md" ? "size-7 text-xs" : "size-5 text-[10px]",
      )}
    >
      <span translate="no">{account?.initial ?? "?"}</span>
    </span>
  );
}
function SidebarDivider() {
  return <div aria-hidden="true" className="mx-2.5 my-2 h-px shrink-0 bg-(--spark-rail-line)" />;
}
function AccountAvatarStack({ accounts }) {
  return (
    <span aria-hidden="true" className="flex -space-x-1">
      {accounts.slice(0, 3).map((t) => (
        <span
          key={t.id}
          style={{
            backgroundColor: t.avatarHex,
          }}
          className="size-2.5 rounded-full ring-[1.5px] ring-(--spark-rail-bg)"
        />
      ))}
    </span>
  );
}
function SidebarSectionToggle({ label, count, open, onToggle, opens, closedHint }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={count === undefined ? label : `${label}, ${count}`}
      data-drop-opens={opens}
      onClick={onToggle}
      className={cn2(
        "sidebar-drop pressable flex h-7 shrink-0 items-center gap-2 rounded-lg pr-2 pl-2.5 text-left cursor-pointer text-(--spark-rail-muted) hover:bg-(--spark-rail-hover) hover:text-white",
        RAIL_FOCUS_CLASS,
      )}
    >
      <span className="text-[11px] font-bold tracking-wide">{label}</span>
      {count !== undefined && (
        <span aria-hidden="true" className="text-[11px] font-semibold tabular-nums opacity-70">
          {count}
        </span>
      )}
      <span className="flex-1" />
      {!open && closedHint}
      {
        <ChevronDown
          aria-hidden="true"
          strokeWidth={ICON_STROKE_WIDTH}
          className={cn2("size-3.5 transition-transform duration-150 ease-out", !open && "-rotate-90")}
        />
      }
    </button>
  );
}
function SidebarLayout({ expanded, stage, onLeft }) {
  return (
    <div
      inert={stage === "leaving"}
      data-stage={stage}
      onAnimationEnd={(r) => {
        stage === "leaving" && r.target === r.currentTarget && onLeft();
      }}
      className={cn2(
        "sidebar-layout absolute inset-y-0 left-0 flex flex-col",
        expanded
          ? "sidebar-wide w-(--sidebar-width) border-r border-black/20 px-2 pt-(--sidebar-top) pb-2"
          : "sidebar-slim w-(--rail-width) items-center pt-(--rail-top) pb-3",
      )}
    >
      {<SidebarContent expanded={expanded} />}
    </div>
  );
}
function PrimarySidebar() {
  const e = React.useId(),
    sidebarExpanded = useAppStore((C) => C.sidebarExpanded),
    sidebarWidth = useAppStore((C) => C.sidebarWidth),
    r = useAppStore((C) => C.sidebarPeek && !C.sidebarExpanded),
    s = useAppStore((C) => C.draggingMail !== null),
    [l, c] = React.useState(false),
    f = sidebarExpanded || r,
    [h, p] = React.useState(f),
    [y, v] = React.useState(false),
    [b, w] = React.useState(null);
  h !== f && (p(f), v(true), w(h ? "wide" : "slim"));
  const S = React.useCallback(() => w(null), []);
  return (
    <div className="relative h-full shrink-0">
      <aside
        id={e}
        aria-label="Primary Navigation"
        data-expanded={sidebarExpanded ? "" : undefined}
        data-peek={r ? "" : undefined}
        data-mail-drag={s ? "" : undefined}
        data-drop-opens={s && !f ? "sidebar" : undefined}
        data-resizing={l ? "" : undefined}
        style={{
          "--sidebar-width": `${sidebarWidth}px`,
        }}
        className="spark-rail sidebar-shell relative h-full overflow-hidden select-none"
      >
        {IS_MAC && <div aria-hidden="true" className="app-drag-region absolute inset-x-0 top-0 z-10 h-(--rail-top)" />}
        {b && <SidebarLayout key={b} expanded={b === "wide"} stage="leaving" onLeft={S} />}
        <SidebarLayout key={f ? "wide" : "slim"} expanded={f} stage={y ? "arriving" : "here"} onLeft={S} />
      </aside>
      {!s && <SidebarResizeHandle shellId={e} onResizing={c} />}
    </div>
  );
}
const SidebarContent = React.memo(function ({ expanded }) {
  const accounts = useAppStore((X) => X.accounts),
    mainAccountId = useAppStore((X) => X.settings.mainAccountId),
    s = resolveMainMailAccount(accounts, mainAccountId) ?? accounts[0],
    toggleSidebarExpanded = useAppStore((X) => X.toggleSidebarExpanded),
    c = useShortcutLabel(),
    slimAccountsOpen = useAppStore((X) => X.slimAccountsOpen),
    toggleSlimAccountsOpen = useAppStore((X) => X.toggleSlimAccountsOpen),
    inboxAccountsOpen = useAppStore((X) => X.inboxAccountsOpen),
    toggleInboxAccountsOpen = useAppStore((X) => X.toggleInboxAccountsOpen),
    surface = useAppStore((X) => X.surface),
    setSurface = useAppStore((X) => X.setSurface),
    activeAccountId = useAppStore((X) => X.activeAccountId),
    setActiveAccount = useAppStore((X) => X.setActiveAccount),
    activeMailbox = useAppStore((X) => X.activeMailbox),
    setActiveMailbox = useAppStore((X) => X.setActiveMailbox),
    foldersMoreOpen = useAppStore((X) => X.foldersMoreOpen),
    toggleFoldersMoreOpen = useAppStore((X) => X.toggleFoldersMoreOpen),
    syncMailboxes = useAppStore((X) => X.syncMailboxes),
    syncing = useAppStore((X) => X.syncing),
    openSettings = useAppStore((X) => X.openSettings),
    pinsUnread = useAppStore((X) => summarizeThreads(X.threads).pinsUnread),
    spamUnread = useAppStore((X) => summarizeThreads(X.threads).spamUnread),
    folders = useAppStore((X) => X.folders),
    activeFolderId = useAppStore((X) => X.activeFolderId),
    folderTreeOpen = useAppStore((X) => X.folderTreeOpen),
    setFolderTreeOpen = useAppStore((X) => X.setFolderTreeOpen),
    openFolder = useAppStore((X) => X.openFolder),
    startNamingFolder = useAppStore((X) => X.startNamingFolder),
    draggingMail = useAppStore((X) => X.draggingMail),
    ce = React.useId(),
    Y = React.useRef(null),
    oe = useAccountReorder(Y),
    profiles = useAppStore((X) => X.profiles),
    accountGroups = React.useMemo(() => groupAccountsByProfile(accounts, profiles), [accounts, profiles]),
    [re, ye] = React.useState(null),
    J = React.useRef(false),
    Ae = React.useRef(false),
    Le = React.useCallback((X) => {
      X &&
        Ae.current &&
        ((Ae.current = false),
        X.focus({
          preventScroll: true,
        }));
    }, []),
    Ge = () => {
      ((Ae.current = true), toggleSlimAccountsOpen());
    },
    P = sumUnreadCounts(accounts),
    ie = accounts.filter((X) => X.syncStatus === "error").length,
    ee = surface === "mail",
    te = ee && activeMailbox === "inbox",
    Ce = activeAccountId === "all" ? undefined : accounts.find((X) => X.id === activeAccountId),
    B = ee && moreMailboxIds.has(activeMailbox),
    de = ee && activeMailbox === "folder",
    ge = ee ? (te ? "inbox" : B ? "more" : de ? "folders" : activeMailbox) : surface,
    we = ee ? (te ? `inbox:${activeAccountId}` : de ? `folder:${activeFolderId}` : activeMailbox) : surface,
    Te = new Map();
  for (const X of folders) Te.set(X.accountId, (Te.get(X.accountId) ?? 0) + 1);
  const _e = accounts.length === 1 ? accounts[0] : undefined,
    De = _e ? getWithDefault(folderTreeOpen, _e.id, true) : false,
    At = (X, Qe, qe) => ({
      action: (
        <AccountFolderActionsMenu
          accountId={X.id}
          what={Qe}
          active={qe}
          open={re === X.id}
          onOpenChange={(Nt) => ye(Nt ? X.id : null)}
        />
      ),
      onContextMenu: (Nt) => {
        (Nt.preventDefault(), ye(X.id));
      },
    }),
    je = formatDayOfMonth(new Date()),
    He = syncing ? "Syncing…" : ie > 0 ? `Sync all mailboxes · ${ie} couldn't sync last time` : "Sync all mailboxes";
  return expanded ? (
    <>
      <div className="app-drag-region mb-2 flex h-7 items-center justify-between gap-1 pl-1">
        <button
          type="button"
          onClick={() => openSettings("accounts")}
          className={cn2(
            "app-no-drag pressable inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-xs font-medium cursor-pointer",
            RAIL_BUTTON_MUTED_CLASS,
            RAIL_FOCUS_CLASS,
          )}
        >
          {<Plus aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-3.5" />}
          <span>Add account</span>
        </button>
        <div className="app-no-drag flex items-center gap-0.5">
          {
            <AppTooltip>
              <AppTooltipTrigger asChild={true}>
                <button
                  type="button"
                  aria-label={He}
                  onClick={() => {
                    syncMailboxes("all");
                  }}
                  className={cn2(
                    "pressable relative flex size-7 items-center justify-center rounded-lg cursor-pointer",
                    RAIL_BUTTON_MUTED_CLASS,
                    RAIL_FOCUS_CLASS,
                  )}
                >
                  <RefreshCw
                    aria-hidden="true"
                    strokeWidth={ICON_STROKE_WIDTH}
                    className={cn2("size-3.5", syncing && "animate-spin")}
                  />
                  {ie > 0 && !syncing && <AlertDot />}
                </button>
              </AppTooltipTrigger>
              <AppTooltipContent side="bottom">{He}</AppTooltipContent>
            </AppTooltip>
          }
          {
            <AppTooltip>
              <AppTooltipTrigger asChild={true}>
                <button
                  type="button"
                  aria-label="Collapse sidebar"
                  onClick={toggleSidebarExpanded}
                  className={cn2(
                    "pressable flex size-7 items-center justify-center rounded-lg cursor-pointer",
                    RAIL_BUTTON_MUTED_CLASS,
                    RAIL_FOCUS_CLASS,
                  )}
                >
                  {<PanelLeftClose aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-4" />}
                </button>
              </AppTooltipTrigger>
              <AppTooltipContent side="bottom" shortcut={c("sidebar")}>
                Collapse sidebar
              </AppTooltipContent>
            </AppTooltip>
          }
        </div>
      </div>
      <nav aria-label="Screens" className="relative flex shrink-0 flex-col gap-0.5">
        {<ActiveIndicator activeKey={we} handoff={ce} className="rounded-lg bg-(--spark-rail-active)" />}
        <SidebarRow
          icon={<HomeRailIcon size={16} />}
          label="Home"
          active={surface === "home"}
          onClick={() => setSurface("home")}
        />
        <SidebarRow
          icon={<InboxRailIcon size={16} />}
          label="Inbox"
          count={P}
          active={te && activeAccountId === "all"}
          onClick={() => setActiveAccount("all")}
          drop={{
            target: getDropTargetKey({
              kind: "mailbox",
              mailbox: "inbox",
            }),
          }}
          {...(_e ? At(_e, "Inbox", te) : {})}
        />
        <SidebarRow
          icon={<CalendarDayIcon day={je} active={surface === "calendar"} size={16} />}
          label="Calendar"
          active={surface === "calendar"}
          onClick={() => setSurface("calendar")}
        />
        <SidebarRow
          icon={<TriageRailIcon size={16} />}
          label="AI Agents"
          active={surface === "agents"}
          onClick={() => setSurface("agents")}
        />
        {false}
        <SidebarDivider />
      </nav>
      <nav
        aria-label="Mailboxes and folders"
        data-drop-scroll=""
        data-tab-group=""
        className="spark-rail-scroll relative flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto"
      >
        {<ActiveIndicator activeKey={we} handoff={ce} className="rounded-lg bg-(--spark-rail-active)" />}
        {accounts.length > 1 ? (
          <>
            <SidebarSectionToggle
              label="Mailboxes"
              count={accounts.length}
              open={inboxAccountsOpen}
              onToggle={toggleInboxAccountsOpen}
              opens={inboxAccountsOpen ? undefined : "accounts"}
              closedHint={<AccountAvatarStack accounts={accounts} />}
            />
            {inboxAccountsOpen && (
              <div className="flex flex-col gap-1">
                {accountGroups.map((group) => (
                  <SidebarProfileGroup
                    key={group.id}
                    profile={group.profile}
                    label={group.profile?.name ?? (accountGroups.length > 1 ? "No profile" : null)}
                    accounts={group.accounts}
                    renderAccount={(X, oe) => {
                      const Qe = te && activeAccountId === X.id,
                        qe = !!Te.get(X.id),
                        Nt = getWithDefault(folderTreeOpen, X.id, true);
                      return (
                        <div key={X.id} data-reorder-item={X.id} className="reorder-item flex flex-col gap-0.5">
                          <SidebarRow
                            icon={
                              <span
                                aria-hidden="true"
                                style={{
                                  backgroundColor: X.avatarHex,
                                }}
                                className="flex size-4 items-center justify-center rounded-full text-[8px] font-bold text-white"
                              >
                                {X.initial}
                              </span>
                            }
                            label={<span translate="no">{X.email}</span>}
                            count={X.unreadCount}
                            active={Qe}
                            onClick={() => setActiveAccount(X.id)}
                            onPointerDown={(Zt) => oe.onPointerDown(Zt, X.id)}
                            onKeyDown={(Zt) => oe.onKeyDown(Zt, X.id)}
                            keyShortcuts={ACCOUNT_REORDER_KEYSHORTCUTS}
                            drop={{
                              target: getDropTargetKey({
                                kind: "account",
                                accountId: X.id,
                              }),
                              opens: qe && !Nt ? X.id : undefined,
                              refused: isDraggingFromOtherAccount(draggingMail, X.id),
                            }}
                            {...At(X, X.email, Qe)}
                            trailing={
                              qe ? (
                                <FolderToggleButton
                                  open={Nt}
                                  what={X.email}
                                  active={Qe}
                                  onToggle={() => setFolderTreeOpen(X.id, !Nt)}
                                />
                              ) : undefined
                            }
                          />
                          {Nt && <FolderTree accountId={X.id} inset={28} />}
                        </div>
                      );
                    }}
                  />
                ))}
              </div>
            )}
            <SidebarDivider />
          </>
        ) : _e && Te.get(_e.id) ? (
          <>
            <SidebarSectionToggle
              label="Folders"
              open={De}
              onToggle={() => setFolderTreeOpen(_e.id, !De)}
              opens={De ? undefined : _e.id}
            />
            {De && <FolderTree accountId={_e.id} inset={10} />}
            <SidebarDivider />
          </>
        ) : null}
        {systemFolderItems.map(({ id, label, Icon }) => (
          <SidebarRow
            key={id}
            icon={<Icon size={16} />}
            label={label}
            count={id === "pins" ? pinsUnread : id === "spam" ? spamUnread : undefined}
            active={ee && activeMailbox === id}
            onClick={() => setActiveMailbox(id, false)}
            drop={
              id === "trash" || id === "spam"
                ? {
                    target: getDropTargetKey({
                      kind: "mailbox",
                      mailbox: id,
                    }),
                  }
                : undefined
            }
          />
        ))}
        <SidebarRow
          icon={<Archive aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-4" />}
          label="Archive"
          active={ee && activeMailbox === "archive"}
          onClick={() => setActiveMailbox("archive", false)}
          drop={{
            target: getDropTargetKey({
              kind: "mailbox",
              mailbox: "archive",
            }),
          }}
        />
        <button
          type="button"
          aria-expanded={foldersMoreOpen}
          onClick={toggleFoldersMoreOpen}
          className={cn2(
            "pressable flex h-8 shrink-0 items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] cursor-pointer text-(--spark-rail-text) hover:bg-(--spark-rail-hover) hover:text-white",
            RAIL_FOCUS_CLASS,
          )}
        >
          <span className="flex size-4 shrink-0 items-center justify-center">
            {<Ellipsis aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-4" />}
          </span>
          <span className="flex-1">More</span>
          {
            <ChevronRight
              aria-hidden="true"
              strokeWidth={ICON_STROKE_WIDTH}
              className={cn2(
                "size-3.5 text-(--spark-rail-muted) transition-transform duration-150 ease-out",
                foldersMoreOpen && "rotate-90",
              )}
            />
          }
        </button>
        {foldersMoreOpen &&
          moreMailboxItemsWithoutArchive.map(({ id, label, Icon }) => (
            <SidebarRow
              key={id}
              indent={true}
              icon={<Icon aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-4" />}
              label={label}
              active={ee && activeMailbox === id}
              onClick={() => setActiveMailbox(id, false)}
            />
          ))}
      </nav>
      <div className="flex shrink-0 flex-col gap-0.5">
        <SidebarDivider />
        <SidebarRow
          icon={<Users aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-4" />}
          label="Profiles"
          onClick={() => openSettings("profiles")}
        />
        <SidebarRow
          icon={
            <Sparkles aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-4 text-(--spark-rail-ai)" />
          }
          label="AI settings"
          onClick={() => openSettings("ai")}
        />
        <SidebarRow
          icon={<AccountAvatar account={s} size="sm" />}
          label={"Settings & accounts"}
          onClick={() => openSettings("accounts")}
        />
      </div>
    </>
  ) : (
    <>
      <nav aria-label="Screens" className="relative flex w-full shrink-0 flex-col items-center gap-1 pt-1">
        {<ActiveIndicator activeKey={ge} handoff={ce} className={RAIL_ACTIVE_BACKGROUND_CLASS} />}
        {
          <RailButton
            label="Home"
            shortcut={c("goHome")}
            active={surface === "home"}
            onClick={() => setSurface("home")}
          >
            <HomeRailIcon size={18} />
          </RailButton>
        }
        {
          <RailButton
            label={Ce ? "Show all inboxes" : "Inbox"}
            ariaLabel={getAccountUnreadLabel(Ce ? "Show all inboxes" : "Inbox", P)}
            shortcut={c("goInbox")}
            active={te}
            onClick={() => setActiveAccount("all")}
            drop={{
              target: getDropTargetKey({
                kind: "mailbox",
                mailbox: "inbox",
              }),
            }}
            overlay={
              <>
                <UnreadBadge count={P} />
                {Ce && !slimAccountsOpen && (
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: Ce.avatarHex,
                    }}
                    className="pointer-events-none absolute -right-1 -bottom-0.5 flex size-4 items-center justify-center rounded-full text-[8px] font-bold text-white ring-2 ring-(--spark-rail-bg)"
                  >
                    {Ce.initial}
                  </span>
                )}
              </>
            }
          >
            <InboxRailIcon size={18} />
          </RailButton>
        }
        {
          <RailButton
            label="Calendar"
            shortcut={c("goCalendar")}
            active={surface === "calendar"}
            onClick={() => setSurface("calendar")}
          >
            <CalendarDayIcon day={je} active={surface === "calendar"} size={18} />
          </RailButton>
        }
        {
          <RailButton
            label="AI Agents"
            shortcut={c("goAgents")}
            active={surface === "agents"}
            onClick={() => setSurface("agents")}
          >
            <TriageRailIcon size={18} />
          </RailButton>
        }
        {false}
        {<RailDivider />}
      </nav>
      <nav
        aria-label="Mailboxes and folders"
        data-drop-scroll=""
        data-tab-group=""
        className="spark-rail-scroll relative flex min-h-0 w-full flex-1 flex-col items-center gap-1 overflow-x-hidden overflow-y-auto py-1"
      >
        {<ActiveIndicator activeKey={ge} handoff={ce} className={RAIL_ACTIVE_BACKGROUND_CLASS} />}
        {accounts.length > 1 &&
          (slimAccountsOpen ? (
            <div
              ref={Y}
              className="flex w-10 shrink-0 flex-col items-center gap-2 rounded-[14px] bg-(--spark-rail-capsule) pt-0.5 pb-2.5 ring-1 ring-white/[0.06] ring-inset"
            >
              {
                <AppTooltip>
                  <AppTooltipTrigger asChild={true}>
                    <button
                      ref={Le}
                      type="button"
                      aria-label="Hide accounts"
                      aria-expanded="true"
                      onClick={Ge}
                      className={cn2(
                        "pressable flex h-5 w-8 items-center justify-center rounded-md cursor-pointer text-(--spark-rail-muted) hover:bg-(--spark-rail-hover) hover:text-white",
                        RAIL_FOCUS_CLASS,
                      )}
                    >
                      {<ChevronUp aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-3.5" />}
                    </button>
                  </AppTooltipTrigger>
                  <AppTooltipContent side="right">Hide accounts</AppTooltipContent>
                </AppTooltip>
              }
              {accounts.map((X) => (
                <div key={X.id} data-reorder-item={X.id} className="reorder-item flex shrink-0 rounded-full">
                  {
                    <AccountRailButton
                      account={X}
                      selected={te && activeAccountId === X.id}
                      onSelect={() => setActiveAccount(X.id)}
                      onPointerDown={(Qe) => oe.onPointerDown(Qe, X.id)}
                      onKeyDown={(Qe) => oe.onKeyDown(Qe, X.id)}
                    />
                  }
                </div>
              ))}
            </div>
          ) : (
            <AppTooltip>
              <AppTooltipTrigger asChild={true}>
                <button
                  ref={Le}
                  type="button"
                  aria-label={`Show accounts (${accounts.length})`}
                  aria-expanded="false"
                  onClick={Ge}
                  className={cn2(
                    "pressable flex h-6 w-9 shrink-0 items-center justify-center rounded-md hover:bg-(--spark-rail-hover) cursor-pointer",
                    RAIL_FOCUS_CLASS,
                  )}
                >
                  <AccountAvatarStack accounts={accounts} />
                </button>
              </AppTooltipTrigger>
              <AppTooltipContent side="right">Show accounts</AppTooltipContent>
            </AppTooltip>
          ))}
        {systemFolderItems.map(({ id, label, shortcut, Icon }) => {
          const Zt = ee && activeMailbox === id,
            St = id === "pins" ? pinsUnread : id === "spam" ? spamUnread : 0;
          return (
            <RailButton
              key={id}
              label={label}
              ariaLabel={id === "pins" || id === "spam" ? getAccountUnreadLabel(label, St) : label}
              shortcut={c(shortcut)}
              active={Zt}
              onClick={() => setActiveMailbox(id, false)}
              overlay={
                id === "pins" ? (
                  <UnreadBadge count={pinsUnread} />
                ) : id === "spam" && spamUnread > 0 ? (
                  <AlertDot />
                ) : undefined
              }
              drop={
                id === "trash" || id === "spam"
                  ? {
                      target: getDropTargetKey({
                        kind: "mailbox",
                        mailbox: id,
                      }),
                    }
                  : undefined
              }
            >
              <Icon size={18} />
            </RailButton>
          );
        })}
        {accounts.length > 0 && (
          <AppDropdownMenu>
            {
              <AppTooltip>
                <AppTooltipTrigger asChild={true}>
                  <AppDropdownMenuTrigger asChild={true}>
                    <button
                      type="button"
                      aria-label="Folders"
                      aria-current={de ? "page" : undefined}
                      data-tab-active={de ? "" : undefined}
                      className={getRailButtonClass(de)}
                    >
                      {<Folder aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-[18px]" />}
                    </button>
                  </AppDropdownMenuTrigger>
                </AppTooltipTrigger>
                <AppTooltipContent side="right">Folders</AppTooltipContent>
              </AppTooltip>
            }
            <AppDropdownMenuContent
              side="right"
              align="start"
              sideOffset={14}
              className="max-h-[min(70vh,440px)] w-60 overflow-y-auto"
              onCloseAutoFocus={(X) => {
                J.current && ((J.current = false), X.preventDefault());
              }}
            >
              {accounts
                .filter((X) => Te.get(X.id))
                .map((X) => (
                  <React.Fragment key={X.id}>
                    {
                      <AppDropdownMenuLabel className="truncate">
                        <span translate="no">{X.email}</span>
                      </AppDropdownMenuLabel>
                    }
                    {flattenFolderTree(folders, X.id).map(({ folder, depth }) => (
                      <AppDropdownMenuItem key={folder.id} onSelect={() => openFolder(folder.id)}>
                        <span
                          className="flex min-w-0 items-center gap-2"
                          style={{
                            paddingLeft: depth * 14,
                          }}
                        >
                          {
                            <Folder
                              aria-hidden="true"
                              strokeWidth={ICON_STROKE_WIDTH}
                              className="size-3.5 shrink-0 text-muted-foreground"
                            />
                          }
                          <span className="truncate">{folder.name}</span>
                        </span>
                        {de && activeFolderId === folder.id && (
                          <Check aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
                        )}
                      </AppDropdownMenuItem>
                    ))}
                    <AppDropdownMenuSeparator />
                  </React.Fragment>
                ))}
              {_e ? (
                <AppDropdownMenuItem
                  onSelect={() => {
                    ((J.current = true),
                      startNamingFolder({
                        kind: "new",
                        accountId: _e.id,
                        parentId: null,
                      }));
                  }}
                >
                  <span className="flex items-center gap-2">
                    {<FolderPlus aria-hidden="true" className="size-3.5 text-muted-foreground" />}
                    <span>New Folder</span>
                  </span>
                </AppDropdownMenuItem>
              ) : (
                <AppDropdownMenuSub>
                  <AppDropdownMenuSubTrigger>
                    <span className="flex items-center gap-2">
                      {<FolderPlus aria-hidden="true" className="size-3.5 text-muted-foreground" />}
                      <span>New Folder in</span>
                    </span>
                  </AppDropdownMenuSubTrigger>
                  <AppDropdownMenuSubContent className="max-h-[min(60vh,400px)] w-64 overflow-y-auto">
                    {accounts.map((X) => (
                      <AppDropdownMenuItem
                        key={X.id}
                        onSelect={() => {
                          ((J.current = true),
                            startNamingFolder({
                              kind: "new",
                              accountId: X.id,
                              parentId: null,
                            }));
                        }}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            aria-hidden="true"
                            style={{
                              backgroundColor: X.avatarHex,
                            }}
                            className="flex size-4 shrink-0 items-center justify-center rounded-full text-[8px] font-bold text-white"
                          >
                            {X.initial}
                          </span>
                          <span translate="no" className="truncate">
                            {X.email}
                          </span>
                        </span>
                      </AppDropdownMenuItem>
                    ))}
                  </AppDropdownMenuSubContent>
                </AppDropdownMenuSub>
              )}
            </AppDropdownMenuContent>
          </AppDropdownMenu>
        )}
        <AppDropdownMenu>
          {
            <AppTooltip>
              <AppTooltipTrigger asChild={true}>
                <AppDropdownMenuTrigger asChild={true}>
                  <button
                    type="button"
                    aria-label="More folders"
                    aria-current={B ? "page" : undefined}
                    data-tab-active={B ? "" : undefined}
                    className={getRailButtonClass(B)}
                  >
                    {<Ellipsis aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-[18px]" />}
                  </button>
                </AppDropdownMenuTrigger>
              </AppTooltipTrigger>
              <AppTooltipContent side="right">More folders</AppTooltipContent>
            </AppTooltip>
          }
          <AppDropdownMenuContent side="right" align="start" sideOffset={14} className="w-48">
            {<AppDropdownMenuLabel>More folders</AppDropdownMenuLabel>}
            {moreMailboxItems.map(({ id, label, Icon }) => (
              <AppDropdownMenuItem key={id} onSelect={() => setActiveMailbox(id, false)}>
                <span className="flex items-center gap-2">
                  {
                    <Icon
                      aria-hidden="true"
                      strokeWidth={ICON_STROKE_WIDTH}
                      className="size-3.5 text-muted-foreground"
                    />
                  }
                  <span>{label}</span>
                </span>
                {ee && activeMailbox === id && <Check aria-hidden="true" className="size-3.5 text-primary" />}
              </AppDropdownMenuItem>
            ))}
          </AppDropdownMenuContent>
        </AppDropdownMenu>
      </nav>
      <div className="flex w-full shrink-0 flex-col items-center gap-1">
        {<RailDivider />}
        {
          <RailButton
            label={He}
            onClick={() => {
              syncMailboxes("all");
            }}
            overlay={ie > 0 && !syncing ? <AlertDot /> : undefined}
          >
            <RefreshCw
              aria-hidden="true"
              strokeWidth={ICON_STROKE_WIDTH}
              className={cn2("size-[18px]", syncing && "animate-spin")}
            />
          </RailButton>
        }
        {
          <RailButton label="Expand sidebar" shortcut={c("sidebar")} onClick={toggleSidebarExpanded}>
            <PanelLeftOpen aria-hidden="true" strokeWidth={ICON_STROKE_WIDTH} className="size-[18px]" />
          </RailButton>
        }
        {
          <RailButton label={"Settings & accounts"} shortcut={c("settings")} onClick={() => openSettings("accounts")}>
            <AccountAvatar account={s} size="md" />
          </RailButton>
        }
      </div>
    </>
  );
});
const loadGoogleKeySetupModule = () => import("./chunks/GoogleKeySetup.jsx"),
  LazyGoogleKeySetup = createLazyLoader(() => loadGoogleKeySetupModule().then((e) => e.GoogleKeySetup)),
  LazyGoogleSignInFailed = createLazyLoader(() => loadGoogleKeySetupModule().then((e) => e.GoogleSignInFailed));
function GoogleKeySetupLoader(e) {
  return <LazyComponentHost what={LazyGoogleKeySetup} props={e} />;
}
function GoogleSignInFailedLoader(e) {
  return <LazyComponentHost what={LazyGoogleSignInFailed} props={e} />;
}
const PRIMARY_PILL_BUTTON_CLASS =
    "pressable shrink-0 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground hover:bg-primary/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  TEXT_LINK_BUTTON_CLASS =
    "shrink-0 rounded-sm text-[11px] font-semibold hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
function getProviderLabel(e) {
  return e.provider === "outlook" ? "Microsoft" : "Google";
}
function ensureTrailingPunctuation(e) {
  const t = e.trim();
  return /[.!?]$/.test(t) ? t : `${t}.`;
}
function ImapPasswordForm({ account, className }) {
  const [o, r] = React.useState(""),
    [s, l] = React.useState(false),
    [c, f] = React.useState(null),
    h = async (p) => {
      if ((p.preventDefault(), !(!o.trim() || s))) {
        (l(true), f(null));
        try {
          (await centralControlApi.updateImapPassword(account.id, o.trim()), r(""));
        } catch (y) {
          f(getIpcErrorMessage(y, "The mail server didn’t accept that password."));
        } finally {
          l(false);
        }
      }
    };
  return (
    <form
      onSubmit={(p) => {
        h(p);
      }}
      className={cn2("flex flex-col gap-1.5", className)}
    >
      <span className="flex min-w-0 items-start gap-1.5">
        {<AlertTriangle aria-hidden="true" className="mt-px size-3 shrink-0" />}
        <span className="min-w-0">
          <span translate="no" className="font-semibold">
            {account.email}
          </span>
          {": "}
          {ensureTrailingPunctuation(account.syncError ?? "The mail server stopped accepting its password")}
          {" New mail isn’t arriving."}
        </span>
      </span>
      <span className="flex items-center gap-2">
        <input
          type="password"
          autoComplete="current-password"
          aria-label={`Password for ${account.email}`}
          placeholder="Password or app password…"
          value={o}
          onChange={(p) => r(p.target.value)}
          className="field h-7 min-w-0 flex-1 rounded-md bg-card px-2 text-[11px]"
        />
        <button type="submit" disabled={!o.trim() || s} className={PRIMARY_PILL_BUTTON_CLASS}>
          {s ? "Checking…" : "Sign in"}
        </button>
      </span>
      {c && <span role="alert">{c}</span>}
    </form>
  );
}
function ReconnectAccountControl({ account, className }) {
  return account.authMode === "imap" ? (
    <ImapPasswordForm account={account} className={className} />
  ) : (
    <OAuthReconnectControl account={account} className={className} />
  );
}
function OAuthReconnectControl({ account, className }) {
  const connectOAuth = useAppStore((b) => b.connectOAuth),
    openSettings = useAppStore((b) => b.openSettings),
    [s, l] = React.useState("idle"),
    [c, f] = React.useState(null),
    h = React.useRef(false),
    p = account.provider !== "outlook",
    y = async () => {
      (f(null), (h.current = false), l("waiting"));
      try {
        (await connectOAuth({
          provider: p ? "gmail" : "outlook",
          loginHint: account.email,
        }),
          l("idle"));
      } catch (b) {
        const w = h.current ? null : getIpcErrorMessage(b, "Signing in didn’t finish.");
        (p &&
          f({
            reason: w,
          }),
          l(h.current ? "idle" : "failed"));
      }
    },
    v = () => {
      ((h.current = true), centralControlApi.cancelSignIn(), l("idle"));
    };
  return (
    <div className={cn2("flex flex-col gap-1.5", className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-start gap-1.5">
          {<AlertTriangle aria-hidden="true" className="mt-px size-3 shrink-0" />}
          <span className="min-w-0">
            {s === "waiting" ? (
              <>
                {"Finish signing in to"}{" "}
                <span translate="no" className="font-semibold">
                  {account.email}
                </span>{" "}
                {"in your browser."}
              </>
            ) : (
              <>
                <span translate="no" className="font-semibold">
                  {account.email}
                </span>
                {s === "failed"
                  ? ": signing in didn’t finish. Try again."
                  : ` was signed out by ${getProviderLabel(account)}. New mail isn’t arriving.`}
              </>
            )}
          </span>
        </span>
        {s === "waiting" ? (
          <button type="button" onClick={v} className={TEXT_LINK_BUTTON_CLASS}>
            Cancel
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              y();
            }}
            className={PRIMARY_PILL_BUTTON_CLASS}
          >
            Sign in again
          </button>
        )}
      </div>
      {c && s !== "waiting" && (
        <GoogleSignInFailedLoader reason={c.reason} onSetUpKey={() => openSettings("accounts")} />
      )}
    </div>
  );
}
function AccountsNeedSignInNotice({ className }) {
  const o = useAppStore((r) => r.accounts).filter((r) => r.needsSignIn);
  return o.length === 0 ? null : (
    <div
      role="status"
      className={cn2(
        "flex flex-col gap-1.5 rounded-lg bg-warning-soft px-3 py-2 text-[11px] text-warning-soft-foreground",
        className,
      )}
    >
      {o.map((r) => (
        <ReconnectAccountControl key={r.id} account={r} />
      ))}
    </div>
  );
}
const BIG_SORT_THRESHOLD = 25,
  AI_SORT_RECENT_WINDOW_MS = 2 * 6e4;
function getAiSortProgress(e, t) {
  const o = e?.run,
    r = o && !o.finishedAt ? o : undefined,
    s = e?.waiting ?? 0,
    l = r?.done ?? 0,
    c = l + s,
    f = t ? (e ? (e.error ? "paused" : e.working ? "sorting" : s > 0 ? "waiting" : "caught-up") : "starting") : "off",
    h = r?.secondsPerConversation;
  return {
    stage: f,
    done: l,
    total: c,
    fraction: c > 0 ? l / c : 0,
    big: c >= BIG_SORT_THRESHOLD,
    leftMs: f === "sorting" && h && s > 0 ? s * h * 1e3 : null,
    perMinute: h ? 60 / h : null,
    finished:
      o?.finishedAt && o.done >= BIG_SORT_THRESHOLD
        ? {
            done: o.done,
            at: Date.parse(o.finishedAt),
            tookMs: o.activeMs,
          }
        : null,
  };
}
function formatApproximateDuration(e) {
  const t = Math.round(e / 6e4);
  if (t < 1) return "less than a minute";
  if (t < 60) return `about ${t} min`;
  const o = Math.floor(t / 60),
    r = Math.round((t % 60) / 5) * 5;
  return o >= 6
    ? `about ${Math.round(t / 60)} h`
    : r === 0
      ? `about ${o} h`
      : r === 60
        ? `about ${o + 1} h`
        : `about ${o} h ${r} min`;
}
function formatElapsedDuration(e) {
  const t = Math.round(e / 1e3);
  if (t < 60) return `${Math.max(0, t)} s`;
  const o = Math.round(t / 60);
  if (o < 60) return `${o} min`;
  const r = Math.floor(o / 60);
  return o % 60 ? `${r} h ${o % 60} min` : `${r} h`;
}
function formatPerMinuteRate(e) {
  return e < 1 ? "under 1 a minute" : `about ${Math.round(e)} a minute`;
}
const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }),
  dayOfMonthFormatter2 = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
  });
function formatDateRange(e, t) {
  const o = new Date(e),
    r = new Date(t),
    s = o.getFullYear() === r.getFullYear() && o.getMonth() === r.getMonth();
  return s && o.getDate() === r.getDate()
    ? shortDateFormatter.format(o)
    : `${shortDateFormatter.format(o)} – ${s ? dayOfMonthFormatter2.format(r) : shortDateFormatter.format(r)}`;
}
const formatPercentFloor = (e) => `${Math.floor(e * 100)}%`,
  capitalizeFirst = (e) => `${e[0].toUpperCase()}${e.slice(1)}`;
function AiSortProgressBar({ progress, className }) {
  const { stage, done, total, fraction } = progress;
  return (
    <div
      role="progressbar"
      aria-label="AI sorting"
      aria-valuemin={0}
      aria-valuemax={Math.max(total, 1)}
      aria-valuenow={done}
      aria-valuetext={`${formatNumber(done)} of ${formatNumber(total)} sorted`}
      className={cn2("h-1.5 overflow-hidden rounded-full bg-foreground/[0.08]", className)}
    >
      <div
        style={{
          width: `${Math.max(fraction > 0 ? 2 : 0, fraction * 100)}%`,
        }}
        className={cn2(
          "h-full rounded-full transition-[width] duration-700 ease-out",
          stage === "paused" ? "bg-warning" : stage === "caught-up" ? "bg-success" : "bg-ai",
          stage === "sorting" && "sorting-fill",
        )}
      />
    </div>
  );
}
function useIsInitialSyncRunning() {
  return useAppStore((e) => e.accounts.some((t) => t.syncStatus === "syncing" && !t.lastSyncedAt));
}
function AiSortProgressDetails({ status, progress }) {
  const o = useCurrentMinute(),
    r = status?.asking,
    s = useNowEverySecond(!!r),
    l = useIsInitialSyncRunning(),
    { stage, done, total, fraction, leftMs, perMinute } = progress,
    b = status?.run && !status.run.finishedAt ? status.run.reachedBack : undefined;
  return (
    <div className="flex flex-col gap-1 text-[11px] leading-snug text-muted-foreground">
      <p className="flex items-baseline justify-between gap-3 text-foreground">
        <span className="tabular-nums">
          <span className="font-semibold">{formatNumber(done)}</span>
          {" of "}
          {formatNumber(total)}
          {" conversations sorted"}
        </span>
        <span className="shrink-0 font-semibold tabular-nums">{formatPercentFloor(fraction)}</span>
      </p>
      {stage === "sorting" && (
        <p className="tabular-nums">
          {leftMs !== null
            ? `${capitalizeFirst(formatApproximateDuration(leftMs))} left · done around ${formatTime(new Date(o + leftMs).toISOString())}`
            : "Working out how long it takes, from the first answers…"}
        </p>
      )}
      {stage === "paused" && status?.error && (
        <p className="text-destructive">
          {"Paused: "}
          {status.error.replace(/\.$/, "")}.{status.retryAt ? ` Trying again at ${formatTime(status.retryAt)}.` : ""}
        </p>
      )}
      {stage === "waiting" && (
        <p>
          {formatNumber(total - done)}
          {" the AI’s answers left out, tried again"}
          {status?.nextAttemptAt ? ` at ${formatTime(status.nextAttemptAt)}` : " soon"}.
        </p>
      )}
      {stage === "off" && <p>Off: new mail stays in People, unsorted, until it’s turned back on.</p>}
      {r && (
        <p className="flex min-w-0 items-center gap-1.5">
          <Sparkles aria-hidden="true" className="size-3 shrink-0 text-ai" />
          <span className="min-w-0 truncate">
            {"Reading "}
            {formatNumber(r.count)} {r.count === 1 ? "email" : "emails"}
            {" from"} {formatDateRange(r.oldest, r.newest)}
          </span>
          <span className="ml-auto shrink-0 tabular-nums">{formatElapsedDuration(s - Date.parse(r.since))}</span>
        </p>
      )}
      {b && (
        <p className="tabular-nums">
          {"Newest first, back to "}
          {formatDateRange(b, b)}
          {" so far"}
          {perMinute && stage === "sorting" ? ` · ${formatPerMinuteRate(perMinute)}` : ""}
        </p>
      )}
      {l && stage !== "off" && (
        <p className="flex items-center gap-1.5">
          {<CloudDownload aria-hidden="true" className="size-3 shrink-0" />}
          Your mail is still downloading; it’s sorted as it comes in.
        </p>
      )}
    </div>
  );
}
function AiSortFinishedSummary({ finished }) {
  return (
    <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0 text-success" />
      <span className="tabular-nums">
        {"Sorted "}
        {formatNumber(finished.done)}
        {" conversations in "}
        {formatElapsedDuration(finished.tookMs)}
        {", finished at"} {formatTime(new Date(finished.at).toISOString())}.
      </span>
    </p>
  );
}
function TryAiSortNowButton({ className }) {
  const setAiSorting = useAppStore((o) => o.setAiSorting);
  return (
    <button
      type="button"
      onClick={() => reportSettingSaveError(setAiSorting(true))}
      className={cn2(
        "rounded text-xs font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      Try now
    </button>
  );
}
function useAiSortProgress() {
  const aiTriage = useAppStore((o) => o.aiTriage),
    aiSorting = useAppStore((o) => o.settings.aiSorting);
  return {
    status: aiTriage,
    progress: getAiSortProgress(aiTriage, aiSorting),
  };
}
const SMALL_LINK_BUTTON_CLASS =
  "rounded text-[11px] font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
function AiSortProgressBanner({ className }) {
  const { status, progress } = useAiSortProgress(),
    r = useCurrentMinute(),
    setSurface = useAppStore((E) => E.setSurface),
    openSettings = useAppStore((E) => E.openSettings),
    { stage, fraction, leftMs, finished } = progress,
    y = progress.big && (stage === "starting" || stage === "sorting" || stage === "paused" || stage === "waiting"),
    v = !y && stage === "caught-up" && finished !== null && r - finished.at < AI_SORT_RECENT_WINDOW_MS;
  if (!y && !v) return null;
  const b = `${Math.floor(fraction * 100)}%`,
    [w, S] =
      v && finished
        ? [`Sorted all ${formatNumber(finished.done)}`, `in ${formatElapsedDuration(finished.tookMs)}`]
        : stage === "paused"
          ? [
              "Sorting paused",
              `${b} · ${status?.retryAt ? `tries again at ${formatTime(status.retryAt)}` : "needs a look"}`,
            ]
          : stage === "waiting"
            ? [
                "Sorting with AI",
                `${b}${status?.nextAttemptAt ? ` · the rest at ${formatTime(status.nextAttemptAt)}` : ""}`,
              ]
            : stage === "starting"
              ? ["Sorting with AI", "starting…"]
              : [
                  "Sorting with AI",
                  `${b} · ${leftMs !== null ? `${formatApproximateDuration(leftMs)} left` : "timing it…"}`,
                ],
    C = v ? CheckCircle2 : stage === "paused" ? CirclePause : Sparkles;
  return (
    <AppPopover>
      <AppPopoverTrigger asChild={true}>
        <button
          type="button"
          aria-label={`${w}${S ? `, ${S}` : ""}. Show how AI sorting is going`}
          className={cn2(
            "pressable flex w-auto flex-col gap-1.5 rounded-lg px-3 py-2 text-left text-[11px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            v
              ? "bg-success-soft text-success-soft-foreground"
              : stage === "paused"
                ? "bg-warning-soft text-warning-soft-foreground"
                : "bg-ai-soft text-foreground",
            className,
          )}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <C aria-hidden="true" className={cn2("size-3.5 shrink-0", !v && stage !== "paused" && "text-ai")} />
            <span className="min-w-0 truncate font-semibold tabular-nums">{w}</span>
            {S && <span className="ml-auto shrink-0 tabular-nums opacity-80">{S}</span>}
            {<ChevronRight aria-hidden="true" className={cn2("size-3.5 shrink-0 opacity-60", !S && "ml-auto")} />}
          </span>
          {y && <AiSortProgressBar progress={progress} />}
        </button>
      </AppPopoverTrigger>
      <AppPopoverContent
        align="start"
        sideOffset={6}
        collisionPadding={12}
        onOpenAutoFocus={(E) => E.preventDefault()}
        className="w-80 p-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Sparkles aria-hidden="true" className="size-3.5 text-ai" />
            AI sorting
          </span>
          <span className="truncate text-[11px] text-muted-foreground">{status?.provider}</span>
        </div>
        {y ? (
          <>
            {<AiSortProgressBar progress={progress} className="mt-2.5" />}
            <div className="mt-2">
              <AiSortProgressDetails status={status} progress={progress} />
            </div>
          </>
        ) : (
          finished && (
            <div className="mt-2">
              <AiSortFinishedSummary finished={finished} />
            </div>
          )
        )}
        <div className="mt-3 flex items-center gap-3 border-t border-border pt-2.5">
          {stage === "paused" && <TryAiSortNowButton className="text-[11px]" />}
          <button type="button" onClick={() => openSettings("ai")} className={SMALL_LINK_BUTTON_CLASS}>
            Change provider
          </button>
          <button
            type="button"
            onClick={() => setSurface("agents")}
            className={cn2(SMALL_LINK_BUTTON_CLASS, "ml-auto inline-flex items-center gap-0.5")}
          >
            AI Agents
            {<ChevronRight aria-hidden="true" className="size-3" />}
          </button>
        </div>
      </AppPopoverContent>
    </AppPopover>
  );
}
const failedSenderLogoEmails = new Set();
typeof window < "u" && window.addEventListener("online", () => failedSenderLogoEmails.clear());
function SenderLogo({ email }) {
  const senderLogos = useAppStore((l) => l.settings.senderLogos),
    o = getCompanyDomainFromEmail(email),
    [r, s] = React.useState(null);
  return !senderLogos || !o || r === o || failedSenderLogoEmails.has(o) ? null : (
    <img
      src={buildLogoUrl(o)}
      alt=""
      draggable={false}
      onError={() => {
        (failedSenderLogoEmails.add(o), s(o));
      }}
      className="absolute inset-0 size-full rounded-full"
    />
  );
}
function ThreadAvatar({ thread, activeMailbox }) {
  return thread.draft ? (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
      {<Pencil className="size-3.5" />}
    </span>
  ) : activeMailbox === "sent" && thread.snippet.endsWith(".ics") ? (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground">
      {<CalendarCheck2 className="size-4" />}
    </span>
  ) : (
    <span
      style={{
        "--tone": thread.senderColor,
      }}
      className="soft-tone relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-[11px] font-semibold"
    >
      <span translate="no">{thread.senderInitials}</span>
      {thread.mailbox !== "spam" && thread.mailbox !== "trash" && <SenderLogo email={thread.senderEmail} />}
    </span>
  );
}
const SWEEP_ACTIVATION_DISTANCE = 12;
function useSweepSelection({ scrollRef, virtualizer, threadIdAt, visibleIds, onSwept, onDragOut }) {
  const c = React.useRef(null),
    f = React.useRef(false),
    h = React.useRef(null),
    p = React.useMemo(() => new Map(visibleIds.map((S, C) => [S, C])), [visibleIds]),
    y = React.useRef({
      virtualizer,
      threadIdAt,
      visibleIds,
      order: p,
      onSwept,
      onDragOut,
    });
  (React.useLayoutEffect(() => {
    y.current = {
      virtualizer,
      threadIdAt,
      visibleIds,
      order: p,
      onSwept,
      onDragOut,
    };
  }),
    React.useEffect(() => () => h.current?.(), []));
  const v = (S, { pointerId, clientX, clientY }) => {
    const j = (_) => {
        if (_.pointerId === pointerId) {
          if ((_.buttons & 1) === 0) {
            M();
            return;
          }
          Math.hypot(_.clientX - clientX, _.clientY - clientY) < DRAG_START_DISTANCE ||
            (M(), y.current.onDragOut(S, _));
        }
      },
      M = () => {
        (window.removeEventListener("pointermove", j),
          window.removeEventListener("pointerup", M),
          window.removeEventListener("pointercancel", M),
          (h.current = null));
      };
    (window.addEventListener("pointermove", j),
      window.addEventListener("pointerup", M),
      window.addEventListener("pointercancel", M),
      (h.current = M));
  };
  return {
    pill: c,
    onPointerDown: (S) => {
      if (S.button !== 0 || S.pointerType === "touch") return;
      h.current?.();
      const C = scrollRef.current,
        E = S.target,
        A = E.closest("[data-index]");
      if (!C || !A || E.closest("[data-no-sweep]")) return;
      const j = y.current.threadIdAt(Number(A.getAttribute("data-index")), 1),
        M = j === null ? undefined : y.current.order.get(j);
      if (j === null || M === undefined) return;
      if (!E.closest("[data-sweep]")) {
        v(j, S);
        return;
      }
      const { checkedThreadIds, selectingThreads } = useAppStore.getState(),
        z = new Set(checkedThreadIds),
        O = !z.has(j),
        { pointerId, clientX, clientY } = S;
      let Z = false,
        H = false,
        ne = M,
        ue = clientY,
        ce = 0;
      const Y = () => y.current.order.get(j) ?? M,
        oe = (te) => {
          const Ce = C.getBoundingClientRect(),
            B = Math.min(Math.max(te, Ce.top + 1), Ce.bottom - 1),
            de = y.current.virtualizer.getVirtualItemForOffset(B - Ce.top + C.scrollTop);
          if (!de) return null;
          const ge = y.current.threadIdAt(de.index, te < clientY ? -1 : 1);
          return ge === null ? null : (y.current.order.get(ge) ?? null);
        },
        re = (te) => {
          if (te === ne && Z) return;
          ne = te;
          const Ce = applyRangeSelection(z, y.current.visibleIds, Y(), te, O);
          (useAppStore.getState().setCheckedThreads(Ce),
            c.current && (c.current.textContent = `${formatNumber(Ce.length)} selected`));
        },
        ye = () => {
          if (((ce = 0), H)) return;
          const te = C.getBoundingClientRect(),
            Ce = getDragScrollSpeed(ue, te.top, te.bottom);
          if (Ce === 0) return;
          C.scrollTop += Ce;
          const B = oe(ue);
          (B !== null && re(B), (ce = requestAnimationFrame(ye)));
        },
        J = (te, Ce) => {
          const B = c.current;
          B && ((B.style.display = "block"), (B.style.transform = `translate(${te + 14}px, ${Ce + 16}px)`));
        },
        Ae = (te) => {
          if (te.pointerId !== pointerId) return;
          if ((te.buttons & 1) === 0) {
            ee(!H);
            return;
          }
          if (H) return;
          if (((ue = te.clientY), !Z)) {
            const de = Math.abs(te.clientX - clientX);
            if (de > SWEEP_ACTIVATION_DISTANCE && de > Math.abs(te.clientY - clientY)) {
              (ee(false), y.current.onDragOut(j, te));
              return;
            }
            const ge = oe(te.clientY);
            if (ge === null || ge === Y()) return;
            ((Z = true), document.getSelection()?.removeAllRanges(), (C.dataset.sweeping = ""));
          }
          J(te.clientX, te.clientY);
          const Ce = oe(te.clientY);
          Ce !== null && re(Ce);
          const B = C.getBoundingClientRect();
          !ce && getDragScrollSpeed(te.clientY, B.top, B.bottom) !== 0 && (ce = requestAnimationFrame(ye));
        },
        Le = (te) => {
          te.pointerId === pointerId && ee(!H);
        },
        Ge = () => ee(!H),
        P = () => {
          (cancelAnimationFrame(ce),
            (ce = 0),
            delete C.dataset.sweeping,
            c.current && (c.current.style.display = "none"));
        },
        ie = (te) => {
          te.key !== "Escape" ||
            !Z ||
            H ||
            (te.preventDefault(),
            te.stopPropagation(),
            (H = true),
            P(),
            z.size === 0 && !selectingThreads
              ? useAppStore.getState().stopSelecting()
              : useAppStore.getState().setCheckedThreads([...z]));
        },
        ee = (te) => {
          (window.removeEventListener("pointermove", Ae),
            window.removeEventListener("pointerup", Le),
            window.removeEventListener("pointercancel", Le),
            window.removeEventListener("keydown", ie, true),
            window.removeEventListener("blur", Ge),
            P(),
            (h.current = null),
            Z &&
              ((f.current = true),
              setTimeout(() => {
                f.current = false;
              }, 0),
              te && y.current.onSwept(y.current.visibleIds[ne])));
        };
      (window.addEventListener("pointermove", Ae),
        window.addEventListener("pointerup", Le),
        window.addEventListener("pointercancel", Le),
        window.addEventListener("keydown", ie, true),
        window.addEventListener("blur", Ge),
        (h.current = () => ee(false)));
    },
    onClickCapture: (S) => {
      f.current && ((f.current = false), S.preventDefault(), S.stopPropagation());
    },
  };
}
function SelectionCheckbox({ checked }) {
  const t = checked !== false;
  return (
    <span
      aria-hidden="true"
      className={cn2(
        "flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-[background-color,border-color] duration-150 ease-out",
        t
          ? "border-primary bg-primary text-primary-foreground"
          : "border-(--spark-checkbox-border) bg-card group-hover/row:border-(--spark-checkbox-hover-border) group-hover/check:border-(--spark-checkbox-hover-border)",
      )}
    >
      {checked === "mixed" ? (
        <Minus className="size-3" strokeWidth={3} />
      ) : (
        <Check
          strokeWidth={3}
          className={cn2(
            "size-3 transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
            t ? "scale-100 opacity-100" : "scale-[0.6] opacity-0",
          )}
        />
      )}
    </span>
  );
}
function memoizeLastResult(e) {
  let t = null,
    o;
  return (r) => (r !== t && ((t = r), (o = e(r))), o);
}
function createCachedFindById() {
  let e = null,
    t,
    o;
  return (r, s) => ((r !== e || s !== t) && ((e = r), (t = s), (o = s ? r.find((l) => l.id === s) : undefined)), o);
}
function memoizeLastArgs(e) {
  let t = null;
  return (...o) => {
    if (t && o.every((s, l) => Object.is(s, t.args[l]))) return t.value;
    const r = e(...o);
    return (
      (t = {
        args: o,
        value: r,
      }),
      r
    );
  };
}
const filterThreadsForMailbox = memoizeLastArgs((e, t, o, r, s) => {
    const l = s === null ? null : new Set(s),
      c = resolveAccountIdForMailbox(o, t);
    return e.filter((f) =>
      c !== "all" && f.accountId !== c
        ? false
        : l !== null
          ? l.has(f.id)
          : inMailboxView(f, o, r),
    );
  }),
  groupThreadsIntoSections = memoizeLastArgs((e, t, o, r, s, l, c) => {
    if (r !== null)
      return [
        {
          id: "search",
          label: `Results (${formatNumber(e.length)})`,
          items: e,
        },
      ];
    if (t === "inbox" && o === "smart") {
      const E = [],
        A = [],
        j = [],
        M = [],
        _ = [];
      for (const R of e)
        R.isPinned
          ? E.push(R)
          : R.isPriority || R.smartCategory === "priority"
            ? A.push(R)
            : R.smartCategory === "people"
              ? j.push(R)
              : R.smartCategory === "notifications"
                ? M.push(R)
                : R.smartCategory === "newsletters" && _.push(R);
      return [
        {
          id: "pinned",
          label: "Pinned",
          items: E,
        },
        {
          id: "priority",
          label: "Priority",
          items: A,
        },
        {
          id: "people",
          label: "People",
          items: j,
        },
        {
          id: "notifications",
          label: "Notifications",
          items: M,
        },
        {
          id: "newsletters",
          label: "Newsletters",
          items: _,
        },
      ].filter((R) => R.items.length > 0);
    }
    if (s) {
      const E = [],
        A = [];
      for (const j of e) (l?.get(j.id) ?? j.isUnread) ? E.push(j) : A.push(j);
      return [
        {
          id: "unread",
          label: "Unread",
          items: E,
        },
        {
          id: "seen",
          label: "Seen",
          items: A,
        },
      ].filter((j) => j.items.length > 0);
    }
    const f = new Date(c),
      h = new Date(f.getFullYear(), f.getMonth(), f.getDate() + 1).getTime(),
      p = new Date(f.getFullYear(), f.getMonth(), f.getDate() - 1).getTime(),
      y = new Date(c).toISOString(),
      v = new Date(h).toISOString(),
      b = new Date(p).toISOString(),
      w = [],
      S = [],
      C = [];
    for (const E of e) {
      const A = E.lastMessageAt;
      if (isIsoUtcTimestamp(A)) A >= y && A < v ? w.push(E) : A >= b && A < y ? S.push(E) : C.push(E);
      else {
        const j = Date.parse(A);
        j >= c && j < h ? w.push(E) : j >= p && j < c ? S.push(E) : C.push(E);
      }
    }
    return [
      {
        id: "today",
        label: "Today",
        items: w,
      },
      {
        id: "yesterday",
        label: "Yesterday",
        items: S,
      },
      {
        id: "earlier",
        label: "Earlier",
        items: C,
      },
    ].filter((E) => E.items.length > 0);
  }),
  getVisibleThreadIds = memoizeLastArgs((e) => e.flatMap((t) => t.items.map((o) => o.id)));
function useThreadList() {
  const threads = useAppStore((w) => w.threads),
    activeAccountId = useAppStore((w) => w.activeAccountId),
    activeMailbox = useAppStore((w) => w.activeMailbox),
    activeFolderId = useAppStore((w) => w.activeFolderId),
    inboxListMode = useAppStore((w) => w.inboxListMode),
    matchedSearchIds = useAppStore((w) => w.matchedSearchIds),
    unreadFirstPlaced = useAppStore((w) => w.unreadFirstPlaced),
    rememberUnreadFirstPlacement = useAppStore((w) => w.rememberUnreadFirstPlacement),
    h = activeMailbox === "inbox" && inboxListMode === "unread" && matchedSearchIds === null,
    p = new Date(),
    y = new Date(p.getFullYear(), p.getMonth(), p.getDate()).getTime(),
    v = filterThreadsForMailbox(threads, activeAccountId, activeMailbox, activeFolderId, matchedSearchIds),
    b = groupThreadsIntoSections(v, activeMailbox, inboxListMode, matchedSearchIds, h, unreadFirstPlaced, y);
  return (
    React.useEffect(() => {
      h && rememberUnreadFirstPlacement(v);
    }, [h, v, rememberUnreadFirstPlacement]),
    {
      filteredThreads: v,
      sections: b,
      visibleIds: getVisibleThreadIds(b),
    }
  );
}
function useCheckedThreads(e) {
  const checkedThreadIds = useAppStore((o) => o.checkedThreadIds);
  return React.useMemo(() => {
    const o = [];
    let r = false,
      s = false,
      l = true;
    if (checkedThreadIds.size)
      for (const c of e)
        for (const f of c.items)
          checkedThreadIds.has(f.id) && (o.push(f), f.isUnread ? (r = true) : (s = true), f.isPinned || (l = false));
    return {
      ids: o.map((c) => c.id),
      threads: o,
      anyUnread: r,
      anyRead: s,
      allPinned: o.length > 0 && l,
    };
  }, [e, checkedThreadIds]);
}
function getAvailableBulkActions(e) {
  const t = e === "trash",
    o = e === "spam";
  return {
    archive: !t && !o && e !== "archive" && e !== "sent" && e !== "drafts",
    read: !t,
    pin: !t && !o,
    notSpam: o,
    trash: !t,
    restore: t,
    deleteForever: t,
  };
}
const ruleAppearances = {
    "rule-job-applied": {
      Icon: Send,
      tone: "var(--muted-foreground)",
    },
    "rule-job-assessment": {
      Icon: ClipboardCheck,
      tone: "var(--warning)",
    },
    "rule-job-interview": {
      Icon: CalendarClock,
      tone: "var(--primary)",
    },
    "rule-job-offer": {
      Icon: PartyPopper,
      tone: "var(--success)",
    },
    "rule-job-rejected": {
      Icon: HeartCrack,
      tone: "var(--destructive)",
    },
    "rule-job-outreach": {
      Icon: Handshake,
      tone: "var(--ai)",
    },
    [CRAIGSLIST_REPLY_RULE_ID]: {
      Icon: Reply,
      tone: "var(--primary)",
    },
    [CALENDAR_CONFLICT_RULE_ID]: {
      Icon: CalendarX2,
      tone: "var(--cal-coral-bar)",
    },
  },
  ruleTonePalette = [
    "var(--primary)",
    "var(--ai)",
    "var(--tone-teal)",
    "var(--success)",
    "var(--warning)",
    "var(--cal-coral-bar)",
  ];
function getRuleAppearance(e) {
  const t = ruleAppearances[e];
  if (t) return t;
  let o = 0;
  for (let r = 0; r < e.length; r++) o = (o * 31 + e.charCodeAt(r)) >>> 0;
  return {
    Icon: Wand2,
    tone: ruleTonePalette[o % ruleTonePalette.length],
  };
}
function useRuleAppearanceByName() {
  const rules = useAppStore((t) => t.rules);
  return React.useMemo(() => {
    const t = new Map(rules.map((o) => [o.name.toLowerCase(), getRuleAppearance(o.id)]));
    return (o) => t.get(o.toLowerCase());
  }, [rules]);
}
function getToneStyle(e) {
  return {
    "--tone": e?.tone ?? "var(--primary)",
  };
}
function measureVirtualRowSize(e, t, o) {
  const r = e;
  if (r.offsetParent === null) return o.measurementsCache[Number(r.dataset.index)]?.size ?? 0;
  const s = t?.borderBoxSize?.[0];
  return Math.round(s ? s.blockSize : r.offsetHeight);
}
const mailboxTitles = {
    inbox: "Inbox",
    pins: "Pins",
    drafts: "Drafts",
    sent: "Sent",
    scheduled: "Send Later",
    set_aside: "Set Aside",
    snoozed: "Snoozed",
    reminders: "Reminders",
    trash: "Trash",
    spam: "Spam",
    archive: "Archive",
    blocked: "Blocked",
    folder: "Folder",
  },
  mailboxSortOrder = [
    "inbox",
    "pins",
    "drafts",
    "sent",
    "trash",
    "spam",
    "archive",
    "snoozed",
    "set_aside",
    "reminders",
    "scheduled",
    "blocked",
  ];
function getMailboxSortIndex(e, t, o) {
  return e !== "folder" ? mailboxSortOrder.indexOf(e) : (o.indexOf(t ?? "") + 1) / (o.length + 1);
}
const inboxListModeLabels = {
    simple: "Simple List",
    smart: "Smart Inbox",
    unread: "Unread First",
  },
  searchFilterChips = [
    {
      label: "Unread",
      token: "is:unread",
    },
    {
      label: "Pinned",
      token: "is:pinned",
    },
    {
      label: "Attachments",
      token: "has:attachment",
    },
    {
      label: "People",
      token: "category:personal",
    },
    {
      label: "Last 7d",
      token: "newer_than:7d",
    },
  ],
  THREAD_ROW_HEIGHT = 76,
  SECTION_HEADER_HEIGHT = 38,
  ICON_BUTTON_CLASS =
    "pressable flex size-7 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent",
  PILL_BADGE_CLASS = "inline-flex h-4 items-center rounded-full px-1.5 text-[10.5px] leading-none font-bold";
function RowActionButton({ label, shortcut, danger = false, onClick, children }) {
  const l = useShortcutLabel();
  return (
    <AppTooltip>
      <AppTooltipTrigger asChild={true}>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className={cn2(
            "pressable flex size-[22px] items-center justify-center rounded-full text-muted-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            danger ? "hover:text-destructive" : "hover:text-foreground",
          )}
        >
          {children}
        </button>
      </AppTooltipTrigger>
      <AppTooltipContent shortcut={shortcut && l(shortcut)}>{label}</AppTooltipContent>
    </AppTooltip>
  );
}
function MoveAllToTrashBanner({ count, onDeleteAll }) {
  const [o, r] = React.useState(false);
  return (
    <div className="mx-3 mt-1 mb-1 flex items-center justify-between gap-3 rounded-lg bg-secondary px-3 py-1.5 text-[11px] text-muted-foreground">
      {o ? (
        <>
          <span className="text-foreground">
            {"Move "}
            {count === 1 ? "this conversation" : `all ${formatNumber(count)}`}
            {" to Trash?"}
          </span>
          <span className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => r(false)}
              className="font-semibold hover:text-foreground hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                (r(false), onDeleteAll());
              }}
              className="font-semibold text-destructive hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              Delete all
            </button>
          </span>
        </>
      ) : (
        <>
          <span className="truncate">Messages flagged as spam</span>
          <button
            type="button"
            onClick={() => r(true)}
            className="shrink-0 font-semibold text-destructive hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            Delete all
          </button>
        </>
      )}
    </div>
  );
}
function EmptyMailboxState({ folder, folderName, searching }) {
  const r = !searching && (folder === "inbox" || folder === "spam" || folder === "trash"),
    s = !searching && !r,
    l = searching
      ? "No matches"
      : folder === "inbox"
        ? "All caught up"
        : folder === "spam"
          ? "No spam"
          : folder === "trash"
            ? "Trash is empty"
            : `Nothing in ${folderName ?? mailboxTitles[folder]}`,
    c = searching
      ? "Try a different keyword or clear your search filter."
      : folder === "inbox"
        ? "New mail will land right here."
        : folder === "spam"
          ? "Mail that you or your email provider flag as spam shows up here."
          : folder === "trash"
            ? "Conversations you delete wait here."
            : folder === "folder"
              ? "Drag conversations here to file them away."
              : "You are all caught up here.";
  return (
    <div className="flex flex-col items-center justify-center gap-1 px-6 py-20 text-center">
      <div className={cn2("mascot-cheer relative mb-3.5", !searching && "mascot-pop")}>
        <Mascot size={56} />
        {r && (
          <>
            <Sparkle className="-top-2.5 -left-4 size-3.5" />
            <Sparkle className="top-2 -right-5 size-2.5" delay={700} color="var(--primary)" />
            <Sparkle className="-right-2.5 -bottom-1.5 size-3" delay={1400} color="var(--ai)" />
          </>
        )}
        {s && <SleepZzIndicator className="top-1 -right-1 text-[13px]" />}
      </div>
      <p className="text-[13px] font-bold text-foreground">{l}</p>
      <p className="max-w-[32ch] text-xs text-muted-foreground">{c}</p>
    </div>
  );
}
const INLINE_LINK_CLASS =
  "font-semibold hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm";
function ReconnectGmailAccountRow({ account }) {
  const connectOAuth = useAppStore((p) => p.connectOAuth),
    openSettings = useAppStore((p) => p.openSettings),
    [r, s] = React.useState("idle"),
    [l, c] = React.useState(null),
    f = React.useRef(false),
    h = async () => {
      (c(null), (f.current = false), s("waiting"));
      try {
        (await connectOAuth({
          provider: "gmail",
          loginHint: account.email,
        }),
          s("idle"));
      } catch (p) {
        (c({
          reason: f.current ? null : getIpcErrorMessage(p, "Reconnecting didn’t finish."),
        }),
          s(f.current ? "idle" : "failed"));
      }
    };
  return (
    <div className="flex flex-col gap-1.5 border-t border-border pt-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0">
          <span translate="no" className="font-medium text-foreground">
            {account.email}
          </span>
          {r === "waiting"
            ? ": finish in your browser, and allow “permanently delete all your email” there."
            : r === "failed"
              ? ": reconnecting didn’t finish. Try again."
              : " needs your OK to delete mail forever."}
        </span>
        {r === "waiting" ? (
          <button
            type="button"
            onClick={() => {
              ((f.current = true), centralControlApi.cancelSignIn(), s("idle"));
            }}
            className={cn2(INLINE_LINK_CLASS, "shrink-0 hover:text-foreground")}
          >
            Cancel
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              h();
            }}
            className={cn2(INLINE_LINK_CLASS, "shrink-0 text-primary")}
          >
            Reconnect
          </button>
        )}
      </div>
      {l && r !== "waiting" && (
        <GoogleSignInFailedLoader reason={l.reason} onSetUpKey={() => openSettings("accounts")} />
      )}
    </div>
  );
}
function EmptyTrashBanner({ count, onEmpty, accountsToReconnect }) {
  const [r, s] = React.useState(false);
  return (
    <div className="mx-3 mt-1 mb-1 flex flex-col gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-[11px] text-muted-foreground">
      <div className="flex items-center justify-between gap-3">
        {r ? (
          <>
            <span className="text-foreground">
              {"Delete "}
              {count === 1 ? "this conversation" : `all ${formatNumber(count)}`}
              {" forever? You can’t undo this."}
            </span>
            <span className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={() => s(false)}
                className={cn2(INLINE_LINK_CLASS, "hover:text-foreground")}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  (s(false), onEmpty());
                }}
                className={cn2(INLINE_LINK_CLASS, "text-destructive")}
              >
                Delete forever
              </button>
            </span>
          </>
        ) : (
          <>
            <span className="truncate">Deleted messages</span>
            {count > 0 && (
              <button
                type="button"
                onClick={() => s(true)}
                className={cn2(INLINE_LINK_CLASS, "shrink-0 text-destructive")}
              >
                Empty Trash
              </button>
            )}
          </>
        )}
      </div>
      {accountsToReconnect.map((l) => (
        <ReconnectGmailAccountRow key={l.id} account={l} />
      ))}
    </div>
  );
}
function SelectionToolbar({ count, total, onToggleAll, onDone }) {
  const s = total > 0 && count === total,
    l = s ? true : count > 0 ? "mixed" : false,
    c = s ? "Deselect All" : "Select All";
  return (
    <div className="app-no-drag flex w-full min-w-0 items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        {
          <AppTooltip>
            <AppTooltipTrigger asChild={true}>
              <button
                type="button"
                role="checkbox"
                aria-checked={l}
                aria-label={c}
                disabled={total === 0}
                onClick={onToggleAll}
                className="group/check pressable flex size-8 shrink-0 items-center justify-center rounded-full cursor-pointer hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
              >
                {<SelectionCheckbox checked={l} />}
              </button>
            </AppTooltipTrigger>
            <AppTooltipContent shortcut="Ctrl A">{c}</AppTooltipContent>
          </AppTooltip>
        }
        <span className="truncate text-[13px] font-semibold text-foreground tabular-nums">
          {count > 0 ? `${formatNumber(count)} selected` : "Select conversations"}
        </span>
      </div>
      {
        <AppTooltip>
          <AppTooltipTrigger asChild={true}>
            <button
              type="button"
              onClick={onDone}
              className="pressable h-7 shrink-0 rounded-md px-2.5 text-[13px] font-semibold text-primary hover:bg-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Done
            </button>
          </AppTooltipTrigger>
          <AppTooltipContent shortcut="Esc">Stop Selecting</AppTooltipContent>
        </AppTooltip>
      }
    </div>
  );
}
const ThreadRow = React.memo(function ({
  thread,
  selected,
  checked,
  selecting,
  cursor,
  joinTop,
  joinBottom,
  onCheck,
  activeMailbox,
  lookByName,
  lifted,
}) {
  const selectThread = useAppStore((I) => I.selectThread),
    editThreadDraft = useAppStore((I) => I.editThreadDraft),
    archiveThread = useAppStore((I) => I.archiveThread),
    toggleUnread = useAppStore((I) => I.toggleUnread),
    trashThread = useAppStore((I) => I.trashThread),
    markNotSpam = useAppStore((I) => I.markNotSpam),
    moveThreadToFolder = useAppStore((I) => I.moveThreadToFolder),
    deleteForever = useAppStore((I) => I.deleteForever),
    _ = !!thread.draft,
    R = thread.messages.length + (_ ? 1 : 0),
    z = thread.messages.some((I) => I.attachments && I.attachments.length > 0),
    O = selecting || checked;
  return (
    <div data-thread-row={thread.id} data-lifted={lifted ? "" : undefined} className="mail-row group/row relative">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={`Select conversation from ${thread.senderName}`}
        data-sweep=""
        onClick={(I) => onCheck(thread.id, I.shiftKey)}
        className={cn2(
          "peer pressable absolute inset-y-0 left-[10px] z-[1] my-auto flex size-8 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          O ? "opacity-100" : "opacity-0 hover:opacity-100 focus-visible:opacity-100",
        )}
      >
        {<SelectionCheckbox checked={checked} />}
      </button>
      <button
        type="button"
        onClick={(I) => {
          if (selecting || I.ctrlKey || I.metaKey || I.shiftKey) {
            onCheck(thread.id, I.shiftKey);
            return;
          }
          (selectThread(thread.id), thread.mailbox === "drafts" && thread.draft && editThreadDraft(thread.id));
        }}
        className={cn2(
          "relative flex w-full items-start gap-2.5 rounded-xl py-2.5 pr-3 pl-2.5 text-left transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
          "peer-hover:[&_.row-avatar]:opacity-0 peer-focus-visible:[&_.row-avatar]:opacity-0",
          joinTop && "rounded-t-none",
          joinBottom &&
            "rounded-b-none after:absolute after:inset-x-0 after:top-[calc(100%-1px)] after:h-1 after:bg-inherit",
          checked
            ? cursor
              ? "bg-(--spark-row-checked-hover)"
              : "bg-(--spark-row-checked) hover:bg-(--spark-row-checked-hover) peer-hover:bg-(--spark-row-checked-hover)"
            : selected && !selecting
              ? "bg-(--spark-row-selected) ring-1 ring-inset ring-primary/15"
              : cursor
                ? "bg-(--spark-row-hover)"
                : "hover:bg-(--spark-row-hover) peer-hover:bg-(--spark-row-hover)",
        )}
      >
        {thread.isUnread && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-[3px] my-auto size-[6px] rounded-full bg-primary shadow-[0_0_0_2px_color-mix(in_oklab,var(--primary)_22%,transparent)]"
          />
        )}
        <div className="relative flex size-8 shrink-0 items-center justify-center self-center">
          <span
            aria-hidden="true"
            className={cn2("row-avatar flex transition-opacity duration-150 ease-out", O && "opacity-0")}
          >
            {<ThreadAvatar thread={thread} activeMailbox={activeMailbox} />}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <div className="flex h-[18px] items-center justify-between gap-2">
            <span
              className={cn2(
                "flex min-w-0 items-center gap-1.5 text-[13px] leading-[18px] tracking-[-0.008em]",
                thread.isUnread ? "font-semibold text-foreground" : "font-medium text-foreground/90",
              )}
            >
              <span className="truncate">{_ ? `Draft, ${thread.senderName}` : thread.senderName}</span>
              {thread.isPriority && (
                <Star
                  aria-hidden="true"
                  className="size-3 shrink-0 fill-(--spark-pin-amber) text-(--spark-pin-amber)"
                />
              )}
              {thread.isMuted && <VolumeX aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />}
            </span>
            <span
              className={cn2(
                "shrink-0 tabular-nums text-[11px] leading-[18px]",
                thread.isUnread ? "font-medium text-primary" : "text-muted-foreground",
              )}
            >
              {formatTimeOrDate(thread.lastMessageAt)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-1.5">
            <span
              className={cn2(
                "truncate text-[12.5px] leading-[17px]",
                thread.isUnread ? "font-medium text-foreground" : "text-foreground/80",
              )}
            >
              {thread.subject}
            </span>
            <span className="flex shrink-0 items-center gap-1">
              {thread.snoozedUntil && <Clock aria-hidden="true" className="size-3 text-warning" />}
              {thread.reminderAt && <Bell aria-hidden="true" className="size-3 text-primary" />}
              {thread.isPinned && (
                <Pin
                  aria-hidden="true"
                  className="size-3 fill-[var(--spark-pin-amber)] text-[var(--spark-pin-amber)]"
                />
              )}
              {R > 1 && (
                <span className={cn2(PILL_BADGE_CLASS, "bg-secondary px-1.5 text-muted-foreground tabular-nums")}>
                  {formatNumber(R)}
                </span>
              )}
              {z && <Paperclip aria-hidden="true" className="size-3 text-muted-foreground" />}
            </span>
          </div>
          <div className="flex min-w-0 items-center gap-1.5">
            {thread.labels?.[0] && (
              <span
                title={thread.labels.join(", ")}
                style={getToneStyle(lookByName(thread.labels[0]))}
                className={cn2(PILL_BADGE_CLASS, "soft-tone max-w-[min(9rem,65%)] shrink-0 truncate")}
              >
                {thread.labels[0]}
                {thread.labels.length > 1 ? ` +${thread.labels.length - 1}` : ""}
              </span>
            )}
            {thread.mailbox === "spam" && activeMailbox !== "spam" && (
              <span className={cn2(PILL_BADGE_CLASS, "shrink-0 bg-destructive-soft text-destructive-soft-foreground")}>
                Spam
              </span>
            )}
            <p className="min-w-0 flex-1 truncate text-[12px] leading-[17px] text-muted-foreground">{thread.snippet}</p>
          </div>
        </div>
      </button>
      {!selecting && (
        <div
          data-no-sweep=""
          className="absolute top-[6px] right-2.5 hidden items-center gap-px rounded-full border border-border bg-card p-0.5 spark-card-shadow group-hover/row:flex"
        >
          {thread.mailbox === "spam" ? (
            <RowActionButton
              label="Not Spam"
              shortcut="spam"
              onClick={() => {
                markNotSpam(thread.id);
              }}
            >
              {<MailCheck aria-hidden="true" className="size-3.5" />}
            </RowActionButton>
          ) : thread.mailbox === "trash" ? (
            <RowActionButton
              label="Restore to Inbox"
              onClick={() => {
                moveThreadToFolder(thread.id, "inbox", "Restored to Inbox");
              }}
            >
              {<ArchiveArrowUp aria-hidden="true" className="size-3.5" />}
            </RowActionButton>
          ) : (
            <RowActionButton
              label="Mark Done"
              shortcut="markDone"
              onClick={() => {
                archiveThread(thread.id);
              }}
            >
              {<Check aria-hidden="true" className="size-3.5" />}
            </RowActionButton>
          )}
          <RowActionButton
            label={thread.isUnread ? "Mark as Read" : "Mark as Unread"}
            shortcut="toggleRead"
            onClick={() => {
              toggleUnread(thread.id);
            }}
          >
            {thread.isUnread ? (
              <MailOpen aria-hidden="true" className="size-3.5" />
            ) : (
              <Mail aria-hidden="true" className="size-3.5" />
            )}
          </RowActionButton>
          {thread.mailbox === "trash" ? (
            <RowActionButton
              label="Delete Forever"
              danger={true}
              onClick={() => {
                deleteForever([thread.id]);
              }}
            >
              {<Trash aria-hidden="true" className="size-3.5" />}
            </RowActionButton>
          ) : (
            <RowActionButton
              label="Move to Trash"
              shortcut="trash"
              danger={true}
              onClick={() => {
                trashThread(thread.id);
              }}
            >
              {<Trash aria-hidden="true" className="size-3.5" />}
            </RowActionButton>
          )}
        </div>
      )}
    </div>
  );
});
function ThreadListPanel() {
  const accounts = useAppStore(($) => $.accounts),
    activeAccountId = useAppStore(($) => $.activeAccountId),
    activeMailbox = useAppStore(($) => $.activeMailbox),
    activeFolderId = useAppStore(($) => $.activeFolderId),
    folders = useAppStore(($) => $.folders),
    l = useAppStore(($) => $.draggingMail?.threadIds),
    c = activeMailbox === "folder" ? folders.find(($) => $.id === activeFolderId) : undefined,
    f = c
      ? getFolderPath(folders, c.id)
          .slice(0, -1)
          .map(($) => $.name)
          .join(" › ")
      : "",
    h = c ? accounts.find(($) => $.id === c.accountId) : undefined,
    setActiveMailbox = useAppStore(($) => $.setActiveMailbox),
    inboxListMode = useAppStore(($) => $.inboxListMode),
    setInboxListMode = useAppStore(($) => $.setInboxListMode),
    selectedThreadId = useAppStore(($) => $.selectedThreadId),
    stepThreadSelection = useAppStore(($) => $.stepThreadSelection),
    checkedThreadIds = useAppStore(($) => $.checkedThreadIds),
    selectingThreads = useAppStore(($) => $.selectingThreads),
    toggleThreadChecked = useAppStore(($) => $.toggleThreadChecked),
    setCheckedThreads = useAppStore(($) => $.setCheckedThreads),
    startSelecting = useAppStore(($) => $.startSelecting),
    stopSelecting = useAppStore(($) => $.stopSelecting),
    markThreadsUnread = useAppStore(($) => $.markThreadsUnread),
    pinThreads = useAppStore(($) => $.pinThreads),
    archiveThreads = useAppStore(($) => $.archiveThreads),
    trashThreads = useAppStore(($) => $.trashThreads),
    markThreadsNotSpam = useAppStore(($) => $.markThreadsNotSpam),
    searchOpen = useAppStore(($) => $.searchOpen),
    setSearchOpen = useAppStore(($) => $.setSearchOpen),
    searchQuery = useAppStore(($) => $.searchQuery),
    setSearchQuery = useAppStore(($) => $.setSearchQuery),
    matchedSearchIds = useAppStore(($) => $.matchedSearchIds),
    settingsOpen = useAppStore(($) => $.settingsOpen),
    commandOpen = useAppStore(($) => $.commandOpen),
    Y = useShortcutLabel(),
    oe = useRuleAppearanceByName(),
    markAllInboxRead = useAppStore(($) => $.markAllInboxRead),
    openCompose = useAppStore(($) => $.openCompose),
    archiveThread = useAppStore(($) => $.archiveThread),
    toggleUnread = useAppStore(($) => $.toggleUnread),
    trashThread = useAppStore(($) => $.trashThread),
    togglePin = useAppStore(($) => $.togglePin),
    toggleSetAside = useAppStore(($) => $.toggleSetAside),
    snoozeThreadTomorrow = useAppStore(($) => $.snoozeThreadTomorrow),
    toggleSpam = useAppStore(($) => $.toggleSpam),
    deleteAllSpam = useAppStore(($) => $.deleteAllSpam),
    deleteForever = useAppStore(($) => $.deleteForever),
    B = React.useMemo(() => accounts.find(($) => $.id === activeAccountId) ?? null, [accounts, activeAccountId]),
    setAsideCount = useAppStore(($) => summarizeThreads($.threads).setAsideCount),
    { filteredThreads, sections, visibleIds } = useThreadList(),
    _e = useCheckedThreads(sections),
    De = _e.ids,
    setListOrder = useAppStore(($) => $.setListOrder);
  (React.useEffect(() => {
    setListOrder(visibleIds);
  }, [visibleIds, setListOrder]),
    React.useEffect(() => () => setListOrder([]), [setListOrder]));
  const je = React.useMemo(
      () =>
        sections.flatMap(($) => [
          {
            type: "header",
            key: `section:${$.id}`,
            label: $.label,
          },
          ...$.items.map((Me) => ({
            type: "thread",
            key: Me.id,
            thread: Me,
          })),
        ]),
      [sections],
    ),
    He = React.useRef(null),
    X = React.useCallback(($) => (je[$]?.type === "header" ? SECTION_HEADER_HEIGHT : THREAD_ROW_HEIGHT), [je]),
    Qe = React.useCallback(($) => je[$]?.key ?? $, [je]),
    qe = useVirtualizer({
      count: je.length,
      getScrollElement: () => He.current,
      estimateSize: X,
      getItemKey: Qe,
      measureElement: measureVirtualRowSize,
      overscan: 8,
      paddingEnd: 48,
      useAnimationFrameWithResizeObserver: true,
    }),
    Nt = React.useCallback(($) => qe.scrollToOffset($), [qe]);
  useScrollPositionMemory(He, {
    restore: Nt,
  });
  const Zt = React.useRef(undefined),
    St = React.useRef(null);
  React.useEffect(() => {
    const $ = [activeMailbox, activeFolderId, activeAccountId, inboxListMode, matchedSearchIds],
      Me = St.current;
    ((St.current = $),
      !(Me && $.every((nt, Xe) => nt === Me[Xe])) &&
        (He.current?.scrollTo({
          top: 0,
        }),
        stopSelecting(),
        (Zt.current = undefined)));
  }, [activeMailbox, activeFolderId, activeAccountId, inboxListMode, matchedSearchIds, stopSelecting]);
  const Ro = React.useMemo(
      () => accounts.flatMap(($) => flattenFolderTree(folders, $.id).map((Me) => Me.folder.id)),
      [accounts, folders],
    ),
    Xn = React.useRef(getMailboxSortIndex(activeMailbox, activeFolderId, Ro)),
    br = React.useEffectEvent(($, Me) => getMailboxSortIndex($, Me, Ro));
  (React.useLayoutEffect(() => {
    const $ = Xn.current;
    ((Xn.current = br(activeMailbox, activeFolderId)), animateSlideIn(He.current, Xn.current - $));
  }, [activeMailbox, activeFolderId]),
    React.useEffect(() => {
      const $ = selectedThreadId ? visibleIds.indexOf(selectedThreadId) : -1;
      $ !== -1 && (Zt.current = $);
    }, [selectedThreadId, visibleIds]));
  const hn = React.useRef(null),
    $t = React.useRef(visibleIds);
  React.useLayoutEffect(() => {
    $t.current = visibleIds;
  });
  const xn = React.useCallback(
      ($, Me) => {
        const nt = hn.current;
        hn.current = $;
        const Xe = useAppStore.getState().checkedThreadIds,
          Mt = $t.current,
          _t = Me && nt ? Mt.indexOf(nt) : -1,
          Dn = Mt.indexOf($);
        if (_t !== -1 && Dn !== -1 && _t !== Dn) {
          const go = Mt.slice(Math.min(_t, Dn), Math.max(_t, Dn) + 1);
          if (!Xe.has($)) setCheckedThreads([...Xe, ...go]);
          else {
            const ro = new Set(go);
            setCheckedThreads([...Xe].filter((vo) => !ro.has(vo)));
          }
        } else toggleThreadChecked($);
      },
      [setCheckedThreads, toggleThreadChecked],
    ),
    [kn, $n] = React.useState(null),
    [oo, V] = React.useState(selectingThreads);
  oo !== selectingThreads && (V(selectingThreads), $n(null));
  const Ft = React.useCallback(
      ($, Me) => {
        ($n(null), xn($, Me));
      },
      [xn],
    ),
    Ht = React.useCallback(
      ($, Me) => {
        for (const nt of [Me, -Me])
          for (let Xe = $; Xe >= 0 && Xe < je.length; Xe += nt) {
            const Mt = je[Xe];
            if (Mt?.type === "thread") return Mt.thread.id;
          }
        return null;
      },
      [je],
    ),
    mn = useSweepSelection({
      scrollRef: He,
      virtualizer: qe,
      threadIdAt: Ht,
      visibleIds,
      onSwept: ($) => {
        ((hn.current = $), $n(null));
      },
      onDragOut: ($, Me) => {
        const nt = useAppStore.getState().checkedThreadIds,
          Xe = nt.has($) ? visibleIds.filter((Mt) => nt.has(Mt)) : [$];
        startMailDrag({
          threadIds: Xe,
          pointerId: Me.pointerId,
          x: Me.clientX,
          y: Me.clientY,
        });
      },
    }),
    Fn = ($) => $?.type === "thread" && checkedThreadIds.has($.thread.id),
    Yt = React.useEffectEvent(($) => {
      const Me = je.findIndex((nt) => nt.key === $);
      Me !== -1 &&
        qe.scrollToIndex(Me, {
          align: "auto",
        });
    }),
    Yr = React.useRef(null);
  React.useEffect(() => {
    Yr.current !== selectedThreadId && ((Yr.current = selectedThreadId), selectedThreadId && Yt(selectedThreadId));
  }, [selectedThreadId]);
  const Io = React.useEffectEvent(($, Me) => {
      const nt = getAvailableBulkActions(activeMailbox),
        Xe = De.length > 0,
        Mt = Me === "Down" || isShortcutPressed(Me, "nextThread");
      if ($.key === "Escape") ($.preventDefault(), stopSelecting());
      else if (Mt || Me === "Up" || isShortcutPressed(Me, "previousThread")) {
        $.preventDefault();
        const _t = Mt ? 1 : -1,
          Dn = visibleIds.indexOf(kn ?? hn.current ?? selectedThreadId ?? ""),
          go = visibleIds[Dn === -1 ? 0 : Math.max(0, Math.min(visibleIds.length - 1, Dn + _t))];
        go && ($n(go), Yt(go));
      } else if (!($.key === " " && $.target instanceof Element && $.target.closest("button, a")))
        if (isShortcutPressed(Me, "select") || $.key === " ") {
          const _t = [kn, hn.current, selectedThreadId].find((Dn) => Dn !== null && visibleIds.includes(Dn));
          if (!_t) return;
          ($.preventDefault(), xn(_t, $.shiftKey), $n(_t));
        } else
          isShortcutPressed(Me, "search") && !searchOpen
            ? ($.preventDefault(), setSearchOpen(true))
            : Xe && isShortcutPressed(Me, "markDone") && nt.archive
              ? ($.preventDefault(), archiveThreads(De))
              : Xe && isShortcutPressed(Me, "toggleRead") && nt.read
                ? ($.preventDefault(), markThreadsUnread(De, !_e.anyUnread))
                : Xe && isShortcutPressed(Me, "pin") && nt.pin
                  ? ($.preventDefault(), pinThreads(De, !_e.allPinned))
                  : Xe && isShortcutPressed(Me, "spam") && nt.notSpam
                    ? ($.preventDefault(), markThreadsNotSpam(De))
                    : Xe && isShortcutPressed(Me, "trash") && nt.trash && ($.preventDefault(), trashThreads(De));
    }),
    Je = React.useEffectEvent(($) => {
      if (settingsOpen || commandOpen || shouldIgnoreHotkeyEvent($)) return;
      if (($.ctrlKey || $.metaKey) && !$.altKey && $.key.toLowerCase() === "a") {
        const nt = $.target instanceof Element && $.target.closest('[aria-label="Message List"]');
        (selectingThreads || nt) &&
          ($.preventDefault(),
          De.length === visibleIds.length && visibleIds.length > 0
            ? setCheckedThreads([])
            : setCheckedThreads(visibleIds));
        return;
      }
      const Me = getKeyComboFromEvent($);
      selectingThreads
        ? Io($, Me)
        : isShortcutPressed(Me, "select") && selectedThreadId
          ? ($.preventDefault(), xn(selectedThreadId, $.shiftKey))
          : Me === "Down" || isShortcutPressed(Me, "nextThread")
            ? ($.preventDefault(), stepThreadSelection(1, visibleIds, Zt.current))
            : Me === "Up" || isShortcutPressed(Me, "previousThread")
              ? ($.preventDefault(), stepThreadSelection(-1, visibleIds, Zt.current))
              : isShortcutPressed(Me, "search") && !searchOpen
                ? ($.preventDefault(), setSearchOpen(true))
                : isShortcutPressed(Me, "markDone") && selectedThreadId
                  ? ($.preventDefault(), archiveThread(selectedThreadId))
                  : isShortcutPressed(Me, "pin") && selectedThreadId
                    ? ($.preventDefault(), togglePin(selectedThreadId))
                    : isShortcutPressed(Me, "toggleRead") && selectedThreadId
                      ? ($.preventDefault(), toggleUnread(selectedThreadId))
                      : isShortcutPressed(Me, "snooze") && selectedThreadId
                        ? ($.preventDefault(), snoozeThreadTomorrow(selectedThreadId))
                        : isShortcutPressed(Me, "setAside") && selectedThreadId
                          ? ($.preventDefault(), toggleSetAside(selectedThreadId))
                          : isShortcutPressed(Me, "trash") && selectedThreadId
                            ? ($.preventDefault(), trashThread(selectedThreadId))
                            : isShortcutPressed(Me, "spam") &&
                              selectedThreadId &&
                              ($.preventDefault(), toggleSpam(selectedThreadId));
    });
  React.useEffect(() => (window.addEventListener("keydown", Je), () => window.removeEventListener("keydown", Je)), []);
  const On = React.useMemo(() => {
      if (activeMailbox !== "trash" || matchedSearchIds !== null) return null;
      const $ = new Map(accounts.map((Xe) => [Xe.id, Xe])),
        Me = [],
        nt = new Map();
      for (const Xe of filteredThreads) {
        const Mt = $.get(Xe.accountId);
        Mt && !canDeleteMailForever(Mt) ? nt.set(Mt.id, Mt) : Me.push(Xe.id);
      }
      return {
        deletable: Me,
        accountsToReconnect: [...nt.values()],
      };
    }, [activeMailbox, matchedSearchIds, accounts, filteredThreads]),
    er = React.useMemo(() => filteredThreads.some(($) => $.isUnread), [filteredThreads]),
    tr = ($) => {
      const nt = searchQuery.includes($)
        ? searchQuery.replace($, "").replace(/\s+/g, " ").trim()
        : `${searchQuery} ${$}`.trim();
      setSearchQuery(nt);
    };
  return (
    <section
      aria-label="Message List"
      className="spark-list-surface flex h-full flex-col border-r border-border select-none"
    >
      <header
        className={cn2(
          "app-drag-region flex h-14 shrink-0 items-center justify-between pt-1",
          selectingThreads ? "pr-3 pl-[18px]" : "px-4",
        )}
      >
        {selectingThreads ? (
          <SelectionToolbar
            count={De.length}
            total={visibleIds.length}
            onToggleAll={() => setCheckedThreads(De.length === visibleIds.length ? [] : visibleIds)}
            onDone={stopSelecting}
          />
        ) : (
          <>
            {activeMailbox === "inbox" ? (
              <div className="app-no-drag flex min-w-0 flex-col">
                <AppDropdownMenu>
                  {
                    <AppDropdownMenuTrigger asChild={true}>
                      <button
                        type="button"
                        className="pressable inline-flex items-center gap-1 rounded text-left text-[15px] font-bold text-foreground hover:opacity-80 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span>Inbox</span>
                        {<ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />}
                      </button>
                    </AppDropdownMenuTrigger>
                  }
                  <AppDropdownMenuContent align="start" className="w-52">
                    {<AppDropdownMenuLabel>Inbox Type</AppDropdownMenuLabel>}
                    {["simple", "smart", "unread"].map(($) => (
                      <AppDropdownMenuItem key={$} onSelect={() => setInboxListMode($)}>
                        <span>{inboxListModeLabels[$]}</span>
                        {inboxListMode === $ && <Check aria-hidden="true" className="size-3.5 text-primary" />}
                      </AppDropdownMenuItem>
                    ))}
                    {setAsideCount > 0 && (
                      <>
                        <AppDropdownMenuSeparator />
                        {
                          <AppDropdownMenuItem onSelect={() => setActiveMailbox("set_aside", true)}>
                            <span className="flex items-center gap-2">
                              {<Bookmark aria-hidden="true" className="size-3.5" />}
                              <span>Set Aside</span>
                            </span>
                            <span className="tabular-nums text-[11px] text-muted-foreground">
                              {formatNumber(setAsideCount)}
                            </span>
                          </AppDropdownMenuItem>
                        }
                      </>
                    )}
                  </AppDropdownMenuContent>
                </AppDropdownMenu>
                <span className="truncate text-[11px] text-muted-foreground">
                  {inboxListModeLabels[inboxListMode]}
                  {B ? ` · ${B.email}` : ""}
                </span>
              </div>
            ) : (
              <div className="app-no-drag flex min-w-0 items-center gap-2.5">
                <button
                  type="button"
                  aria-label="Back to Inbox"
                  onClick={() => setActiveMailbox("inbox", true)}
                  className="pressable flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {<ArrowLeft aria-hidden="true" className="size-3.5" />}
                </button>
                {c ? (
                  <div className="flex min-w-0 flex-col">
                    <h1 className="truncate text-[15px] font-bold text-foreground">{c.name}</h1>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {f && `${f} · `}
                      {h && <span translate="no">{h.email}</span>}
                    </span>
                  </div>
                ) : (
                  <h1 className="text-[15px] font-bold text-foreground">{mailboxTitles[activeMailbox]}</h1>
                )}
              </div>
            )}
            <div className="app-no-drag flex items-center gap-1.5">
              {activeMailbox === "inbox" && (
                <AppTooltip>
                  <AppTooltipTrigger asChild={true}>
                    <button
                      type="button"
                      aria-label="Mark All Inbox Messages as Read"
                      disabled={!er}
                      onClick={() => {
                        markAllInboxRead();
                      }}
                      className={cn2(ICON_BUTTON_CLASS, "text-foreground/75 hover:bg-secondary hover:text-foreground")}
                    >
                      {<CheckCheck aria-hidden="true" className="size-4" />}
                    </button>
                  </AppTooltipTrigger>
                  <AppTooltipContent>Mark All as Read</AppTooltipContent>
                </AppTooltip>
              )}
              {
                <AppTooltip>
                  <AppTooltipTrigger asChild={true}>
                    <button
                      type="button"
                      aria-label="Select Conversations"
                      disabled={visibleIds.length === 0}
                      onClick={startSelecting}
                      className={cn2(ICON_BUTTON_CLASS, "text-foreground/75 hover:bg-secondary hover:text-foreground")}
                    >
                      <ListChecks aria-hidden="true" className="size-4" />
                    </button>
                  </AppTooltipTrigger>
                  <AppTooltipContent shortcut={Y("select")}>Select</AppTooltipContent>
                </AppTooltip>
              }
              {
                <AppTooltip>
                  <AppTooltipTrigger asChild={true}>
                    <button
                      type="button"
                      aria-label="Search Mail"
                      aria-pressed={searchOpen}
                      onClick={() => setSearchOpen(!searchOpen)}
                      className={cn2(
                        ICON_BUTTON_CLASS,
                        searchOpen
                          ? "bg-accent text-primary"
                          : "text-foreground/75 hover:bg-secondary hover:text-foreground",
                      )}
                    >
                      {<Search aria-hidden="true" className="size-4" />}
                    </button>
                  </AppTooltipTrigger>
                  <AppTooltipContent shortcut={Y("search")}>Search Mail</AppTooltipContent>
                </AppTooltip>
              }
              {
                <AppTooltip>
                  <AppTooltipTrigger asChild={true}>
                    <button
                      type="button"
                      aria-label="Compose New Email"
                      onClick={() => openCompose()}
                      className={cn2(ICON_BUTTON_CLASS, "text-foreground/75 hover:bg-secondary hover:text-foreground")}
                    >
                      <Edit aria-hidden="true" className="size-4" />
                    </button>
                  </AppTooltipTrigger>
                  <AppTooltipContent shortcut={Y("compose")}>Compose</AppTooltipContent>
                </AppTooltip>
              }
            </div>
          </>
        )}
      </header>
      {searchOpen && (
        <div className="flex flex-col gap-2 border-b border-border px-3.5 pb-2.5">
          <div className="relative flex items-center">
            <label htmlFor="spark-mail-search" className="sr-only">
              Search messages
            </label>
            {
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
              />
            }
            <input
              id="spark-mail-search"
              name="mail-search"
              type="search"
              autoComplete="off"
              value={searchQuery}
              onChange={($) => {
                setSearchQuery($.target.value);
              }}
              placeholder="Search or filter (from:, is:unread, has:attachment)…"
              className="field h-8 w-full rounded-lg bg-secondary/50 pr-7 pl-8 text-xs focus:bg-card"
            />
            <button
              type="button"
              aria-label="Close Search"
              onClick={() => setSearchOpen(false)}
              className="absolute right-2 rounded p-0.5 text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {<Ka aria-hidden="true" className="size-3.5" />}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {searchFilterChips.map(($) => {
              const Me = searchQuery.includes($.token);
              return (
                <button
                  key={$.token}
                  type="button"
                  onClick={() => tr($.token)}
                  aria-pressed={Me}
                  className={cn2(
                    "pressable h-6 rounded-full px-2.5 text-[11px] font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    Me
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground",
                  )}
                >
                  {$.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <AccountsNeedSignInNotice className="mx-3 mt-1 mb-1" />
      {activeMailbox === "inbox" && matchedSearchIds === null && <AiSortProgressBanner className="mx-3 mt-1 mb-1" />}
      {activeMailbox === "spam" && matchedSearchIds === null && filteredThreads.length > 0 && (
        <MoveAllToTrashBanner
          count={filteredThreads.length}
          onDeleteAll={() => {
            deleteAllSpam();
          }}
        />
      )}
      {On && filteredThreads.length > 0 && (
        <EmptyTrashBanner
          count={On.deletable.length}
          onEmpty={() => {
            deleteForever(On.deletable);
          }}
          accountsToReconnect={On.accountsToReconnect}
        />
      )}
      <div
        ref={He}
        onPointerDown={mn.onPointerDown}
        onClickCapture={mn.onClickCapture}
        onDragStart={($) => $.preventDefault()}
        className="flex-1 overflow-y-auto data-[sweeping]:select-none"
      >
        {je.length === 0 ? (
          <EmptyMailboxState folder={activeMailbox} folderName={c?.name} searching={!!searchQuery} />
        ) : (
          <div
            className="relative w-full"
            style={{
              height: qe.getTotalSize(),
            }}
          >
            {qe.getVirtualItems().map(($) => {
              const Me = je[$.index];
              if (!Me) return null;
              const nt = Me.type === "thread" && checkedThreadIds.has(Me.thread.id);
              return (
                <div
                  key={$.key}
                  data-index={$.index}
                  ref={qe.measureElement}
                  className={cn2("absolute top-0 left-0 w-full", Me.type === "thread" && "px-2 py-px")}
                  style={{
                    transform: `translateY(${$.start}px)`,
                  }}
                >
                  {Me.type === "header" ? (
                    <div className="px-3.5 pt-3 pb-1.5">
                      <span className="inline-flex h-5 items-center rounded-full bg-secondary px-2 text-[11px] font-semibold tracking-[-0.005em] text-muted-foreground">
                        {Me.label}
                      </span>
                    </div>
                  ) : (
                    <ThreadRow
                      thread={Me.thread}
                      selected={Me.thread.id === selectedThreadId}
                      checked={nt}
                      selecting={selectingThreads}
                      cursor={selectingThreads && Me.thread.id === kn}
                      joinTop={nt && Fn(je[$.index - 1])}
                      joinBottom={nt && Fn(je[$.index + 1])}
                      onCheck={Ft}
                      activeMailbox={activeMailbox}
                      lookByName={oe}
                      lifted={l?.has(Me.thread.id) ?? false}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      <div
        ref={mn.pill}
        aria-hidden="true"
        style={{
          display: "none",
        }}
        className="pointer-events-none fixed top-0 left-0 z-50 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-primary-foreground tabular-nums shadow-[0_6px_16px_-6px_color-mix(in_oklab,var(--primary)_70%,transparent)]"
      />
    </section>
  );
}
function getDaypart(e) {
  return e >= 5 && e < 12 ? "morning" : e >= 12 && e < 18 ? "afternoon" : "evening";
}
function HomeSky({ daypart }) {
  return (
    <div aria-hidden="true" data-daypart={daypart} className="home-sky">
      <span className="home-sky-cloud" />
      <span className="home-sky-cloud" />
      <span className="home-sky-cloud" />
    </div>
  );
}
const initialImapFormValues = {
    email: "",
    name: "",
    password: "",
    imapHost: "",
    imapPort: "993",
    smtpHost: "",
    smtpPort: "465",
  },
  FORM_FIELD_CLASS = "field h-8 w-full rounded-lg bg-card px-2.5 text-xs";
function GoogleLogo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-4 shrink-0">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
function MicrosoftLogo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 21 21" className="size-4 shrink-0">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}
function BackButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex w-fit items-center gap-0.5 rounded-sm text-[11px] font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
    >
      {<ChevronLeft aria-hidden="true" className="size-3.5" />}
      Back
    </button>
  );
}
function AddAccountPanel({
  title = "Add an account",
  subtitle = `Sign-in details are encrypted by ${PLATFORM_NAME} and stay on this device unless you turn on Cloud sync.`,
  className = "rounded-2xl border border-border bg-secondary/25 p-5",
}) {
  const connectOAuth = useAppStore((ne) => ne.connectOAuth),
    connectImap = useAppStore((ne) => ne.connectImap),
    [l, c] = React.useState("start"),
    [f, h] = React.useState(null),
    [p, y] = React.useState(false),
    [v, b] = React.useState(null),
    [w, S] = React.useState(null),
    [C, E] = React.useState(null),
    [A, j] = React.useState(""),
    [M, _] = React.useState(initialImapFormValues),
    R = React.useRef(false);
  React.useEffect(() => centralControlApi.onSignInAuthorized?.(() => y(true)), []);
  const z = (ne) => {
      (b(null), S(null), c(ne));
    },
    O = async (ne, ue) => {
      if ((b(null), S(null), ne === "gmail" && !useAppStore.getState().settings.googleSignInClientId)) {
        E({
          loginHint: ue,
        });
        return;
      }
      (E(null), (R.current = false), y(false), h(ne));
      try {
        (await connectOAuth({
          provider: ne,
          loginHint: ue,
        }),
          j(""));
      } catch (ce) {
        const Y = R.current ? null : getIpcErrorMessage(ce, "Sign-in did not complete");
        ne === "gmail"
          ? S({
              reason: Y,
            })
          : Y && b(Y);
      } finally {
        h(null);
      }
    },
    I = () => {
      ((R.current = true), centralControlApi.cancelSignIn());
    },
    U = (ne, ue) => {
      (_({
        ...initialImapFormValues,
        email: ne,
        imapHost: ue?.imapHost ?? "",
        imapPort: String(ue?.imapPort ?? 993),
        smtpHost: ue?.smtpHost ?? "",
        smtpPort: String(ue?.smtpPort ?? 465),
      }),
        z("imap"));
    },
    se = async (ne) => {
      ne.preventDefault();
      const ue = A.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ue)) {
        b("Enter a full email address, like name@example.com.");
        return;
      }
      (h("detect"), b(null));
      let ce;
      try {
        ce = await centralControlApi.detectEmailProvider(ue);
      } catch {
        ce = {
          provider: "imap",
        };
      }
      (h(null), ce.provider === "imap" ? U(ue, ce) : O(ce.provider, ue));
    },
    Z = async (ne) => {
      (ne.preventDefault(), h("imap"), b(null));
      try {
        (await connectImap({
          email: M.email.trim(),
          displayName: M.name.trim() || M.email.split("@")[0],
          password: M.password.trim(),
          imapHost: M.imapHost.trim(),
          imapPort: Number(M.imapPort) || 993,
          smtpHost: M.smtpHost.trim(),
          smtpPort: Number(M.smtpPort) || 465,
        }),
          _(initialImapFormValues),
          j(""),
          z("start"));
      } catch (ue) {
        b(getIpcErrorMessage(ue, "Could not connect to the mail server"));
      } finally {
        h(null);
      }
    },
    H = (ne) => (ue) =>
      _((ce) => ({
        ...ce,
        [ne]: ue,
      }));
  return (
    <section aria-labelledby="add-account-title" className={className}>
      {l === "start" && (
        <div className="mx-auto flex max-w-sm flex-col gap-3">
          <div className="text-center">
            <h3 id="add-account-title" className="text-sm font-semibold text-foreground">
              {title}
            </h3>
            <p className="mt-0.5 text-balance text-[11px] text-muted-foreground">{subtitle}</p>
          </div>
          <form
            onSubmit={(ne) => {
              se(ne);
            }}
            className="field flex items-center gap-1 rounded-full bg-card p-1 pl-2"
          >
            <input
              type="email"
              value={A}
              onChange={(ne) => j(ne.target.value)}
              placeholder="Enter your email"
              aria-label="Email address"
              autoComplete="email"
              spellCheck={false}
              className="h-8 min-w-0 flex-1 bg-transparent px-2 text-xs text-foreground outline-none"
            />
            {
              <AppButton
                type="submit"
                size="icon"
                aria-label="Continue with this email"
                disabled={!A.trim() || f !== null}
              >
                {f === "detect" ? <Spinner size={14} tone="current" /> : <ArrowRight aria-hidden="true" />}
              </AppButton>
            }
          </form>
          <div aria-hidden="true" className="flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            OR
            <span className="h-px flex-1 bg-border" />
          </div>
          {
            <AppButton
              size="lg"
              variant="outline"
              disabled={f !== null}
              onClick={() => {
                O("gmail");
              }}
            >
              <GoogleLogo />
              Continue with Google
            </AppButton>
          }
          {
            <AppButton
              size="lg"
              variant="outline"
              disabled={f !== null}
              onClick={() => {
                O("outlook");
              }}
            >
              <MicrosoftLogo />
              Continue with Microsoft
            </AppButton>
          }
          {f === "gmail" || f === "outlook" ? (
            <div
              role="status"
              className="flex flex-col items-center gap-1 text-center text-[11px] text-muted-foreground"
            >
              <span className="flex items-center gap-1.5">
                <Spinner size={14} />
                {p
                  ? "Signed in. Loading your mail…"
                  : "Continue in your browser. You’ll come back here when you’re done."}
              </span>
              {!p && (
                <button
                  type="button"
                  onClick={I}
                  className="rounded-sm font-medium text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => U(A.trim())}
              className="mx-auto w-fit rounded-sm text-[11px] text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              Other provider or app password
            </button>
          )}
          {w && f === null && (
            <GoogleSignInFailedLoader
              reason={w.reason}
              onSetUpKey={() => {
                (S(null), E({}));
              }}
            />
          )}
          {C && (
            <GoogleKeySetupLoader
              onCancel={() => E(null)}
              onSaved={() => {
                (E(null), O("gmail", C.loginHint));
              }}
            />
          )}
        </div>
      )}
      {l === "imap" && (
        <form
          onSubmit={(ne) => {
            Z(ne);
          }}
          className="flex flex-col gap-3"
        >
          {<BackButton onClick={() => z("start")} />}
          <div>
            <h3 id="add-account-title" className="text-sm font-semibold text-foreground">
              Connect with a password
            </h3>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {"Most providers need an app password here, not your normal password. For Gmail, create one at"}{" "}
              <a
                href="https://myaccount.google.com/apppasswords"
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline"
              >
                myaccount.google.com/apppasswords
              </a>{" "}
              {"(mail only; Calendar needs Continue with Google)."}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              required={true}
              type="email"
              value={M.email}
              onChange={(ne) => H("email")(ne.target.value)}
              placeholder="Email"
              aria-label="Email address"
              autoComplete="email"
              className={FORM_FIELD_CLASS}
            />
            <input
              value={M.name}
              onChange={(ne) => H("name")(ne.target.value)}
              placeholder="Your name"
              aria-label="Display name"
              autoComplete="name"
              className={FORM_FIELD_CLASS}
            />
            <input
              required={true}
              type="password"
              value={M.password}
              onChange={(ne) => H("password")(ne.target.value)}
              placeholder="App password"
              aria-label="App password"
              className={FORM_FIELD_CLASS}
            />
          </div>
          <div className="grid grid-cols-[1fr_5rem_1fr_5rem] gap-2">
            <input
              required={true}
              value={M.imapHost}
              onChange={(ne) => H("imapHost")(ne.target.value)}
              placeholder="IMAP server"
              aria-label="IMAP server"
              spellCheck={false}
              className={FORM_FIELD_CLASS}
            />
            <input
              type="number"
              value={M.imapPort}
              onChange={(ne) => H("imapPort")(ne.target.value)}
              aria-label="IMAP port"
              className={FORM_FIELD_CLASS}
            />
            <input
              required={true}
              value={M.smtpHost}
              onChange={(ne) => H("smtpHost")(ne.target.value)}
              placeholder="SMTP server"
              aria-label="SMTP server"
              spellCheck={false}
              className={FORM_FIELD_CLASS}
            />
            <input
              type="number"
              value={M.smtpPort}
              onChange={(ne) => H("smtpPort")(ne.target.value)}
              aria-label="SMTP port"
              className={FORM_FIELD_CLASS}
            />
          </div>
          {
            <AppButton type="submit" size="lg" disabled={f !== null}>
              {f === "imap" ? (
                <>
                  <Spinner size={14} tone="current" />
                  Connecting and syncing…
                </>
              ) : (
                "Connect and sync"
              )}
            </AppButton>
          }
        </form>
      )}
      {v && (
        <p
          role="alert"
          className="mx-auto mt-3 max-w-xl rounded-lg bg-destructive-soft px-3 py-2 text-xs text-destructive-soft-foreground"
        >
          {v}
        </p>
      )}
    </section>
  );
}
const LazyCloudRestore = createLazyLoader(() => import("./chunks/CloudRestore.jsx").then((e) => e.CloudRestore));
function CloudRestoreLoader(e) {
  return <LazyComponentHost what={LazyCloudRestore} props={e} />;
}
function WelcomeView() {
  const [restoring, setRestoring] = React.useState(false);
  return (
    <main
      id="main-workspace"
      aria-label="Welcome"
      className="spark-canvas-surface relative isolate flex h-full min-w-0 flex-1 flex-col overflow-hidden"
    >
      <HomeSky daypart={getDaypart(new Date().getHours())} />
      <div className="app-drag-region relative flex h-9 shrink-0 items-center justify-end px-3">
        {<TitleBarActions />}
      </div>
      <div className="relative flex-1 overflow-y-auto">
        <div className="flex min-h-full flex-col items-center justify-center gap-6 px-6 pb-12">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="mascot-pop mascot-cheer relative">
              <Mascot size={76} />
              <Sparkle className="-top-3 -left-6 size-4" />
              <Sparkle className="top-5 -right-7 size-3" delay={800} color="var(--primary)" />
              <Sparkle className="-bottom-1 -left-4 size-2.5" delay={1600} color="var(--ai)" />
            </div>
            <div
              style={{
                "--rise": 2,
              }}
              className="home-rise"
            >
              <h1 className="type-display text-[28px] font-extrabold text-foreground">{getAppBranding(true).name}</h1>
              <p className="mt-1 text-[13px] text-foreground/70">
                All your mailboxes, calendars and AI helpers, in one cozy window.
              </p>
            </div>
          </div>
          <div
            style={{
              "--rise": 4,
            }}
            className="home-rise w-full max-w-lg"
          >
            {restoring ? (
              <CloudRestoreLoader onBack={() => setRestoring(false)} />
            ) : (
              <>
                <AddAccountPanel
                  title="Let’s add your email"
                  subtitle="The first account you add becomes your main account. Everything stays on this device unless you turn on Cloud sync."
                  className="home-glass rounded-[26px] p-6"
                />
                <p className="mt-3 text-center text-[11px] text-foreground/70">
                  {"Used Blackhole Email on another device? "}
                  <button
                    type="button"
                    onClick={() => setRestoring(true)}
                    className="rounded-sm font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Restore from Blackhole cloud
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
const INLINE_URL_SCHEME = "cc-inline";
function normalizeContentId(e) {
  return e.trim().replace(/^<|>$/g, "").toLowerCase();
}
function parseCidUrl(e) {
  if (!/^cid:/i.test(e)) return null;
  const t = e.slice(4);
  try {
    return normalizeContentId(decodeURIComponent(t));
  } catch {
    return normalizeContentId(t);
  }
}
function collectCidReferences(e) {
  const t = new Set();
  for (const o of e.matchAll(/\bcid:([^"'\s)>]+)/gi)) {
    const r = parseCidUrl(`cid:${o[1]}`);
    r && t.add(r);
  }
  return t;
}
function buildInlineImageUrl(e, t, o) {
  const r = [e, t, normalizeContentId(o)].map(encodeURIComponent).join("/");
  return `${INLINE_URL_SCHEME}://image/${r}`;
}
function buildAttachmentFileUrl(e) {
  const { source } = e,
    o = (source ? [source.threadId, source.messageId, e.id] : [e.id]).map(encodeURIComponent).join("/"),
    r = source?.accountId ? `&account=${encodeURIComponent(source.accountId)}` : "";
  return `${INLINE_URL_SCHEME}://file/${o}?type=${encodeURIComponent(e.mimeType)}${r}`;
}
const attachmentKindAppearances = {
  image: {
    Icon: FileImage,
    tone: "var(--tone-teal)",
  },
  pdf: {
    Icon: FileText,
    tone: "var(--destructive)",
  },
  document: {
    Icon: FileText,
    tone: "var(--primary)",
  },
  spreadsheet: {
    Icon: FileSpreadsheet,
    tone: "var(--success)",
  },
  presentation: {
    Icon: Presentation,
    tone: "var(--warning)",
  },
  archive: {
    Icon: FileArchive,
    tone: "var(--warning)",
  },
  audio: {
    Icon: FileAudio,
    tone: "var(--accent-pink)",
  },
  video: {
    Icon: FilePlay,
    tone: "var(--ai)",
  },
  calendar: {
    Icon: CalendarDays,
    tone: "var(--primary)",
  },
  code: {
    Icon: FileCode,
    tone: "var(--tone-teal)",
  },
  text: {
    Icon: FileText,
    tone: "var(--muted-foreground)",
  },
  other: {
    Icon: xq,
    tone: "var(--muted-foreground)",
  },
};
function AttachmentFileIcon({ filename, mimeType, className, iconClassName = "size-4" }) {
  const { Icon, tone } = attachmentKindAppearances[getAttachmentKind(filename, mimeType)];
  return (
    <span
      aria-hidden="true"
      style={{
        "--tone": tone,
      }}
      className={cn2("soft-tone flex shrink-0 items-center justify-center", className)}
    >
      {<Icon className={iconClassName} />}
    </span>
  );
}
function AttachmentFileName({ filename }) {
  const t = getFileExtension(filename),
    o = t ? filename.slice(0, -(t.length + 1)) : filename,
    r = o.length > 12 ? 4 : 0,
    s = filename.slice(o.length - r),
    l = filename.slice(0, o.length - r);
  return (
    <span title={filename} className="flex min-w-0 text-xs font-medium text-foreground">
      <span className="overflow-hidden text-ellipsis whitespace-pre">{l}</span>
      <span className="shrink-0 whitespace-pre">{s}</span>
    </span>
  );
}
const MAX_PREVIEW_IMAGE_BYTES = 8e6;
function AttachmentThumbnail({ attachment }) {
  const [t, o] = React.useState(false),
    r = React.useMemo(
      () =>
        !attachment.mimeType.startsWith("image/") || getAttachmentSizeBytes(attachment) > MAX_PREVIEW_IMAGE_BYTES
          ? null
          : attachment.contentBase64
            ? `data:${attachment.mimeType};base64,${attachment.contentBase64}`
            : attachment.keptApart
              ? buildAttachmentFileUrl(attachment)
              : null,
      [attachment],
    );
  return r && !t ? (
    <img
      src={r}
      alt=""
      onError={() => o(true)}
      className="size-8 shrink-0 rounded-lg border border-border object-cover"
    />
  ) : (
    <AttachmentFileIcon filename={attachment.filename} mimeType={attachment.mimeType} className="size-8 rounded-lg" />
  );
}
const AttachmentChip = React.memo(function ({ attachment, onRemove }) {
  const r = getFileExtension(attachment.filename);
  return (
    <li className="cc-pop flex h-11 w-52 max-w-full min-w-0 items-center gap-2.5 rounded-xl border border-border bg-card pr-1.5 pl-1.5 transition-colors hover:border-primary/35">
      <AttachmentThumbnail attachment={attachment} />
      <span className="flex min-w-0 flex-1 flex-col gap-px">
        <AttachmentFileName filename={attachment.filename} />
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {r ? r.toUpperCase() : "File"}
          {" · "}
          {formatFileSize(getAttachmentSizeBytes(attachment))}
        </span>
      </span>
      {onRemove ? (
        <button
          type="button"
          aria-label={`Remove ${attachment.filename}`}
          title="Remove"
          onClick={() => onRemove(attachment.id)}
          className="pressable flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {<Ka aria-hidden="true" className="size-3.5" />}
        </button>
      ) : null}
    </li>
  );
});
function AttachmentList({ attachments, onRemove, className }) {
  if (attachments.length === 0) return null;
  const r = sumAttachmentBytes(attachments),
    s = r > MAX_ATTACHMENT_BYTES,
    l = `${attachments.length} ${attachments.length === 1 ? "file" : "files"}`;
  return (
    <div className={cn2("flex flex-col gap-1.5", className)}>
      <ul aria-label="Attached files" className="flex flex-wrap gap-1.5">
        {attachments.map((c) => (
          <AttachmentChip key={c.id} attachment={c} onRemove={onRemove} />
        ))}
      </ul>
      <p className={cn2("text-[11px] tabular-nums", s ? "font-medium text-destructive" : "text-muted-foreground")}>
        {l}
        {" · "}
        {formatFileSize(r)}
        {" of 25 MB"}
        {s ? ". Remove some to send it." : ""}
      </p>
    </div>
  );
}
function DraftRecipients({ draft }) {
  const t = [
    ["to", draft.to],
    ["cc", draft.cc],
    ["bcc", draft.bcc],
  ];
  return (
    <>
      {!draft.to.trim() && <span className="text-muted-foreground">Not addressed yet</span>}
      {t.map(([o, r]) =>
        r?.trim() ? (
          <span key={o} className="inline-flex min-w-0 items-baseline gap-1.5">
            <span className="shrink-0 text-muted-foreground">{o}</span>
            <span
              translate="no"
              className={cn2("min-w-0 break-words", o === "to" ? "text-primary" : "text-foreground")}
            >
              {r.trim()}
            </span>
          </span>
        ) : null,
      )}
    </>
  );
}
function QuotedTextToggle({ shown, onToggle, className }) {
  const r = shown ? "Hide quoted text" : "Show quoted text";
  return (
    <AppTooltip>
      <AppTooltipTrigger asChild={true}>
        <button
          type="button"
          aria-label={r}
          aria-expanded={shown}
          onClick={onToggle}
          className={cn2(
            "pressable inline-flex h-4 w-7 shrink-0 items-center justify-center self-start rounded-full bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            className,
          )}
        >
          {<Ellipsis aria-hidden="true" className="size-3.5" />}
        </button>
      </AppTooltipTrigger>
      <AppTooltipContent>{r}</AppTooltipContent>
    </AppTooltip>
  );
}
const RGB_COLOR_PATTERN = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i,
  darkModeBackgroundOklab = {
    L: 0.218,
    a: 0.0095,
    b: -0.0257,
  };
function parseRgbColor(e) {
  const t = RGB_COLOR_PATTERN.exec(e.trim());
  if (!t) return null;
  const o = t[4] === undefined ? 1 : parseFloat(t[4]) / (t[4].endsWith("%") ? 100 : 1);
  return {
    r: Number(t[1]),
    g: Number(t[2]),
    b: Number(t[3]),
    a: o,
  };
}
function formatRgbColor({ r: e, g, b, a }) {
  const s = (c) => Math.round(Math.min(255, Math.max(0, c))),
    l = `${s(e)}, ${s(g)}, ${s(b)}`;
  return a >= 1 ? `rgb(${l})` : `rgba(${l}, ${Math.round(a * 1e3) / 1e3})`;
}
function srgbToLinear(e) {
  const t = e / 255;
  return t <= 0.04045 ? t / 12.92 : ((t + 0.055) / 1.055) ** 2.4;
}
function linearToSrgb(e) {
  const t = Math.min(1, Math.max(0, e));
  return 255 * (t <= 0.0031308 ? 12.92 * t : 1.055 * t ** (1 / 2.4) - 0.055);
}
function rgbToOklab({ r: e, g, b }) {
  const [r, s, l] = [srgbToLinear(e), srgbToLinear(g), srgbToLinear(b)],
    c = Math.cbrt(0.4122214708 * r + 0.5363325363 * s + 0.0514459929 * l),
    f = Math.cbrt(0.2119034982 * r + 0.6806995451 * s + 0.1073969566 * l),
    h = Math.cbrt(0.0883024619 * r + 0.2817188376 * s + 0.6299787005 * l);
  return {
    L: 0.2104542553 * c + 0.793617785 * f - 0.0040720468 * h,
    a: 1.9779984951 * c - 2.428592205 * f + 0.4505937099 * h,
    b: 0.0259040371 * c + 0.7827717662 * f - 0.808675766 * h,
  };
}
function oklabToRgb({ L, a, b }, r) {
  const s = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    l = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    c = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return {
    r: linearToSrgb(4.0767416621 * s - 3.3077115913 * l + 0.2309699292 * c),
    g: linearToSrgb(-1.2684380046 * s + 2.6097574011 * l - 0.3413193965 * c),
    b: linearToSrgb(-0.0041960863 * s - 0.7034186147 * l + 1.707614701 * c),
    a: r,
  };
}
function toDarkModeBackgroundColor(e) {
  const t = rgbToOklab(e);
  if (t.L < 0.6)
    return oklabToRgb(
      {
        ...t,
        L: t.L * 0.69,
      },
      e.a,
    );
  const o = Math.hypot(t.a, t.b),
    r = Math.max(0, 1 - o / 0.03);
  return oklabToRgb(
    {
      L: darkModeBackgroundOklab.L + (1 - t.L) * 0.5,
      a: t.a * 0.75 + darkModeBackgroundOklab.a * r,
      b: t.b * 0.75 + darkModeBackgroundOklab.b * r,
    },
    e.a,
  );
}
function toDarkModeTextColor(e) {
  const t = rgbToOklab(e);
  return t.L > 0.62
    ? e
    : oklabToRgb(
        {
          ...t,
          L: 0.93 - t.L * 0.5,
        },
        e.a,
      );
}
function toDarkModeBorderColor(e) {
  const t = rgbToOklab(e);
  return oklabToRgb(
    {
      ...t,
      L: 0.93 - t.L * 0.62,
    },
    e.a,
  );
}
const mediaElementNames = new Set(["img", "picture", "video", "audio", "canvas", "svg", "object", "embed"]),
  borderSides = ["top", "right", "bottom", "left"],
  CSS_URL_PATTERN = /url\(\s*["']?([^"')\s]*)/gi;
function hasImageBackground(e, t) {
  if (!e || e === "none") return false;
  if (/gradient\(/i.test(e)) return true;
  for (const [, o] of e.matchAll(CSS_URL_PATTERN)) if (/^data:/i.test(o) || (t && /^https?:/i.test(o))) return true;
  return false;
}
function applyDarkModeToDocument(e, { webPictures }) {
  const o = e.defaultView;
  if (!o || !e.body) return;
  const r = [],
    s = (l) => {
      if (mediaElementNames.has(l.localName)) return;
      const c = o.getComputedStyle(l);
      if (hasImageBackground(c.backgroundImage, webPictures)) return;
      const f = l,
        h = parseRgbColor(c.backgroundColor);
      h && h.a > 0 && r.push([f, "background-color", formatRgbColor(toDarkModeBackgroundColor(h))]);
      const p = parseRgbColor(c.color);
      p && r.push([f, "color", formatRgbColor(toDarkModeTextColor(p))]);
      for (const y of borderSides) {
        if (
          c.getPropertyValue(`border-${y}-style`) === "none" ||
          parseFloat(c.getPropertyValue(`border-${y}-width`)) === 0
        )
          continue;
        const v = parseRgbColor(c.getPropertyValue(`border-${y}-color`));
        v && v.a > 0 && r.push([f, `border-${y}-color`, formatRgbColor(toDarkModeBorderColor(v))]);
      }
      for (const y of l.children) s(y);
    };
  s(e.body);
  for (const [l, c, f] of r) l.style.setProperty(c, f, "important");
}
const ALLOWED_LINK_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);
function parseSafeUrl(e) {
  const t = e.trim();
  if (!t) return null;
  try {
    const o = new URL(t.startsWith("//") ? `https:${t}` : t);
    return ALLOWED_LINK_PROTOCOLS.has(o.protocol) ? o : null;
  } catch {
    return null;
  }
}
function safeDecodeUriComponent(e) {
  try {
    return decodeURIComponent(e);
  } catch {
    return e;
  }
}
function parseMailtoUrl(e) {
  const t = {
      to: "",
      cc: "",
      bcc: "",
      subject: "",
      body: "",
    },
    o = [safeDecodeUriComponent(e.pathname)];
  for (const r of e.search.slice(1).split("&")) {
    const s = r.indexOf("=");
    if (s < 0) continue;
    const l = safeDecodeUriComponent(r.slice(0, s)).toLowerCase(),
      c = safeDecodeUriComponent(r.slice(s + 1));
    l === "to" ? o.push(c) : (l === "cc" || l === "bcc" || l === "subject" || l === "body") && (t[l] = c);
  }
  return (
    (t.to = o
      .flatMap((r) => r.split(","))
      .map((r) => r.trim())
      .filter(Boolean)
      .join(", ")),
    t
  );
}
function getLinkDisplayText(e) {
  if (e.protocol === "mailto:") return parseMailtoUrl(e).to;
  let t = e.href;
  try {
    t = decodeURI(e.href);
  } catch {}
  return t.length > 200 ? `${t.slice(0, 199)}…` : t;
}
const LINKIFY_PATTERN = /\b(?:https?:\/\/|www\.)[^\s<>"'`]+|\b[\w.%+-]+@[a-z\d-]+(?:\.[a-z\d-]+)*\.[a-z]{2,}\b/gi,
  trailingPunctuationChars = new Set([".", ",", ";", ":", "!", "?", "'", '"', "’", "”", ")", "]", "}", ">", "*"]);
function countCharacter(e, t) {
  let o = 0;
  for (const r of e) r === t && o++;
  return o;
}
function trimTrailingPunctuation2(e) {
  let t = e.length;
  for (; t > 0 && trailingPunctuationChars.has(e[t - 1]);) {
    const o = e.slice(0, t);
    if (e[t - 1] === ")" && countCharacter(o, "(") >= countCharacter(o, ")")) break;
    t--;
  }
  return e.slice(0, t);
}
function toLinkHref(e) {
  return /^https?:\/\//i.test(e) ? e : /^www\./i.test(e) ? `https://${e}` : `mailto:${e}`;
}
function splitTextIntoLinks(e) {
  const t = [];
  let o = 0;
  for (const r of e.matchAll(LINKIFY_PATTERN)) {
    const s = r.index ?? 0,
      l = trimTrailingPunctuation2(r[0]),
      c = toLinkHref(l);
    !l ||
      !parseSafeUrl(c) ||
      (s > o &&
        t.push({
          text: e.slice(o, s),
        }),
      t.push({
        text: l,
        href: c,
      }),
      (o = s + l.length));
  }
  return (
    o < e.length &&
      t.push({
        text: e.slice(o),
      }),
    t
  );
}
const LINK_CANDIDATE_PATTERN = /https?:\/\/|www\.|@/i;
function linkifyDocument(e) {
  const t = [],
    o = e.createTreeWalker(e.body, NodeFilter.SHOW_TEXT);
  for (let r = o.nextNode(); r; r = o.nextNode()) {
    const s = r;
    LINK_CANDIDATE_PATTERN.test(s.data) && !s.parentElement?.closest("a, style, script, title, textarea") && t.push(s);
  }
  for (const r of t) {
    const s = splitTextIntoLinks(r.data);
    s.some((l) => l.href) &&
      r.replaceWith(
        ...s.map((l) => {
          if (!l.href) return l.text;
          const c = e.createElement("a");
          return ((c.href = l.href), (c.textContent = l.text), c);
        }),
      );
  }
}
function findAnchorFromNode(e) {
  const t = e;
  return !t || typeof t.nodeType != "number"
    ? null
    : ((t.nodeType === Node.TEXT_NODE ? t.parentElement : t)?.closest?.("a[href]") ?? null);
}
const linkConfirmStore = create(() => ({
  request: null,
}));
/** The AI agent requests the user closed the dialog on; emptied to open it again. */
const agentRequestsDialog = create(() => ({
  dismissed: [],
}));
function clearLinkConfirmRequest() {
  linkConfirmStore.getState().request &&
    linkConfirmStore.setState({
      request: null,
    });
}
function getNormalizedTextContent(e) {
  return (e.textContent ?? "").replace(/\s+/g, " ").trim();
}
function showMessageContextMenu(e, t = {}) {
  const o = findAnchorFromNode(e.target),
    r = o ? parseSafeUrl(o.getAttribute("href") ?? "") : null,
    s = t.frame?.contentDocument ?? document,
    l = s.getSelection()?.toString().trim() ?? "";
  if (!r && !l) return false;
  e.preventDefault();
  let { clientX, clientY } = e;
  if (clientX === 0 && clientY === 0 && o) {
    const p = o.getBoundingClientRect();
    ((clientX = p.left), (clientY = p.bottom));
  }
  const h = t.frame?.getBoundingClientRect();
  return (
    linkConfirmStore.setState({
      request: {
        x: clientX + (h?.left ?? 0),
        y: clientY + (h?.top ?? 0),
        link:
          r && o
            ? {
                href: r.href,
                text: getNormalizedTextContent(o),
              }
            : null,
        selection: l,
        accountId: t.accountId,
        returnFocus: o && o === s.activeElement ? o : null,
      },
    }),
    true
  );
}
function openMessageLink(e, t) {
  if (e.protocol !== "mailto:") {
    window.open(e.href, "_blank", "noopener,noreferrer");
    return;
  }
  const { to, cc, bcc, subject, body } = parseMailtoUrl(e);
  useAppStore.getState().openCompose({
    ...(t
      ? {
          accountId: t,
        }
      : {}),
    to,
    cc,
    bcc,
    showCcBcc: !!(cc || bcc),
    subject,
    body,
  });
}
function handleMessageLinkClick(e, t) {
  if (e.type === "auxclick" && e.button !== 1) return;
  const o = findAnchorFromNode(e.target);
  if (!o) return;
  e.preventDefault();
  const r = parseSafeUrl(o.getAttribute("href") ?? "");
  r && openMessageLink(r, t);
}
const DARK_MODE_ATTRIBUTE = "data-cc-dark",
  DARK_MODE_WAIT_STYLE_ID = "cc-dark-wait",
  EMAIL_FRAME_BASE_CSS = `
  html { overflow-y: hidden; }
  body {
    display: flow-root;
    margin: 0;
    padding: 0;
    background: #ffffff;
    color: #1f2328;
    font: 13px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif;
    overflow-wrap: break-word;
  }
  img { max-width: 100%; height: auto; }
  a { color: #cb4c3b; }
  pre { white-space: pre-wrap; }
  html:not([${SHOW_QUOTED_ATTRIBUTE}]) [${QUOTED_ATTRIBUTE}] { display: none !important; }
`;
function buildEmailFrameDocument(e, t, o, r) {
  const s = DOMPurify.sanitize(e, {
      WHOLE_DOCUMENT: true,
      FORBID_TAGS: [
        "base",
        "button",
        "embed",
        "form",
        "frame",
        "iframe",
        "input",
        "link",
        "meta",
        "object",
        "script",
        "select",
        "textarea",
      ],
      FORBID_ATTR: ["action", "formaction", "ping", "target"],
    }),
    l = new DOMParser().parseFromString(s, "text/html");
  linkifyDocument(l);
  for (const S of l.querySelectorAll("a[href]")) {
    const C = parseSafeUrl(S.getAttribute("href") ?? "");
    C && !S.hasAttribute("title") && S.setAttribute("title", getLinkDisplayText(C));
  }
  if (o)
    for (const S of l.querySelectorAll("img[src]")) {
      const C = parseCidUrl(S.getAttribute("src") ?? "");
      C && S.setAttribute("src", buildInlineImageUrl(o.threadId, o.messageId, C));
    }
  let c = false;
  try {
    c = markQuotedContent(l);
  } catch {
    for (const S of l.querySelectorAll(`[${QUOTED_ATTRIBUTE}]`)) S.removeAttribute(QUOTED_ATTRIBUTE);
  }
  const f = t ? " https: http:" : "",
    h = o ? ` ${INLINE_URL_SCHEME}:` : "",
    p = l.createElement("meta");
  ((p.httpEquiv = "Content-Security-Policy"),
    (p.content = [
      "default-src 'none'",
      `img-src data: cid:${h}${f}`,
      `media-src data:${f}`,
      `style-src 'unsafe-inline'${f}`,
      `font-src data:${f}`,
    ].join("; ")));
  const y = l.createElement("meta");
  ((y.httpEquiv = "x-dns-prefetch-control"), (y.content = "off"));
  const v = l.createElement("base");
  v.target = "_blank";
  const b = l.createElement("style");
  ((b.textContent = EMAIL_FRAME_BASE_CSS), l.head.prepend(p, y, v, b));
  const w = l.createElement("style");
  if (
    ((w.textContent = "html, body { height: auto !important; min-height: 0 !important; }"),
    l.body.append(w),
    l.documentElement.removeAttribute(DARK_MODE_ATTRIBUTE),
    r)
  ) {
    l.documentElement.setAttribute(DARK_MODE_ATTRIBUTE, t ? "web" : "");
    const S = l.createElement("style");
    S.textContent = ":root { color-scheme: dark !important; } html, body { background-color: transparent !important; }";
    const C = l.createElement("style");
    ((C.id = DARK_MODE_WAIT_STYLE_ID),
      (C.textContent = "body { visibility: hidden !important; }"),
      l.body.append(S, C));
  }
  return {
    srcDoc: `<!doctype html>${l.documentElement.outerHTML}`,
    folded: c,
  };
}
function applyEmailFrameDarkMode(e) {
  const t = e.documentElement.getAttribute(DARK_MODE_ATTRIBUTE);
  if (t !== null) {
    e.documentElement.removeAttribute(DARK_MODE_ATTRIBUTE);
    try {
      applyDarkModeToDocument(e, {
        webPictures: t === "web",
      });
    } finally {
      e.getElementById(DARK_MODE_WAIT_STYLE_ID)?.remove();
    }
  }
}
const EMAIL_FRAME_MAX_HEIGHT_PX = 6e4;
function EmailBodyFrame({ html, allowRemoteContent, inlineImages, title, accountId }) {
  const l = React.useRef(null),
    c = React.useRef(accountId);
  React.useLayoutEffect(() => {
    c.current = accountId;
  }, [accountId]);
  const f = React.useRef(null),
    h = React.useRef(null),
    p = React.useRef(null),
    y = React.useRef(null),
    [v, b] = React.useState(0),
    [w, S] = React.useState(false),
    C = React.useRef(false),
    E = useAppStore((O) => O.theme === "dark"),
    A = inlineImages?.threadId,
    j = inlineImages?.messageId,
    { srcDoc, folded } = React.useMemo(
      () =>
        buildEmailFrameDocument(
          html,
          allowRemoteContent,
          A && j
            ? {
                threadId: A,
                messageId: j,
              }
            : null,
          E,
        ),
      [html, allowRemoteContent, A, j, E],
    ),
    R = React.useCallback((O) => {
      if (!O?.body) return;
      const I = O.body,
        U = () => {
          const ce = Math.ceil(I.scrollHeight);
          (ce > EMAIL_FRAME_MAX_HEIGHT_PX &&
            O.documentElement.style.overflowY !== "auto" &&
            (O.defaultView ?? window).requestAnimationFrame(() => {
              O.documentElement.style.overflowY = "auto";
            }),
            b(Math.min(ce, EMAIL_FRAME_MAX_HEIGHT_PX)));
        };
      if (
        (h.current !== O &&
          (O.documentElement.toggleAttribute(SHOW_QUOTED_ATTRIBUTE, C.current), applyEmailFrameDarkMode(O)),
        U(),
        h.current === O)
      )
        return;
      (y.current?.(), (h.current = O), f.current?.disconnect());
      const se = new (O.defaultView?.ResizeObserver ?? ResizeObserver)(U);
      (se.observe(I), (f.current = se), O.addEventListener("load", U, true), O.addEventListener("error", U, true));
      const Z = (ce) => handleMessageLinkClick(ce, c.current),
        H = (ce) => {
          showMessageContextMenu(ce, {
            frame: l.current,
            accountId: c.current,
          });
        };
      (O.addEventListener("click", Z),
        O.addEventListener("auxclick", Z),
        O.addEventListener("contextmenu", H),
        O.addEventListener("pointerdown", clearLinkConfirmRequest));
      const ne = l.current,
        ue = ne ? tooltipController.watch(O, ne) : () => {};
      y.current = () => {
        (ue(),
          O.removeEventListener("load", U, true),
          O.removeEventListener("error", U, true),
          O.removeEventListener("click", Z),
          O.removeEventListener("auxclick", Z),
          O.removeEventListener("contextmenu", H),
          O.removeEventListener("pointerdown", clearLinkConfirmRequest));
      };
    }, []);
  (React.useLayoutEffect(() => {
    const O = l.current;
    if (!O) return;
    const I = O.contentDocument;
    if (I && p.current === srcDoc && I.URL === "about:srcdoc" && I.readyState !== "loading") {
      R(I);
      return;
    }
    let U = 0;
    const se = () => {
      const Z = O.contentDocument;
      Z && Z !== I && Z.URL === "about:srcdoc" && Z.readyState !== "loading"
        ? ((p.current = srcDoc), R(Z))
        : (U = window.setTimeout(se, 16));
    };
    return (se(), () => window.clearTimeout(U));
  }, [srcDoc, R]),
    React.useEffect(
      () => () => {
        (y.current?.(), (y.current = null), (h.current = null), f.current?.disconnect());
      },
      [],
    ));
  const z = () => {
    const O = !C.current;
    ((C.current = O), S(O), l.current?.contentDocument?.documentElement.toggleAttribute(SHOW_QUOTED_ATTRIBUTE, O));
  };
  return (
    <>
      <iframe
        ref={l}
        title={title}
        srcDoc={srcDoc}
        sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        referrerPolicy="no-referrer"
        onLoad={() => {
          const O = l.current;
          ((p.current = O?.srcdoc ?? null), R(O?.contentDocument));
        }}
        style={{
          height: Math.max(v, 24),
        }}
        className="block w-full border-0 bg-white dark:bg-transparent"
      />
      {folded && <QuotedTextToggle shown={w} onToggle={z} className="mt-1.5 mb-1" />}
    </>
  );
}
function LinkifiedText({ text }) {
  return React.useMemo(() => splitTextIntoLinks(text), [text]).map((o, r) => {
    const s = o.href ? parseSafeUrl(o.href) : null;
    return s ? (
      <a
        key={r}
        href={s.href}
        title={getLinkDisplayText(s)}
        className="rounded-sm text-primary underline decoration-primary/35 underline-offset-2 hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {o.text}
      </a>
    ) : (
      <React.Fragment key={r}>{o.text}</React.Fragment>
    );
  });
}
function PlainTextMessageBody({ paragraphs, signatureLines, accountId }) {
  const [r, s] = React.useState(false),
    { shown, quoted } = React.useMemo(() => splitQuotedMessageParts(paragraphs), [paragraphs]);
  return (
    <div
      onClick={(f) => handleMessageLinkClick(f.nativeEvent, accountId)}
      onAuxClick={(f) => handleMessageLinkClick(f.nativeEvent, accountId)}
      onContextMenu={(f) => {
        showMessageContextMenu(f.nativeEvent, {
          accountId,
        });
      }}
      className="type-reading flex flex-col gap-3.5 pt-1 pl-9 text-[13px] leading-[1.6] text-foreground"
    >
      {shown.map((f, h) => (
        <p key={h} className="whitespace-pre-line">
          <LinkifiedText text={f} />
        </p>
      ))}
      {signatureLines && signatureLines.length > 0 && (
        <div className="mt-1 flex flex-col gap-0.5 text-[13px] text-foreground/90">
          {signatureLines.map((f, h) => (
            <span key={h}>
              <LinkifiedText text={f} />
            </span>
          ))}
        </div>
      )}
      {quoted.length > 0 && (
        <>
          {<QuotedTextToggle shown={r} onToggle={() => s((f) => !f)} />}
          {r && (
            <div className="flex flex-col gap-3.5 border-l-2 border-border pl-3 text-muted-foreground">
              {quoted.map((f, h) => (
                <p key={h} className="whitespace-pre-line">
                  <LinkifiedText text={f} />
                </p>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
const FOLDER_INDENT_PX = 14,
  moveMailboxOptions = [
    {
      mailbox: "inbox",
      label: "Inbox",
      Icon: Inbox,
    },
    {
      mailbox: "archive",
      label: "Archive",
      Icon: Archive,
    },
  ];
function MoveToMenuItems({ accountId, threads }) {
  const folders = useAppStore((y) => y.folders),
    moveThreadsTo = useAppStore((y) => y.moveThreadsTo),
    archiveThreads = useAppStore((y) => y.archiveThreads),
    openFolderDialog = useAppStore((y) => y.openFolderDialog),
    c = threads.map((y) => y.id),
    f = new Set(threads.map(getMailboxKey)),
    h = (y) => f.size === 1 && f.has(y),
    p = flattenFolderTree(folders, accountId);
  return (
    <>
      {moveMailboxOptions.map(({ mailbox, label, Icon }) => (
        <AppDropdownMenuItem
          key={mailbox}
          disabled={h(mailbox)}
          onSelect={() => {
            mailbox === "archive"
              ? archiveThreads(c)
              : moveThreadsTo(c, {
                  mailbox,
                });
          }}
        >
          <span className="flex items-center gap-2">
            {<Icon aria-hidden="true" className="size-3.5 text-muted-foreground" />}
            <span>{label}</span>
          </span>
          {h(mailbox) && <Check aria-hidden="true" className="size-3.5 text-primary" />}
        </AppDropdownMenuItem>
      ))}
      {p.length > 0 && <AppDropdownMenuLabel>Folders</AppDropdownMenuLabel>}
      {p.map(({ folder, depth }) => {
        const b = h(
          getMailboxKey({
            mailbox: "folder",
            folderId: folder.id,
          }),
        );
        return (
          <AppDropdownMenuItem
            key={folder.id}
            disabled={b}
            onSelect={() => {
              moveThreadsTo(c, {
                mailbox: "folder",
                folderId: folder.id,
              });
            }}
          >
            <span
              className="flex min-w-0 items-center gap-2"
              style={{
                paddingLeft: depth * FOLDER_INDENT_PX,
              }}
            >
              {<Folder aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />}
              <span className="truncate">{folder.name}</span>
            </span>
            {b && <Check aria-hidden="true" className="size-3.5 shrink-0 text-primary" />}
          </AppDropdownMenuItem>
        );
      })}
      <AppDropdownMenuSeparator />
      {
        <AppDropdownMenuItem
          onSelect={() =>
            openFolderDialog({
              accountId,
              parentId: null,
              moveThreadIds: c,
            })
          }
        >
          <span className="flex items-center gap-2">
            {<FolderPlus aria-hidden="true" className="size-3.5 text-muted-foreground" />}
            <span>New Folder…</span>
          </span>
        </AppDropdownMenuItem>
      }
    </>
  );
}
function Select(e) {
  return <SelectRoot data-slot="select" {...e} />;
}
function AppSelectGroup(e) {
  return <SelectGroup data-slot="select-group" {...e} />;
}
function SelectValue(e) {
  return <SelectValueBase data-slot="select-value" {...e} />;
}
const selectTriggerVariantClasses = {
    field:
      "rounded-lg border border-input bg-card text-foreground hover:border-muted-foreground/45 data-[state=open]:border-primary/60",
    ghost: "rounded-md bg-transparent text-muted-foreground hover:text-foreground data-[state=open]:text-foreground",
  },
  selectTriggerSizeClasses = {
    default: "h-9 px-2.5 text-xs",
    sm: "h-7 px-2 text-[11px]",
  };
function SelectTrigger({ className, variant = "field", size = "default", children, ...s }) {
  return (
    <SelectTriggerBase
      data-slot="select-trigger"
      className={cn2(
        "group/select flex min-w-0 cursor-pointer items-center justify-between gap-1.5 text-left whitespace-nowrap outline-none transition-[color,border-color,box-shadow] focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 data-[placeholder]:text-muted-foreground *:data-[slot=select-value]:truncate",
        selectTriggerVariantClasses[variant],
        variant === "ghost" ? "px-1 py-0.5 text-[11px]" : selectTriggerSizeClasses[size],
        className,
      )}
      {...s}
    >
      {children}
      <SelectIcon asChild={true}>
        {
          <ChevronDown
            aria-hidden="true"
            className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]/select:rotate-180"
          />
        }
      </SelectIcon>
    </SelectTriggerBase>
  );
}
function AppSelectContent({
  className,
  children,
  position = "popper",
  align = "start",
  sideOffset = 6,
  collisionPadding = 8,
  ...c
}) {
  return (
    <SelectPortal>
      <SelectContent
        data-slot="select-content"
        position={position}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn2(
          "app-no-drag cc-pop relative z-[60] max-h-[min(20rem,var(--radix-select-content-available-height))] min-w-(--radix-select-trigger-width) origin-(--radix-select-content-transform-origin) overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground spark-floating-shadow",
          className,
        )}
        {...c}
      >
        {
          <SelectScrollUpButton className="flex cursor-default items-center justify-center py-1 text-muted-foreground">
            <ChevronUp aria-hidden="true" className="size-3.5" />
          </SelectScrollUpButton>
        }
        <SelectViewport className="p-1.5">{children}</SelectViewport>
        {
          <SelectScrollDownButton className="flex cursor-default items-center justify-center py-1 text-muted-foreground">
            <ChevronDown aria-hidden="true" className="size-3.5" />
          </SelectScrollDownButton>
        }
      </SelectContent>
    </SelectPortal>
  );
}
function AppSelectLabel({ className, ...t }) {
  return (
    <SelectLabel
      data-slot="select-label"
      className={cn2("px-2.5 pt-2 pb-1 text-[11px] font-semibold text-muted-foreground", className)}
      {...t}
    />
  );
}
function AppSelectItem({ className, children, ...o }) {
  return (
    <SelectItem
      data-slot="select-item"
      className={cn2(
        "relative flex w-full cursor-pointer items-center rounded-[10px] py-1.5 pr-8 pl-2.5 text-xs font-medium text-foreground outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-45 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[state=checked]:font-bold",
        className,
      )}
      {...o}
    >
      <SelectItemText>{children}</SelectItemText>
      <span className="absolute right-2.5 flex size-3.5 items-center justify-center">
        {
          <SelectItemIndicator>
            <Check aria-hidden="true" className="size-3.5 text-primary" />
          </SelectItemIndicator>
        }
      </span>
    </SelectItem>
  );
}
function AppSelectSeparator({ className, ...t }) {
  return (
    <SelectSeparator data-slot="select-separator" className={cn2("-mx-1.5 my-1 h-px bg-border", className)} {...t} />
  );
}
function AssignThreadPopover({ thread }) {
  const accounts = useAppStore((h) => h.accounts),
    assignThreadTo = useAppStore((h) => h.assignThreadTo),
    [r, s] = React.useState(""),
    [l, c] = React.useState(""),
    f = accounts.slice(0, 8);
  return (
    <AppPopover>
      {
        <AppTooltip>
          <AppTooltipTrigger asChild={true}>
            <AppPopoverTrigger asChild={true}>
              <button
                type="button"
                className={cn2(
                  "pressable inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring @max-[48rem]:px-2",
                  thread.assignment
                    ? "border-primary/40 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <UserPlus aria-hidden="true" className="size-3.5" />
                <span className="@max-[48rem]:sr-only">
                  {thread.assignment ? thread.assignment.assigneeEmail.split("@")[0] : "Assign"}
                </span>
              </button>
            </AppPopoverTrigger>
          </AppTooltipTrigger>
          <AppTooltipContent>
            {thread.assignment ? `Assigned to ${thread.assignment.assigneeEmail}` : "Assign"}
          </AppTooltipContent>
        </AppTooltip>
      }
      <AppPopoverContent align="end" className="w-72 p-3">
        <div className="text-xs font-bold text-foreground">Assign / Delegate Thread</div>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Assign to one of your accounts or a collaborator with a note.
        </p>
        <div className="mt-2.5 flex flex-col gap-2">
          <Select value={f.some((h) => h.email === r) ? r : ""} onValueChange={s}>
            {
              <SelectTrigger aria-label="Select Assignee" className="h-8 bg-background">
                <SelectValue placeholder="Choose one of your accounts…" />
              </SelectTrigger>
            }
            {
              <AppSelectContent>
                <AppSelectGroup>
                  {f.map((h) => (
                    <AppSelectItem key={h.id} value={h.email}>
                      {h.displayName}
                      {" ("}
                      {h.email})
                    </AppSelectItem>
                  ))}
                </AppSelectGroup>
              </AppSelectContent>
            }
          </Select>
          <input
            type="email"
            value={r}
            onChange={(h) => s(h.target.value)}
            placeholder="assignee@company.com…"
            className="field h-8 rounded-lg bg-background px-2.5 text-xs"
          />
          <input
            type="text"
            value={l}
            onChange={(h) => c(h.target.value)}
            placeholder="Optional instructions…"
            className="field h-8 rounded-lg bg-background px-2.5 text-xs"
          />
          <div className="flex items-center justify-between pt-1">
            {thread.assignment && (
              <button
                type="button"
                onClick={() => {
                  assignThreadTo(thread.id, null);
                }}
                className="text-[11px] text-destructive hover:underline cursor-pointer"
              >
                Clear assignment
              </button>
            )}
            {
              <AppButton
                size="sm"
                disabled={!r.trim()}
                onClick={() => {
                  (assignThreadTo(thread.id, {
                    assigneeEmail: r.trim(),
                    note: l.trim() || undefined,
                  }),
                    c(""));
                }}
                className="ml-auto"
              >
                Assign
              </AppButton>
            }
          </div>
        </div>
      </AppPopoverContent>
    </AppPopover>
  );
}
function ThreadCommentPopover({ thread }) {
  const addCommentToThread = useAppStore((l) => l.addCommentToThread),
    [o, r] = React.useState(""),
    s = (l) => {
      const c = o;
      addCommentToThread(l, c).then((f) => {
        f && r((h) => (h === c ? "" : h));
      });
    };
  return (
    <AppPopover>
      {
        <AppTooltip>
          <AppTooltipTrigger asChild={true}>
            <AppPopoverTrigger asChild={true}>
              <button
                type="button"
                className="pressable inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring @max-[48rem]:px-2"
              >
                {<StickyNote aria-hidden="true" className="size-3.5" />}
                <span className="@max-[48rem]:sr-only">Notes</span>
                {thread.comments?.length ? (
                  <span className="rounded-full bg-secondary px-1.5 text-[10.5px] font-bold tabular-nums text-secondary-foreground">
                    <span className="sr-only">{", notes: "}</span>
                    {thread.comments.length}
                  </span>
                ) : null}
              </button>
            </AppPopoverTrigger>
          </AppTooltipTrigger>
          <AppTooltipContent>Private Notes</AppTooltipContent>
        </AppTooltip>
      }
      <AppPopoverContent align="end" className="w-72 p-3">
        <div className="text-xs font-bold text-foreground">Private Notes</div>
        <p className="mt-0.5 text-[11px] text-pretty text-muted-foreground">
          Notes for yourself on this conversation, kept on this PC.
        </p>
        <div className="mt-2.5 flex gap-1.5">
          <input
            type="text"
            value={o}
            onChange={(l) => r(l.target.value)}
            onKeyDown={(l) => {
              l.key === "Enter" && o.trim() && (l.preventDefault(), s(thread.id));
            }}
            placeholder="Write a private note…"
            className="field h-8 min-w-0 flex-1 rounded-lg bg-background px-2.5 text-xs"
          />
          {
            <AppButton size="sm" disabled={!o.trim()} onClick={() => s(thread.id)} className="h-8">
              Post
            </AppButton>
          }
        </div>
      </AppPopoverContent>
    </AppPopover>
  );
}
const verificationHelpIcons = {
  code: KeyRound,
  "sign-in": LogIn,
  "password-reset": RotateCcwKey,
  "email-confirmation": MailCheck,
};
async function copyTextToClipboard(e, t, o) {
  try {
    (await navigator.clipboard.writeText(e), o(t));
  } catch {
    o("Couldn’t copy to clipboard");
  }
}
const VERIFICATION_ROW_CLASS = "flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2";
function SignInCodeRow({ code, showUndoBanner }) {
  const O = verificationHelpIcons.code;
  return (
    <div className={VERIFICATION_ROW_CLASS}>
      <div className="flex min-w-0 items-center gap-2.5">
        {<O aria-hidden="true" className="size-3.5 shrink-0 text-primary" />}
        <span className="text-xs text-muted-foreground">Sign-in code</span>
        <span
          translate="no"
          className="font-mono text-base font-semibold tracking-[0.12em] text-foreground tabular-nums select-all"
        >
          {code}
        </span>
      </div>
      {
        <AppButton
          size="sm"
          className="ml-auto"
          onClick={() => {
            copyTextToClipboard(code, `Copied ${code}`, showUndoBanner);
          }}
        >
          <Copy aria-hidden="true" />
          Copy code
        </AppButton>
      }
    </div>
  );
}
function VerificationLinkRow({ help, quiet, showUndoBanner }) {
  const R = verificationHelpIcons[help.kind],
    s = linkKindLabels[help.kind];
  return (
    <div className={VERIFICATION_ROW_CLASS}>
      <div className="flex min-w-0 items-center gap-2.5">
        {<R aria-hidden="true" className="size-3.5 shrink-0 text-primary" />}
        <span className="shrink-0 text-xs text-muted-foreground">{s.name}</span>
        <span
          translate="no"
          title={help.url}
          dir="rtl"
          className="min-w-0 truncate text-left text-[13px] font-semibold text-foreground"
        >
          <bdi dir="ltr">{getLinkHostname(help.url)}</bdi>
        </span>
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        {
          <AppButton
            size="sm"
            variant="ghost"
            onClick={() => {
              copyTextToClipboard(help.url, "Copied the link", showUndoBanner);
            }}
          >
            <Copy aria-hidden="true" />
            Copy link
          </AppButton>
        }
        {
          <AppButton
            size="sm"
            variant={quiet ? "outline" : "default"}
            title={help.url}
            onClick={() => openMessageLink(new URL(help.url))}
          >
            {s.action}
            <ExternalLink aria-hidden="true" />
          </AppButton>
        }
      </div>
    </div>
  );
}
function VerificationHelpBanner({ subject, text, html }) {
  const showUndoBanner = useAppStore((c) => c.showUndoBanner),
    s = text.join(`
`),
    l = React.useMemo(() => extractVerificationItems(subject, s, html), [subject, s, html]);
  return l.length === 0 ? null : (
    <div className="mb-3 divide-y divide-primary/15 rounded-lg border border-primary/20 bg-primary/5">
      {l.map((c) =>
        c.kind === "code" ? (
          <SignInCodeRow key={c.kind} code={c.code} showUndoBanner={showUndoBanner} />
        ) : (
          <VerificationLinkRow key={c.kind} help={c} quiet={l[0].kind === "code"} showUndoBanner={showUndoBanner} />
        ),
      )}
    </div>
  );
}
function parseDateKey(e) {
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(e);
  if (!t) return null;
  const o = new Date(Number(t[1]), Number(t[2]) - 1, Number(t[3]));
  return formatDateKey(o) === e ? o : null;
}
function addDays(e, t) {
  return new Date(e.getFullYear(), e.getMonth(), e.getDate() + t);
}
function addMonths(e, t) {
  const o = new Date(e.getFullYear(), e.getMonth() + t + 1, 0).getDate();
  return new Date(e.getFullYear(), e.getMonth() + t, Math.min(e.getDate(), o));
}
function getMonthGridWeeks(e) {
  const t = new Date(e.getFullYear(), e.getMonth(), 1),
    o = addDays(t, -t.getDay());
  return Array.from(
    {
      length: 6,
    },
    (r, s) =>
      Array.from(
        {
          length: 7,
        },
        (l, c) => addDays(o, s * 7 + c),
      ),
  );
}
function getKeyboardNavigatedDay(e, t, o) {
  switch (t) {
    case "ArrowLeft":
      return addDays(e, -1);
    case "ArrowRight":
      return addDays(e, 1);
    case "ArrowUp":
      return addDays(e, -7);
    case "ArrowDown":
      return addDays(e, 7);
    case "Home":
      return addDays(e, -e.getDay());
    case "End":
      return addDays(e, 6 - e.getDay());
    case "PageUp":
      return addMonths(e, o ? -12 : -1);
    case "PageDown":
      return addMonths(e, o ? 12 : 1);
    default:
      return null;
  }
}
function mergeDateTimeLocal(e, t, o = formatDateKey(new Date())) {
  const [r = "", s = ""] = e.split("T");
  return `${t.date ?? (r || o)}T${t.time ?? (s || "09:00")}`;
}
const DATE_PICKER_TRIGGER_CLASS =
    "flex w-full min-w-0 cursor-pointer items-center justify-between gap-1.5 rounded-lg border border-input bg-card text-left whitespace-nowrap text-foreground outline-none transition-[color,border-color,box-shadow] hover:border-muted-foreground/45 focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:border-primary/60",
  datePickerTriggerSizeClasses = {
    default: "h-9 px-2.5 text-xs",
    sm: "h-7 rounded-md px-2 text-[11px]",
  },
  DATE_PICKER_NAV_BUTTON_CLASS =
    "pressable flex h-7 min-w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  weekdayHeaders = [
    ["Su", "Sunday"],
    ["Mo", "Monday"],
    ["Tu", "Tuesday"],
    ["We", "Wednesday"],
    ["Th", "Thursday"],
    ["Fr", "Friday"],
    ["Sa", "Saturday"],
  ],
  monthYearFormatter = new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
  }),
  fullDateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }),
  shortDateFormatter2 = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }),
  shortDateWithYearFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }),
  DATE_PICKER_DAY_CLASS =
    "relative flex size-8 items-center justify-center rounded-full text-xs tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
function DatePickerField({
  id,
  value,
  onChange,
  fromToday = false,
  min,
  today = formatDateKey(new Date()),
  size = "default",
  placeholder = "Pick a date",
  className,
  "aria-label": p,
}) {
  const [y, v] = React.useState(false),
    b = parseDateKey(value);
  return (
    <AppPopover open={y} onOpenChange={v}>
      <AppPopoverTrigger asChild={true}>
        <button
          id={id}
          type="button"
          aria-label={p}
          className={cn2(DATE_PICKER_TRIGGER_CLASS, datePickerTriggerSizeClasses[size], className)}
        >
          <span className={cn2("truncate", !b && "text-muted-foreground")}>
            {b
              ? (value.slice(0, 4) === today.slice(0, 4) ? shortDateFormatter2 : shortDateWithYearFormatter).format(b)
              : placeholder}
          </span>
          <CalendarDays aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        </button>
      </AppPopoverTrigger>
      <AppPopoverContent
        align="start"
        className="w-auto p-3"
        onOpenAutoFocus={(w) => {
          (w.preventDefault(), w.target.querySelector('[role="gridcell"][tabindex="0"]')?.focus());
        }}
      >
        {
          <DatePickerCalendar
            value={value}
            min={min ?? (fromToday ? today : undefined)}
            today={today}
            onPick={(w) => {
              (onChange(w), v(false));
            }}
          />
        }
      </AppPopoverContent>
    </AppPopover>
  );
}
function DatePickerCalendar({ value, min, today, onPick }) {
  const [s, l] = React.useState(() => {
      const w = parseDateKey(value) ? value : today;
      return min && w < min ? min : w;
    }),
    c = React.useRef(null),
    f = parseDateKey(s) ?? new Date(),
    h = new Date(f.getFullYear(), f.getMonth(), 1),
    p = monthYearFormatter.format(h),
    y = (w) => !min || w >= min,
    v = (w, S) => {
      const C = formatDateKey(w),
        E = y(C) ? C : (min ?? C);
      if (!S) {
        l(E);
        return;
      }
      (ReactDOM.flushSync(() => l(E)), c.current?.querySelector(`[data-day="${E}"]`)?.focus());
    },
    b = (w) => {
      const S = getKeyboardNavigatedDay(f, w.key, w.shiftKey);
      S && (w.preventDefault(), v(S, true));
    };
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span aria-live="polite" className="pl-1.5 text-[13px] font-semibold text-foreground">
          {p}
        </span>
        <span className="flex items-center">
          <button
            type="button"
            aria-label="Previous Month"
            disabled={min !== undefined && formatDateKey(h) <= min}
            onClick={() => v(addMonths(f, -1), false)}
            className={DATE_PICKER_NAV_BUTTON_CLASS}
          >
            {<ChevronLeft aria-hidden="true" className="size-4" />}
          </button>
          <button
            type="button"
            disabled={!y(today)}
            onClick={() => onPick(today)}
            className={cn2(
              DATE_PICKER_NAV_BUTTON_CLASS,
              "px-2 text-[11px] font-semibold text-primary hover:text-primary",
            )}
          >
            Today
          </button>
          <button
            type="button"
            aria-label="Next Month"
            onClick={() => v(addMonths(f, 1), false)}
            className={DATE_PICKER_NAV_BUTTON_CLASS}
          >
            {<ChevronRight aria-hidden="true" className="size-4" />}
          </button>
        </span>
      </div>
      <div ref={c} role="grid" aria-label={p} onKeyDown={b} className="flex flex-col gap-0.5">
        <div role="row" className="grid grid-cols-7 gap-0.5">
          {weekdayHeaders.map(([w, S]) => (
            <span
              key={S}
              role="columnheader"
              aria-label={S}
              className="flex h-6 items-center justify-center text-[10.5px] font-medium text-muted-foreground"
            >
              {w}
            </span>
          ))}
        </div>
        {getMonthGridWeeks(h).map((w) => (
          <div key={formatDateKey(w[0])} role="row" className="grid grid-cols-7 gap-0.5">
            {w.map((S) => {
              const C = formatDateKey(S),
                E = C === value,
                A = C === today,
                j = y(C);
              return (
                <button
                  key={C}
                  type="button"
                  role="gridcell"
                  data-day={C}
                  tabIndex={C === s ? 0 : -1}
                  aria-selected={E}
                  aria-disabled={!j || undefined}
                  aria-current={A ? "date" : undefined}
                  aria-label={fullDateFormatter.format(S)}
                  onClick={j ? () => onPick(C) : undefined}
                  className={cn2(
                    DATE_PICKER_DAY_CLASS,
                    j
                      ? E
                        ? "pressable cursor-pointer bg-primary font-semibold text-primary-foreground shadow-pill"
                        : cn2(
                            "pressable cursor-pointer hover:bg-accent",
                            A
                              ? "font-semibold text-primary"
                              : S.getMonth() === h.getMonth()
                                ? "text-foreground"
                                : "text-muted-foreground",
                          )
                      : "cursor-default text-muted-foreground/30",
                  )}
                >
                  {S.getDate()}
                  {A && (
                    <span
                      aria-hidden="true"
                      className={cn2(
                        "absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full",
                        E ? "bg-primary-foreground" : j ? "bg-primary" : "bg-muted-foreground/30",
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
function EmptyState({ title, children, action, mood, size = "card", className }) {
  return (
    <div
      className={cn2(
        "flex flex-1 flex-col items-center justify-center gap-2.5 text-center",
        size === "pane" ? "px-8 py-10" : "px-6 py-8",
        className,
      )}
    >
      <span className="relative">
        <Mascot size={size === "pane" ? 52 : 44} />
        {mood === "sleepy" && (
          <SleepZzIndicator
            className={cn2("-right-1", size === "pane" ? "top-0.5 text-[13px]" : "top-0 text-[12px]")}
          />
        )}
      </span>
      <p className="max-w-72 text-xs text-balance text-muted-foreground">
        <span className="block text-[13px] font-semibold text-foreground [overflow-wrap:anywhere]">{title}</span>
        {children}
      </p>
      {action}
    </div>
  );
}
function getNextListIndex(e, t, o) {
  if (t === 0) return null;
  switch (o) {
    case "ArrowDown":
      return e < 0 ? 0 : (e + 1) % t;
    case "ArrowUp":
      return e < 0 ? t - 1 : (e - 1 + t) % t;
    case "Home":
      return 0;
    case "End":
      return t - 1;
    default:
      return null;
  }
}
function handleButtonListKeyDown(e) {
  const t = [...e.currentTarget.querySelectorAll("button:not(:disabled)")],
    o = getNextListIndex(t.indexOf(document.activeElement), t.length, e.key);
  o !== null && (e.preventDefault(), t[o].focus());
}
function hasDistinctReplyTo(e) {
  if (e.isMe || !e.replyTo?.length) return false;
  const t = e.senderEmail.trim().toLowerCase();
  return e.replyTo.some((o) => o.toLowerCase() !== t);
}
const ICON_BUTTON_CLASS2 =
  "pressable flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-card hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
function NoThreadSelectedState() {
  return (
    <EmptyState size="pane" mood="sleepy" title="Nothing open" className="pb-16 select-none">
      Pick a conversation to read it here.
    </EmptyState>
  );
}
function getSnoozeOptions() {
  const e = new Date(),
    t = new Date(e.getTime() + 3 * 36e5),
    o = new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1, 9, 0),
    r = new Date(e.getFullYear(), e.getMonth(), e.getDate() + ((6 - e.getDay() + 7) % 7 || 7), 9, 0),
    s = new Date(e.getFullYear(), e.getMonth(), e.getDate() + ((8 - e.getDay()) % 7 || 7), 9, 0),
    l = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  return [
    {
      label: "Later Today",
      sub: l.format(t),
      iso: t.toISOString(),
    },
    {
      label: "Tomorrow",
      sub: l.format(o),
      iso: o.toISOString(),
    },
    {
      label: "This Weekend",
      sub: l.format(r),
      iso: r.toISOString(),
    },
    {
      label: "Next Week",
      sub: l.format(s),
      iso: s.toISOString(),
    },
  ];
}
const emptyCollapsedMessages = {},
  selectSelectedThread = (() => {
    let e = null,
      t = null,
      o = null;
    return (r) => (
      (r.threads !== e || r.selectedThreadId !== t) &&
        ((e = r.threads), (t = r.selectedThreadId), (o = t ? (r.threads.find((s) => s.id === t) ?? null) : null)),
      o
    );
  })(),
  LazyMailEventDialog = React.lazy(() =>
    import("./chunks/MailEventDialog.jsx").then((e) => ({
      default: e.MailEventDialog,
    })),
  );
function ThreadReadingPane() {
  const e = useAppStore(selectSelectedThread),
    accounts = useAppStore((V) => V.accounts),
    settings = useAppStore((V) => V.settings),
    r = useShortcutLabel(),
    selectingThreads = useAppStore((V) => V.selectingThreads),
    selectThread = useAppStore((V) => V.selectThread),
    threadBodies = useAppStore((V) => V.threadBodies),
    loadThreadBodies = useAppStore((V) => V.loadThreadBodies),
    retrySend = useAppStore((V) => V.retrySend),
    aiPanelThreadId = useAppStore((V) => V.aiPanelThreadId),
    toggleAiPanelForThread = useAppStore((V) => V.toggleAiPanelForThread),
    requestAiBrief = useAppStore((V) => V.requestAiBrief),
    runComposeAiAssist = useAppStore((V) => V.runComposeAiAssist),
    w = useAppStore((V) => (V.selectedThreadId ? !!V.aiBriefPending[V.selectedThreadId] : false)),
    S = useAppStore((V) => (V.selectedThreadId ? V.aiBriefErrors[V.selectedThreadId] : undefined)),
    C =
      useAppStore((V) => (V.selectedThreadId ? V.collapsedMessagesByThread[V.selectedThreadId] : undefined)) ??
      emptyCollapsedMessages,
    toggleMessageCollapsed = useAppStore((V) => V.toggleMessageCollapsed),
    toggleAllMessagesInThread = useAppStore((V) => V.toggleAllMessagesInThread),
    archiveThread = useAppStore((V) => V.archiveThread),
    trashThread = useAppStore((V) => V.trashThread),
    deleteForever = useAppStore((V) => V.deleteForever),
    spamThread = useAppStore((V) => V.spamThread),
    markNotSpam = useAppStore((V) => V.markNotSpam),
    toggleUnread = useAppStore((V) => V.toggleUnread),
    togglePin = useAppStore((V) => V.togglePin),
    togglePriority = useAppStore((V) => V.togglePriority),
    toggleMute = useAppStore((V) => V.toggleMute),
    toggleSetAside = useAppStore((V) => V.toggleSetAside),
    snoozeThread = useAppStore((V) => V.snoozeThread),
    setThreadReminder = useAppStore((V) => V.setThreadReminder),
    changeThreadCategory = useAppStore((V) => V.changeThreadCategory),
    blockSender = useAppStore((V) => V.blockSender),
    openCompose = useAppStore((V) => V.openCompose),
    replyInThread = useAppStore((V) => V.replyInThread),
    saveAttachment = useAppStore((V) => V.saveAttachment),
    deleteThreadDraft = useAppStore((V) => V.deleteThreadDraft),
    sendThreadDraft = useAppStore((V) => V.sendThreadDraft),
    editThreadDraft = useAppStore((V) => V.editThreadDraft),
    sendingMail = useAppStore((V) => V.sendingMail),
    Ge = useRuleAppearanceByName(),
    [P, ie] = React.useState(""),
    [ee, te] = React.useState(null),
    [Ce, B] = React.useState(),
    [de, ge] = React.useState(null),
    we = e?.id,
    Te = we && threadBodies?.threadId === we ? threadBodies : null,
    _e = Te?.html ?? null,
    De = (V) => (V.bodyParagraphs.length > 0 ? V.bodyParagraphs : (Te?.text[V.id] ?? [])),
    At = !!e?.messages.some(
      (V) => (V.hasHtml && _e?.[V.id] === undefined) || (V.bodyParagraphs.length === 0 && Te?.text[V.id] === undefined),
    );
  React.useEffect(() => {
    we && At && loadThreadBodies(we);
  }, [we, At, loadThreadBodies]);
  const je = getCurrentAiBrief(e),
    He = accounts.some((V) => V.id === e?.accountId && isMailCapableAccount(V)),
    X = e?.mailbox !== "spam" && !!e?.messages.some((V) => !V.isMe),
    Qe = He && X && !je && !w && !S;
  React.useEffect(() => {
    if (!we || !Qe) return;
    const V = setTimeout(() => {
      requestAiBrief(we);
    }, 800);
    return () => clearTimeout(V);
  }, [we, Qe, requestAiBrief]);
  const qe = React.useRef(null);
  if (
    (useScrollPositionMemory(qe, {
      shown: !!e && !selectingThreads,
      of: e?.id ?? "",
    }),
    selectingThreads)
  )
    return <LazyComponentHost what={selectionPanelLoader} />;
  if (!e)
    return (
      <main aria-label="Message Reader" className="spark-canvas-surface flex h-full flex-col">
        <div className="app-drag-region flex h-9 shrink-0 items-center justify-end px-3">{<TitleBarActions />}</div>
        <NoThreadSelectedState />
      </main>
    );
  const Nt = aiPanelThreadId === e.id,
    Zt = accounts.find((V) => V.id === e.accountId),
    St = e.mailbox === "spam",
    Ro = ee === e.id || (!settings.blockRemoteImages && !St),
    Xn = ee === e.id || !St,
    br = St || e.mailbox === "blocked" ? undefined : e.messages.findLast((V) => !V.isMe)?.id,
    hn = de === e.id ? null : getCollapsibleMessageRange(e, C),
    $t = async (V) => {
      const Ft = je?.quickReplies?.[V];
      (await replyInThread(e.id, {
        body: Ft ?? "",
      })) &&
        !Ft &&
        runComposeAiAssist("generate", quickReplyPrompts[V]);
    },
    xn = async (V) => {
      (await replyInThread(e.id, {
        body: "",
      })) && runComposeAiAssist("generate", V);
    },
    kn = !!(je && !je.quickReplies),
    $n = je ?? e.aiBrief,
    oo = !je && !!e.aiBrief;
  return (
    <main aria-label="Message Reader" className="spark-canvas-surface flex h-full flex-col overflow-hidden">
      <div className="app-drag-region flex h-7 shrink-0 items-center justify-end px-3 pt-1">{<TitleBarActions />}</div>
      <div className="@container cc-scroll-x app-drag-region flex h-11 shrink-0 items-center justify-between gap-2 px-5">
        <div className="app-no-drag flex items-center gap-1">
          <div className="mr-2 inline-flex items-center rounded-full border border-border bg-card px-1 py-0.5 spark-card-shadow">
            {
              <AppTooltip>
                <AppTooltipTrigger asChild={true}>
                  <button
                    type="button"
                    aria-label="Close Thread"
                    onClick={() => selectThread(null)}
                    className="pressable flex size-6 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {<Ka aria-hidden="true" className="size-3.5" />}
                  </button>
                </AppTooltipTrigger>
                <AppTooltipContent shortcut="Esc">Close Thread</AppTooltipContent>
              </AppTooltip>
            }
            <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-border" />
            {
              <AppTooltip>
                <AppTooltipTrigger asChild={true}>
                  <button
                    type="button"
                    aria-label="Mark Done"
                    onClick={() => {
                      archiveThread(e.id);
                    }}
                    className="pressable flex size-6 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {<Check aria-hidden="true" className="size-3.5" />}
                  </button>
                </AppTooltipTrigger>
                <AppTooltipContent shortcut={r("markDone")}>Mark Done</AppTooltipContent>
              </AppTooltip>
            }
          </div>
          {
            <AppTooltip>
              <AppTooltipTrigger asChild={true}>
                <button
                  type="button"
                  aria-label={e.mailbox === "trash" ? "Delete Forever" : "Move to Trash"}
                  onClick={() => {
                    e.mailbox === "trash" ? deleteForever([e.id]) : trashThread(e.id);
                  }}
                  className={cn2(ICON_BUTTON_CLASS2, e.mailbox === "trash" && "hover:text-destructive")}
                >
                  {<Trash aria-hidden="true" className="size-4" />}
                </button>
              </AppTooltipTrigger>
              {e.mailbox === "trash" ? (
                <AppTooltipContent>Delete Forever</AppTooltipContent>
              ) : (
                <AppTooltipContent shortcut={r("trash")}>Delete</AppTooltipContent>
              )}
            </AppTooltip>
          }
          <AppDropdownMenu>
            {
              <AppTooltip>
                <AppTooltipTrigger asChild={true}>
                  <AppDropdownMenuTrigger asChild={true}>
                    <button type="button" aria-label="Spam or Block Options" className={ICON_BUTTON_CLASS2}>
                      {<SpamRailIcon size={16} />}
                    </button>
                  </AppDropdownMenuTrigger>
                </AppTooltipTrigger>
                <AppTooltipContent shortcut={r("spam")}>Spam or Block</AppTooltipContent>
              </AppTooltip>
            }
            <AppDropdownMenuContent align="start">
              {St ? (
                <AppDropdownMenuItem
                  onSelect={() => {
                    markNotSpam(e.id);
                  }}
                >
                  <span>Not Spam</span>
                </AppDropdownMenuItem>
              ) : (
                <AppDropdownMenuItem
                  onSelect={() => {
                    spamThread(e.id);
                  }}
                >
                  <span>Report Spam</span>
                </AppDropdownMenuItem>
              )}
              {
                <AppDropdownMenuItem
                  onSelect={() => {
                    blockSender(e.id);
                  }}
                  className="text-destructive"
                >
                  <span>
                    {"Block "}
                    {e.senderEmail}
                  </span>
                </AppDropdownMenuItem>
              }
            </AppDropdownMenuContent>
          </AppDropdownMenu>
          {
            <AppTooltip>
              <AppTooltipTrigger asChild={true}>
                <button
                  type="button"
                  aria-label={e.isUnread ? "Mark as Read" : "Mark as Unread"}
                  onClick={() => {
                    toggleUnread(e.id);
                  }}
                  className={ICON_BUTTON_CLASS2}
                >
                  {e.isUnread ? (
                    <MailOpen aria-hidden="true" className="size-4" />
                  ) : (
                    <Mail aria-hidden="true" className="size-4" />
                  )}
                </button>
              </AppTooltipTrigger>
              <AppTooltipContent shortcut={r("toggleRead")}>
                {e.isUnread ? "Mark as Read" : "Mark as Unread"}
              </AppTooltipContent>
            </AppTooltip>
          }
          {
            <AppTooltip>
              <AppTooltipTrigger asChild={true}>
                <button
                  type="button"
                  aria-label={e.isPinned ? "Unpin Thread" : "Pin Thread"}
                  onClick={() => {
                    togglePin(e.id);
                  }}
                  className={ICON_BUTTON_CLASS2}
                >
                  {
                    <Pin
                      aria-hidden="true"
                      className={cn2("size-4", e.isPinned && "fill-(--spark-pin-amber) text-(--spark-pin-amber)")}
                    />
                  }
                </button>
              </AppTooltipTrigger>
              <AppTooltipContent shortcut={r("pin")}>{e.isPinned ? "Unpin" : "Pin"}</AppTooltipContent>
            </AppTooltip>
          }
          {
            <AppTooltip>
              <AppTooltipTrigger asChild={true}>
                <button
                  type="button"
                  aria-label="Collapse or Expand Messages"
                  onClick={() => toggleAllMessagesInThread(e.id)}
                  className={ICON_BUTTON_CLASS2}
                >
                  <Minimize2 aria-hidden="true" className="size-3.5" />
                </button>
              </AppTooltipTrigger>
              <AppTooltipContent>Collapse / Expand Messages</AppTooltipContent>
            </AppTooltip>
          }
          <AppPopover>
            {
              <AppTooltip>
                <AppTooltipTrigger asChild={true}>
                  <AppPopoverTrigger asChild={true}>
                    <button
                      type="button"
                      aria-label="Snooze Thread"
                      className={cn2(
                        ICON_BUTTON_CLASS2,
                        e.snoozedUntil &&
                          "bg-warning-soft text-warning-soft-foreground hover:bg-warning-soft hover:text-warning-soft-foreground",
                      )}
                    >
                      {<Clock aria-hidden="true" className="size-4" />}
                    </button>
                  </AppPopoverTrigger>
                </AppTooltipTrigger>
                <AppTooltipContent>Snooze</AppTooltipContent>
              </AppTooltip>
            }
            <AppPopoverContent align="start" className="w-72 p-2">
              <div className="px-2 py-1 text-[11px] font-bold text-foreground">Snooze Until</div>
              <div className="mt-1 flex flex-col gap-0.5" onKeyDown={handleButtonListKeyDown}>
                {getSnoozeOptions().map((V) => (
                  <button
                    key={V.label}
                    type="button"
                    onClick={() => {
                      snoozeThread(e.id, V.iso, `Snoozed until ${V.label.toLowerCase()}`);
                    }}
                    className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-foreground hover:bg-accent focus-visible:bg-accent focus-visible:outline-none cursor-pointer"
                  >
                    <span className="font-medium">{V.label}</span>
                    <span className="tabular-nums text-[11px] text-muted-foreground">{V.sub}</span>
                  </button>
                ))}
              </div>
              <div className="mt-2 border-t border-border pt-2 px-1">
                <label
                  htmlFor="custom-snooze-dt"
                  className="mb-1 block text-[11px] font-semibold text-muted-foreground"
                >
                  {"Pick Custom Date & Time"}
                </label>
                <div className="flex items-center gap-1.5">
                  {
                    <DatePickerField
                      id="custom-snooze-dt"
                      size="sm"
                      fromToday={true}
                      value={P.split("T")[0]}
                      onChange={(V) =>
                        ie((Ft) =>
                          mergeDateTimeLocal(Ft, {
                            date: V,
                          }),
                        )
                      }
                      className="flex-1 bg-background"
                    />
                  }
                  <input
                    type="time"
                    aria-label="Snooze time"
                    value={P.split("T")[1] ?? ""}
                    onChange={(V) => {
                      const Ft = V.target.value;
                      ie((Ht) =>
                        mergeDateTimeLocal(Ht, {
                          time: Ft,
                        }),
                      );
                    }}
                    className="field h-7 w-[5.75rem] shrink-0 rounded-md bg-background px-1.5 text-[11px]"
                  />
                  <button
                    type="button"
                    disabled={!P || !(new Date(P).getTime() > Date.now())}
                    onClick={() => {
                      P && (snoozeThread(e.id, new Date(P).toISOString(), "Snoozed to custom date"), ie(""));
                    }}
                    className="pressable h-7 shrink-0 rounded-full bg-primary px-3 text-[11px] font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-45 cursor-pointer"
                  >
                    Set
                  </button>
                </div>
              </div>
            </AppPopoverContent>
          </AppPopover>
          {
            <AppTooltip>
              <AppTooltipTrigger asChild={true}>
                <button
                  type="button"
                  aria-label="Toggle +ai Thread Summary"
                  aria-pressed={Nt}
                  onClick={() => toggleAiPanelForThread(e.id)}
                  className={cn2(
                    "pressable ml-0.5 inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    Nt ? "bg-ai-soft text-ai" : "text-muted-foreground hover:bg-card hover:text-ai",
                  )}
                >
                  <Sparkles aria-hidden="true" className="size-3.5" />
                  <span className="@max-[34rem]:sr-only">Summary</span>
                </button>
              </AppTooltipTrigger>
              <AppTooltipContent>+ai Summary</AppTooltipContent>
            </AppTooltip>
          }
          <AppDropdownMenu>
            {
              <AppDropdownMenuTrigger asChild={true}>
                <button type="button" aria-label="More Thread Actions" className={ICON_BUTTON_CLASS2}>
                  {<Ellipsis aria-hidden="true" className="size-4" />}
                </button>
              </AppDropdownMenuTrigger>
            }
            <AppDropdownMenuContent align="start" className="w-56">
              {
                <AppDropdownMenuItem
                  onSelect={() => {
                    toggleSetAside(e.id);
                  }}
                >
                  <span className="flex items-center gap-2">
                    {<Bookmark aria-hidden="true" className="size-3.5" />}
                    <span>{e.isSetAside ? "Return from Set Aside" : "Set Aside"}</span>
                  </span>
                  {r("setAside") && <kbd className="text-[10px] text-muted-foreground">{r("setAside")}</kbd>}
                </AppDropdownMenuItem>
              }
              {
                <AppDropdownMenuItem
                  onSelect={() => {
                    togglePriority(e.id);
                  }}
                >
                  <span className="flex items-center gap-2">
                    <Star aria-hidden="true" className="size-3.5" />
                    <span>{e.isPriority ? "Remove Priority" : "Mark as Priority"}</span>
                  </span>
                </AppDropdownMenuItem>
              }
              {
                <AppDropdownMenuItem
                  onSelect={() => {
                    toggleMute(e.id);
                  }}
                >
                  <span className="flex items-center gap-2">
                    {<VolumeX aria-hidden="true" className="size-3.5" />}
                    <span>{e.isMuted ? "Unmute Thread" : "Mute Thread"}</span>
                  </span>
                </AppDropdownMenuItem>
              }
              {
                <AppDropdownMenuItem
                  onSelect={() => {
                    const V = new Date(Date.now() + 1728e5);
                    (V.setHours(9, 0, 0, 0),
                      setThreadReminder(
                        e.id,
                        e.reminderAt ? null : V.toISOString(),
                        "Follow-up reminder set for 2 days",
                      ));
                  }}
                >
                  <span className="flex items-center gap-2">
                    <Bell aria-hidden="true" className="size-3.5" />
                    <span>{e.reminderAt ? "Clear Follow-up Reminder" : "Remind Me in 2 Days"}</span>
                  </span>
                </AppDropdownMenuItem>
              }
              <AppDropdownMenuSeparator />
              {
                <AppDropdownMenuSub>
                  <AppDropdownMenuSubTrigger>
                    <span className="flex items-center gap-2">
                      {<FolderInput aria-hidden="true" className="size-3.5" />}
                      <span>Move to</span>
                    </span>
                  </AppDropdownMenuSubTrigger>
                  <AppDropdownMenuSubContent className="max-h-[min(60vh,400px)] w-56 overflow-y-auto">
                    <MoveToMenuItems accountId={e.accountId} threads={[e]} />
                  </AppDropdownMenuSubContent>
                </AppDropdownMenuSub>
              }
              <AppDropdownMenuSeparator />
              {
                <AppDropdownMenuItem onSelect={() => window.print()}>
                  <span className="flex items-center gap-2">
                    <Printer aria-hidden="true" className="size-3.5" />
                    <span>Print Conversation</span>
                  </span>
                </AppDropdownMenuItem>
              }
            </AppDropdownMenuContent>
          </AppDropdownMenu>
        </div>
        <div className="app-no-drag hidden items-center gap-1.5 sm:flex">
          <AppDropdownMenu>
            {
              <AppTooltip>
                <AppTooltipTrigger asChild={true}>
                  <AppDropdownMenuTrigger asChild={true}>
                    <button
                      type="button"
                      aria-label="Smart Category Classification"
                      className="pressable inline-flex h-7 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-xs text-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring @max-[40rem]:px-2"
                    >
                      {<Box aria-hidden="true" className="size-3.5" />}
                      <span className="capitalize text-[11px] font-medium @max-[40rem]:hidden">{e.smartCategory}</span>
                      {<ChevronDown aria-hidden="true" className="size-3 text-muted-foreground" />}
                    </button>
                  </AppDropdownMenuTrigger>
                </AppTooltipTrigger>
                <AppTooltipContent>
                  {"Category: "}
                  <span className="capitalize">{e.smartCategory}</span>
                </AppTooltipContent>
              </AppTooltip>
            }
            <AppDropdownMenuContent align="end">
              {<AppDropdownMenuLabel>Smart Category</AppDropdownMenuLabel>}
              {[
                {
                  id: "priority",
                  label: "Priority",
                },
                {
                  id: "people",
                  label: "People",
                },
                {
                  id: "notifications",
                  label: "Notifications",
                },
                {
                  id: "newsletters",
                  label: "Newsletters",
                },
              ].map((V) => (
                <AppDropdownMenuItem
                  key={V.id}
                  onSelect={() => {
                    changeThreadCategory(e.id, V.id);
                  }}
                >
                  <span>{V.label}</span>
                  {e.smartCategory === V.id && <Check aria-hidden="true" className="size-3.5 text-primary" />}
                </AppDropdownMenuItem>
              ))}
            </AppDropdownMenuContent>
          </AppDropdownMenu>
          {<AssignThreadPopover key={`assign-${e.id}`} thread={e} />}
          {<ThreadCommentPopover key={`notes-${e.id}`} thread={e} />}
        </div>
      </div>
      <div ref={qe} className="flex-1 overflow-y-auto px-5 pt-2 pb-24">
        <div className="mx-auto flex max-w-5xl flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h1 className="text-[15px] font-bold text-foreground text-balance">{e.subject}</h1>
            {e.assignment && (
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                {"Assigned to "}
                {e.assignment.assigneeEmail}
                {e.assignment.note ? ` · ${e.assignment.note}` : ""}
              </span>
            )}
          </div>
          {e.labels && e.labels.length > 0 && (
            <ul aria-label="Labels" className="-mt-1 flex flex-wrap gap-1.5 px-1">
              {e.labels.map((V) => (
                <li
                  key={V}
                  style={getToneStyle(Ge(V))}
                  className="soft-tone inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                >
                  <Tag aria-hidden="true" className="size-3" />
                  <span>{V}</span>
                </li>
              ))}
            </ul>
          )}
          {Nt && (
            <section
              aria-label="AI Thread Summary"
              aria-busy={w}
              className="flex flex-col gap-2 rounded-xl border border-ai/25 bg-card px-5 py-3.5 spark-card-shadow"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ai">
                  <Sparkles aria-hidden="true" className={cn2("size-3.5", w && "animate-pulse")} />
                  <span>+ai Summary</span>
                </span>
                <button
                  type="button"
                  aria-label="Close AI Summary"
                  onClick={() => toggleAiPanelForThread(e.id)}
                  className="rounded p-0.5 text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {<Ka aria-hidden="true" className="size-3.5" />}
                </button>
              </div>
              {$n && (
                <>
                  <p className={cn2("text-xs leading-relaxed", oo ? "text-muted-foreground" : "text-foreground")}>
                    {$n.oneLiner}
                  </p>
                  {$n.actionItems.length > 0 && (
                    <ul className="flex flex-col gap-1 border-t border-border pt-2">
                      {$n.actionItems.map((V) => (
                        <li key={V} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-ai" />
                          <span>{V}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span aria-live="polite" className={cn2(S && "text-destructive")}>
                  {w
                    ? oo
                      ? "Your AI is updating this for the newest message…"
                      : "Your AI is reading this conversation…"
                    : (S ??
                      (je
                        ? `Written by ${je.writtenBy}`
                        : oo
                          ? "Written before the newest message."
                          : "No summary yet."))}
                </span>
                {!w && (!je || S) && (
                  <button
                    type="button"
                    onClick={() => {
                      requestAiBrief(e.id, true);
                    }}
                    className="rounded font-semibold text-ai hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {S ? "Try again" : oo ? "Update" : "Summarize"}
                  </button>
                )}
              </div>
            </section>
          )}
          {St && (
            <section
              aria-label="Spam Warning"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/25 bg-card px-4 py-3 spark-card-shadow"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-destructive-soft text-destructive-soft-foreground"
                >
                  {<SpamRailIcon size={18} />}
                </span>
                <div className="flex min-w-0 flex-col">
                  <span className="text-[13px] font-bold text-foreground">This conversation is in Spam</span>
                  <span className="text-xs text-muted-foreground">
                    Be careful with its links and attachments, and don't reply with personal information.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  markNotSpam(e.id);
                }}
                className="pressable inline-flex items-center gap-2 rounded-full bg-[var(--spark-accept-bg)] px-5 py-2 text-xs font-semibold text-[var(--spark-accept-fg)] hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {<MailCheck aria-hidden="true" className="size-3.5" />}
                <span>Not spam</span>
              </button>
            </section>
          )}
          {e.calendarInvite && (
            <LazyComponentHost
              what={inviteCardLoader}
              props={{
                thread: e,
                invite: e.calendarInvite,
              }}
            />
          )}
          {e.messages.map((V, Ft) => {
            if (hn && Ft >= hn.from && Ft < hn.to)
              return Ft > hn.from ? null : (
                <div key={"more-messages"} className="flex items-center gap-3 px-3">
                  <span aria-hidden="true" className="h-px flex-1 bg-border" />
                  <button
                    type="button"
                    onClick={() => ge(e.id)}
                    className="pressable rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground spark-card-shadow hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {hn.to - hn.from}
                    {" more messages"}
                  </button>
                  <span aria-hidden="true" className="h-px flex-1 bg-border" />
                </div>
              );
            const Ht = Ft === e.messages.length - 1,
              mn = isMessageCollapsed(e, Ft, C),
              Fn = V.htmlBody ?? _e?.[V.id],
              Yt = !Fn && !!V.hasHtml && !_e,
              Yr = Fn && Xn && V.attachments?.some((Je) => Je.contentId) ? collectCidReferences(Fn) : null,
              Io = withAttachmentSource(
                e,
                V,
                (V.attachments ?? []).filter((Je) => !(Je.contentId && Yr?.has(Je.contentId))),
              );
            return (
              <article
                key={V.id}
                className={cn2(
                  "flex flex-col rounded-xl border border-border bg-card px-5 spark-card-shadow select-text",
                  mn ? "py-2.5 transition-colors hover:border-primary/30" : "py-4",
                )}
              >
                <div
                  role={Ht ? undefined : "button"}
                  tabIndex={Ht ? undefined : 0}
                  aria-expanded={Ht ? undefined : !mn}
                  onClick={() => {
                    Ht || toggleMessageCollapsed(e.id, V.id);
                  }}
                  onKeyDown={(Je) => {
                    Ht ||
                      Je.target !== Je.currentTarget ||
                      (Je.key !== "Enter" && Je.key !== " ") ||
                      (Je.preventDefault(), toggleMessageCollapsed(e.id, V.id));
                  }}
                  className={cn2(
                    "flex items-center justify-between gap-3 rounded-md",
                    !mn && "pb-3",
                    !Ht &&
                      "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      style={
                        V.isMe
                          ? {
                              backgroundColor: V.senderColor,
                            }
                          : {
                              "--tone": V.senderColor,
                            }
                      }
                      className={cn2(
                        "relative flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full text-[11px] font-semibold select-none",
                        V.isMe ? "text-white" : "soft-tone",
                      )}
                    >
                      <span translate="no">{V.senderInitials}</span>
                      {!V.isMe && !St && e.mailbox !== "trash" && <SenderLogo email={V.senderEmail} />}
                    </span>
                    <div className={cn2("flex min-w-0 items-baseline gap-1.5 text-xs", !mn && "flex-wrap")}>
                      <span translate="no" className="shrink-0 font-bold text-foreground">
                        {V.senderEmail}
                      </span>
                      {mn ? (
                        <span className="min-w-0 flex-1 truncate text-muted-foreground">
                          {splitQuotedMessageParts(De(V)).shown.join(" ").slice(0, 300)}
                        </span>
                      ) : (
                        <>
                          <span className="text-muted-foreground">to</span>
                          <span translate="no" className="text-primary">
                            {V.recipientEmail}
                          </span>
                          {hasDistinctReplyTo(V) && (
                            <span translate="no" className="text-[11px] text-muted-foreground">
                              {"replies to "}
                              {V.replyTo?.join(", ")}
                            </span>
                          )}
                          {V.ccEmails && V.ccEmails.length > 0 && (
                            <span className="text-[11px] text-muted-foreground">
                              {"cc "}
                              {V.ccEmails.join(", ")}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                    <time className="tabular-nums">{formatMonthDayTime(V.sentAt)}</time>
                    {mn ? (
                      <ChevronRight aria-hidden="true" className="size-3.5" />
                    ) : (
                      <AppDropdownMenu>
                        {
                          <AppDropdownMenuTrigger asChild={true}>
                            <button
                              type="button"
                              aria-label="Message Options"
                              onClick={(Je) => Je.stopPropagation()}
                              className="rounded p-1 hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {<Ellipsis aria-hidden="true" className="size-3.5" />}
                            </button>
                          </AppDropdownMenuTrigger>
                        }
                        <AppDropdownMenuContent align="end">
                          {
                            <AppDropdownMenuItem
                              onSelect={() => {
                                replyInThread(e.id, {
                                  messageId: V.id,
                                });
                              }}
                            >
                              <span className="flex items-center gap-2">
                                <CornerUpLeft aria-hidden="true" className="size-3.5" />
                                <span>Reply</span>
                              </span>
                            </AppDropdownMenuItem>
                          }
                          {
                            <AppDropdownMenuItem
                              onSelect={() => {
                                replyInThread(e.id, {
                                  messageId: V.id,
                                  all: true,
                                });
                              }}
                            >
                              <span className="flex items-center gap-2">
                                <ReplyAll aria-hidden="true" className="size-3.5" />
                                <span>Reply All</span>
                              </span>
                            </AppDropdownMenuItem>
                          }
                          {
                            <AppDropdownMenuItem
                              onSelect={() =>
                                openCompose({
                                  accountId: e.accountId,
                                  to: "",
                                  subject: `Fwd: ${e.subject}`,
                                  body: De(V).join(`

`),
                                  attachments: withAttachmentSource(e, V),
                                })
                              }
                            >
                              <span className="flex items-center gap-2">
                                <CornerUpRight aria-hidden="true" className="size-3.5" />
                                <span>Forward</span>
                              </span>
                            </AppDropdownMenuItem>
                          }
                          <AppDropdownMenuSeparator />
                          {
                            <AppDropdownMenuItem
                              onSelect={() =>
                                B({
                                  threadId: e.id,
                                  messageId: V.id,
                                })
                              }
                            >
                              <span className="flex items-center gap-2">
                                {<CalendarPlus aria-hidden="true" className="size-3.5" />}
                                <span>Add to Calendar</span>
                                <Sparkles aria-hidden="true" className="size-3 text-ai" />
                              </span>
                            </AppDropdownMenuItem>
                          }
                        </AppDropdownMenuContent>
                      </AppDropdownMenu>
                    )}
                  </div>
                </div>
                {!mn && (
                  <>
                    {V.deliveryStatus && (
                      <div
                        role={V.deliveryStatus === "failed" ? "alert" : "status"}
                        className={cn2(
                          "mb-3 flex items-center justify-between gap-3 rounded-lg px-3 py-1.5 text-[11px]",
                          V.deliveryStatus === "failed"
                            ? "bg-destructive-soft text-destructive-soft-foreground"
                            : "bg-secondary text-muted-foreground",
                        )}
                      >
                        <span className="min-w-0">
                          {V.deliveryStatus === "failed"
                            ? `Not sent${V.deliveryError ? `: ${V.deliveryError}` : ""}`
                            : V.deliveryStatus === "sending"
                              ? "Sending…"
                              : "Waiting to send. Blackhole Email will retry automatically."}
                        </span>
                        {V.deliveryStatus === "failed" && (
                          <button
                            type="button"
                            onClick={() => {
                              retrySend(e.id, V.id);
                            }}
                            className="shrink-0 font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm cursor-pointer"
                          >
                            Retry
                          </button>
                        )}
                      </div>
                    )}
                    {V.id === br && !mn && <VerificationHelpBanner subject={e.subject} text={De(V)} html={Fn} />}
                    {(Fn || Yt) && !Ro && (
                      <div className="mb-3 flex items-center justify-between rounded-lg bg-secondary px-3 py-1.5 text-[11px] text-muted-foreground">
                        <span>
                          {St
                            ? "Images are hidden in spam so the sender can’t tell you opened it."
                            : "Remote tracker images blocked by Privacy Shield."}
                        </span>
                        <button
                          type="button"
                          onClick={() => te(e.id)}
                          className="font-semibold text-primary hover:underline cursor-pointer"
                        >
                          Load Images
                        </button>
                      </div>
                    )}
                    {V.richBanner ? (
                      <div className="my-1 rounded-xl bg-secondary/75 dark:bg-secondary/40 px-4 py-0">
                        <div className="mx-auto max-w-[540px] overflow-hidden rounded-b-lg bg-card text-card-foreground shadow-pill">
                          <div className="flex flex-col items-center pt-6 pb-4">
                            <div className="h-3 w-16 rounded-t-full border-t-2 border-foreground/75" />
                            <span translate="no" className="text-2xl font-black tracking-tight text-foreground">
                              {V.richBanner.brandText}
                            </span>
                          </div>
                          <div className="type-reading flex flex-col gap-3.5 px-8 py-4 text-[13px] leading-relaxed">
                            {De(V).map((Je, On) => (
                              <p key={On} className="whitespace-pre-line">
                                {Je}
                              </p>
                            ))}
                          </div>
                          {V.richBanner.brandSubtext && (
                            <div className="pt-4 text-center">
                              <p
                                style={{
                                  color: V.richBanner.accentHex,
                                }}
                                className="px-4 text-[9px] font-bold tracking-wider"
                              >
                                {V.richBanner.brandSubtext}
                              </p>
                              <div className="mt-4 flex h-7 w-full overflow-hidden">
                                <div className="w-3/5 bg-foreground/85 dark:bg-primary/70" />
                                <div
                                  style={{
                                    backgroundColor: V.richBanner.accentHex,
                                  }}
                                  className="w-2/5"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                        {V.richBanner.footerEmail && (
                          <p className="py-3 text-center text-[11px] text-muted-foreground">
                            {"This email was intended for"}{" "}
                            <span translate="no" className="text-primary underline">
                              {V.richBanner.footerEmail}
                            </span>
                          </p>
                        )}
                      </div>
                    ) : Fn ? (
                      <div className="pt-1 pl-9">
                        <div className="overflow-hidden rounded-md bg-white dark:bg-transparent">
                          <EmailBodyFrame
                            html={Fn}
                            allowRemoteContent={Ro}
                            inlineImages={
                              Xn
                                ? {
                                    threadId: e.id,
                                    messageId: V.id,
                                  }
                                : undefined
                            }
                            title={`Message from ${V.senderName}`}
                            accountId={e.accountId}
                          />
                        </div>
                      </div>
                    ) : Yt ? (
                      <div className="pt-1 pl-9">
                        <div aria-busy="true" className="h-24 rounded-md bg-white dark:bg-transparent" />
                      </div>
                    ) : (
                      <PlainTextMessageBody
                        paragraphs={De(V)}
                        signatureLines={V.signatureLines}
                        accountId={e.accountId}
                      />
                    )}
                    {Io.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2 pl-9">
                        {Io.map((Je) => (
                          <button
                            key={Je.id}
                            type="button"
                            onClick={() => {
                              saveAttachment(Je);
                            }}
                            className="pressable inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 py-1 pr-3 pl-1 text-xs text-foreground hover:border-primary/40 hover:bg-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {
                              <AttachmentFileIcon
                                filename={Je.filename}
                                mimeType={Je.mimeType}
                                className="size-6 rounded-full"
                                iconClassName="size-3.5"
                              />
                            }
                            <span className="font-medium">{Je.filename}</span>
                            <span className="tabular-nums text-[11px] text-muted-foreground">
                              {formatFileSize(Je.sizeBytes)}
                            </span>
                            {<Download aria-hidden="true" className="size-3 text-primary" />}
                          </button>
                        ))}
                      </div>
                    )}
                    {Ht && (
                      <div className="mt-4 flex flex-wrap items-center justify-end gap-1.5 pt-1 select-none">
                        {!V.richBanner && !St && !kn && (
                          <>
                            <Sparkles aria-hidden="true" className="mr-0.5 size-3.5 text-ai" />
                            <span className="sr-only">AI quick replies:</span>
                            {quickReplyOptions.map(({ kind, label }) => (
                              <button
                                key={kind}
                                type="button"
                                onClick={() => {
                                  $t(kind);
                                }}
                                className="pressable h-7 rounded-full border border-border bg-card px-3 text-xs font-medium text-secondary-foreground hover:border-ai/40 hover:bg-ai-soft hover:text-ai cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                {label}
                              </button>
                            ))}
                            {settings.customReplyPrompts.map((Je) => (
                              <button
                                key={Je.id}
                                type="button"
                                title={truncateWithEllipsis(Je.prompt)}
                                onClick={() => {
                                  xn(Je.prompt);
                                }}
                                className="pressable h-7 max-w-[180px] truncate rounded-full border border-border bg-card px-3 text-xs font-medium text-secondary-foreground hover:border-ai/40 hover:bg-ai-soft hover:text-ai cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                {Je.name}
                              </button>
                            ))}
                          </>
                        )}
                        {
                          <AppTooltip>
                            <AppTooltipTrigger asChild={true}>
                              <button
                                type="button"
                                aria-label="Reply to Message"
                                onClick={() => {
                                  replyInThread(e.id);
                                }}
                                className="pressable ml-1 flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                <CornerUpLeft aria-hidden="true" className="size-4" />
                              </button>
                            </AppTooltipTrigger>
                            <AppTooltipContent>Reply</AppTooltipContent>
                          </AppTooltip>
                        }
                        {
                          <AppTooltip>
                            <AppTooltipTrigger asChild={true}>
                              <button
                                type="button"
                                aria-label="Reply All"
                                onClick={() => {
                                  replyInThread(e.id, {
                                    all: true,
                                  });
                                }}
                                className="pressable flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                <ReplyAll aria-hidden="true" className="size-4" />
                              </button>
                            </AppTooltipTrigger>
                            <AppTooltipContent>Reply All</AppTooltipContent>
                          </AppTooltip>
                        }
                        {
                          <AppTooltip>
                            <AppTooltipTrigger asChild={true}>
                              <button
                                type="button"
                                aria-label="Forward Message"
                                onClick={() =>
                                  openCompose({
                                    accountId: e.accountId,
                                    to: "",
                                    subject: `Fwd: ${e.subject}`,
                                    body: De(V).join(`

`),
                                    attachments: withAttachmentSource(e, V),
                                  })
                                }
                                className="pressable flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                <CornerUpRight aria-hidden="true" className="size-4" />
                              </button>
                            </AppTooltipTrigger>
                            <AppTooltipContent>Forward</AppTooltipContent>
                          </AppTooltip>
                        }
                      </div>
                    )}
                  </>
                )}
              </article>
            );
          })}
          {e.comments && e.comments.length > 0 && (
            <section
              aria-label="Private Thread Notes"
              className="flex flex-col gap-2 rounded-xl border border-dashed border-primary/35 bg-card/85 px-5 py-3.5"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-primary">
                {<MessageSquarePlus aria-hidden="true" className="size-3.5" />}
                <span>Private Notes ({e.comments.length})</span>
              </div>
              {e.comments.map((V) => (
                <div
                  key={V.id}
                  className="flex items-start justify-between gap-3 rounded-lg bg-secondary/50 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-foreground">
                      {V.authorName}
                      {":"}{" "}
                    </span>
                    <span className="text-foreground/90">{V.body}</span>
                  </div>
                  <span className="shrink-0 tabular-nums text-[10px] text-muted-foreground">
                    {formatMonthDayTime(V.createdAt)}
                  </span>
                </div>
              ))}
            </section>
          )}
          {e.draft && (
            <section
              aria-label="Saved Draft"
              className="flex flex-col gap-2.5 rounded-xl border border-border bg-card px-5 py-4 spark-card-shadow"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: Zt?.avatarHex ?? "var(--primary)",
                    }}
                    className="flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white"
                  >
                    <span translate="no">{Zt?.initial ?? "?"}</span>
                  </span>
                  <span className="inline-flex h-5 shrink-0 items-center rounded-md bg-warning-soft px-1.5 text-[11px] font-semibold text-warning-soft-foreground">
                    Draft
                  </span>
                  <DraftRecipients draft={e.draft} />
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      deleteThreadDraft(e.id);
                    }}
                    className="pressable rounded-full bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground hover:text-destructive cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      editThreadDraft(e.id);
                    }}
                    className="pressable rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={!e.draft.body.trim() || sendingMail}
                    onClick={() => {
                      sendThreadDraft(e.id);
                    }}
                    className="pressable inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground enabled:bg-primary enabled:text-primary-foreground cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Send aria-hidden="true" className="size-3" />
                    <span>Send</span>
                  </button>
                </div>
              </div>
              <p className="pl-9 text-xs text-muted-foreground">{e.draft.body.trim() || "No Content"}</p>
            </section>
          )}
        </div>
      </div>
      {Ce !== undefined && (
        <React.Suspense fallback={null}>{<LazyMailEventDialog target={Ce} onClose={() => B(null)} />}</React.Suspense>
      )}
    </main>
  );
}
const popupSpringTransition = {
    type: "spring",
    bounce: 0,
    duration: 0.26,
  },
  softSpringTransition = {
    type: "spring",
    bounce: 0.1,
    duration: 0.36,
  };
function formatEventCountdown(e, t) {
  const o = Math.round((Date.parse(e) - t) / 6e4);
  if (o === 0) return "Starting now";
  if (o < 0) return `Started ${-o} min ago`;
  if (o < 60) return `In ${o} min`;
  if (o < 1440) {
    const s = o % 60;
    return `In ${Math.floor(o / 60)} h${s ? ` ${s} min` : ""}`;
  }
  const r = Math.round(o / 1440);
  return `In ${r} day${r === 1 ? "" : "s"}`;
}
function EventAlertCard({ event, now, zone }) {
  const dismissEventAlert = useAppStore((b) => b.dismissEventAlert),
    setSurface = useAppStore((b) => b.setSurface),
    inspectEvent = useAppStore((b) => b.inspectEvent),
    c = formatTimeRangeWithZone(event.startAt, event.endAt, zone),
    f = toTimeZoneDate(event.startAt, zone),
    h = isSameDay(f, toTimeZoneDate(now, zone)) ? c : `${formatWeekdayShort(f)} · ${c}`,
    p = event.videoProvider ? meetingProviderLabels[event.videoProvider] : undefined,
    y = p ?? event.location,
    v = () => dismissEventAlert(event.id);
  return (
    <m.div
      layout={true}
      role="alert"
      initial={{
        opacity: 0,
        x: 24,
      }}
      animate={{
        opacity: 1,
        x: 0,
      }}
      exit={{
        opacity: 0,
        x: 24,
      }}
      transition={popupSpringTransition}
      className="pointer-events-auto w-[340px] rounded-xl border border-border bg-popover p-3 text-popover-foreground spark-floating-shadow"
    >
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
        >
          <Bell className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold text-primary tabular-nums">
            {formatEventCountdown(event.startAt, now)}
          </p>
          <p className="truncate text-[13px] font-semibold text-foreground" title={event.title}>
            {event.title}
          </p>
          <p className="truncate text-xs text-muted-foreground tabular-nums">{y ? `${h} · ${y}` : h}</p>
        </div>
        <button
          type="button"
          aria-label={`Dismiss the alert for ${event.title}`}
          onClick={v}
          className="pressable -mt-1 -mr-1 flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {<Ka aria-hidden="true" className="size-3.5" />}
        </button>
      </div>
      <div className="mt-2.5 flex justify-end gap-1.5">
        {
          <AppButton
            size="sm"
            variant="outline"
            onClick={() => {
              (v(), setSurface("calendar"), inspectEvent(event.id));
            }}
          >
            Open
          </AppButton>
        }
        {event.meetingUrl && (
          <AppButton size="sm" asChild={true}>
            <a href={event.meetingUrl} target="_blank" rel="noreferrer" onClick={v}>
              <Video aria-hidden="true" />
              Join{p ? ` ${p}` : ""}
            </a>
          </AppButton>
        )}
      </div>
    </m.div>
  );
}
function useCalendarTimeZone() {
  const calendarTimeZone = useAppStore((t) => t.settings.calendarTimeZone);
  return React.useMemo(() => normalizeOtherTimeZone(calendarTimeZone), [calendarTimeZone]);
}
function EventAlertStack() {
  const eventAlerts = useAppStore((y) => y.eventAlerts),
    events = useAppStore((y) => y.events),
    showEventAlerts = useAppStore((y) => y.showEventAlerts),
    dismissEventAlert = useAppStore((y) => y.dismissEventAlert),
    s = useCalendarTimeZone(),
    [l, c] = React.useState(Date.now);
  React.useEffect(
    () =>
      centralControlApi.onEventAlerts?.((y) => {
        (c(Date.now()), showEventAlerts(y));
      }),
    [showEventAlerts],
  );
  const f = eventAlerts.length > 0;
  React.useEffect(() => {
    if (!f) return;
    const y = window.setInterval(() => c(Date.now()), 15e3);
    return () => window.clearInterval(y);
  }, [f]);
  const h = eventAlerts
      .flatMap((y) => {
        const v = events.find((b) => b.id === y.id) ?? y;
        return Date.parse(v.endAt) > l && v.rsvp !== "declined" ? [v] : [];
      })
      .toSorted((y, v) => y.startAt.localeCompare(v.startAt)),
    p = eventAlerts.filter((y) => !h.some((v) => v.id === y.id)).map((y) => y.id).join(`
`);
  return (
    React.useEffect(() => {
      if (p)
        for (const y of p.split(`
`))
          dismissEventAlert(y);
    }, [p, dismissEventAlert]),
    (
      <div
        aria-label="Alerts"
        className="pointer-events-none fixed top-16 right-4 z-[70] flex flex-col items-end gap-2"
      >
        <AnimatePresence initial={false}>
          {h.map((y) => (
            <EventAlertCard key={y.id} event={y} now={l} zone={s} />
          ))}
        </AnimatePresence>
      </div>
    )
  );
}
const DialogRoot = Dialog,
  DialogPortalRoot = DialogPortal,
  DialogCloseTrigger = DialogClose;
function DialogOverlay({ className, ...t }) {
  return (
    <DialogOverlayBase
      data-slot="dialog-overlay"
      className={cn2("app-no-drag cc-scrim fixed inset-0 z-40 bg-scrim backdrop-blur-[3px]", className)}
      {...t}
    />
  );
}
function AppDialogContent({ className, overlayClassName, children, hideClose = false, onEscapeKeyDown, ...l }) {
  return (
    <DialogPortalRoot>
      <DialogOverlay className={overlayClassName} />
      {
        <DialogContent
          data-slot="dialog-content"
          className={cn2(
            "app-no-drag cc-dialog fixed top-1/2 left-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[22px] border border-border bg-popover p-5 text-popover-foreground spark-floating-shadow overscroll-contain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            className,
          )}
          onEscapeKeyDown={(c) => {
            (c.target instanceof Element && c.target.closest("[data-owns-escape]") && c.preventDefault(),
              onEscapeKeyDown?.(c));
          }}
          {...l}
        >
          {children}
          {!hideClose && (
            <DialogClose
              aria-label="Close dialog"
              className="pressable absolute top-3.5 right-3.5 rounded-full p-1 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              {<Ka className="size-4" />}
            </DialogClose>
          )}
        </DialogContent>
      }
    </DialogPortalRoot>
  );
}
function DialogHeader({ className, ...t }) {
  return <div data-slot="dialog-header" className={cn2("flex flex-col gap-1", className)} {...t} />;
}
function DialogTitle({ className, ...t }) {
  return (
    <DialogTitleBase
      data-slot="dialog-title"
      className={cn2("type-title text-[15px] font-semibold text-foreground", className)}
      {...t}
    />
  );
}
function DialogDescription({ className, ...t }) {
  return (
    <DialogDescriptionBase
      data-slot="dialog-description"
      className={cn2("text-xs text-muted-foreground", className)}
      {...t}
    />
  );
}
const aiSortRangeDayOptions = [0, 7, 30, 60, 90],
  aiSortSparkles = [
    {
      top: 16,
      x: -52,
      size: 12,
      color: "var(--accent-pink)",
    },
    {
      top: 50,
      x: 40,
      size: 9,
      color: "var(--ai)",
    },
    {
      top: 70,
      x: -64,
      size: 10,
      color: "var(--primary)",
    },
    {
      top: 12,
      x: 36,
      size: 14,
      color: "var(--accent-pink)",
    },
    {
      top: 72,
      x: 58,
      size: 8,
      color: "var(--ai)",
    },
  ];
const SYNC_NOT_READ_MESSAGE = "Some calendars couldn’t be read.";
function describeSyncPhase(e, t, o) {
  switch (e.state) {
    case "waiting":
      return o ? "Not started" : "Waiting";
    case "running":
      return e.count > 0 ? `${formatCount(e.count, t)} so far` : "Syncing";
    case "done":
      return formatCount(e.count, t);
    case "error":
      return "Didn’t finish";
    default:
      return "";
  }
}
function SyncPhaseIcon({ state }) {
  return state === "running" ? (
    <Spinner size={12} />
  ) : state === "done" ? (
    <Check aria-hidden="true" className="size-3 stroke-[3] text-success" />
  ) : state === "error" ? (
    <AlertTriangle aria-hidden="true" className="size-3 text-destructive" />
  ) : (
    <span aria-hidden="true" className="size-1.5 rounded-full bg-muted-foreground/40" />
  );
}
function SyncProgressBlock({ progress }) {
  if (!progress) return null;
  const failed = progress.state === "error",
    phases = [
      ["Mail", progress.mail, "conversation"],
      ["Calendar", progress.calendar, "event"],
    ].filter(([, l]) => l.state !== "none"),
    problem = progress.error ?? (progress.calendar.state === "error" ? SYNC_NOT_READ_MESSAGE : null);
  return (
    <div aria-live="polite" className="mt-3 rounded-2xl bg-secondary/50 px-3.5 py-2.5">
      <ul className="flex flex-col gap-1.5">
        {phases.map(([label, phase, unit]) => (
          <li key={label} className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-2 font-semibold text-foreground">
              <span className="flex size-3 items-center justify-center">
                <SyncPhaseIcon state={phase.state} />
              </span>
              {label}
            </span>
            <span
              className={cn2(
                "tabular-nums",
                phase.state === "error" ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {describeSyncPhase(phase, unit, failed)}
            </span>
          </li>
        ))}
      </ul>
      {problem && (
        <p role="alert" className="mt-2 text-xs text-pretty text-destructive">
          {problem}
        </p>
      )}
    </div>
  );
}
function AiSortRangeDialog() {
  const aiSortAskAccountId = useAppStore((l) => l.aiSortAskAccountId),
    answerAiSortRange = useAppStore((l) => l.answerAiSortRange),
    [o, r] = React.useState(aiSortAskAccountId);
  aiSortAskAccountId && aiSortAskAccountId !== o && r(aiSortAskAccountId);
  const s = useAppStore((l) => l.accounts.find((c) => c.id === o)?.email ?? ""),
    progress = useAppStore((l) => l.syncProgress[o]);
  return (
    <DialogRoot
      open={aiSortAskAccountId !== null}
      onOpenChange={(l) => {
        l || answerAiSortRange(null);
      }}
    >
      {
        <AppDialogContent hideClose={true} className="max-w-[22rem] rounded-[28px] p-2">
          <AiSortRangeForm
            key={o}
            email={s}
            progress={progress}
            onAnswer={(l) => {
              answerAiSortRange(l);
            }}
          />
          <DialogCloseTrigger
            aria-label="Close"
            className="pressable absolute top-4 right-4 flex size-7 items-center justify-center rounded-full bg-white/60 text-foreground/70 backdrop-blur-sm hover:bg-white/90 hover:text-foreground dark:bg-white/10 dark:hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Ka className="size-3.5" />
          </DialogCloseTrigger>
        </AppDialogContent>
      }
    </DialogRoot>
  );
}
function AiSortRangeForm({ email, progress, onAnswer }) {
  const [o, r] = React.useState(0),
    s = React.useId(),
    l = aiSortRangeDayOptions.indexOf(o);
  return (
    <>
      <div
        aria-hidden="true"
        className="ai-range-scene relative flex h-[104px] items-center justify-center overflow-hidden rounded-[20px]"
      >
        {aiSortSparkles.map((c, f) => (
          <span
            key={f}
            data-on={f <= l ? "" : undefined}
            style={{
              top: c.top,
              left: `calc(50% + ${c.x}px)`,
              width: c.size,
              height: c.size,
            }}
            className="ai-range-sparkle"
          >
            <Sparkle className="inset-0" delay={f * 420} color={c.color} />
          </span>
        ))}
        <Mascot size={56} className="mascot-pop" />
      </div>
      <form
        onSubmit={(c) => {
          (c.preventDefault(), onAnswer(o));
        }}
        className="px-4 pt-4 pb-3.5"
      >
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-[17px]">How far back should AI sort?</DialogTitle>
          <DialogDescription className="text-[13px] text-pretty">
            <span translate="no" className="font-semibold text-foreground">
              {email}
            </span>{" "}
            {"is connected. AI can start with new mail, or catch up on older mail too."}
          </DialogDescription>
        </DialogHeader>
        <fieldset className="mt-4">
          <legend className="sr-only">How far back AI sorting reads</legend>
          <div className="grid grid-cols-5 gap-1.5">
            {aiSortRangeDayOptions.map((c) => {
              const f = c === o;
              return (
                <label key={c} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name={s}
                    value={c}
                    checked={f}
                    onChange={() => r(c)}
                    aria-label={c ? `${c} days` : "From now"}
                    className="peer sr-only"
                  />
                  <span
                    style={
                      f
                        ? {
                            "--tone": "var(--ai)",
                          }
                        : undefined
                    }
                    className={cn2(
                      "pressable flex h-14 flex-col items-center justify-center gap-1 rounded-2xl peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                      f ? "tone-pill" : "bg-secondary/70 text-foreground hover:bg-secondary",
                    )}
                  >
                    <span className="text-[15px] leading-none font-bold tabular-nums">{c || "Now"}</span>
                    <span className={cn2("text-[10px] leading-none font-semibold", !f && "text-muted-foreground")}>
                      {c ? "days" : "new only"}
                    </span>
                  </span>
                  {f && (
                    <span
                      aria-hidden="true"
                      className="cc-check-pop absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-ai text-primary-foreground ring-2 ring-popover"
                    >
                      {<Check className="size-2.5 stroke-[3.5]" />}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
          <p aria-live="polite" className="mt-2.5 text-center text-xs text-muted-foreground">
            {o ? `New mail, plus the last ${o} days.` : "Only new mail, from now on."}
          </p>
        </fieldset>
        <SyncProgressBlock progress={progress} />
        <button
          type="submit"
          className="home-cta mt-4 h-10 w-full rounded-full text-[13px] font-bold text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover"
        >
          Start sorting
        </button>
      </form>
    </>
  );
}
function CheckboxMark({ checked, tone, size = "md", className }) {
  const s = checked !== false,
    l = size === "sm" ? "size-2.5" : "size-3";
  return (
    <span
      aria-hidden="true"
      style={
        tone
          ? {
              borderColor: tone,
              backgroundColor: s ? tone : "transparent",
            }
          : undefined
      }
      className={cn2(
        "flex shrink-0 items-center justify-center border-[1.5px] transition-[background-color,border-color] duration-150 ease-out",
        size === "sm" ? "size-3.5 rounded-[4px]" : "size-4 rounded-[5px]",
        tone
          ? "text-white"
          : s
            ? "border-primary bg-primary text-primary-foreground"
            : "border-(--spark-checkbox-border) bg-card group-hover/row:border-(--spark-checkbox-hover-border) group-hover/check:border-(--spark-checkbox-hover-border)",
        className,
      )}
    >
      {checked === "mixed" ? (
        <Minus className={l} strokeWidth={3.5} />
      ) : (
        <Check
          strokeWidth={3.5}
          className={cn2(
            l,
            "transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
            s ? "scale-100 opacity-100" : "scale-[0.6] opacity-0",
          )}
        />
      )}
    </span>
  );
}
const TRAY_ICON_LOCATION_PHRASE = IS_MAC ? "in the Dock" : "by the clock",
  closeActionOptions = [
    {
      action: "tray",
      windowAction: "background",
      label: BACKGROUND_BEHAVIOR_LABEL,
      detail: `Mail keeps syncing and notifications keep coming. Its icon ${TRAY_ICON_LOCATION_PHRASE} opens it again.`,
      tone: "var(--primary)",
      Icon: ArrowDownToLine,
    },
    {
      action: "quit",
      windowAction: "quit",
      label: "Close the app",
      detail: "Mail stops syncing and notifications stop until you open it again.",
      tone: "var(--accent-pink)",
      Icon: Power,
    },
  ],
  taskbarTimeFormatter = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }),
  taskbarDateFormatter = new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
function CloseAppDialog() {
  const [e, t] = React.useState(false),
    [o, r] = React.useState(false),
    [s, l] = React.useState(null),
    [c, f] = React.useState(null),
    saveAppSettings = useAppStore((v) => v.saveAppSettings),
    showUndoBanner = useAppStore((v) => v.showUndoBanner);
  React.useEffect(
    () =>
      centralControlApi.onAskClose?.(() => {
        (l(null), f(null), t(true));
      }),
    [],
  );
  const y = async (v) => {
    (t(false),
      o &&
        (await saveAppSettings({
          closeAction: v.action,
        }).catch((b) =>
          showUndoBanner(getIpcErrorMessage(b, "Couldn’t remember your choice; you’ll be asked next time")),
        )));
    try {
      await centralControlApi.windowControl(v.windowAction);
    } catch (b) {
      showUndoBanner(getIpcErrorMessage(b, "Couldn’t close the window. Try again."));
    }
  };
  return (
    <DialogRoot open={e} onOpenChange={t}>
      {
        <AppDialogContent hideClose={true} className="max-w-md rounded-[28px] p-2">
          <CloseScene mood={s ?? c} />
          <div className="px-4 pt-4 pb-3.5">
            <DialogHeader>
              <DialogTitle className="text-[17px]">
                {"Close "}
                {getAppBranding(true).name}?
              </DialogTitle>
              <DialogDescription className="text-[13px]">
                {"It can keep running in the background, "}
                {TRAY_ICON_LOCATION_PHRASE}.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4 flex flex-col gap-2">
              {closeActionOptions.map((v) => (
                <button
                  key={v.action}
                  type="button"
                  onClick={() => {
                    y(v);
                  }}
                  onPointerEnter={(b) => {
                    b.pointerType === "mouse" && l(v.action);
                  }}
                  onPointerLeave={() => l(null)}
                  onFocus={(b) => {
                    b.currentTarget.matches(":focus-visible") && f(v.action);
                  }}
                  onBlur={() => f(null)}
                  style={{
                    "--tone": v.tone,
                  }}
                  className="close-choice pressable flex items-center gap-3 rounded-[18px] border p-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    aria-hidden="true"
                    className="close-choice-icon soft-tone flex size-10 shrink-0 items-center justify-center rounded-[13px]"
                  >
                    <v.Icon className="size-[18px]" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[13px] font-semibold text-foreground">{v.label}</span>
                    <span className="text-xs text-pretty text-muted-foreground">{v.detail}</span>
                  </span>
                </button>
              ))}
            </div>
            <label className="group/check mt-3.5 flex w-fit cursor-pointer items-center gap-2.5 text-xs text-muted-foreground select-none">
              <input type="checkbox" checked={o} onChange={(v) => r(v.target.checked)} className="peer sr-only" />
              <CheckboxMark checked={o} className="peer-focus-visible:ring-2 peer-focus-visible:ring-ring" />
              Remember my choice. Settings, Appearance can change it.
            </label>
          </div>
          <DialogCloseTrigger
            aria-label="Cancel"
            className="pressable absolute top-4 right-4 flex size-7 items-center justify-center rounded-full bg-white/60 text-foreground/70 backdrop-blur-sm hover:bg-white/90 hover:text-foreground dark:bg-white/10 dark:hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Ka className="size-3.5" />
          </DialogCloseTrigger>
        </AppDialogContent>
      }
    </DialogRoot>
  );
}
function CloseScene({ mood }) {
  return (
    <div
      aria-hidden="true"
      data-mood={mood ?? "idle"}
      className="close-scene relative h-[116px] overflow-hidden rounded-[20px]"
    >
      {<SceneCloud className="top-3 left-6 w-[52px]" />}
      {<SceneCloud className="top-[30px] left-[140px] w-[34px]" />}
      <span className="close-stars">
        <span />
        <span />
        <span />
        <span />
        <span />
      </span>
      {IS_MAC ? <MacDockScene /> : <WindowsTaskbarScene />}
    </div>
  );
}
function WindowsTaskbarScene() {
  const [e] = React.useState(() => new Date());
  return (
    <div className="close-taskbar absolute inset-x-0 bottom-0 flex h-[46px] items-center justify-end gap-3.5 px-4">
      {<ChevronUp className="size-3.5 opacity-60" />}
      <CloseMascot />
      <span className="flex items-center gap-2.5 opacity-70">
        {<Wifi className="size-3.5" />}
        <Volume2 className="size-3.5" />
      </span>
      <span className="flex flex-col items-end text-[10.5px] leading-[1.3] tabular-nums">
        <span>{taskbarTimeFormatter.format(e)}</span>
        <span>{taskbarDateFormatter.format(e)}</span>
      </span>
    </div>
  );
}
function MacDockScene() {
  return (
    <div className="close-dock absolute bottom-2.5 left-1/2 flex h-[50px] -translate-x-1/2 items-center gap-2.5 rounded-[17px] px-2">
      <span
        style={{
          "--tone": "var(--tone-teal)",
        }}
        className="close-dock-app"
      />
      <span
        style={{
          "--tone": "var(--warning)",
        }}
        className="close-dock-app"
      />
      <span className="relative">
        <CloseMascot />
        <span className="close-dock-dot" />
      </span>
      <span
        style={{
          "--tone": "var(--accent-pink)",
        }}
        className="close-dock-app"
      />
    </div>
  );
}
function CloseMascot() {
  return (
    <span className="relative flex">
      <Mascot size={34} className="close-mascot" />
      <span className="close-bubble">{<Mail className="size-3" />}</span>
      <span className="close-zz">
        <span>z</span>
        <span>z</span>
        <span>z</span>
      </span>
    </span>
  );
}
function SceneCloud({ className }) {
  return (
    <svg viewBox="6 0 30 19" className={cn2("close-cloud absolute", className)}>
      <circle cx="13" cy="12" r="6" />
      <circle cx="21.5" cy="9" r="8" />
      <circle cx="30" cy="13" r="5" />
      <rect x="7" y="12" width="28" height="6" rx="3" />
    </svg>
  );
}
function MailDialogs() {
  return (
    <>
      <MailDragPill />
      <DeleteFolderDialog />
      <CreateFolderDialog />
    </>
  );
}
const mailboxDragIcons = {
  inbox: Inbox,
  archive: Archive,
  trash: Trash,
  spam: ShieldAlert,
  folder: FolderInput,
};
function MailDragPill() {
  const e = useMailDrag();
  return (
    <div
      ref={dragGhostRef}
      aria-hidden="true"
      className="mail-drag-pill"
      style={
        e
          ? undefined
          : {
              display: "none",
            }
      }
    >
      {e && <MailDragPillContent view={e} />}
    </div>
  );
}
function MailDragPillContent({ view }) {
  const { answer, count, top } = view,
    s = answer ? (answer.ok ? "yes" : "no") : undefined,
    L = answer ? (answer.ok ? (mailboxDragIcons[answer.place.mailbox] ?? FolderInput) : Ban) : ArrowLeft;
  return (
    <div data-over={s} className="mail-drag-lift">
      <div className="relative w-[248px]">
        {count > 2 && <div className="mail-drag-behind mail-drag-behind-2" />}
        {count > 1 && <div className="mail-drag-behind mail-drag-behind-1" />}
        <div className="mail-drag-card relative flex items-center gap-2.5 rounded-2xl border border-border bg-popover py-2.5 pr-3 pl-2.5">
          {<ThreadAvatar thread={top} activeMailbox="inbox" />}
          <div className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="truncate text-[12.5px] leading-[17px] font-semibold text-foreground">
              {top.senderName}
            </span>
            <span className="truncate text-[11.5px] leading-4 text-muted-foreground">{top.subject}</span>
          </div>
          {count > 1 && (
            <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] leading-none font-bold text-primary-foreground tabular-nums ring-2 ring-popover">
              {count > 99 ? "99+" : count}
            </span>
          )}
        </div>
      </div>
      <span className="mail-drag-where mt-2 ml-2.5 inline-flex h-6 max-w-[236px] items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-semibold">
        {<L aria-hidden="true" className="size-3.5 shrink-0" />}
        <span className="truncate">
          {answer ? answer.label : count > 1 ? `Drop ${formatNumber(count)} on a folder` : "Drop on a folder"}
        </span>
      </span>
    </div>
  );
}
function getDeleteFolderDescription(e, t, o) {
  const r = t ? `Its ${formatConversationCount(t)}` : null;
  if (getRemoveFromInboxMailbox(e) === "archive")
    return `Gmail removes its label${o === 0 ? "" : o === 1 ? " and the label in it" : ` and the ${o} labels in it`}.${r ? ` ${r} stay in Archive.` : ""}`;
  const s = o === 0 ? "" : o === 1 ? "The folder in it goes too. " : `The ${o} folders in it go too. `,
    l = e === "outlook" ? "In Outlook, it goes to Deleted Items." : "It’s deleted on the mail server too.";
  return `${r ? `${r} go to Trash. ` : ""}${s}${l}`;
}
function DeleteFolderDialog() {
  const folderToDelete = useAppStore((b) => b.folderToDelete),
    askToDeleteFolder = useAppStore((b) => b.askToDeleteFolder),
    deleteFolder = useAppStore((b) => b.deleteFolder),
    [r, s] = React.useState(folderToDelete);
  folderToDelete && folderToDelete !== r && s(folderToDelete);
  const folders = useAppStore((b) => b.folders),
    c = folders.find((b) => b.id === r),
    f = useAppStore((b) => b.accounts.find((w) => w.id === c?.accountId)?.provider),
    h = React.useMemo(() => (c ? getFolderDescendantIds(folders, c.id) : new Set()), [folders, c]),
    p = useAppStore((b) =>
      folderToDelete === null
        ? null
        : b.threads.filter((w) => w.mailbox === "folder" && w.folderId && h.has(w.folderId)).length,
    ),
    [y, v] = React.useState(0);
  return (
    p !== null && p !== y && v(p),
    (
      <DialogRoot open={folderToDelete !== null} onOpenChange={(b) => !b && askToDeleteFolder(null)}>
        {
          <AppDialogContent hideClose={true} className="max-w-sm rounded-[24px] p-5">
            <DialogHeader>
              <DialogTitle className="text-[16px] text-pretty">Delete “{c?.name}”?</DialogTitle>
              <DialogDescription className="text-[13px] text-pretty">
                {f && getDeleteFolderDescription(f, y, h.size - 1)}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => askToDeleteFolder(null)}
                className="pressable h-8 rounded-full px-3.5 text-xs font-semibold text-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Cancel
              </button>
              <button
                type="button"
                autoFocus={true}
                onClick={() => c && void deleteFolder(c.id)}
                className="pressable h-8 rounded-full bg-destructive px-3.5 text-xs font-semibold text-destructive-foreground hover:bg-destructive/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover"
              >
                Delete Folder
              </button>
            </div>
          </AppDialogContent>
        }
      </DialogRoot>
    )
  );
}
function getFolderProviderNote(e) {
  return e.authMode === "demo"
    ? "A sample account keeps it here only."
    : e.provider === "outlook"
      ? "Outlook gets it too."
      : e.provider === "gmail"
        ? "Gmail gets it as a label."
        : "Your mail server gets it too.";
}
function CreateFolderDialog() {
  const folderDialog = useAppStore((o) => o.folderDialog),
    closeFolderDialog = useAppStore((o) => o.closeFolderDialog);
  return (
    <DialogRoot open={folderDialog !== null} onOpenChange={(o) => !o && closeFolderDialog()}>
      {
        <AppDialogContent className="max-w-sm rounded-[24px] p-5">
          {folderDialog && (
            <CreateFolderForm
              key={`${folderDialog.accountId}:${folderDialog.parentId}`}
              accountId={folderDialog.accountId}
              parentId={folderDialog.parentId}
              moveThreadIds={folderDialog.moveThreadIds}
            />
          )}
        </AppDialogContent>
      }
    </DialogRoot>
  );
}
function CreateFolderForm({ accountId, parentId, moveThreadIds }) {
  const r = React.useId(),
    folders = useAppStore((R) => R.folders),
    l = useAppStore((R) => R.accounts.find((z) => z.id === accountId)),
    createFolder = useAppStore((R) => R.createFolder),
    moveThreadsTo = useAppStore((R) => R.moveThreadsTo),
    closeFolderDialog = useAppStore((R) => R.closeFolderDialog),
    [p, y] = React.useState(""),
    [v, b] = React.useState(false),
    [w, S] = React.useState(null),
    C = folders.filter((R) => R.accountId === accountId && R.parentId === parentId),
    E = l ? getFolderPathSeparator(l.provider) : null,
    A = p.trim() ? validateFolderName(p, C, undefined, E) : null,
    j = parentId ? getFolderPath(folders, parentId).map((R) => R.name) : [],
    M = A ?? w,
    _ = async () => {
      if (v || !p.trim() || A) return;
      b(true);
      const R = await createFolder(accountId, parentId, p);
      if ((b(false), !R.ok)) {
        S(R.error);
        return;
      }
      (closeFolderDialog(),
        moveThreadIds.length &&
          moveThreadsTo([...moveThreadIds], {
            mailbox: "folder",
            folderId: R.folder.id,
          }));
    };
  return (
    <form
      onSubmit={(R) => {
        (R.preventDefault(), _());
      }}
    >
      <DialogHeader>
        <span
          aria-hidden="true"
          className="mb-2 flex size-10 items-center justify-center rounded-[13px] bg-accent text-primary"
        >
          {<FolderPlus className="size-[18px]" />}
        </span>
        <DialogTitle className="text-[16px]">
          {moveThreadIds.length ? "Move to a New Folder" : "New Folder"}
        </DialogTitle>
        <DialogDescription className="text-[13px] text-pretty">
          {"In"}{" "}
          <span translate="no" className="font-semibold text-foreground">
            {l?.email}
          </span>
          {j.length > 0 && ` › ${j.join(" › ")}`}
          {". "}
          {l && getFolderProviderNote(l)}
        </DialogDescription>
      </DialogHeader>
      <label htmlFor={r} className="sr-only">
        Folder name
      </label>
      <input
        id={r}
        autoFocus={true}
        value={p}
        maxLength={MAX_FOLDER_NAME_LENGTH}
        disabled={v}
        aria-invalid={M ? true : undefined}
        aria-describedby={M ? `${r}-problem` : undefined}
        onChange={(R) => {
          (y(R.target.value), S(null));
        }}
        placeholder="Folder name"
        className="field mt-4 h-9 w-full rounded-xl bg-card px-3 text-[13px]"
      />
      <p id={`${r}-problem`} role="alert" className="mt-1.5 min-h-4 text-[11.5px] text-destructive">
        {M}
      </p>
      <div className="mt-2 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={closeFolderDialog}
          className="pressable h-8 rounded-full px-3.5 text-xs font-semibold text-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={v || !p.trim() || !!A}
          className="pressable inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 cursor-pointer disabled:cursor-default disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover"
        >
          {v && <Spinner size={14} tone="current" />}
          {moveThreadIds.length ? "Create and Move" : "Create"}
        </button>
      </div>
    </form>
  );
}
function hasTextBesidesLink(e) {
  if (!e) return false;
  const t = splitTextIntoLinks(e);
  return !(t.length === 1 && t[0].href);
}
function MenuItemLabel({ icon, label, hint }) {
  return (
    <>
      <span className="flex min-w-0 items-center gap-2">
        {icon}
        <span>{label}</span>
      </span>
      {hint ? <span className="text-[11px] font-normal text-muted-foreground">{hint}</span> : null}
    </>
  );
}
function LinkContextMenu() {
  const e = linkConfirmStore((h) => h.request),
    showUndoBanner = useAppStore((h) => h.showUndoBanner),
    [o, r] = React.useState(null);
  e && e !== o && r(e);
  const s = o?.link ? parseSafeUrl(o.link.href) : null,
    l = s?.protocol === "mailto:" ? parseMailtoUrl(s).to : "",
    c = o?.link?.text ?? "",
    f = async (h, p) => {
      try {
        (await navigator.clipboard.writeText(h), showUndoBanner(p));
      } catch {
        showUndoBanner("Couldn’t copy to clipboard");
      }
    };
  return (
    <AppDropdownMenu
      open={e !== null}
      onOpenChange={(h) => {
        h || clearLinkConfirmRequest();
      }}
    >
      {
        <AppDropdownMenuTrigger asChild={true}>
          <span
            aria-hidden="true"
            tabIndex={-1}
            style={{
              left: o?.x ?? 0,
              top: o?.y ?? 0,
            }}
            className="pointer-events-none fixed size-0"
          />
        </AppDropdownMenuTrigger>
      }
      <AppDropdownMenuContent
        align="start"
        sideOffset={4}
        collisionPadding={8}
        aria-label={l ? "Email address" : s ? "Link" : "Selected text"}
        className="w-72"
        onCloseAutoFocus={(h) => {
          (h.preventDefault(), o?.returnFocus?.focus());
        }}
      >
        {s ? (
          <>
            {
              <AppDropdownMenuLabel className="flex items-start gap-2.5 pb-2">
                <span
                  aria-hidden="true"
                  style={{
                    "--tone": l ? "var(--accent-pink)" : "var(--primary)",
                  }}
                  className="soft-tone mt-px flex size-7 shrink-0 items-center justify-center rounded-lg"
                >
                  {l ? <Mail className="size-3.5" /> : <Globe className="size-3.5" />}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span translate="no" className="truncate text-xs font-semibold text-foreground">
                    {l || s.hostname.replace(/^www\./, "")}
                  </span>
                  <span translate="no" className="line-clamp-2 font-normal [overflow-wrap:anywhere]">
                    {l ? "Email address" : getLinkDisplayText(s)}
                  </span>
                </span>
              </AppDropdownMenuLabel>
            }
            <AppDropdownMenuSeparator />
            {l ? (
              <>
                {
                  <AppDropdownMenuItem onSelect={() => openMessageLink(s, o?.accountId)}>
                    <MenuItemLabel icon={<Edit3 aria-hidden="true" className="size-3.5" />} label="Write Email" />
                  </AppDropdownMenuItem>
                }
                {
                  <AppDropdownMenuItem
                    onSelect={() => {
                      f(l, "Copied the email address");
                    }}
                  >
                    <MenuItemLabel
                      icon={<AtSign aria-hidden="true" className="size-3.5" />}
                      label="Copy Email Address"
                    />
                  </AppDropdownMenuItem>
                }
              </>
            ) : (
              <>
                {
                  <AppDropdownMenuItem onSelect={() => openMessageLink(s, o?.accountId)}>
                    <MenuItemLabel icon={<ExternalLink aria-hidden="true" className="size-3.5" />} label="Open Link" />
                  </AppDropdownMenuItem>
                }
                {
                  <AppDropdownMenuItem
                    onSelect={() => {
                      f(s.href, "Copied the link");
                    }}
                  >
                    <MenuItemLabel icon={<Link2 aria-hidden="true" className="size-3.5" />} label="Copy Link" />
                  </AppDropdownMenuItem>
                }
              </>
            )}
            {hasTextBesidesLink(c) ? (
              <AppDropdownMenuItem
                onSelect={() => {
                  f(c, "Copied the link’s text");
                }}
              >
                <MenuItemLabel icon={<TextQuote aria-hidden="true" className="size-3.5" />} label="Copy Link Text" />
              </AppDropdownMenuItem>
            ) : null}
          </>
        ) : null}
        {o?.selection ? (
          <>
            {s ? <AppDropdownMenuSeparator /> : null}
            {
              <AppDropdownMenuItem
                onSelect={() => {
                  f(o.selection, "Copied the selected text");
                }}
              >
                <MenuItemLabel
                  icon={<Copy aria-hidden="true" className="size-3.5" />}
                  label="Copy"
                  hint={formatShortcutForPlatform("Ctrl+C")}
                />
              </AppDropdownMenuItem>
            }
          </>
        ) : null}
      </AppDropdownMenuContent>
    </AppDropdownMenu>
  );
}
function UndoBannerToast({ banner, sending = false, onDismiss }) {
  const r = useReducedMotion() ? "none" : "translateY(14px) scale(0.96)",
    s = React.useRef(null);
  return (
    <m.div
      initial={{
        opacity: 0,
        transform: r,
      }}
      animate={{
        opacity: 1,
        transform: "translateY(0px) scale(1)",
      }}
      exit={{
        opacity: 0,
        transform: r,
      }}
      transition={popupSpringTransition}
      className="pointer-events-auto inline-flex h-9 max-w-[min(480px,calc(100vw-8rem))] items-center gap-2.5 rounded-full border border-border bg-popover pr-1.5 pl-2 text-xs text-popover-foreground spark-floating-shadow"
    >
      <span
        aria-hidden="true"
        className={cn2(
          "cc-check-pop flex size-5 shrink-0 items-center justify-center rounded-full",
          sending ? "bg-accent text-primary" : "bg-success-soft text-success-soft-foreground",
        )}
      >
        {sending ? (
          <Send className="cc-float size-3" strokeWidth={2.5} />
        ) : (
          <Check className="size-3" strokeWidth={3} />
        )}
      </span>
      <span title={banner.message} className="truncate font-semibold">
        {banner.message}
      </span>
      {banner.onUndo ? (
        <button
          type="button"
          onClick={() => {
            s.current !== banner && ((s.current = banner), banner.onUndo?.(), onDismiss());
          }}
          className="pressable h-6 shrink-0 rounded-full px-2.5 font-bold text-primary hover:bg-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {banner.actionLabel ?? "Undo"}
        </button>
      ) : (
        <span aria-hidden="true" className="w-1 shrink-0" />
      )}
    </m.div>
  );
}
function UndoBannerHost() {
  const undoBanner = useAppStore((y) => y.undoBanner),
    undoSendBanner = useAppStore((y) => y.undoSendBanner),
    dismissUndoBanner = useAppStore((y) => y.dismissUndoBanner),
    dismissUndoSendBanner = useAppStore((y) => y.dismissUndoSendBanner),
    s = useAppStore(isComposeVisible),
    sidebarExpanded = useAppStore((y) => y.sidebarExpanded),
    sidebarWidth = useAppStore((y) => y.sidebarWidth),
    aiAssistantOpen = useAppStore((y) => y.aiAssistantOpen),
    setAiAssistantOpen = useAppStore((y) => y.setAiAssistantOpen),
    p = useAppStore((y) => y.surface === "jobs");
  return (
    <>
      <div
        data-undo-banner={true}
        aria-live="polite"
        data-expanded={sidebarExpanded ? "" : undefined}
        style={{
          "--sidebar-width": `${sidebarWidth}px`,
        }}
        className="sidebar-follow pointer-events-none fixed bottom-3.5 left-[68px] z-[70] flex flex-col items-start gap-1.5"
      >
        <AnimatePresence initial={false}>
          {undoSendBanner && (
            <UndoBannerToast key={"send"} banner={undoSendBanner} sending={true} onDismiss={dismissUndoSendBanner} />
          )}
          {undoBanner && <UndoBannerToast key={"undo"} banner={undoBanner} onDismiss={dismissUndoBanner} />}
        </AnimatePresence>
      </div>
      {!s && !p && (
        <>
          {!aiAssistantOpen && (
            <button
              type="button"
              aria-label="Ask me anything…"
              onClick={() => setAiAssistantOpen(true)}
              className="ai-launcher mascot-cheer pressable fixed right-5 bottom-3.5 z-20 flex h-9 min-w-9 items-center rounded-full border border-border bg-popover p-[5px] text-left text-xs font-medium text-muted-foreground hover:border-ai/40 hover:text-foreground spark-floating-shadow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Mascot size={24} className="shrink-0" />
              <span aria-hidden="true" className="ai-launcher-words">
                <span>
                  <span>Ask me anything…</span>
                </span>
              </span>
            </button>
          )}
          <MountOnFirstOpen open={aiAssistantOpen}>
            {<LazyComponentHost what={aiAssistantPanelLoader} />}
          </MountOnFirstOpen>
        </>
      )}
    </>
  );
}
function formatBadgeCount2(e) {
  return e > 99 ? "99+" : String(e);
}
function getBadgeIconSize() {
  return Math.max(16, Math.round(16 * window.devicePixelRatio));
}
const BADGE_FONT_FAMILY = '"Nunito Variable", "Segoe UI", sans-serif';
async function renderBadgeIconDataUrl(e, t = getBadgeIconSize()) {
  await document.fonts.load(`800 ${t}px ${BADGE_FONT_FAMILY}`).catch(() => {});
  const o = document.createElement("canvas");
  ((o.width = t), (o.height = t));
  const r = o.getContext("2d");
  if (!r) return "";
  const s = t / 2,
    l = (y) => {
      (r.beginPath(), r.arc(s, s, y, 0, Math.PI * 2), r.fill());
    };
  ((r.fillStyle = "#221D3A"), l(s));
  const c = s - Math.max(1.25, t / 13),
    f = r.createLinearGradient(0, s - c, 0, s + c);
  (f.addColorStop(0, "#FFD3EA"),
    f.addColorStop(1, "#FF9ACD"),
    (r.fillStyle = f),
    l(c),
    (r.fillStyle = "rgb(255 255 255 / 0.55)"),
    r.beginPath(),
    r.ellipse(s - c * 0.42, s - c * 0.52, c * 0.3, c * 0.15, -0.6, 0, Math.PI * 2),
    r.fill());
  const h = formatBadgeCount2(e),
    p = t * (h.length === 1 ? 0.6 : h.length === 2 ? 0.48 : 0.36);
  return (
    (r.font = `800 ${p}px ${BADGE_FONT_FAMILY}`),
    (r.fillStyle = "#5C0F3A"),
    (r.textAlign = "center"),
    (r.textBaseline = "middle"),
    r.fillText(h, s, s + p * 0.07),
    o.toDataURL("image/png")
  );
}
function useAppIconBadgeSync() {
  const e = useAppStore((r) => sumUnreadCounts(r.accounts)),
    o = useAppStore((r) => r.settings.appIconBadge !== false) ? e : 0;
  React.useEffect(() => {
    const r = centralControlApi.setAppBadge;
    if (!r) return;
    let s = false;
    return (
      (async () => {
        const l = o > 0 && centralControlApi.platform === "win32" ? await renderBadgeIconDataUrl(o) : "";
        s ||
          (await r({
            count: o,
            ...(l
              ? {
                  image: l,
                }
              : {}),
          }));
      })().catch(() => {}),
      () => {
        s = true;
      }
    );
  }, [o]);
}
const closeGuards = new Set();
function registerCloseGuard(e) {
  return (
    closeGuards.add(e),
    () => {
      closeGuards.delete(e);
    }
  );
}
async function runCloseGuards() {
  return (await Promise.all([...closeGuards].map((t) => t().catch(() => true)))).every(Boolean);
}
function dismissBootSplash() {
  const e = document.getElementById("boot-splash");
  if (!e || e.hasAttribute("data-leaving")) return;
  e.setAttribute("data-leaving", "");
  const t = () => e.remove();
  (e.addEventListener("transitionend", t, {
    once: true,
  }),
    window.setTimeout(t, 700));
}
const screenLoadingFallback = <div className="spark-canvas-surface flex-1" />,
  loadMotionFeatures = () => import("./chunks/motion-features.jsx").then((e) => e.default),
  availableSurfaces = ["home", "mail", "calendar", "agents", "browser", "jobs"].filter((e) => isSurfaceAvailable(e)),
  navigationCommands = getLiteShortcutIds().filter((e) => {
    const { section } = getShortcutDefinition(e);
    return section === "go" || section === "app";
  }),
  EXPLORE_SAMPLES_STORAGE_KEY = "cc-explore-samples:v1";
function hasExploredSamples() {
  try {
    return localStorage.getItem(EXPLORE_SAMPLES_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}
const surfaceScreens = {
  home: {
    label: "Home",
    screen: homeScreenLoader,
  },
  calendar: {
    label: "Calendar",
    screen: calendarScreenLoader,
  },
  agents: {
    label: "Agents workspace",
    screen: agentsWorkspaceLoader,
  },
  browser: {
    label: "Browser",
    screen: browserScreenLoader,
  },
  jobs: {
    label: "Job Application",
    screen: jobsScreenLoader,
  },
};
function MessageReaderPane() {
  const selectedThreadId = useAppStore((t) => t.selectedThreadId);
  return (
    <ErrorBoundary label="Message reader" resetKey={selectedThreadId}>
      <ThreadReadingPane />
    </ErrorBoundary>
  );
}
function MailSplitView() {
  return (
    <div className="min-w-0 flex-1 overflow-hidden">
      <Group orientation="horizontal" className="h-full w-full">
        <Panel id="spark-mail-list" defaultSize={320} minSize={200} maxSize="42%">
          <ErrorBoundary label="Mail list">
            <ThreadListPanel />
          </ErrorBoundary>
        </Panel>
        {
          <Separator className="w-px bg-border transition-colors hover:bg-primary/50 data-[separator=active]:bg-primary" />
        }
        <Panel id="spark-thread-reader" minSize={280}>
          {<MessageReaderPane />}
        </Panel>
      </Group>
    </div>
  );
}
const sidebarPane = <ErrorBoundary label="Sidebar">{<PrimarySidebar />}</ErrorBoundary>,
  surfacePanes = Object.fromEntries(
    availableSurfaces.map((e) => [
      e,
      e === "mail" ? (
        <MailSplitView />
      ) : (
        <ErrorBoundary label={surfaceScreens[e].label}>
          {<LazyComponentHost what={surfaceScreens[e].screen} fallback={screenLoadingFallback} />}
        </ErrorBoundary>
      ),
    ]),
  );
function ComposerHost() {
  const e = useAppStore(isComposeVisible);
  return <MountOnFirstOpen open={e}>{<LazyComponentHost what={composerDockLoader} />}</MountOnFirstOpen>;
}
const appOverlays = (
    <>
      <ErrorBoundary label="+ai and banners" overlay={true}>
        {<UndoBannerHost />}
      </ErrorBoundary>
      <ErrorBoundary label="Alerts" overlay={true}>
        <EventAlertStack />
      </ErrorBoundary>
      <ErrorBoundary label="Composer" overlay={true}>
        {<ComposerHost />}
      </ErrorBoundary>
      <ErrorBoundary label="Link menu" overlay={true}>
        {<LinkContextMenu />}
      </ErrorBoundary>
    </>
  ),
  dialogOverlays = (
    <>
      <ErrorBoundary label="Close question" overlay={true}>
        <CloseAppDialog />
      </ErrorBoundary>
      <ErrorBoundary label="AI sorting question" overlay={true}>
        <AiSortRangeDialog />
      </ErrorBoundary>
      <ErrorBoundary label="Folders" overlay={true}>
        {<MailDialogs />}
      </ErrorBoundary>
    </>
  );
function AppRoot() {
  const hydrated = useAppStore((B) => B.hydrated),
    t = useAppStore((B) => B.accounts.some(isMailCapableAccount)),
    o = useAppStore((B) => B.accounts.some((de) => !isMailCapableAccount(de))),
    [s] = React.useState(hasExploredSamples),
    bootstrap = useAppStore((B) => B.bootstrap),
    refreshProfileWeather = useAppStore((B) => B.refreshProfileWeather),
    applyThreadsChanged = useAppStore((B) => B.applyThreadsChanged),
    applyAiProgress = useAppStore((B) => B.applyAiProgress),
    applySyncProgress = useAppStore((B) => B.applySyncProgress),
    loadSyncProgress = useAppStore((B) => B.loadSyncProgress),
    surface = useAppStore((B) => B.surface),
    setSurface = useAppStore((B) => B.setSurface),
    [b, w] = React.useState(() => new Set([surface]));
  b.has(surface) || w(new Set([...b, surface]));
  const showBrowserSite = useAppStore((B) => B.showBrowserSite),
    showUndoBanner = useAppStore((B) => B.showUndoBanner),
    setActiveAccount = useAppStore((B) => B.setActiveAccount),
    setActiveMailbox = useAppStore((B) => B.setActiveMailbox),
    commandOpen = useAppStore((B) => B.commandOpen),
    setCommandOpen = useAppStore((B) => B.setCommandOpen),
    toggleSidebarExpanded = useAppStore((B) => B.toggleSidebarExpanded),
    openCompose = useAppStore((B) => B.openCompose),
    openSettings = useAppStore((B) => B.openSettings),
    selectThread = useAppStore((B) => B.selectThread),
    inspectEvent = useAppStore((B) => B.inspectEvent),
    settingsOpen = useAppStore((B) => B.settingsOpen),
    [se, Z] = React.useState(null),
    H = React.useCallback(() => {
      (Z(null), bootstrap().catch((B) => Z(getIpcErrorMessage(B, "Try again in a moment."))));
    }, [bootstrap]);
  (React.useEffect(() => H(), [H]),
    React.useEffect(() => {
      (hydrated || se) && dismissBootSplash();
    }, [hydrated, se]));
  const theme = useAppStore((B) => B.theme);
  React.useEffect(() => {
    centralControlApi.setWindowTheme?.(theme);
  }, [theme]);
  const textScale = useAppStore((B) => B.settings.textScale);
  (React.useEffect(() => {
    if (centralControlApi.setWindowTheme) return;
    const B = document.documentElement;
    return (
      (B.style.zoom = textScale === DEFAULT_TEXT_SCALE_PERCENT ? "" : String(getTextScaleFactor(textScale))),
      () => {
        B.style.zoom = "";
      }
    );
  }, [textScale]),
    useAppIconBadgeSync());
  const ce = React.useRef(null),
    Y = React.useRef(surface);
  (React.useLayoutEffect(() => {
    const B = Y.current;
    ((Y.current = surface),
      animateSlideIn(ce.current, availableSurfaces.indexOf(surface) - availableSurfaces.indexOf(B)));
  }, [surface]),
    React.useEffect(() => {
      const B = window.setInterval(() => {
        refreshProfileWeather();
      }, WEATHER_REFRESH_INTERVAL_MS);
      return () => window.clearInterval(B);
    }, [refreshProfileWeather]),
    React.useEffect(() => (hydrated ? preloadChunksWhenIdle() : undefined), [hydrated]),
    React.useEffect(() => centralControlApi.onThreadsChanged?.(applyThreadsChanged), [applyThreadsChanged]),
    React.useEffect(() => centralControlApi.onAiProgress?.(applyAiProgress), [applyAiProgress]),
    React.useEffect(() => centralControlApi.onSyncProgress?.(applySyncProgress), [applySyncProgress]),
    React.useEffect(() => {
      loadSyncProgress().catch(() => {});
    }, [loadSyncProgress]));
  const setJobDetailsRun = useAppStore((B) => B.setJobDetailsRun),
    jobDetailsMoved = useAppStore((B) => B.jobDetailsMoved);
  React.useEffect(() => {}, [setJobDetailsRun, jobDetailsMoved]);
  const setResumeRun = useAppStore((B) => B.setResumeRun),
    resumeMoved = useAppStore((B) => B.resumeMoved);
  React.useEffect(() => {}, [setResumeRun, resumeMoved]);
  const setAtsRun = useAppStore((B) => B.setAtsRun),
    atsMoved = useAppStore((B) => B.atsMoved);
  React.useEffect(() => {}, [setAtsRun, atsMoved]);
  const Ge = useAppStore((B) =>
      B.profiles.map((de) => de.id).join(`
`),
    ),
    loadApplicantDocs = useAppStore((B) => B.loadApplicantDocs);
  React.useEffect(() => {}, [hydrated, Ge, loadApplicantDocs]);
  const jobsSaved = useAppStore((B) => B.jobsSaved);
  (React.useEffect(() => {}, [jobsSaved]),
    React.useEffect(() => {}, [showUndoBanner]),
    React.useEffect(() => {
      const B = registerCloseGuard(confirmComposeClose),
        de = centralControlApi.onBeforeClose?.(runCloseGuards);
      return () => {
        (B(), de?.());
      };
    }, []));
  const setAppUpdate = useAppStore((B) => B.setAppUpdate);
  (React.useEffect(() => {
    let B = true;
    const de = centralControlApi.onAppUpdate?.(setAppUpdate);
    return (
      centralControlApi
        .getAppUpdate?.()
        .then((ge) => {
          !B ||
            !ge ||
            (setAppUpdate(ge),
            ge.updatedFrom &&
              showUndoBanner(`${getAppBranding(true).name} is updated to ${ge.current}`, undefined, 8e3));
        })
        .catch(() => {}),
      () => {
        ((B = false), de?.());
      }
    );
  }, [setAppUpdate, showUndoBanner]),
    React.useEffect(
      () =>
        centralControlApi.onNotificationClicked?.((B) => {
          B.surface === "agent-approvals"
            ? agentRequestsDialog.setState({ dismissed: [] })
            : B.eventId
              ? (setSurface("calendar"), inspectEvent(B.eventId))
              : B.threadId
                ? (setSurface("mail"), selectThread(B.threadId))
                : B.surface && setSurface(B.surface);
        }),
      [inspectEvent, selectThread, setSurface],
    ),
    React.useEffect(
      () =>
        centralControlApi.onBrowserMailto?.((B) => {
          openCompose({
            to: B,
          });
        }),
      [openCompose],
    ),
    React.useEffect(
      () =>
        centralControlApi.onPostingViewed?.((B) => {
          showUndoBanner("Marked as viewed", () => {
            centralControlApi.unviewPosting?.(B);
          });
        }),
      [showUndoBanner],
    ),
    React.useEffect(
      () =>
        centralControlApi.onBrowserDownload?.(({ filename, state }) => {
          showUndoBanner(state === "completed" ? `Saved ${filename} to Downloads` : `${filename} didn’t download`);
        }),
      [showUndoBanner],
    ),
    React.useEffect(() => centralControlApi.onOpenBrowserSite?.(showBrowserSite), [showBrowserSite]));
  const [agentRequests, setAgentRequests] = React.useState(null);
  (React.useEffect(() => {
    let live = true;
    centralControlApi
      .agentRequests?.()
      .then((r) => live && setAgentRequests(r))
      .catch(() => {});
    const stop = centralControlApi.onAgentRequests?.(setAgentRequests);
    return () => {
      ((live = false), stop?.());
    };
  }, []),
    React.useEffect(
      () =>
        centralControlApi.onAgentActivity?.((activity) => {
          const undo = activity.undoToken
              ? () =>
                  centralControlApi
                    .agentUndo(activity.undoToken)
                    .catch((err) => showUndoBanner(getIpcErrorMessage(err, "Couldn’t undo that")))
              : undefined,
            text = `${activity.clientName}: ${activity.message}`;
          activity.send && undo ? useAppStore.getState().showUndoSendBanner(undo) : showUndoBanner(text, undo);
        }),
      [showUndoBanner],
    ));
  const agentRequestsWaiting = Boolean(agentRequests && (agentRequests.approvals.length || agentRequests.consents.length));
  const te = (B) => {
      switch (B) {
        case "commandMenu":
          return setCommandOpen(!commandOpen);
        case "settings":
          return openSettings("accounts");
        case "sidebar":
          return toggleSidebarExpanded();
        case "zoomIn":
        case "zoomOut": {
          const de = useAppStore.getState().settings.textScale,
            ge = stepTextScalePercent(de, B === "zoomIn" ? 1 : -1);
          ge !== de &&
            reportSettingSaveError(
              useAppStore.getState().saveAppSettings({
                textScale: ge,
              }),
            );
          return;
        }
        case "zoomReset": {
          useAppStore.getState().settings.textScale !== DEFAULT_TEXT_SCALE_PERCENT &&
            reportSettingSaveError(
              useAppStore.getState().saveAppSettings({
                textScale: DEFAULT_TEXT_SCALE_PERCENT,
              }),
            );
          return;
        }
        case "compose":
          return openCompose();
        case "goHome":
          return setSurface("home");
        case "goInbox":
          return setActiveAccount("all");
        case "goMail":
          return setSurface("mail");
        case "goCalendar":
          return setSurface("calendar");
        case "goAgents":
          return setSurface("agents");
        case "goBrowser":
          return setSurface("browser");
        case "goJobs":
          return setSurface("jobs");
        case "goPins":
          return setActiveMailbox("pins", false);
        case "goDrafts":
          return setActiveMailbox("drafts", false);
        case "goSent":
          return setActiveMailbox("sent", false);
        case "goTrash":
          return setActiveMailbox("trash", false);
        case "goSpam":
          return setActiveMailbox("spam", false);
      }
    },
    Ce = React.useEffectEvent((B) => {
      const de = getKeyComboFromEvent(B),
        ge = de && !B.defaultPrevented ? navigationCommands.find((we) => isShortcutPressed(de, we)) : undefined;
      if (ge && (hasCtrlOrAltModifier(de) || !(shouldIgnoreHotkeyEvent(B) || settingsOpen || commandOpen))) {
        (B.preventDefault(), te(ge));
        return;
      }
      shouldIgnoreHotkeyEvent(B) ||
        B.ctrlKey ||
        B.metaKey ||
        B.altKey ||
        settingsOpen ||
        commandOpen ||
        (B.key === "Escape" &&
          !useAppStore.getState().compose.open &&
          useAppStore.getState().surface === "mail" &&
          !B.defaultPrevented &&
          !useAppStore.getState().selectingThreads &&
          selectThread(null));
    });
  if (
    (React.useEffect(
      () => (window.addEventListener("keydown", Ce), () => window.removeEventListener("keydown", Ce)),
      [],
    ),
    hydrated && !t && !(s && o))
  ) {
    return (
      <LazyMotion features={loadMotionFeatures} strict={true}>
        <MotionConfig reducedMotion="user">
          {
            <AppTooltipProvider>
              <div className="flex h-screen w-screen overflow-clip bg-background text-foreground">
                {<WelcomeView />}
              </div>
              <CloseAppDialog />
            </AppTooltipProvider>
          }
        </MotionConfig>
      </LazyMotion>
    );
  }
  return (
    <LazyMotion features={loadMotionFeatures} strict={true}>
      <MotionConfig reducedMotion="user">
        {
          <AppTooltipProvider>
            <a
              href="#main-workspace"
              className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-16 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-primary-foreground"
            >
              Skip to main content
            </a>
            <div className="flex h-screen w-screen overflow-clip bg-background text-foreground">
              {surface !== "home" && sidebarPane}
              <div ref={ce} id="main-workspace" tabIndex={-1} className="flex min-w-0 flex-1 focus:outline-none">
                {hydrated ? (
                  availableSurfaces.map((B) =>
                    b.has(B) ? (
                      <React.Activity key={B} mode={surface === B ? "visible" : "hidden"}>
                        {surfacePanes[B]}
                      </React.Activity>
                    ) : null,
                  )
                ) : (
                  <div className="spark-canvas-surface flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center text-xs text-muted-foreground">
                    {se ? (
                      <>
                        <Mascot size={60} className="mb-2" />
                        <p className="text-sm font-bold text-foreground">Your mailboxes couldn’t be loaded.</p>
                        <p className="max-w-sm">{se}</p>
                        <button
                          type="button"
                          onClick={H}
                          className="cc-puffy pressable mt-2 rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                        >
                          Try Again
                        </button>
                      </>
                    ) : (
                      <>
                        <Spinner size={24} />
                        <span>Loading mailboxes…</span>
                      </>
                    )}
                  </div>
                )}
              </div>
              {appOverlays}
              <ErrorBoundary label="Settings" overlay={true}>
                <MountOnFirstOpen open={settingsOpen}>
                  {<LazyComponentHost what={settingsModalLoader} />}
                </MountOnFirstOpen>
              </ErrorBoundary>
              <ErrorBoundary label="Command palette" overlay={true}>
                <MountOnFirstOpen open={commandOpen}>
                  {<LazyComponentHost what={commandPaletteLoader} />}
                </MountOnFirstOpen>
              </ErrorBoundary>
              {dialogOverlays}
              {agentRequestsWaiting ? (
                <ErrorBoundary label="AI agent requests" overlay={true}>
                  <LazyComponentHost what={agentRequestsLoader} props={{ requests: agentRequests }} />
                </ErrorBoundary>
              ) : null}
            </div>
          </AppTooltipProvider>
        }
      </MotionConfig>
    </LazyMotion>
  );
}
document.documentElement.dataset.platform = IS_MAC ? "darwin" : "win32";
const syncWindowAwayState = () => document.documentElement.toggleAttribute("data-away", !document.hasFocus());
window.addEventListener("focus", syncWindowAwayState);
window.addEventListener("blur", syncWindowAwayState);
syncWindowAwayState();
installLongTaskLogger(() => surfaceLabels[useAppStore.getState().surface]);
window.addEventListener("unhandledrejection", (e) => {
  (console.error("[window] unhandled:", e.reason instanceof Error ? e.reason.message : e.reason),
    useAppStore.getState().showUndoBanner(getIpcErrorMessage(e.reason, "Something didn’t work. Try again.")));
});
ReactDOMClient.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppRoot />
  </React.StrictMode>,
);
export {
  GoogleLogo,
  MicrosoftLogo,
  agentRequestsDialog,
  formatFileSize,
  formatRelativeTime,
  describeSyncPhase,
  SyncPhaseIcon,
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
  groupAccountsByProfile,
  getTimeZoneCityName,
  getTimeZoneAbbreviation,
  getLocalTimeZone,
  DialogTitle,
  DialogDescription,
  DialogCloseTrigger,
  getRuleAppearance,
  isIsoUtcTimestamp as a_,
  centralControlApi,
  cn2 as ad,
  formatTime,
  aiProviderLabels as af,
  isSameDay as ah,
  formatWeekdayShort,
  formatMonthDayTime,
  shouldAnimate,
  getCssEasing,
  formatNumber,
  formatDateKey,
  reinterpretLocalDateInTimeZone,
  getMinutesOfDayInTimeZone,
  toZonedLocalDate as aq,
  parseLabeledLines,
  formatCount,
  ActiveIndicator,
  AppTooltip,
  AppTooltipTrigger,
  AppTooltipContent,
  AppPopoverContent,
  buildGoogleMapsUrl,
  formatAddressSummary,
  builtInMailRules,
  summarizeThreads,
  getDaypart,
  toTimeZoneDate as b8,
  applyTimeZoneToDate,
  getAttachmentLimitError,
  getCurrentAiBrief,
  softSpringTransition,
  getPastedFiles,
  isShortcutPressed as bJ,
  getKeyComboFromEvent,
  AttachmentList,
  quickReplyOptions,
  truncateWithEllipsis,
  AppDropdownMenu,
  AppDropdownMenuTrigger,
  AppDropdownMenuContent,
  AppDropdownMenuLabel,
  AppDropdownMenuItem,
  AppDropdownMenuSeparator,
  AppPopover,
  AppPopoverTrigger,
  resolveMainMailAccount,
  HomeSky,
  TitleBarActions,
  AccountsNeedSignInNotice,
  Mascot,
  SleepZzIndicator,
  Sparkle,
  EmptyState,
  SenderLogo,
  formatTimeOrDate,
  formatTimeRangeWithZone,
  hasDraggedFiles,
  getDroppedFiles,
  DialogHeader,
  getCompanyNameFromEmail,
  AppButton,
  ErrorBoundary,
  LazyComponentHost,
  calendarDialogLoader,
  Spinner,
  isComposeVisible as by,
  useShortcutLabel,
  formatUtcOffset,
  handleButtonListKeyDown,
  DatePickerField,
  mergeDateTimeLocal,
  Select,
  SelectTrigger,
  SelectValue,
  AppSelectContent,
  AppSelectGroup,
  AppSelectItem,
  createCachedFindById,
  mailRuleActionLabels,
  CALENDAR_CONFLICT_RULE_ID,
  getHitsThisWeek,
  isYesterday as cI,
  summarizeRuleActions,
  countCustomCalendarColors,
  calendarColorSources,
  normalizeHexColor,
  profileColorPalette,
  isCustomColor as cO,
  describeHexColor,
  resolveAccountColor,
  hasMultipleCalendars,
  resolveSubCalendarColor,
  europeanCountries,
  unitedStatesCountry,
  holidayKindOrder,
  holidayKindPluralLabels,
  MAX_CALENDAR_TIME_ZONES,
  normalizeOtherTimeZone,
  resolveTimeZone,
  formatTimeZonePickerLabel,
  quickReplyPrompts,
  CheckboxMark,
  normalizeVerificationItemKinds,
  PLATFORM_NAME,
  reportSettingSaveError,
  normalizeAccountIdFilter,
  verificationItemKinds,
  verificationHelpIcons,
  getIpcErrorMessage,
  IS_MAC,
  jobRuleIds,
  useAiSortProgress,
  TryAiSortNowButton,
  formatAiSelectionLabel,
  getAiSelectionForTask,
  AiSortProgressBar,
  AiSortProgressDetails,
  AiSortFinishedSummary,
  useRuleAppearanceByName,
  normalizeRuleActions,
  isChatgptWebProvider as d$,
  formatMinutesAsTime,
  getResumeTemplate,
  cardColorOptions,
  isMailCapableAccount as d4,
  AppSelectSeparator,
  DECLINE_TO_DISCLOSE_LABEL,
  MAX_YEAR_OPTION_AGE,
  MIN_YEAR_OPTION_AGE,
  getAccountAccessLevel,
  accessLevelDescriptions,
  accessLevelOrder,
  accessLevelLabels,
  ReconnectAccountControl,
  keepMailDayOptions,
  DEFAULT_TEXT_SCALE_PERCENT,
  textScalePercentOptions,
  MAX_TEXT_SCALE_PERCENT,
  MIN_TEXT_SCALE_PERCENT,
  BACKGROUND_BEHAVIOR_LABEL,
  isBrowserTabAvailable as dL,
  formatAiEffort,
  MAX_SAVED_PROMPTS,
  MAX_PROMPT_NAME_LENGTH,
  MAX_PROMPT_LENGTH,
  validatePromptDraft,
  getDefaultAiSelection,
  cliAiProviders,
  apiAiProviders,
  isAiProviderAllowed as dU,
  isCliAiProvider as dV,
  isApiAiProvider as dW,
  splitModelEffortAndFast,
  AppSelectLabel,
  defaultApiModels,
  isChatgptProvider as d_,
  getGeocoderLabel,
  pickPaletteColorForName,
  popupSpringTransition,
  isResumeTailoringEnabled as de,
  getShortcutFromKeyboardEvent,
  getShortcutDefinition,
  getLiteShortcutIds,
  getReservedShortcutReason,
  findConflictingShortcuts,
  formatShortcutParts,
  getShortcutKeys,
  getDefaultShortcutKeys,
  MAX_SHORTCUT_BINDINGS,
  formatShortcutCompact,
  describeUpdateStatus,
  getDownloadProgress,
  UpdateDownloadProgressBar,
  getAppBranding,
  AddAccountPanel,
  getRepeatPresets,
  normalizeOllamaUrl,
  formatChatgptPlan,
  stepTextScalePercent,
  isMatchingCalendarEvent as e9,
  formatTimeRangeAcrossDays,
  formatEventDateRange,
  getEventEndDate,
  getDayRangeIso,
  normalizeHolidayCountryCodes,
  getHolidayCountryName,
  sumEventMinutes,
  formatDayOfMonth,
  sumRemainingEventMinutes,
  getAvailabilityReplyState,
  formatAvailabilityText,
  formatFullDateTime,
  AppPopoverAnchor,
  getValidCalendarColors,
  formatMonthAndYear,
  getEventAlertMinutes,
  labelColorOptions,
  isCustomLabelColor as e_,
  isEventCalendarHidden as ea,
  convertEventToTimeZone,
  getMeetingProvider,
  meetingProviderLabels,
  formatTimeRange,
  useThreadList,
  useCheckedThreads,
  canDeleteMailForever,
  getAvailableBulkActions,
  ThreadAvatar,
  MoveToMenuItems,
  memoizeLastResult,
  parseTimeZone,
  zonedPartsToUtcMs,
  DEFAULT_ALERT_MINUTES,
  curatedTimeZones,
  formatDurationMinutes,
  formatEventWhen,
  getWindowState,
  formatTimeInTimeZone,
  areRepeatRulesEqual,
  describeRepeat,
  getCalendarDayWeekday,
  getWeekOfMonth,
  isLastWeekOfMonth as f4,
  getRepeatWeekdays,
  formatCalendarDay,
  addDaysToCalendarDay,
  weekdayNames,
  MAX_REPEAT_INTERVAL,
  AppDropdownMenuRadioGroup,
  AppDropdownMenuRadioItem,
  AppDropdownMenuItemIndicator,
  DropdownMenuShortcut,
  formatWeekdayDate,
  getCalendarDisplayTimeZones,
  formatZonedClockTime,
  getYearsInRange,
  mergeHolidayObservances,
  resolveComposeFromAccount,
  resolveDroppedEventTimes,
  buildEventCopyInput,
  findConflictingEventGroups,
  groupObservancesByKind,
  holidayKindLabels,
  formatObservanceCountries,
  getHexForHueShade,
  hexToHueShade,
  getContrastAgainstWhite,
  MIN_CONTRAST_RATIO,
  ensureMinimumContrast,
  isValidTimeZone as fX,
  getTimeZoneGroups,
  formatTimeZoneLabel,
  weekdayShortNames,
  formatOrdinal,
  MAX_REPEAT_COUNT,
  parseDateKey,
  parseCalendarDay,
  getMinimumRepeatGapDays,
  doesEventFitRepeatInterval,
  dateToCalendarDay,
  formatDaysAsInterval,
  alertMinuteOptions,
  formatAlertOffset,
  rebaseRepeatOnNewStart,
  formatEventDayLabel,
  MAX_SUMMARY_LENGTH,
  formatShortcutForPlatform,
  TWO_MINUTES_MS,
  condenseSummaryText,
  isEventWithoutOrganizer as ft,
  isEventWithOrganizer as fu,
  isEventEditable as fv,
  splitTextIntoLinkSegments,
  rsvpOptions,
  getAvailableSeriesScopes,
  findTimeZoneInfo,
  resolveCalendarColorSource,
  minimumBlockMinuteOptions,
  dailyMinuteOptions,
  totalMinuteOptions,
  getPublicHolidayDates,
  collectBusyIntervals,
  proposeAvailabilitySlots,
  findFreeGaps,
  mergeSlots,
};
