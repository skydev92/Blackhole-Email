import { Command } from "cmdk";
import { ChevronDown, Check, Search, ArrowUp, ArrowDown, Trash, LogOut, LogIn, ChevronRight, Wifi } from "lucide-react";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import {
  useAppStore,
  getIpcErrorMessage,
  af as oe,
  AppButton,
  AppDropdownMenu,
  AppDropdownMenuTrigger,
  formatAiEffort,
  AppDropdownMenuContent,
  AppDropdownMenuItem,
  AppPopover,
  AppPopoverTrigger,
  AppPopoverContent,
  MAX_SAVED_PROMPTS,
  reportSettingSaveError,
  validatePromptDraft,
  MAX_PROMPT_NAME_LENGTH,
  MAX_PROMPT_LENGTH,
  formatNumber,
  ad as de,
  centralControlApi,
  cliAiProviders,
  apiAiProviders,
  formatChatgptPlan,
  Spinner,
  dU as et,
  dV as ee,
  dW as tt,
  splitModelEffortAndFast,
  Select,
  SelectTrigger,
  SelectValue,
  AppSelectContent,
  AppSelectSeparator,
  AppSelectGroup,
  AppSelectLabel,
  AppSelectItem,
  defaultApiModels,
  d_ as te,
  d$ as we,
  normalizeOllamaUrl,
  getDefaultAiSelection,
  formatAiSelectionLabel,
} from "../main.jsx";
import { Switch } from "./switch.jsx";
function ApiKeyField({ provider, onSaved }) {
  const n = useAppStore((x) => x.settings.aiApiKeysSaved.includes(provider)),
    i = useAppStore((x) => x.saveAppSettings),
    m = useAppStore((x) => x.showUndoBanner),
    [d, h] = React.useState(""),
    [u, f] = React.useState(false),
    S = n && !d.trim(),
    P = async () => {
      f(true);
      try {
        (await i({
          aiApiKey: d,
          aiApiKeyFor: provider,
        }),
          h(""),
          onSaved?.());
      } catch (x) {
        m(getIpcErrorMessage(x, "Couldn’t save the API key"));
      } finally {
        f(false);
      }
    };
  return (
    <div className="flex items-center gap-2">
      <input
        type="password"
        aria-label={`${oe[provider]} API key`}
        value={d}
        onChange={(x) => h(x.target.value)}
        placeholder={n ? "API key saved" : "Paste API key…"}
        disabled={u}
        className="field h-9 min-w-0 flex-1 rounded-lg bg-card px-3 text-xs"
      />
      <AppButton
        type="button"
        size="sm"
        disabled={u || (!n && !d.trim())}
        onClick={() => {
          P();
        }}
      >
        {S ? "Remove Key" : "Save Key"}
      </AppButton>
    </div>
  );
}
function ReasoningEffortSelect({ id, efforts, defaultEffort, value, onChange }) {
  return (
    <AppDropdownMenu>
      {
        <AppDropdownMenuTrigger asChild={true}>
          <button
            id={id}
            type="button"
            className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-input bg-card px-2.5 text-left text-xs text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="min-w-0 flex-1 truncate">{formatAiEffort(value, defaultEffort)}</span>
            <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
          </button>
        </AppDropdownMenuTrigger>
      }
      {jsxRuntime.jsx(AppDropdownMenuContent, {
        align: "start",
        className: "min-w-(--radix-dropdown-menu-trigger-width)",
        children: efforts.map((d) => (
          <AppDropdownMenuItem key={d || "default"} onSelect={() => onChange(d)} className="text-[13px]">
            <span>{formatAiEffort(d, defaultEffort)}</span>
            {d === value && <Check aria-hidden="true" className="size-3.5" />}
          </AppDropdownMenuItem>
        )),
      })}
    </AppDropdownMenu>
  );
}
const DEFAULT_MODEL_VALUE = "__default__",
  CUSTOM_MODEL_VALUE = "__custom__",
  MODEL_GROUPING_THRESHOLD = 13,
  MODEL_ITEM_CLASS =
    "flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] text-foreground aria-selected:bg-accent",
  MODEL_GROUP_HEADING_CLASS =
    "[&_[cmdk-group-heading]]:sticky [&_[cmdk-group-heading]]:-top-1.5 [&_[cmdk-group-heading]]:z-10 [&_[cmdk-group-heading]]:bg-popover [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground";
function getModelFamilyLabel(o) {
  const l = o.label.match(/^[A-Za-z]+/)?.[0] ?? "Other";
  return l !== l.toLowerCase() ? l : l.length <= 3 ? l.toUpperCase() : l.charAt(0).toUpperCase() + l.slice(1);
}
function matchesModelSearch(o, l, n = []) {
  const i = `${o} ${n.join(" ")}`.toLowerCase();
  return l
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((d) => i.includes(d))
    ? 1
    : 0;
}
function ModelItemLabel({ label, detail, variant }) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-1.5">
      <span className="min-w-0 truncate">
        {label}
        {detail && <span className="text-muted-foreground"> {detail}</span>}
      </span>
      {variant && (
        <span className="shrink-0 rounded-[5px] border border-border px-1.5 text-[10.5px] leading-4 font-semibold text-muted-foreground">
          {variant}
        </span>
      )}
    </span>
  );
}
function ModelPicker({
  id,
  models,
  value,
  allowDefault = true,
  allowCustom = false,
  defaultDetail,
  disabled,
  onChange,
}) {
  const [f, S] = React.useState(false),
    [P, x] = React.useState(""),
    _ = React.useRef(null),
    { pinned, groups } = React.useMemo(() => {
      const a = models ?? [],
        k = a.filter((I) => I.id === "auto"),
        b = a.filter((I) => I.id !== "auto");
      if (b.length < MODEL_GROUPING_THRESHOLD)
        return {
          pinned: k,
          groups: [
            {
              name: "",
              models: b,
            },
          ],
        };
      const y = new Map();
      for (const I of b) {
        const D = I.group ?? getModelFamilyLabel(I);
        y.set(D, [...(y.get(D) ?? []), I]);
      }
      return {
        pinned: k,
        groups: [...y].map(([I, D]) => ({
          name: I,
          models: D,
        })),
      };
    }, [models]),
    A = value ? models?.find((a) => a.id === value) : undefined,
    T = !!(value && models && !A),
    w = P.trim(),
    s =
      allowCustom && /^[^/\s]+\/[^\s]+$/.test(w) && w.length <= 180 && w !== value && !models?.some((a) => a.id === w);
  React.useEffect(() => {
    if (!f) return;
    const a = requestAnimationFrame(() => {
      _.current?.querySelector('[cmdk-item][aria-selected="true"]')?.scrollIntoView({
        block: "center",
      });
    });
    return () => cancelAnimationFrame(a);
  }, [f]);
  const r = (a) => {
      (S(false), a !== value && onChange(a));
    },
    c = (a) => (
      <Command.Item
        key={a.id}
        value={a.id}
        keywords={[a.label, a.detail ?? "", a.group ?? "", a.variant ?? "", a.about ?? ""]}
        onSelect={() => r(a.id)}
        className={MODEL_ITEM_CLASS}
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <ModelItemLabel label={a.label} detail={a.detail} variant={a.variant} />
          {a.about && <span className="line-clamp-2 text-[11px] leading-snug text-muted-foreground">{a.about}</span>}
        </span>
        {a.id === value && <Check aria-hidden="true" className="size-3.5 shrink-0" />}
      </Command.Item>
    );
  return (
    <AppPopover
      open={f}
      onOpenChange={(a) => {
        (a && allowCustom && x(""), S(a));
      }}
    >
      <AppPopoverTrigger asChild={true}>
        <button
          id={id}
          type="button"
          disabled={disabled || (!models && !allowCustom)}
          className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-input bg-card px-2.5 text-left text-xs text-foreground cursor-pointer disabled:cursor-default disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {models ? (
            A ? (
              <ModelItemLabel label={A.label} detail={A.detail} variant={A.variant} />
            ) : value ? (
              <ModelItemLabel label={value} />
            ) : allowDefault ? (
              <ModelItemLabel label="Default" detail={defaultDetail} />
            ) : (
              <span className="min-w-0 flex-1 truncate text-muted-foreground">Choose a model</span>
            )
          ) : (
            <span className="min-w-0 flex-1 truncate text-muted-foreground">
              {disabled ? "Not used" : "Loading models…"}
            </span>
          )}
          <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        </button>
      </AppPopoverTrigger>
      <AppPopoverContent align="end" className="w-[22rem] p-0">
        <Command
          filter={matchesModelSearch}
          defaultValue={value || (allowDefault ? DEFAULT_MODEL_VALUE : undefined)}
          loop={true}
        >
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <Command.Input
              autoFocus={true}
              aria-label="Search models"
              placeholder="Search models"
              onValueChange={(a) => {
                (allowCustom && x(a),
                  requestAnimationFrame(() =>
                    _.current?.scrollTo({
                      top: 0,
                    }),
                  ));
              }}
              className="h-10 w-full bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none"
            />
          </div>
          <Command.List ref={_} className="max-h-80 overflow-y-auto overscroll-contain p-1.5 [overflow-anchor:none]">
            <Command.Empty className="py-6 text-center text-xs text-muted-foreground">No models match.</Command.Empty>
            {allowDefault && (
              <Command.Item
                value={DEFAULT_MODEL_VALUE}
                keywords={["Default", defaultDetail]}
                onSelect={() => r("")}
                className={MODEL_ITEM_CLASS}
              >
                <ModelItemLabel label="Default" detail={defaultDetail} />
                {!value && <Check aria-hidden="true" className="size-3.5 shrink-0" />}
              </Command.Item>
            )}
            {T &&
              c({
                id: value,
                label: value,
                detail: "Saved earlier",
              })}
            {pinned.map(c)}
            {(allowDefault || T || pinned.length > 0) && groups.some((a) => a.models.length > 0) && (
              <Command.Separator className="-mx-1.5 my-1.5 h-px bg-border" />
            )}
            {groups.map((a) =>
              a.name ? (
                <Command.Group key={a.name} heading={a.name} className={MODEL_GROUP_HEADING_CLASS}>
                  {a.models.map(c)}
                </Command.Group>
              ) : (
                a.models.map(c)
              ),
            )}
            {s && (
              <Command.Item
                value={CUSTOM_MODEL_VALUE}
                keywords={[w]}
                onSelect={() => r(w)}
                className={MODEL_ITEM_CLASS}
              >
                <ModelItemLabel label="Use model ID" detail={w} />
              </Command.Item>
            )}
          </Command.List>
        </Command>
      </AppPopoverContent>
    </AppPopover>
  );
}
const emptyReplyPromptDraft = {
  editingId: null,
  name: "",
  prompt: "",
};
function CustomReplyPromptsEditor() {
  const o = useAppStore((s) => s.settings.customReplyPrompts),
    l = useAppStore((s) => s.setCustomReplyPrompts),
    [n, i] = React.useState(emptyReplyPromptDraft),
    [m, d] = React.useState({}),
    h = React.useRef(null),
    { editingId, name, prompt } = n,
    P = editingId !== null,
    x = !P && o.length >= MAX_SAVED_PROMPTS,
    _ = () => {
      (i(emptyReplyPromptDraft), d({}));
    },
    U = (s) => {
      (i({
        editingId: s.id,
        name: s.name,
        prompt: s.prompt,
      }),
        d({}));
      const r = () => {
        (h.current?.scrollIntoView({
          block: "nearest",
        }),
          h.current?.focus());
      };
      h.current?.disabled ? requestAnimationFrame(r) : r();
    },
    g = (s, r) => {
      const c = l(s);
      (reportSettingSaveError(c), r && c.catch(r));
    },
    A = () => {
      const s = useAppStore.getState().settings.customReplyPrompts;
      if (!P && s.length >= MAX_SAVED_PROMPTS) return;
      const r = editingId ? s.filter((b) => b.id !== editingId) : s,
        c = validatePromptDraft(
          {
            name,
            prompt,
          },
          r,
        );
      if (!c.ok) {
        d(c.errors);
        return;
      }
      let a;
      if (editingId !== null) {
        if (s.some((y) => y.id === editingId))
          a = s.map((y) =>
            y.id === editingId
              ? {
                  ...y,
                  name: c.name,
                  prompt: c.prompt,
                }
              : y,
          );
        else {
          if (s.length >= MAX_SAVED_PROMPTS) {
            d({
              name: "That prompt was removed and the list is full.",
            });
            return;
          }
          a = [
            ...s,
            {
              id: editingId,
              name: c.name,
              prompt: c.prompt,
            },
          ];
        }
      } else
        a = [
          ...s,
          {
            id: `prompt-${crypto.randomUUID()}`,
            name: c.name,
            prompt: c.prompt,
          },
        ];
      const k = n;
      (_(),
        g(a, () => {
          i((b) => (b.editingId === null && b.name === "" && b.prompt === "" ? k : b));
        }));
    },
    T = (s, r) => {
      const c = useAppStore.getState().settings.customReplyPrompts,
        a = c.findIndex((y) => y.id === s);
      if (a === -1 || a + r < 0 || a + r >= c.length) return;
      const k = [...c],
        [b] = k.splice(a, 1);
      (k.splice(a + r, 0, b), g(k));
    },
    w = (s) => {
      const r = useAppStore.getState().settings.customReplyPrompts;
      (editingId === s && _(), g(r.filter((c) => c.id !== s)));
    };
  return (
    <div className="rounded-xl border border-border bg-secondary/25 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-xs font-bold text-foreground">Custom Reply Prompts</h3>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Save your own one-click instructions for +ai. They appear next to quick replies under each email and in the
            composer’s chip bar and +ai menu.
          </p>
        </div>
        <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
          {o.length}
          {" / "}
          {MAX_SAVED_PROMPTS}
        </span>
      </div>
      <div className="mt-3 flex flex-col gap-2.5">
        <div className="flex flex-col gap-1">
          <label htmlFor="reply-prompt-name" className="text-xs font-medium text-foreground">
            {P ? "Edit prompt label" : "Prompt label"}
          </label>
          <input
            ref={h}
            id="reply-prompt-name"
            type="text"
            maxLength={MAX_PROMPT_NAME_LENGTH}
            disabled={x}
            value={name}
            aria-invalid={!!m.name}
            aria-describedby={m.name ? "reply-prompt-name-error" : undefined}
            onChange={(s) => {
              const r = s.target.value;
              (i((c) => ({
                ...c,
                name: r,
              })),
                m.name &&
                  d((c) => ({
                    ...c,
                    name: undefined,
                  })));
            }}
            placeholder={"e.g. Push to next week, Rate & remote, Warm decline…"}
            className="field h-8 rounded-lg bg-card px-2.5 text-xs"
          />
          {m.name && (
            <p id="reply-prompt-name-error" role="alert" className="text-[11px] text-destructive">
              {m.name}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="reply-prompt-body" className="text-xs font-medium text-foreground">
            Instruction for +ai
          </label>
          <textarea
            id="reply-prompt-body"
            rows={3}
            maxLength={MAX_PROMPT_LENGTH}
            disabled={x}
            value={prompt}
            aria-invalid={!!m.prompt}
            aria-describedby={m.prompt ? "reply-prompt-body-error" : "reply-prompt-body-count"}
            onChange={(s) => {
              const r = s.target.value;
              (i((c) => ({
                ...c,
                prompt: r,
              })),
                m.prompt &&
                  d((c) => ({
                    ...c,
                    prompt: undefined,
                  })));
            }}
            placeholder="Politely ask to reschedule to next Tuesday or Wednesday afternoon and keep it under 3 sentences."
            className="field resize-y rounded-lg bg-card p-2.5 text-xs leading-relaxed"
          />
          <div className="flex items-center justify-between gap-3">
            {m.prompt ? (
              <p id="reply-prompt-body-error" role="alert" className="text-[11px] text-destructive">
                {m.prompt}
              </p>
            ) : (
              <p id="reply-prompt-body-count" className="text-[11px] tabular-nums text-muted-foreground">
                {formatNumber(prompt.length)}
                {" / "}
                {formatNumber(MAX_PROMPT_LENGTH)}
                <span className="sr-only">{" characters"}</span>
              </p>
            )}
            <div className="ml-auto flex items-center gap-2">
              {P && (
                <AppButton type="button" size="sm" variant="ghost" onClick={_}>
                  Cancel
                </AppButton>
              )}
              <AppButton type="button" size="sm" disabled={x || !name.trim() || !prompt.trim()} onClick={A}>
                {P ? "Update Prompt" : "Save Prompt"}
              </AppButton>
            </div>
          </div>
          {x && (
            <p className="text-[11px] text-muted-foreground">
              {"Up to "}
              {MAX_SAVED_PROMPTS}
              {" custom reply prompts. Edit or remove one to add another."}
            </p>
          )}
        </div>
      </div>
      {o.length === 0 ? (
        <p className="mt-3 border-t border-border pt-3 text-[11px] text-muted-foreground">
          No custom reply prompts yet. Add one above to show it as a one-click reply button.
        </p>
      ) : (
        <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
          {o.map((s, r) => (
            <div
              key={s.id}
              className={de(
                "flex items-start justify-between gap-3 rounded-xl border p-3",
                n.editingId === s.id ? "border-primary/50 bg-accent/30" : "border-border bg-card",
              )}
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-foreground">{s.name}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-foreground/85">{s.prompt}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label={`Move ${s.name} up`}
                  title="Move up"
                  disabled={r === 0}
                  onClick={() => T(s.id, -1)}
                  className="pressable flex size-7 items-center justify-center rounded-md text-muted-foreground enabled:hover:bg-secondary enabled:hover:text-foreground disabled:opacity-35 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {<ArrowUp aria-hidden="true" className="size-3.5" />}
                </button>
                <button
                  type="button"
                  aria-label={`Move ${s.name} down`}
                  title="Move down"
                  disabled={r === o.length - 1}
                  onClick={() => T(s.id, 1)}
                  className="pressable flex size-7 items-center justify-center rounded-md text-muted-foreground enabled:hover:bg-secondary enabled:hover:text-foreground disabled:opacity-35 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {<ArrowDown aria-hidden="true" className="size-3.5" />}
                </button>
                <AppButton type="button" size="sm" variant="outline" onClick={() => U(s)}>
                  Edit
                </AppButton>
                <button
                  type="button"
                  aria-label={`Delete ${s.name}`}
                  title="Delete"
                  onClick={() => w(s.id)}
                  className="pressable flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {<Trash aria-hidden="true" className="size-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
let pendingCliDetection = null;
function useDetectedAiClis() {
  const [o, l] = React.useState(null);
  return (
    React.useEffect(() => {
      let n = false;
      return (
        (pendingCliDetection ??= centralControlApi.detectAiClis().finally(() => {
          pendingCliDetection = null;
        })),
        pendingCliDetection.then((i) => {
          n || l(i);
        }),
        () => {
          n = true;
        }
      );
    }, []),
    o
  );
}
const FIELD_CLASS = "field h-9 w-full rounded-lg bg-card px-2.5 text-xs",
  providerGroups = [
    {
      label: "Local model",
      providers: ["ollama"],
    },
    {
      label: "Your ChatGPT plan",
      providers: ["chatgpt"],
    },
    {
      label: "AI tools on this PC",
      providers: cliAiProviders,
    },
    {
      label: "API key",
      providers: apiAiProviders,
    },
  ],
  SERVER_DEFAULT_VALUE = "server-default",
  ollamaKeepAliveOptions = [
    {
      value: "",
      label: "Server default",
    },
    {
      value: "5m",
      label: "5 minutes",
    },
    {
      value: "30m",
      label: "30 minutes",
    },
    {
      value: "1h",
      label: "1 hour",
    },
    {
      value: "-1",
      label: "Keep it loaded",
    },
    {
      value: "0",
      label: "Unload after each answer",
    },
  ];
function LabeledField({ id, label: l, hint, children }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-foreground">
        {l}
      </label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}
function CommitOnBlurInput({ value, onCommit, ...n }) {
  return (
    <input
      key={value}
      {...n}
      defaultValue={value}
      onBlur={(i) => {
        i.currentTarget.value !== value && onCommit(i.currentTarget.value);
      }}
      onKeyDown={(i) => {
        i.key === "Enter" && i.currentTarget.blur();
      }}
    />
  );
}
function parseNonNegativeNumber(o, { integer = false } = {}) {
  if (!o.trim()) return null;
  const n = Number(o);
  return !Number.isFinite(n) || n < 0 ? null : integer ? Math.round(n) : n;
}
function UsePortButton({ url, onUse, className }) {
  return (
    <AppButton size="sm" variant="outline" className={de("w-fit", className)} title={url} onClick={() => onUse(url)}>
      {"Use port "}
      {new URL(url).port}
    </AppButton>
  );
}
const modelListCache = new Map();
function ChatgptAccountSection() {
  const o = useAppStore((u) => u.settings.chatgptAccount),
    [l, n] = React.useState(false),
    [i, m] = React.useState(null),
    d = async () => {
      (m(null), n(true));
      try {
        const u = await centralControlApi.signInChatgpt?.();
        u &&
          useAppStore.setState({
            settings: u,
          });
      } catch (u) {
        const f = getIpcErrorMessage(u, "Couldn’t sign in with ChatGPT. Try again.");
        f !== "Stopped" && m(f);
      } finally {
        n(false);
      }
    },
    h = async () => {
      m(null);
      try {
        const u = await centralControlApi.signOutChatgpt?.();
        u &&
          useAppStore.setState({
            settings: u,
          });
      } catch (u) {
        m(getIpcErrorMessage(u, "Couldn’t sign out. Try again."));
      }
    };
  return (
    <div className="mt-3 rounded-lg border border-border bg-card px-3 py-2.5">
      <div className="flex items-center justify-between gap-3">
        {o ? (
          <>
            <p className="min-w-0 text-[11px] text-muted-foreground">
              Signed in
              {o.email && (
                <>
                  {" "}
                  {"as"}{" "}
                  <span translate="no" className="font-semibold text-foreground">
                    {o.email}
                  </span>
                </>
              )}
              {o.plan ? ` · ${formatChatgptPlan(o.plan)}` : ""}. Answers count toward your plan’s Codex limits.
            </p>
            <AppButton
              size="sm"
              variant="outline"
              onClick={() => {
                h();
              }}
            >
              {<LogOut aria-hidden="true" />}
              Sign Out
            </AppButton>
          </>
        ) : l ? (
          <>
            <p role="status" className="flex min-w-0 items-center gap-2 text-[11px] text-muted-foreground">
              {<Spinner size={14} />}
              Sign in on the page that opened in your browser, then come back here.
            </p>
            <AppButton
              size="sm"
              variant="outline"
              onClick={() => {
                centralControlApi.cancelChatgptSignIn?.();
              }}
            >
              Cancel
            </AppButton>
          </>
        ) : (
          <>
            <p className="min-w-0 text-[11px] text-muted-foreground">
              Answers with your ChatGPT plan, through ChatGPT’s Codex service: no API key, nothing to install. You sign
              in on OpenAI’s own page, in your browser.
            </p>
            <AppButton
              size="sm"
              onClick={() => {
                d();
              }}
            >
              {<LogIn aria-hidden="true" />}
              Sign In with ChatGPT
            </AppButton>
          </>
        )}
      </div>
      {i && (
        <p role="alert" className="mt-2 text-[11px] text-destructive">
          {i}
        </p>
      )}
    </div>
  );
}
function AiProviderChooser({ idPrefix, testTarget, clis, choice, allowedProviders, allowCustomModel, onChoose }) {
  const u = useAppStore((t) => t.settings),
    f = useAppStore((t) => t.saveAppSettings),
    S = useAppStore((t) => t.showBrowserSite),
    [P, x] = React.useState(0),
    [_, U] = React.useState(null),
    [g, A] = React.useState(null),
    T = React.useRef(0),
    w = () => {
      (T.current++, A(null));
    },
    s = (t) => `${idPrefix}-${t}`,
    r = choice.provider,
    c =
      r === "ollama"
        ? `ollama ${u.ollamaUrl}`
        : r === "chatgpt" && u.chatgptAccount
          ? `chatgpt ${u.chatgptAccount.email ?? "signed in"}`
          : r;
  React.useEffect(() => {
    let t = false;
    return (
      centralControlApi.listAiModels(r).then(
        (j) => {
          (modelListCache.set(c, j),
            t ||
              U({
                source: c,
                list: j,
              }));
        },
        (j) => {
          t ||
            U({
              source: c,
              list: {
                models: [],
                error: getIpcErrorMessage(j, "Couldn’t list its models."),
              },
            });
        },
      ),
      () => {
        t = true;
      }
    );
  }, [r, c, P]);
  const a = providerGroups
      .map((t) => ({
        label: t.label,
        providers: t.providers.filter((j) => et(j, allowedProviders, r)),
      }))
      .filter((t) => t.providers.length > 0),
    k = oe[r],
    b = ee(r) ? clis?.find((t) => t.id === r) : undefined,
    y = tt(r),
    I = (t) => {
      (w(),
        onChoose({
          provider: t,
          model: "",
          effort: "",
          fast: false,
        }));
    },
    D = async () => {
      const t = ++T.current;
      A("running");
      let j;
      try {
        j = await centralControlApi.testAiProvider(testTarget);
      } catch (N) {
        j = {
          ok: false,
          message: getIpcErrorMessage(N, "The test couldn’t run. Try again."),
        };
      }
      t === T.current && A(j);
    },
    W = (t) => {
      reportSettingSaveError(
        f({
          ollamaOptions: {
            ...u.ollamaOptions,
            ...t,
          },
        }),
      );
    },
    ce = (t) => {
      (w(),
        reportSettingSaveError(
          f({
            ollamaUrl: t,
          }),
        ));
    },
    E = (_?.source === c ? _.list : null) ?? modelListCache.get(c) ?? null,
    $ = E?.models ?? [],
    H = r === "cursor-cli" && !$.some((t) => t.id === choice.model) ? splitModelEffortAndFast(choice.model) : null,
    C =
      H && $.some((t) => t.id === H.model)
        ? H
        : {
            model: choice.model,
            effort: choice.effort,
            fast: choice.fast,
          },
    G = $.find((t) => t.id === C.model),
    X = $.find((t) => t.isDefault),
    ue = G?.efforts ?? [],
    Z = G?.fastEfforts ?? [],
    Q = Z.includes(C.effort),
    Me = (t) => {
      const j = $.find((De) => De.id === t),
        N = j?.efforts ?? [],
        B = N.includes(C.effort) ? C.effort : N.includes("") ? "" : N.includes("medium") ? "medium" : (N[0] ?? ""),
        J = C.fast && !!j?.fastEfforts?.includes(B);
      onChoose({
        provider: r,
        model: t,
        effort: B,
        fast: J,
      });
    },
    Re = (t) => {
      onChoose({
        provider: r,
        model: C.model,
        effort: t,
        fast: C.fast && Z.includes(t),
      });
    },
    Le =
      r === "ollama" && E && !E.error
        ? G
          ? G.loaded
            ? "Loaded on the Ollama server."
            : "On the Ollama server. It loads on first use, which can take a while."
          : "Choose one of the models on the Ollama server."
        : undefined,
    { temperature, contextLength, maxTokens, keepAlive } = u.ollamaOptions;
  return (
    <>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <LabeledField id={s("provider")} label="Provider">
          {
            <Select value={r} onValueChange={(t) => I(t)}>
              <SelectTrigger id={s("provider")} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <AppSelectContent>
                {a.map((t, j) => (
                  <React.Fragment key={t.label}>
                    {j > 0 && <AppSelectSeparator />}
                    <AppSelectGroup>
                      {<AppSelectLabel>{t.label}</AppSelectLabel>}
                      {t.providers.map((N) => {
                        const B = ee(N) && clis !== null && !clis.find((J) => J.id === N)?.path;
                        return (
                          <AppSelectItem key={N} value={N} disabled={B && r !== N}>
                            {N === "gemini" ? "Google Gemini" : oe[N]}
                            {B ? " (not installed)" : ""}
                          </AppSelectItem>
                        );
                      })}
                    </AppSelectGroup>
                  </React.Fragment>
                ))}
              </AppSelectContent>
            </Select>
          }
        </LabeledField>
        <LabeledField id={s("model")} label="Model" hint={Le}>
          <ModelPicker
            id={s("model")}
            models={E?.models ?? null}
            value={C.model}
            allowDefault={r !== "ollama"}
            allowCustom={allowCustomModel && r === "openrouter"}
            defaultDetail={
              y
                ? defaultApiModels[r]
                : X
                  ? [X.label, X.variant].filter(Boolean).join(" · ")
                  : te(r)
                    ? "Your plan’s first model"
                    : we(r)
                      ? "What ChatGPT picks"
                      : `${k}'s own setting`
            }
            onChange={Me}
          />
        </LabeledField>
        {ue.length > 0 && (
          <LabeledField id={s("effort")} label="Effort">
            {
              <ReasoningEffortSelect
                id={s("effort")}
                efforts={ue}
                defaultEffort={G?.defaultEffort}
                value={C.effort}
                onChange={Re}
              />
            }
          </LabeledField>
        )}
        {Z.length > 0 && (
          <LabeledField id={s("fast")} label="Fast">
            <div className="flex h-9 items-center justify-between gap-2 rounded-lg border border-input bg-card px-2.5">
              <span className="truncate text-xs text-muted-foreground">
                {Q ? "Quicker answers" : "Not offered at this effort"}
              </span>
              {
                <Switch
                  id={s("fast")}
                  checked={C.fast && Q}
                  disabled={!Q}
                  onCheckedChange={(t) =>
                    onChoose({
                      provider: r,
                      model: C.model,
                      effort: C.effort,
                      fast: t,
                    })
                  }
                />
              }
            </div>
          </LabeledField>
        )}
      </div>
      {r === "ollama" && (
        <div className="mt-3">
          <LabeledField
            id={s("ollama-url")}
            label="Ollama server URL"
            hint="Enter the server root. Do not include /v1 or /api/chat."
          >
            {
              <CommitOnBlurInput
                id={s("ollama-url")}
                type="url"
                inputMode="url"
                spellCheck={false}
                autoComplete="off"
                placeholder="http://localhost:11434"
                value={u.ollamaUrl}
                onCommit={(t) =>
                  reportSettingSaveError(
                    f({
                      ollamaUrl: normalizeOllamaUrl(t),
                    }),
                  )
                }
                className={FIELD_CLASS}
              />
            }
          </LabeledField>
        </div>
      )}
      {E?.error && !(te(r) && !u.chatgptAccount) && (
        <p role="status" className="mt-2 text-[11px] text-destructive">
          {E.error}
        </p>
      )}
      {r === "ollama" && E?.suggestedOllamaUrl && (
        <UsePortButton url={E.suggestedOllamaUrl} onUse={ce} className="mt-2" />
      )}
      {ee(r) && (
        <p className="mt-3 text-[11px] text-muted-foreground">
          {clis === null
            ? `Looking for ${k} on this PC…`
            : b?.path
              ? `Found on this PC${b.version ? ` (${b.version})` : ""}. It answers with your own ${k} sign-in, read-only, with its tools turned off, in an empty folder. Each answer takes a few seconds.`
              : `${k} isn't installed on this PC. Install it, sign in once in a terminal, then reopen Settings.`}
        </p>
      )}
      {we(r) && (
        <p className="mt-3 text-[11px] text-muted-foreground">
          {
            "It answers with the ChatGPT you signed in to on the Browser’s ChatGPT tab, no CLI or API key, in a Temporary Chat out of sight that ChatGPT keeps in neither your history nor its memory. Two are asked at once, each in a few seconds."
          }{" "}
          <button
            type="button"
            onClick={() => S("chatgpt")}
            className="rounded-sm font-semibold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Sign in on the ChatGPT tab
          </button>
        </p>
      )}
      {te(r) && <ChatgptAccountSection />}
      {y && <div className="mt-3">{<ApiKeyField key={r} provider={r} onSaved={() => x((t) => t + 1)} />}</div>}
      {r === "openrouter" && (
        <p className="mt-2 text-[11px] text-muted-foreground">
          {
            "One key for hundreds of models from OpenAI, Anthropic, Google, Meta, DeepSeek and more, paid from your OpenRouter credits. Create one at"
          }{" "}
          <a
            href="https://openrouter.ai/keys"
            target="_blank"
            rel="noreferrer"
            className="rounded font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            openrouter.ai/keys
          </a>
          .
        </p>
      )}
      {r === "deepseek" && (
        <p className="mt-2 text-[11px] text-muted-foreground">
          {
            "Paid as you go from your DeepSeek balance. DeepSeek Reasoner thinks before it answers, so it takes longer. Create a key at"
          }{" "}
          <a
            href="https://platform.deepseek.com/api_keys"
            target="_blank"
            rel="noreferrer"
            className="rounded font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            platform.deepseek.com
          </a>
          .
        </p>
      )}
      {r === "ollama" && (
        <details className="group mt-3 border-t border-border pt-3">
          <summary
            className={
              "flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-sm text-xs text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
            }
          >
            {
              <ChevronRight
                aria-hidden="true"
                className="size-3.5 transition-transform duration-150 group-open:rotate-90"
              />
            }
            Advanced inference settings
          </summary>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <LabeledField id={s("ollama-temperature")} label="Temperature" hint="0 is focused; 1 or more, more varied.">
              {
                <CommitOnBlurInput
                  id={s("ollama-temperature")}
                  type="number"
                  min={0}
                  max={2}
                  step={0.1}
                  placeholder="Model default"
                  value={temperature === null ? "" : String(temperature)}
                  onCommit={(t) =>
                    W({
                      temperature: parseNonNegativeNumber(t),
                    })
                  }
                  className={FIELD_CLASS}
                />
              }
            </LabeledField>
            <LabeledField id={s("ollama-context")} label="Context length" hint="Tokens the model reads at once.">
              {
                <CommitOnBlurInput
                  id={s("ollama-context")}
                  type="number"
                  min={512}
                  step={1024}
                  placeholder="Server default"
                  value={contextLength === null ? "" : String(contextLength)}
                  onCommit={(t) =>
                    W({
                      contextLength: parseNonNegativeNumber(t, {
                        integer: true,
                      }),
                    })
                  }
                  className={FIELD_CLASS}
                />
              }
            </LabeledField>
            <LabeledField id={s("ollama-max-tokens")} label="Longest reply" hint="In tokens.">
              {
                <CommitOnBlurInput
                  id={s("ollama-max-tokens")}
                  type="number"
                  min={16}
                  step={256}
                  placeholder="No limit"
                  value={maxTokens === null ? "" : String(maxTokens)}
                  onCommit={(t) =>
                    W({
                      maxTokens: parseNonNegativeNumber(t, {
                        integer: true,
                      }),
                    })
                  }
                  className={FIELD_CLASS}
                />
              }
            </LabeledField>
            <LabeledField id={s("ollama-keep-alive")} label="Keep the model loaded" hint="After each answer.">
              {
                <Select
                  value={keepAlive || SERVER_DEFAULT_VALUE}
                  onValueChange={(t) =>
                    W({
                      keepAlive: t === SERVER_DEFAULT_VALUE ? "" : t,
                    })
                  }
                >
                  <SelectTrigger id={s("ollama-keep-alive")} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <AppSelectContent>
                    <AppSelectGroup>
                      {ollamaKeepAliveOptions.map((t) => (
                        <AppSelectItem key={t.value} value={t.value || SERVER_DEFAULT_VALUE}>
                          {t.label}
                        </AppSelectItem>
                      ))}
                    </AppSelectGroup>
                  </AppSelectContent>
                </Select>
              }
            </LabeledField>
          </div>
        </details>
      )}
      <div className="mt-3 flex flex-col gap-2">
        <AppButton
          variant="outline"
          className="w-full"
          disabled={g === "running"}
          onClick={() => {
            D();
          }}
        >
          {<Wifi aria-hidden="true" />}
          {g === "running" ? "Testing…" : "Test connection"}
        </AppButton>
        {g !== null && g !== "running" && (
          <p role="status" className={de("text-[11px]", g.ok ? "text-success" : "text-destructive")}>
            {g.message}
          </p>
        )}
        {r === "ollama" && g !== null && g !== "running" && g.suggestedOllamaUrl && !E?.suggestedOllamaUrl && (
          <UsePortButton url={g.suggestedOllamaUrl} onUse={ce} />
        )}
      </div>
    </>
  );
}
function AiProviderSettings() {
  const o = useAppStore((d) => d.settings),
    l = useAppStore((d) => d.saveAppSettings),
    n = useDetectedAiClis(),
    i = getDefaultAiSelection(o),
    m = o.aiSortingProvider;
  return (
    <>
      <div className="rounded-xl border border-border bg-secondary/25 p-4">
        <h3 className="text-xs font-bold text-foreground">Spark +ai Provider</h3>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {
            "It writes summaries and quick replies, helps you write, and answers +ai. Use a local model on an Ollama server, your ChatGPT plan, an AI tool you already have on this PC,"
          }
          {""}
          {" or an API key."}
        </p>
        <AiProviderChooser
          idPrefix="ai"
          testTarget="default"
          clis={n}
          choice={i}
          onChoose={(d) =>
            reportSettingSaveError(
              l({
                aiProvider: d.provider,
                aiModel: d.model,
                aiEffort: d.effort,
                aiFast: d.fast,
              }),
            )
          }
        />
      </div>
      {<CustomReplyPromptsEditor />}
      <div className="rounded-xl border border-border bg-secondary/25 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-foreground">AI Sorting Provider</h3>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              It sorts your mail into categories and checks the rules that have no provider of their own. Each rule on
              the AI Agents page can have its own.{m ? "" : ` Now the +ai provider: ${formatAiSelectionLabel(i)}.`}
            </p>
          </div>
          <label className="flex shrink-0 items-center gap-2 text-xs text-foreground">
            Same as +ai
            {
              <Switch
                checked={!m}
                onCheckedChange={(d) =>
                  reportSettingSaveError(
                    l({
                      aiSortingProvider: d ? null : i,
                    }),
                  )
                }
              />
            }
          </label>
        </div>
        {m && (
          <AiProviderChooser
            idPrefix="ai-sorting"
            testTarget="sorting"
            clis={n}
            choice={m}
            onChoose={(d) =>
              reportSettingSaveError(
                l({
                  aiSortingProvider: d,
                }),
              )
            }
          />
        )}
      </div>
      <div className="rounded-xl border border-border bg-secondary/25 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-foreground">Notes on Calendar Events</h3>
            <p className="mt-0.5 text-[11px] text-pretty text-muted-foreground">
              A short note on each event, shown when you point at it on the calendar: for an interview, the role, the
              company, the stage and who you’ll meet. The AI sorting provider writes them from the event and the emails
              about it, two weeks ahead. Edit any of them; the AI leaves yours as they are.
            </p>
          </div>
          {
            <Switch
              aria-label="Notes on calendar events"
              checked={o.eventNotes}
              onCheckedChange={(d) =>
                reportSettingSaveError(
                  l({
                    eventNotes: d,
                  }),
                )
              }
            />
          }
        </div>
      </div>
    </>
  );
}
export { AiProviderSettings, AiProviderChooser, useDetectedAiClis };
