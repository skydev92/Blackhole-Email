import {
  Paperclip,
  CalendarPlus,
  Trash,
  Minimize2,
  Maximize2,
  X as X2,
  Bold,
  Italic,
  List,
  Link2,
  Code,
  Ellipsis,
  Bell,
  Clock,
  Sparkles,
  CalendarClock,
  FileText,
  FilePenLine,
  PenLine,
  Check,
  CalendarDays,
  SendHorizonal,
} from "lucide-react";
import { useReducedMotion, AnimatePresence, m as Ke } from "motion/react";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import {
  ad as b,
  hasDraggedFiles,
  getDroppedFiles,
  DialogRoot,
  AppDialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  useAppStore,
  useCalendarTimeZone,
  getCompanyNameFromEmail,
  AppButton,
  Spinner,
  ErrorBoundary,
  LazyComponentHost,
  calendarDialogLoader,
  createCachedFindById,
  by as Be,
  useShortcutLabel,
  getAttachmentLimitError,
  getCurrentAiBrief,
  quickReplyPrompts,
  softSpringTransition,
  bJ as Qe,
  getKeyComboFromEvent,
  getPastedFiles,
  AttachmentList,
  formatMonthDayTime,
  quickReplyOptions,
  truncateWithEllipsis,
  AppDropdownMenu,
  AppDropdownMenuTrigger,
  centralControlApi,
  AppDropdownMenuContent,
  AppDropdownMenuLabel,
  AppDropdownMenuItem,
  AppDropdownMenuSeparator,
  AppPopover,
  AppPopoverTrigger,
  AppPopoverContent,
  handleButtonListKeyDown,
  DatePickerField,
  mergeDateTimeLocal,
  Select,
  SelectTrigger,
  SelectValue,
  AppSelectContent,
  AppSelectGroup,
  AppSelectItem,
  getLocalTimeZone,
} from "../main.jsx";
import {
  useAvailabilityPlanner,
  findProfileForAccount,
  resolveProfileZone,
  defaultAvailabilityAsk,
  LABEL_CLASS,
  FIELD_CLASS,
  AvailabilityLimitFields,
  AvailabilityDatePicker,
  AvailabilityWeekGrid,
  OfferedSlotsList,
} from "./availability.jsx";
import { formatOfferZoneNote } from "./offer-zone-note.jsx";
function FileDropOverlay({ shown, title, hint, className }) {
  return shown ? (
    <div
      aria-hidden="true"
      className={b(
        "cc-pop pointer-events-none absolute inset-1.5 z-30 flex flex-col items-center justify-center gap-1 border-2 border-dashed border-primary/50 bg-card/90 text-center backdrop-blur-[2px]",
        className,
      )}
    >
      <span
        style={{
          "--tone": "var(--primary)",
        }}
        className="soft-tone mb-1.5 flex size-11 items-center justify-center rounded-2xl"
      >
        {<Paperclip className="size-5" />}
      </span>
      <span className="text-[13px] font-semibold text-foreground">{title}</span>
      <span className="text-[11px] text-muted-foreground">{hint}</span>
    </div>
  ) : null;
}
function useFileDropZone(t, l = true) {
  const [m, d] = React.useState(false);
  return {
    dragging: m && l,
    dropProps: {
      onDragEnter: (i) => {
        !l || !hasDraggedFiles(i.dataTransfer) || (i.preventDefault(), d(true));
      },
      onDragOver: (i) => {
        !l ||
          !hasDraggedFiles(i.dataTransfer) ||
          (i.preventDefault(), (i.dataTransfer.dropEffect = "copy"), m || d(true));
      },
      onDragLeave: (i) => {
        i.currentTarget.contains(i.relatedTarget) || d(false);
      },
      onDrop: (i) => {
        if ((d(false), !l || !hasDraggedFiles(i.dataTransfer))) return;
        i.preventDefault();
        const v = getDroppedFiles(i.dataTransfer);
        v.files.length > 0 && t(v);
      },
    },
  };
}
function ShareAvailabilityDialog({ open, onOpenChange }) {
  return jsxRuntime.jsx(DialogRoot, {
    open,
    onOpenChange,
    children: jsxRuntime.jsxs(AppDialogContent, {
      className: "max-h-[calc(100vh-2rem)] max-w-3xl overflow-y-auto",
      children: [
        <DialogHeader>
          {<DialogTitle>Share Availability</DialogTitle>}
          {
            <DialogDescription>
              The times go on your calendar, and +ai writes a casual reply with them.
            </DialogDescription>
          }
        </DialogHeader>,
        open && <ShareAvailabilityForm onDone={() => onOpenChange(false)} />,
      ],
    }),
  });
}
function ShareAvailabilityForm({ onDone }) {
  const compose = useAppStore((n) => n.compose),
    accounts = useAppStore((n) => n.accounts),
    profiles = useAppStore((n) => n.profiles),
    replyWithAvailability = useAppStore((n) => n.replyWithAvailability),
    v = useCalendarTimeZone(),
    { suggest } = useAvailabilityPlanner(),
    S = React.useId(),
    B = accounts.find((n) => n.id === compose.accountId),
    c = findProfileForAccount(profiles, compose.accountId),
    x = resolveProfileZone(c, v),
    [a, N] = React.useState(() => ({
      company: getCompanyNameFromEmail(compose.to),
      ...defaultAvailabilityAsk,
      dates: [],
      slots: suggest(defaultAvailabilityAsk, {
        zone: x,
        dates: [],
      }),
      handPicked: false,
    })),
    [h, u] = React.useState(false),
    y = (n) => {
      const f = {
        ...a,
        ...n,
      };
      N(
        a.handPicked
          ? f
          : {
              ...f,
              slots: suggest(f, {
                zone: x,
                dates: f.dates,
              }),
            },
      );
    },
    T = async () => {
      u(true);
      const n = await replyWithAvailability({
        accountId: compose.accountId,
        company: a.company.trim(),
        minimumMinutes: a.minimumMinutes,
        dailyMinutes: a.dailyMinutes,
        totalMinutes: a.totalMinutes,
        timeZone: x,
        dates: a.dates,
        slots: a.slots,
      });
      (u(false), n && onDone());
    };
  return (
    <form
      onSubmit={(n) => {
        (n.preventDefault(), T());
      }}
      className="mt-1 flex flex-col gap-3"
    >
      <p className="text-[11px] text-muted-foreground">
        <span translate="no">
          {"From "}
          {B?.email ?? "this account"}
        </span>
        {" · "}
        {formatOfferZoneNote(c, x)}
      </p>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${S}-company`} className={LABEL_CLASS}>
          Company
        </label>
        <input
          id={`${S}-company`}
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={a.company}
          onChange={(n) =>
            N({
              ...a,
              company: n.target.value,
            })
          }
          placeholder="e.g. Acme"
          className={FIELD_CLASS}
        />
      </div>
      <AvailabilityWeekGrid
        zone={v ?? getLocalTimeZone()}
        slots={a.slots}
        onChange={(slots) =>
          N({
            ...a,
            slots,
            handPicked: true,
          })
        }
      />
      <details className="text-xs">
        <summary className="cursor-pointer text-muted-foreground">Suggest times for me</summary>
        <div className="mt-2 flex flex-col gap-3">
          <AvailabilityLimitFields idPrefix={S} ask={a} onChange={y} />
          <AvailabilityDatePicker
            zone={x}
            chosen={a.dates}
            onChange={(n) =>
              y({
                dates: n,
              })
            }
          />
        </div>
      </details>
      <div className="h-px bg-border" />
      <OfferedSlotsList
        slots={a.slots}
        zone={v ?? getLocalTimeZone()}
        recipientZone={x}
        totalMinutes={a.totalMinutes}
        handPicked={a.handPicked}
        emptyHint="No free times fit. Choose other dates or durations."
        onRemove={(n) =>
          N({
            ...a,
            slots: a.slots.filter((f, A) => A !== n),
            handPicked: true,
          })
        }
        onSuggestAgain={() =>
          N({
            ...a,
            slots: suggest(a, {
              zone: x,
              dates: a.dates,
            }),
            handPicked: false,
          })
        }
      />
      <div className="flex items-center justify-end gap-2 pt-1">
        <AppButton type="button" variant="outline" onClick={onDone}>
          Cancel
        </AppButton>
        <AppButton type="submit" disabled={h || !a.company.trim() || a.slots.length === 0}>
          <CalendarPlus aria-hidden="true" />
          Add and Write Reply
        </AppButton>
      </div>
    </form>
  );
}
const calendarLoadingFallback = (
  <div className="flex flex-1 items-center justify-center bg-card">
    <Spinner size={24} />
  </div>
);
function ComposerCalendarDialog({ open, onOpenChange, returnFocusTo }) {
  return jsxRuntime.jsx(DialogRoot, {
    open,
    onOpenChange,
    children: jsxRuntime.jsxs(AppDialogContent, {
      hideClose: true,
      onCloseAutoFocus: (d) => {
        const i = returnFocusTo.current;
        i && (d.preventDefault(), i.focus());
      },
      className: "flex h-[min(860px,calc(100vh-3rem))] w-[min(1240px,calc(100vw-3rem))] max-w-none overflow-hidden p-0",
      children: [
        <DialogTitle className="sr-only">Calendar</DialogTitle>,
        <DialogDescription className="sr-only">Your calendar, over the email you’re writing.</DialogDescription>,
        <ErrorBoundary label="Calendar">
          <LazyComponentHost what={calendarDialogLoader} fallback={calendarLoadingFallback} />
        </ErrorBoundary>,
      ],
    }),
  });
}
const findThreadById = createCachedFindById(),
  ICON_BUTTON_CLASS =
    "pressable flex size-7 items-center justify-center rounded-full hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  AI_CHIP_BUTTON_CLASS =
    "pressable h-6 shrink-0 whitespace-nowrap rounded-full border border-border bg-card px-2 text-[11px] font-medium text-secondary-foreground hover:border-primary/40 hover:bg-primary/[0.06] hover:text-primary disabled:opacity-60 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
function SparkComposerDock() {
  const compose = useAppStore((s) => s.compose),
    l = useAppStore(Be),
    accounts = useAppStore((s) => s.accounts),
    d = useAppStore((s) => {
      const r = findThreadById(s.threads, s.compose.replyToThreadId);
      return r && r.messages.length > 0 ? r : undefined;
    }),
    templates = useAppStore((s) => s.templates),
    customReplyPrompts = useAppStore((s) => s.settings.customReplyPrompts),
    toggleComposeExpanded = useAppStore((s) => s.toggleComposeExpanded),
    closeCompose = useAppStore((s) => s.closeCompose),
    discardCompose = useAppStore((s) => s.discardCompose),
    updateComposeDraft = useAppStore((s) => s.updateComposeDraft),
    attachFilesToCompose = useAppStore((s) => s.attachFilesToCompose),
    removeComposeAttachment = useAppStore((s) => s.removeComposeAttachment),
    applyTemplateToCompose = useAppStore((s) => s.applyTemplateToCompose),
    runComposeAiAssist = useAppStore((s) => s.runComposeAiAssist),
    composeAiBusy = useAppStore((s) => s.composeAiBusy),
    sendCompose = useAppStore((s) => s.sendCompose),
    T = useShortcutLabel()("send", true),
    sendingMail = useAppStore((s) => s.sendingMail),
    openSettings = useAppStore((s) => s.openSettings),
    A = useReducedMotion() ? "none" : "translateY(24px)",
    [O, ge] = React.useState(false),
    [k, G] = React.useState(""),
    [ve, Q] = React.useState(false),
    V = useAppStore((s) => s.surface === "calendar"),
    [q, L] = React.useState(false),
    [aiPrompt, setAiPrompt] = React.useState(null);
  V && q && L(false);
  const _ = React.useRef(null),
    H = accounts.find((s) => s.id === compose.accountId),
    ye = getAttachmentLimitError(compose.attachments),
    $ = !!(H && compose.to.trim() && compose.body.trim()) && !sendingMail && !composeAiBusy && !ye,
    { dragging, dropProps } = useFileDropZone((s) => {
      attachFilesToCompose(s);
    }),
    w = (s, r = s) => {
      const j = _.current;
      if (!j) return;
      const z = j.selectionStart,
        J = j.selectionEnd,
        W = compose.body,
        we = W.slice(z, J) || "text",
        De = `${W.slice(0, z)}${s}${we}${r}${W.slice(J)}`;
      updateComposeDraft({
        body: De,
      });
    },
    K = getCurrentAiBrief(d),
    Ce = !!d && !(K && !K.quickReplies),
    Se = (s) => {
      const r = K?.quickReplies?.[s];
      r
        ? updateComposeDraft({
            body: r,
          })
        : runComposeAiAssist("generate", quickReplyPrompts[s]);
    },
    ke = () => {
      const s = new Date(),
        r = new Date(s.getTime() + 2 * 36e5),
        j = new Date(s.getFullYear(), s.getMonth(), s.getDate() + 1, 8, 30),
        z = new Date(s.getFullYear(), s.getMonth(), s.getDate() + ((8 - s.getDay()) % 7 || 7), 8, 30);
      return [
        {
          label: "In 2 Hours",
          iso: r.toISOString(),
        },
        {
          label: "Tomorrow Morning (8:30 AM)",
          iso: j.toISOString(),
        },
        {
          label: "Monday Morning (8:30 AM)",
          iso: z.toISOString(),
        },
      ];
    };
  return (
    <AnimatePresence>
      {l && (
        <Ke.section
          key={"spark-composer-dock"}
          aria-label="Email Composer"
          initial={{
            transform: A,
            opacity: 0,
          }}
          animate={{
            transform: "translateY(0px)",
            opacity: 1,
          }}
          exit={{
            transform: A,
            opacity: 0,
          }}
          transition={softSpringTransition}
          {...dropProps}
          className={b(
            "app-no-drag fixed right-4 bottom-2 z-30 flex flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground overscroll-contain spark-floating-shadow",
            "max-w-[calc(100vw-5rem)]",
          )}
          style={
            compose.expanded
              ? { width: 960, height: "min(880px, calc(100vh - 1.5rem))" }
              : { width: 600 }
          }
        >
          <FileDropOverlay
            shown={dragging}
            title="Drop to attach"
            hint="Up to 25 MB of files in one email"
            className="rounded-lg"
          />
          <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-1.5">
            <label htmlFor="spark-compose-subject" className="sr-only">
              Subject
            </label>
            <input
              id="spark-compose-subject"
              name="subject"
              type="text"
              autoComplete="off"
              value={compose.subject}
              onChange={(s) =>
                updateComposeDraft({
                  subject: s.target.value,
                })
              }
              placeholder="Subject…"
              className="min-w-0 flex-1 rounded bg-transparent text-[13px] font-bold text-foreground placeholder:font-normal placeholder:text-muted-foreground focus:outline-none"
            />
            <div className="-mr-1.5 flex shrink-0 items-center gap-0.5 text-muted-foreground">
              <button
                type="button"
                aria-label="Discard Draft"
                title="Discard Draft"
                onClick={discardCompose}
                className={b(ICON_BUTTON_CLASS, "hover:text-destructive")}
              >
                <Trash aria-hidden="true" className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label={compose.expanded ? "Restore Composer Size" : "Expand Composer"}
                title={compose.expanded ? "Restore Composer Size" : "Expand Composer"}
                onClick={toggleComposeExpanded}
                className={ICON_BUTTON_CLASS}
              >
                {compose.expanded ? (
                  <Minimize2 aria-hidden="true" className="size-3.5" />
                ) : (
                  <Maximize2 aria-hidden="true" className="size-3.5" />
                )}
              </button>
              <button
                type="button"
                aria-label={"Save Draft & Close Composer"}
                title={"Save Draft & Close"}
                onClick={() => {
                  closeCompose();
                }}
                className={ICON_BUTTON_CLASS}
              >
                <X2 aria-hidden="true" className="size-3.5" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-4 pb-1.5 text-xs">
            <label htmlFor="spark-compose-to" className="shrink-0 text-muted-foreground">
              To:
            </label>
            <input
              id="spark-compose-to"
              name="recipient"
              type="email"
              spellCheck={false}
              autoComplete="off"
              value={compose.to}
              onChange={(s) =>
                updateComposeDraft({
                  to: s.target.value,
                  toTyped: true,
                })
              }
              placeholder="recipient@domain.com…"
              className="min-w-0 flex-1 rounded bg-transparent font-medium text-primary placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              type="button"
              onClick={() =>
                updateComposeDraft({
                  showCcBcc: !compose.showCcBcc,
                })
              }
              aria-expanded={compose.showCcBcc}
              className="rounded px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Cc/Bcc
            </button>
          </div>
          {compose.showCcBcc && (
            <div className="flex flex-col gap-1 border-b border-border-faint px-4 pb-2 text-xs">
              <div className="flex items-center gap-1.5">
                <label htmlFor="spark-compose-cc" className="w-7 shrink-0 text-muted-foreground">
                  Cc:
                </label>
                <input
                  id="spark-compose-cc"
                  type="text"
                  spellCheck={false}
                  autoComplete="off"
                  value={compose.cc}
                  onChange={(s) =>
                    updateComposeDraft({
                      cc: s.target.value,
                    })
                  }
                  placeholder="cc@domain.com…"
                  className="min-w-0 flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <label htmlFor="spark-compose-bcc" className="w-7 shrink-0 text-muted-foreground">
                  Bcc:
                </label>
                <input
                  id="spark-compose-bcc"
                  type="text"
                  spellCheck={false}
                  autoComplete="off"
                  value={compose.bcc}
                  onChange={(s) =>
                    updateComposeDraft({
                      bcc: s.target.value,
                    })
                  }
                  placeholder="bcc@domain.com…"
                  className="min-w-0 flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
            </div>
          )}
          {O && (
            <div className="mx-4 mb-1 flex items-center gap-1 rounded-lg bg-secondary/70 px-2 py-1 text-muted-foreground">
              <button
                type="button"
                aria-label="Bold"
                onClick={() => w("**")}
                className="pressable rounded-md p-1 hover:bg-card hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {<Bold aria-hidden="true" className="size-3.5" />}
              </button>
              <button
                type="button"
                aria-label="Italic"
                onClick={() => w("*")}
                className="pressable rounded-md p-1 hover:bg-card hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Italic aria-hidden="true" className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="Bullet List"
                onClick={() =>
                  w(
                    `
• `,
                    "",
                  )
                }
                className="pressable rounded-md p-1 hover:bg-card hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <List aria-hidden="true" className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="Insert Link"
                onClick={() => w("[", "](https://)")}
                className="pressable rounded-md p-1 hover:bg-card hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Link2 aria-hidden="true" className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label="Inline Code"
                onClick={() => w("`")}
                className="pressable rounded-md p-1 hover:bg-card hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Code aria-hidden="true" className="size-3.5" />
              </button>
            </div>
          )}
          <div className={b("px-4 py-1", compose.expanded && "flex min-h-0 flex-1 flex-col")}>
            <label htmlFor="spark-compose-body" className="sr-only">
              Email body
            </label>
            <textarea
              ref={_}
              id="spark-compose-body"
              name="body"
              rows={10}
              value={compose.body}
              readOnly={composeAiBusy}
              aria-busy={composeAiBusy}
              onChange={(s) =>
                updateComposeDraft({
                  body: s.target.value,
                })
              }
              onKeyDown={(s) => {
                Qe(getKeyComboFromEvent(s.nativeEvent), "send") && (s.preventDefault(), sendCompose());
              }}
              onPaste={(s) => {
                const r = getPastedFiles(s.clipboardData);
                r.length !== 0 &&
                  (s.preventDefault(),
                  attachFilesToCompose({
                    files: r,
                  }));
              }}
              placeholder="Enter text…"
              className={b("w-full resize-none rounded bg-transparent text-[13px] leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none", compose.expanded && "min-h-0 flex-1")}
            />
            <div className="mt-1 flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label="Toggle Text Formatting Toolbar"
                aria-pressed={O}
                onClick={() => ge((s) => !s)}
                className={b(
                  "inline-flex items-center rounded-full px-2 py-0.5 text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  O ? "bg-accent text-primary" : "bg-muted",
                )}
              >
                {<Ellipsis aria-hidden="true" className="size-3.5" />}
              </button>
              {compose.includeSignature && H?.signature && (
                <span className="truncate text-[11px] text-muted-foreground">
                  {"Sig: "}
                  {H.signature.replace(/\r?\n/g, " · ")}
                </span>
              )}
            </div>
          </div>
          <AttachmentList
            attachments={compose.attachments}
            onRemove={removeComposeAttachment}
            className="max-h-40 overflow-y-auto overscroll-contain px-4 pt-1.5"
          />
          {(compose.reminderAt || compose.scheduledSendAt) && (
            <div className="flex flex-wrap gap-1.5 px-4 pt-1.5 text-[11px]">
              {compose.reminderAt && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 font-medium text-primary">
                  {<Bell aria-hidden="true" className="size-3" />}
                  <span>
                    {"Remind if no reply by"} {formatMonthDayTime(compose.reminderAt)}
                  </span>
                  <button
                    type="button"
                    aria-label="Clear Reminder"
                    onClick={() =>
                      updateComposeDraft({
                        reminderAt: null,
                      })
                    }
                    className="ml-0.5 cursor-pointer"
                  >
                    <X2 aria-hidden="true" className="size-3" />
                  </button>
                </span>
              )}
              {compose.scheduledSendAt && (
                <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-0.5 font-medium text-warning-soft-foreground">
                  {<Clock aria-hidden="true" className="size-3" />}
                  <span>
                    {"Send "}
                    {formatMonthDayTime(compose.scheduledSendAt)}
                  </span>
                  <button
                    type="button"
                    aria-label="Clear Scheduled Time"
                    onClick={() =>
                      updateComposeDraft({
                        scheduledSendAt: null,
                      })
                    }
                    className="ml-0.5 cursor-pointer"
                  >
                    <X2 aria-hidden="true" className="size-3" />
                  </button>
                </span>
              )}
            </div>
          )}
          {aiPrompt !== null ? (
            <form
              className="flex items-center gap-1.5 px-4 pt-2 pb-2.5"
              onSubmit={(s) => {
                s.preventDefault();
                runComposeAiAssist("generate", aiPrompt.trim() || undefined).then((ok) => {
                  ok && (setAiPrompt(null), _.current?.focus());
                });
              }}
            >
              <Sparkles aria-hidden="true" className={b("size-3.5 shrink-0 text-primary", composeAiBusy && "animate-pulse")} />
              <label htmlFor="spark-compose-ai-prompt" className="sr-only">
                What should +ai write?
              </label>
              <input
                id="spark-compose-ai-prompt"
                autoFocus={true}
                autoComplete="off"
                value={aiPrompt}
                readOnly={composeAiBusy}
                onChange={(s) => setAiPrompt(s.target.value)}
                onKeyDown={(s) => {
                  s.key === "Escape" && (s.preventDefault(), s.stopPropagation(), setAiPrompt(null), _.current?.focus());
                }}
                placeholder={
                  d
                    ? "What should the reply say? e.g. Accept, and ask to move it to Friday"
                    : "What should the email say? e.g. Ask about the salary range for the role"
                }
                className="min-w-0 flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button type="submit" disabled={composeAiBusy} className={AI_CHIP_BUTTON_CLASS}>
                {composeAiBusy ? "Writing…" : "Generate"}
              </button>
              <button
                type="button"
                aria-label="Close Prompt"
                title="Close (Esc)"
                onClick={() => {
                  setAiPrompt(null);
                  _.current?.focus();
                }}
                className="pressable rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X2 aria-hidden="true" className="size-3.5" />
              </button>
            </form>
          ) : (
          <div className="flex items-center gap-1 overflow-x-auto px-4 pt-2 pb-2.5 [scrollbar-width:none]">
            <button
              type="button"
              disabled={composeAiBusy}
              onClick={() => setAiPrompt("")}
              className={b(AI_CHIP_BUTTON_CLASS, "inline-flex items-center gap-1")}
            >
              {<PenLine aria-hidden="true" className="size-3 text-primary" />}
              Write with a prompt
            </button>
            <button
              type="button"
              disabled={composeAiBusy}
              onClick={() => {
                runComposeAiAssist("generate");
              }}
              className={b(AI_CHIP_BUTTON_CLASS, "inline-flex items-center gap-1")}
            >
              {<Sparkles aria-hidden="true" className="size-3 text-primary" />}
              Generate a reply
            </button>
            {Ce &&
              quickReplyOptions.map(({ kind, label }) => (
                <button
                  key={kind}
                  type="button"
                  disabled={composeAiBusy}
                  onClick={() => Se(kind)}
                  className={AI_CHIP_BUTTON_CLASS}
                >
                  {label}
                </button>
              ))}
            {customReplyPrompts.map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={composeAiBusy}
                title={truncateWithEllipsis(s.prompt)}
                onClick={() => {
                  runComposeAiAssist("generate", s.prompt);
                }}
                className={b(AI_CHIP_BUTTON_CLASS, "max-w-[180px] truncate")}
              >
                {s.name}
              </button>
            ))}
            {d && (
              <button
                type="button"
                disabled={composeAiBusy}
                onClick={() => Q(true)}
                className={b(AI_CHIP_BUTTON_CLASS, "inline-flex items-center gap-1")}
              >
                {<CalendarClock aria-hidden="true" className="size-3 text-(--cal-offer-bar)" />}
                Availability
              </button>
            )}
          </div>
          )}
          <ShareAvailabilityDialog open={ve} onOpenChange={Q} />
          <ComposerCalendarDialog open={q} onOpenChange={L} returnFocusTo={_} />
          <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-2.5">
            <AppDropdownMenu>
              <AppDropdownMenuTrigger asChild={true}>
                <button
                  type="button"
                  disabled={composeAiBusy}
                  onPointerEnter={() => {
                    centralControlApi.prepareAi?.().catch(() => {});
                  }}
                  onFocus={() => {
                    centralControlApi.prepareAi?.().catch(() => {});
                  }}
                  className="pressable inline-flex h-7 items-center gap-1.5 rounded-md bg-primary/10 px-2.5 text-xs font-semibold text-primary hover:bg-primary/18 disabled:opacity-70 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {<Sparkles aria-hidden="true" className={b("size-3.5", composeAiBusy && "animate-pulse")} />}
                  <span aria-live="polite">{composeAiBusy ? "Writing…" : "+ai"}</span>
                </button>
              </AppDropdownMenuTrigger>
              <AppDropdownMenuContent
                align="start"
                className="max-h-(--radix-dropdown-menu-content-available-height) w-56 overflow-y-auto"
                onCloseAutoFocus={(s) => {
                  const r = document.getElementById("spark-compose-ai-prompt");
                  r && (s.preventDefault(), r.focus());
                }}
              >
                <AppDropdownMenuLabel>+ai Writer</AppDropdownMenuLabel>
                <AppDropdownMenuItem onSelect={() => setAiPrompt("")}>Write with a Prompt…</AppDropdownMenuItem>
                {
                  <AppDropdownMenuItem
                    onSelect={() => {
                      runComposeAiAssist("generate");
                    }}
                  >
                    Draft Full Reply
                  </AppDropdownMenuItem>
                }
                {
                  <AppDropdownMenuItem
                    onSelect={() => {
                      runComposeAiAssist("shorten");
                    }}
                  >
                    {"Shorten & Tighten"}
                  </AppDropdownMenuItem>
                }
                {
                  <AppDropdownMenuItem
                    onSelect={() => {
                      runComposeAiAssist("formal");
                    }}
                  >
                    More Professional Tone
                  </AppDropdownMenuItem>
                }
                {
                  <AppDropdownMenuItem
                    onSelect={() => {
                      runComposeAiAssist("friendly");
                    }}
                  >
                    {"Warmer & Friendly Tone"}
                  </AppDropdownMenuItem>
                }
                {
                  <AppDropdownMenuItem
                    onSelect={() => {
                      runComposeAiAssist("grammar");
                    }}
                  >
                    {"Fix Grammar & Polish"}
                  </AppDropdownMenuItem>
                }
                {customReplyPrompts.length > 0 && (
                  <>
                    <AppDropdownMenuSeparator />
                    <AppDropdownMenuLabel>Custom Prompts</AppDropdownMenuLabel>
                    {customReplyPrompts.map((s) => (
                      <AppDropdownMenuItem
                        key={s.id}
                        title={truncateWithEllipsis(s.prompt)}
                        onSelect={() => {
                          runComposeAiAssist("generate", s.prompt);
                        }}
                      >
                        <span className="truncate">{s.name}</span>
                      </AppDropdownMenuItem>
                    ))}
                  </>
                )}
                <AppDropdownMenuSeparator />
                {
                  <AppDropdownMenuItem onSelect={() => openSettings("ai")} className="text-primary font-medium">
                    Manage Prompts…
                  </AppDropdownMenuItem>
                }
              </AppDropdownMenuContent>
            </AppDropdownMenu>
            <div className="flex min-w-0 items-center gap-1 text-muted-foreground">
              <button
                type="button"
                aria-label="Attach Files"
                title="Attach Files (or drop them on the email)"
                onClick={() => {
                  attachFilesToCompose();
                }}
                className="pressable rounded-full p-1 hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {<Paperclip aria-hidden="true" className="size-3.5" />}
              </button>
              <AppDropdownMenu>
                <AppDropdownMenuTrigger asChild={true}>
                  <button
                    type="button"
                    aria-label="Insert Email Template"
                    title="Templates"
                    className="pressable rounded-full p-1 hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {<FileText aria-hidden="true" className="size-3.5" />}
                  </button>
                </AppDropdownMenuTrigger>
                <AppDropdownMenuContent align="end" className="w-64">
                  <AppDropdownMenuLabel>Message Templates</AppDropdownMenuLabel>
                  {templates.map((s) => (
                    <AppDropdownMenuItem key={s.id} onSelect={() => applyTemplateToCompose(s)}>
                      <span className="truncate">{s.name}</span>
                    </AppDropdownMenuItem>
                  ))}
                  <AppDropdownMenuSeparator />
                  {
                    <AppDropdownMenuItem
                      onSelect={() => openSettings("templates")}
                      className="text-primary font-medium"
                    >
                      Manage Templates…
                    </AppDropdownMenuItem>
                  }
                </AppDropdownMenuContent>
              </AppDropdownMenu>
              <AppDropdownMenu>
                <AppDropdownMenuTrigger asChild={true}>
                  <button
                    type="button"
                    aria-label="Signature Options"
                    title="Signature"
                    className={b(
                      "pressable rounded-full p-1 hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      compose.includeSignature ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    <FilePenLine aria-hidden="true" className="size-3.5" />
                  </button>
                </AppDropdownMenuTrigger>
                <AppDropdownMenuContent align="end">
                  {
                    <AppDropdownMenuItem
                      onSelect={() =>
                        updateComposeDraft({
                          includeSignature: !compose.includeSignature,
                        })
                      }
                    >
                      <span>Append Account Signature</span>
                      {compose.includeSignature && <Check aria-hidden="true" className="size-3.5 text-primary" />}
                    </AppDropdownMenuItem>
                  }
                  {
                    <AppDropdownMenuItem onSelect={() => openSettings("signatures")}>
                      Edit Signatures…
                    </AppDropdownMenuItem>
                  }
                </AppDropdownMenuContent>
              </AppDropdownMenu>
              <AppDropdownMenu>
                <AppDropdownMenuTrigger asChild={true}>
                  <button
                    type="button"
                    aria-label="Set Follow-up Reminder"
                    title="Remind Me if No Reply"
                    className={b(
                      "pressable rounded-full p-1 hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      compose.reminderAt ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {<Bell aria-hidden="true" className="size-3.5" />}
                  </button>
                </AppDropdownMenuTrigger>
                <AppDropdownMenuContent align="end">
                  <AppDropdownMenuLabel>Remind if No Reply</AppDropdownMenuLabel>
                  {[
                    {
                      label: "Tomorrow",
                      days: 1,
                    },
                    {
                      label: "In 2 Days",
                      days: 2,
                    },
                    {
                      label: "In 1 Week",
                      days: 7,
                    },
                  ].map((s) => (
                    <AppDropdownMenuItem
                      key={s.days}
                      onSelect={() => {
                        const r = new Date(Date.now() + s.days * 864e5);
                        (r.setHours(9, 0, 0, 0),
                          updateComposeDraft({
                            reminderAt: r.toISOString(),
                          }));
                      }}
                    >
                      {s.label}
                    </AppDropdownMenuItem>
                  ))}
                  {compose.reminderAt && (
                    <>
                      <AppDropdownMenuSeparator />
                      {
                        <AppDropdownMenuItem
                          onSelect={() =>
                            updateComposeDraft({
                              reminderAt: null,
                            })
                          }
                        >
                          Clear Reminder
                        </AppDropdownMenuItem>
                      }
                    </>
                  )}
                </AppDropdownMenuContent>
              </AppDropdownMenu>
              {
                <AppPopover>
                  <AppPopoverTrigger asChild={true}>
                    <button
                      type="button"
                      aria-label="Schedule Send Later"
                      title="Send Later"
                      className={b(
                        "pressable rounded-full p-1 hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        compose.scheduledSendAt ? "text-warning" : "text-muted-foreground",
                      )}
                    >
                      {<Clock aria-hidden="true" className="size-3.5" />}
                    </button>
                  </AppPopoverTrigger>
                  <AppPopoverContent align="end" className="w-80 p-2">
                    <div className="px-2 py-1 text-[11px] font-bold text-foreground">Schedule Send Later</div>
                    <div className="mt-1 flex flex-col gap-0.5" onKeyDown={handleButtonListKeyDown}>
                      {ke().map((s) => (
                        <button
                          key={s.label}
                          type="button"
                          disabled={!$}
                          onClick={() => {
                            sendCompose(s.iso);
                          }}
                          className="rounded-lg px-2.5 py-1.5 text-left text-xs text-foreground hover:bg-accent focus-visible:bg-accent focus-visible:outline-none disabled:opacity-45 cursor-pointer"
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                    <div className="mt-2 border-t border-border pt-2 px-1">
                      <div className="flex items-center gap-1.5">
                        {
                          <DatePickerField
                            size="sm"
                            fromToday={true}
                            aria-label="Send date"
                            value={k.split("T")[0]}
                            onChange={(s) =>
                              G((r) =>
                                mergeDateTimeLocal(r, {
                                  date: s,
                                }),
                              )
                            }
                            className="flex-1 bg-background"
                          />
                        }
                        <input
                          type="time"
                          aria-label="Send time"
                          value={k.split("T")[1] ?? ""}
                          onChange={(s) => {
                            const r = s.target.value;
                            G((j) =>
                              mergeDateTimeLocal(j, {
                                time: r,
                              }),
                            );
                          }}
                          className="field h-7 w-[5.75rem] shrink-0 rounded-md bg-background px-1.5 text-[11px]"
                        />
                        <button
                          type="button"
                          disabled={!k || !(new Date(k).getTime() > Date.now()) || !$}
                          onClick={() => {
                            sendCompose(new Date(k).toISOString());
                          }}
                          className="pressable h-7 shrink-0 rounded-full bg-primary px-3 text-[11px] font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-45 cursor-pointer"
                        >
                          Schedule
                        </button>
                      </div>
                    </div>
                  </AppPopoverContent>
                </AppPopover>
              }
              {!V && (
                <button
                  type="button"
                  aria-label="Show Calendar"
                  title="Calendar"
                  onClick={() => L(true)}
                  className="pressable rounded-full p-1 hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {<CalendarDays aria-hidden="true" className="size-3.5" />}
                </button>
              )}
              <label htmlFor="spark-compose-from" className="sr-only">
                Send from account
              </label>
              {
                <Select
                  name="senderAccount"
                  value={compose.accountId}
                  onValueChange={(s) =>
                    updateComposeDraft({
                      accountId: s,
                    })
                  }
                >
                  <SelectTrigger id="spark-compose-from" variant="ghost" className="max-w-[170px]">
                    <SelectValue placeholder="Send from…" />
                  </SelectTrigger>
                  <AppSelectContent side="top" align="end">
                    <AppSelectGroup>
                      {accounts.map((s) => (
                        <AppSelectItem key={s.id} value={s.id}>
                          {s.email}
                        </AppSelectItem>
                      ))}
                    </AppSelectGroup>
                  </AppSelectContent>
                </Select>
              }
              <button
                type="button"
                aria-label="Send Email"
                title={T ? `Send (${T})` : "Send"}
                disabled={!$}
                onClick={() => {
                  sendCompose();
                }}
                className="pressable flex size-7 items-center justify-center rounded-full text-primary hover:bg-accent disabled:text-muted-foreground/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <SendHorizonal aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>
        </Ke.section>
      )}
    </AnimatePresence>
  );
}
export { SparkComposerDock };
