import {
  CalendarClock,
  ClipboardCheck,
  PartyPopper,
  Inbox,
  KeyRound,
  CalendarDays,
  Mail,
  RotateCcw,
  Copy,
  Edit,
  Minimize2,
  Maximize2,
  Settings2,
  X as X2,
  ArrowDown,
  ArrowUp,
} from "lucide-react";
import { useReducedMotion, AnimatePresence, m as K } from "motion/react";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import { useShallow } from "zustand/shallow";
import {
  ad as M,
  AppTooltip,
  AppTooltipTrigger,
  AppTooltipContent,
  Mascot,
  memoizeLastResult,
  useAppStore,
  useCalendarTimeZone,
  convertEventToTimeZone,
  Sparkle,
  formatAiSelectionLabel,
  getDefaultAiSelection,
  softSpringTransition,
} from "../main.jsx";
const MARKDOWN_LINK_REGEX = /\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g;
function markdownToPlainText(n) {
  return n
    .replace(MARKDOWN_LINK_REGEX, "$1 ($2)")
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/`([^`\n]+)`/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .trim();
}
const BULLET_LINE_REGEX = /^\s*[-*•]\s+(.*)$/,
  NUMBERED_LINE_REGEX = /^\s*(\d+)[.)]\s+(.*)$/,
  HEADING_LINE_REGEX = /^\s*#{1,6}\s+(.*)$/,
  INLINE_MARKDOWN_REGEX = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\*[^*\s][^*\n]*\*)/g;
function parseMarkdownBlocks(n) {
  const r = [];
  let t = null;
  const i = () => {
    (t && r.push(t), (t = null));
  };
  for (const o of n.replace(
    /\r\n/g,
    `
`,
  ).split(`
`)) {
    const l = o.trim();
    if (!l) {
      i();
      continue;
    }
    const f = HEADING_LINE_REGEX.exec(o);
    if (f) {
      (i(),
        r.push({
          kind: "h",
          text: f[1],
        }));
      continue;
    }
    const h = BULLET_LINE_REGEX.exec(o);
    if (h) {
      (t?.kind !== "ul" &&
        (i(),
        (t = {
          kind: "ul",
          items: [],
        })),
        t.items.push(h[1]));
      continue;
    }
    const d = NUMBERED_LINE_REGEX.exec(o);
    if (d) {
      (t?.kind !== "ol" &&
        (i(),
        (t = {
          kind: "ol",
          items: [],
          start: Number(d[1]),
        })),
        t.items.push(d[2]));
      continue;
    }
    if ((t?.kind === "ul" || t?.kind === "ol") && /^\s{2,}\S/.test(o)) {
      t.items[t.items.length - 1] += ` ${l}`;
      continue;
    }
    (t?.kind !== "p" &&
      (i(),
      (t = {
        kind: "p",
        lines: [],
      })),
      t.lines.push(l));
  }
  return (i(), r);
}
function renderInlineMarkdown(n) {
  return n
    .replace(MARKDOWN_LINK_REGEX, "$1 ($2)")
    .split(INLINE_MARKDOWN_REGEX)
    .filter(Boolean)
    .map((r, t) =>
      r.length > 4 && r.startsWith("**") && r.endsWith("**") ? (
        <strong key={t} className="font-semibold text-foreground">
          {r.slice(2, -2)}
        </strong>
      ) : r.length > 2 && r.startsWith("`") && r.endsWith("`") ? (
        <code key={t} className="rounded bg-secondary px-1 py-px font-mono text-[0.92em]">
          {r.slice(1, -1)}
        </code>
      ) : r.length > 2 && r.startsWith("*") && r.endsWith("*") ? (
        <em key={t}>{r.slice(1, -1)}</em>
      ) : (
        r
      ),
    );
}
function MarkdownMessage({ text, className }) {
  return (
    <div className={M("flex flex-col gap-2 text-[13px] leading-relaxed text-foreground", className)}>
      {parseMarkdownBlocks(text).map((t, i) =>
        t.kind === "h" ? (
          <p key={i} className="pt-1 font-semibold text-foreground">
            {renderInlineMarkdown(t.text)}
          </p>
        ) : t.kind === "ul" ? (
          <ul key={i} className="flex list-disc flex-col gap-1 pl-4 marker:text-muted-foreground">
            {t.items.map((o, l) => (
              <li key={l} className="pl-0.5">
                {renderInlineMarkdown(o)}
              </li>
            ))}
          </ul>
        ) : t.kind === "ol" ? (
          <ol key={i} start={t.start} className="flex list-decimal flex-col gap-1 pl-5 marker:text-muted-foreground">
            {t.items.map((o, l) => (
              <li key={l} className="pl-0.5">
                {renderInlineMarkdown(o)}
              </li>
            ))}
          </ol>
        ) : (
          <p key={i} className="break-words">
            {t.lines.map((o, l) => (
              <span key={l}>
                {l > 0 && <br />}
                {renderInlineMarkdown(o)}
              </span>
            ))}
          </p>
        ),
      )}
    </div>
  );
}
const suggestedPrompts = [
    {
      Icon: CalendarClock,
      text: "What interviews do I have this week?",
    },
    {
      Icon: ClipboardCheck,
      text: "Which applications are waiting on something from me?",
    },
    {
      Icon: PartyPopper,
      text: "Did any company make an offer or ask for a next step?",
    },
    {
      Icon: Inbox,
      text: "Summarize the unread mail I got today",
    },
    {
      Icon: KeyRound,
      text: "Find my latest verification code",
    },
  ],
  eventDateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }),
  SCROLL_BOTTOM_THRESHOLD_PX = 48;
function IconActionButton({ label, onClick, disabled = false, children }) {
  return (
    <AppTooltip>
      <AppTooltipTrigger asChild={true}>
        <button
          type="button"
          aria-label={label}
          disabled={disabled}
          onClick={onClick}
          className="pressable flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {children}
        </button>
      </AppTooltipTrigger>
      <AppTooltipContent>{label}</AppTooltipContent>
    </AppTooltip>
  );
}
function AssistantAvatar({ mood = "happy" }) {
  return <Mascot size={24} tone="ai" mood={mood} className="mt-0.5" />;
}
function CitationList({ turn }) {
  const r = React.useMemo(() => {
      const a = turn.citedThreadIds ?? [];
      return memoizeLastResult((p) => {
        const g = new Set(a),
          b = new Map(p.filter((u) => g.has(u.id)).map((u) => [u.id, u]));
        return a.flatMap((u) => b.get(u) ?? []);
      });
    }, [turn.citedThreadIds]),
    t = useAppStore(useShallow((a) => r(a.threads))),
    i = useAppStore(
      useShallow((a) => (turn.citedEventIds ?? []).flatMap((p) => a.events.find((g) => g.id === p) ?? [])),
    ),
    o = useAppStore((a) => a.selectThread),
    l = useAppStore((a) => a.setSurface),
    f = useAppStore((a) => a.inspectEvent),
    h = useCalendarTimeZone(),
    d = {
      events: i,
      threads: t,
    };
  if (!d.events.length && !d.threads.length) return null;
  const m =
    "pressable inline-flex max-w-full items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1 text-left text-[11px] hover:border-primary/40 hover:bg-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div className="mt-2.5 flex flex-col gap-1.5">
      <span className="text-[11px] font-medium text-muted-foreground">Sources</span>
      <div className="flex flex-wrap gap-1.5">
        {d.events.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => {
              (l("calendar"), f(a.id));
            }}
            className={m}
          >
            {<CalendarDays aria-hidden="true" className="size-3 shrink-0 text-primary" />}
            <span className="truncate font-medium text-foreground">{a.title}</span>
            <span className="shrink-0 text-muted-foreground">
              {eventDateFormatter.format(new Date(convertEventToTimeZone(a, h).startAt))}
            </span>
          </button>
        ))}
        {d.threads.map((a) => (
          <button
            key={a.id}
            type="button"
            title={`${a.senderName}: ${a.subject}`}
            onClick={() => {
              (l("mail"), o(a.id));
            }}
            className={m}
          >
            {<Mail aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />}
            <span className="truncate">
              <span className="font-medium text-foreground">{a.senderName}</span>
              <span className="text-muted-foreground">
                {" · "}
                {a.subject}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
function AssistantMessage({ turn, canRetry }) {
  const t = useAppStore((l) => l.showUndoBanner),
    i = useAppStore((l) => l.retryAiPrompt),
    o = async () => {
      try {
        (await navigator.clipboard.writeText(markdownToPlainText(turn.content)), t("Copied the answer"));
      } catch {
        t("Couldn’t copy the answer");
      }
    };
  return (
    <div className="flex gap-2.5">
      <AssistantAvatar mood={turn.error ? "sad" : "happy"} />
      <div className="min-w-0 flex-1">
        {turn.error ? (
          <div
            role="alert"
            className="rounded-lg bg-destructive-soft px-3 py-2 text-xs leading-relaxed text-destructive-soft-foreground"
          >
            {turn.content}
          </div>
        ) : (
          <MarkdownMessage text={turn.content} />
        )}
        {!turn.error && <CitationList turn={turn} />}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
          {turn.error ? (
            canRetry && (
              <button
                type="button"
                onClick={() => {
                  i();
                }}
                className="inline-flex items-center gap-1 rounded font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {<RotateCcw aria-hidden="true" className="size-3" />}
                Try again
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={() => {
                o();
              }}
              className="-ml-1 inline-flex items-center gap-1 rounded-md px-1 py-0.5 hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {<Copy aria-hidden="true" className="size-3" />}
              Copy
            </button>
          )}
          {turn.answeredBy && <span className="truncate">{turn.answeredBy}</span>}
        </div>
      </div>
    </div>
  );
}
function AssistantEmptyState({ onAsk }) {
  return (
    <div className="flex min-h-full flex-col justify-center gap-5 py-2">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="mascot-pop mascot-cheer relative">
          <Mascot size={52} tone="ai" blink={true} />
          {<Sparkle className="-top-2 -left-3.5 size-3" color="var(--ai)" />}
          {<Sparkle className="top-3 -right-4.5 size-2.5" delay={900} />}
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold text-foreground">Ask about your mail and calendar</p>
          <p className="mx-auto max-w-[34ch] text-xs leading-relaxed text-muted-foreground">
            +ai reads the mail and events on this PC and remembers what you asked earlier in this chat.
          </p>
        </div>
      </div>
      <ul className="flex flex-col gap-1.5">
        {suggestedPrompts.map(({ Icon, text }) => (
          <li key={text}>
            <button
              type="button"
              onClick={() => onAsk(text)}
              className="pressable flex w-full items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2 text-left text-xs text-foreground hover:border-ai/40 hover:bg-ai-soft cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {<Icon aria-hidden="true" className="size-3.5 shrink-0 text-ai" />}
              <span>{text}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
function TypingIndicator() {
  return (
    <span aria-hidden="true" className="cc-typing text-ai">
      <span />
      <span />
      <span />
    </span>
  );
}
function AiAssistantPanel() {
  const n = useAppStore((s) => s.aiAssistantOpen),
    r = useAppStore((s) => s.setAiAssistantOpen),
    t = useAppStore((s) => s.aiAssistantLoading),
    i = useAppStore((s) => s.aiAssistantPartial),
    o = useAppStore((s) => s.aiTurns),
    l = useAppStore((s) => s.sendAiPrompt),
    f = useAppStore((s) => s.clearAiChat),
    h = useAppStore((s) => s.openSettings),
    d = useAppStore((s) => formatAiSelectionLabel(getDefaultAiSelection(s.settings))),
    [m, a] = React.useState(""),
    [p, g] = React.useState(false),
    [b, u] = React.useState(true),
    N = React.useRef(null),
    k = React.useRef(null),
    j = React.useRef(true),
    L = () => {
      const s = N.current;
      s && ((s.scrollTop = s.scrollHeight), (j.current = true), u(true));
    };
  (React.useLayoutEffect(() => {
    if (j.current) {
      const s = N.current;
      s && (s.scrollTop = s.scrollHeight);
    }
  }, [o, i, t, n]),
    React.useLayoutEffect(() => {
      const s = k.current;
      s && ((s.style.height = "auto"), (s.style.height = `${Math.min(s.scrollHeight, 128)}px`));
    }, [m, n]),
    React.useEffect(() => {
      n && k.current?.focus();
    }, [n]));
  const w = (s) => {
      !s.trim() || t || (a(""), (j.current = true), u(true), l(s));
    },
    $ = o[o.length - 1],
    C = o.length === 0 && !t,
    E = useReducedMotion() ? "none" : "translateY(20px) scale(0.97)";
  return (
    <AnimatePresence>
      {n && (
        <K.aside
          key={"spark-ai-copilot-drawer"}
          aria-label="+ai Assistant"
          initial={{
            transform: E,
            opacity: 0,
          }}
          animate={{
            transform: "translateY(0px) scale(1)",
            opacity: 1,
          }}
          exit={{
            transform: E,
            opacity: 0,
          }}
          transition={softSpringTransition}
          onKeyDown={(s) => {
            s.key === "Escape" && (s.stopPropagation(), r(false));
          }}
          className={M(
            "app-no-drag fixed right-4 bottom-3 z-30 flex origin-bottom-right flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground spark-floating-shadow overscroll-contain",
            p
              ? "h-[calc(100vh-4rem)] w-[min(760px,calc(100vw-6rem))]"
              : "h-[min(640px,calc(100vh-4rem))] w-[min(440px,calc(100vw-5rem))]",
          )}
        >
          <div className="flex items-center gap-2.5 border-b border-border py-2.5 pr-2 pl-4">
            <Mascot size={28} tone="ai" mood={t ? "idle" : "happy"} />
            <div className="min-w-0 flex-1">
              <h2 className="text-[13px] leading-tight font-semibold text-foreground">+ai Assistant</h2>
              <p className="truncate text-[11px] text-muted-foreground">{d}</p>
            </div>
            {
              <IconActionButton label="New Chat" disabled={C} onClick={f}>
                <Edit aria-hidden="true" className="size-3.5" />
              </IconActionButton>
            }
            {
              <IconActionButton label={p ? "Make Smaller" : "Make Larger"} onClick={() => g((s) => !s)}>
                {p ? (
                  <Minimize2 aria-hidden="true" className="size-3.5" />
                ) : (
                  <Maximize2 aria-hidden="true" className="size-3.5" />
                )}
              </IconActionButton>
            }
            {
              <IconActionButton label="AI Settings" onClick={() => h("ai")}>
                <Settings2 aria-hidden="true" className="size-3.5" />
              </IconActionButton>
            }
            {
              <IconActionButton label="Close +ai Assistant" onClick={() => r(false)}>
                <X2 aria-hidden="true" className="size-3.5" />
              </IconActionButton>
            }
          </div>
          <div className="relative min-h-0 flex-1">
            <div
              ref={N}
              onScroll={(s) => {
                const A = s.currentTarget,
                  S = A.scrollHeight - A.scrollTop - A.clientHeight < SCROLL_BOTTOM_THRESHOLD_PX;
                ((j.current = S), S !== b && u(S));
              }}
              className="h-full overflow-y-auto overscroll-contain px-4 py-4"
            >
              {C ? (
                <AssistantEmptyState onAsk={w} />
              ) : (
                <ol aria-live="polite" className="flex flex-col gap-5">
                  {o.map((s) => (
                    <li key={s.id}>
                      {s.role === "user" ? (
                        <div className="flex justify-end">
                          <p className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-[13px] leading-relaxed whitespace-pre-wrap break-words text-primary-foreground">
                            {s.content}
                          </p>
                        </div>
                      ) : (
                        <AssistantMessage turn={s} canRetry={s === $ && !t} />
                      )}
                    </li>
                  ))}
                  {t && (
                    <li aria-busy="true" className="flex gap-2.5">
                      <AssistantAvatar mood="idle" />
                      <div className="min-w-0 flex-1 pt-0.5">
                        {i?.text ? (
                          <MarkdownMessage text={i.text} />
                        ) : (
                          <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                            {<TypingIndicator />}
                            {i?.thinking ? "Thinking…" : "Reading your mail and calendar…"}
                          </span>
                        )}
                      </div>
                    </li>
                  )}
                </ol>
              )}
            </div>
            {!b && !C && (
              <button
                type="button"
                onClick={L}
                className="pressable absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-popover px-3 py-1 text-[11px] font-medium text-foreground spark-floating-shadow hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {<ArrowDown aria-hidden="true" className="size-3" />}
                Latest
              </button>
            )}
          </div>
          <form
            onSubmit={(s) => {
              (s.preventDefault(), w(m));
            }}
            className="border-t border-border bg-popover px-3 pt-3 pb-2"
          >
            <div className="field flex items-end gap-2 rounded-[20px] bg-background py-1.5 pr-1.5 pl-3.5">
              <textarea
                ref={k}
                rows={1}
                value={m}
                onChange={(s) => a(s.target.value)}
                onKeyDown={(s) => {
                  s.key === "Enter" && !s.shiftKey && !s.nativeEvent.isComposing && (s.preventDefault(), w(m));
                }}
                aria-label="Ask +ai about your mail or calendar"
                placeholder="Ask about your mail or calendar…"
                className="max-h-32 min-h-7 flex-1 resize-none bg-transparent py-1 text-[13px] leading-5 text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={!m.trim() || t}
                className="cc-puffy pressable flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-35 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {<ArrowUp aria-hidden="true" className="size-4" />}
              </button>
            </div>
            <p className="mt-1.5 px-1 text-[10.5px] text-muted-foreground">
              Enter to send, Shift+Enter for a new line. Check important details in the email itself.
            </p>
          </form>
        </K.aside>
      )}
    </AnimatePresence>
  );
}
export { AiAssistantPanel };
