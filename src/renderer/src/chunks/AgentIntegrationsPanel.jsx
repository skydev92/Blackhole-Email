import { Bot, Copy, Download, KeyRound, ShieldCheck } from "lucide-react";
import React from "react";
import {
  useAppStore,
  centralControlApi,
  getIpcErrorMessage,
  AppButton,
  Spinner,
  Select,
  SelectTrigger,
  SelectValue,
  AppSelectContent,
  AppSelectGroup,
  AppSelectItem,
  formatMonthDayTime,
  agentRequestsDialog,
} from "../main.jsx";
import { Switch } from "./switch.jsx";
import { GrantPicker } from "./AgentRequests.jsx";
import { droppedEdits, snippets } from "./agent-ui.js";

const INPUT_CLASS = "field h-8 w-full rounded-lg bg-card px-2.5 text-xs",
  TEXTAREA_CLASS = "field w-full rounded-lg bg-card px-2.5 py-2 text-xs",
  CARD_CLASS = "flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3.5 text-left",
  CODE_CLASS = "whitespace-pre-wrap break-all rounded-lg bg-secondary px-3 py-2 font-mono text-[10.5px] text-foreground",
  INLINE_CODE_CLASS = "rounded bg-secondary px-1 py-px font-mono text-[10.5px] text-foreground",
  LINK_CLASS =
    "rounded-sm text-[11px] font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  DANGER_LINK_CLASS =
    "rounded-sm text-[11px] font-medium text-destructive hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  ERROR_CLASS = "rounded-lg bg-destructive-soft px-3 py-2 text-[11px] text-destructive-soft-foreground",
  NOTE_CLASS = "rounded-lg bg-secondary px-3 py-2 text-[11px] text-foreground",
  SUMMARY_CLASS =
    "w-fit cursor-pointer rounded-sm text-xs font-bold text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const RESULT_CLASS = { ok: "shrink-0 text-muted-foreground" };
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DOMAIN_LABELS = {
  app: "App and accounts",
  mail: "Reading mail",
  organize: "Organizing mail",
  compose: "Drafts and sending",
  calendar: "Calendar",
  contacts: "Contacts",
  rules: "AI rules",
  profiles: "Profiles, signatures, templates",
  jobs: "Job tracker (full edition)",
};
const AUTO_SEND = {
  off: "Always ask me",
  own_accounts: "Only to my own addresses",
  domains: "Only to these domains",
};

async function copy(text, what) {
  await navigator.clipboard.writeText(text);
  useAppStore.getState().showUndoBanner(`Copied ${what}`);
}

function CopyButton({ text, what, label }) {
  return (
    <AppButton type="button" size="sm" variant="outline" aria-label={label} onClick={() => copy(text, what)}>
      <Copy aria-hidden="true" />
      Copy
    </AppButton>
  );
}

function useAgentState() {
  const [state, setState] = React.useState(null),
    [error, setError] = React.useState(null),
    reload = React.useCallback(
      () =>
        centralControlApi
          .agentState()
          .then((s) => (setState(s), setError(null)))
          .catch((err) => setError(getIpcErrorMessage(err, "Couldn’t read the AI agent settings"))),
      [],
    );
  React.useEffect(() => {
    reload();
    return centralControlApi.onAgentRequests?.(() => reload());
  }, [reload]);
  return [state, reload, error];
}

/** Runs an action, shows its error, and reloads the state after. */
function useAction(reload) {
  const [busy, setBusy] = React.useState(false),
    [error, setError] = React.useState(null),
    run = async (work, fallback) => {
      setBusy(true);
      setError(null);
      try {
        const out = await work();
        await reload();
        return out;
      } catch (err) {
        setError(getIpcErrorMessage(err, fallback));
        return undefined;
      } finally {
        setBusy(false);
      }
    };
  return { busy, error, run };
}

function ServerCard({ state, reload }) {
  const { status, settings } = state,
    [port, setPort] = React.useState(String(settings.port)),
    { busy, error, run } = useAction(reload);
  return (
    <div className={CARD_CLASS}>
      <div className="flex items-center gap-3">
        <Bot aria-hidden="true" className="size-4 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <label htmlFor="allow-agents" className="text-xs font-semibold text-foreground">
            Allow AI agents
          </label>
          <p className="text-[11px] text-muted-foreground">
            Agents such as Claude Code, Codex and Cursor connect over MCP on this computer only, with the permissions you
            give each one.
          </p>
        </div>
        <Switch
          id="allow-agents"
          checked={settings.enabled}
          disabled={busy}
          onCheckedChange={(on) => run(() => centralControlApi.agentSaveSettings({ enabled: on }), "Couldn’t change that")}
        />
      </div>
      {settings.enabled ? (
        <div className="flex flex-col gap-2 border-t border-border pt-3 text-[11px] text-muted-foreground">
          <span>
            {status.running ? (
              <>
                {"Running at "}
                <span className={INLINE_CODE_CLASS}>{status.url}</span>
                {status.sessions ? ` · ${status.sessions} connected now` : ""}
              </>
            ) : (
              "Not running."
            )}
          </span>
          {status.usingFallbackPort ? (
            <p className={NOTE_CLASS}>
              Port {status.preferredPort} was taken, so it’s using {status.port} for now. Clients set up with the old port
              need the new address, or the bridge, which finds the port by itself.
            </p>
          ) : null}
          {status.error ? (
            <p role="alert" className={ERROR_CLASS}>
              {status.error}
            </p>
          ) : null}
          {status.url ? (
            <div>
              <CopyButton text={status.url} what="the address" label="Copy server address" />
            </div>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center justify-end gap-2 text-[11px]">
        <label htmlFor="agent-port" className="text-foreground">
          Port
        </label>
        <input
          id="agent-port"
          value={port}
          inputMode="numeric"
          onChange={(e) => setPort(e.target.value.replace(/\D/g, "").slice(0, 5))}
          className="field h-7 w-24 rounded-lg bg-card px-2.5 text-xs"
        />
        <AppButton
          type="button"
          size="sm"
          variant="outline"
          disabled={busy || !port || (Number(port) === settings.port && !status.usingFallbackPort)}
          onClick={() => run(() => centralControlApi.agentSaveSettings({ port: Number(port) }), "Couldn’t change the port")}
        >
          Change
        </AppButton>
      </div>
      {error ? (
        <p role="alert" className={ERROR_CLASS}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SetupCard({ state, token }) {
  const list = snippets(state, token),
    [chosen, setChosen] = React.useState(list[0].id),
    [message, setMessage] = React.useState(null),
    [connecting, setConnecting] = React.useState(false),
    shown = list.find((s) => s.id === chosen) ?? list[0],
    connectDesktop = async () => {
      setConnecting(true);
      setMessage(null);
      try {
        const out = await centralControlApi.agentConnectClaudeDesktop(token);
        setMessage({ error: false, text: `${out.replaced ? "Updated" : "Added"} Blackhole Email in ${out.configPath}. Quit and reopen Claude Desktop to connect.` });
      } catch (err) {
        setMessage({ error: true, text: getIpcErrorMessage(err, "Couldn’t change Claude Desktop’s config") });
      } finally {
        setConnecting(false);
      }
    };
  return (
    <div className={CARD_CLASS}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-foreground">Set up</span>
        <Select value={chosen} onValueChange={setChosen}>
          <SelectTrigger size="sm" aria-label="Agent to set up" className="max-w-56">
            <SelectValue />
          </SelectTrigger>
          <AppSelectContent align="start">
            <AppSelectGroup>
              {list.map((s) => (
                <AppSelectItem key={s.id} value={s.id}>
                  {s.label}
                </AppSelectItem>
              ))}
            </AppSelectGroup>
          </AppSelectContent>
        </Select>
        <span className="ml-auto">
          <CopyButton
            text={shown.text}
            what={`the ${shown.label} setup`}
            label={shown.id === "prompt" ? "Copy setup prompt" : `Copy ${shown.label} setup`}
          />
        </span>
      </div>
      {state.appTranslocated ? (
        <p role="status" className={NOTE_CLASS}>
          macOS is running this app from a temporary copy, so the setup below stops working once you quit. Move Blackhole
          Email to your Applications folder, open it from there, then set up your agents.
        </p>
      ) : null}
      <p className="text-[11px] text-muted-foreground">{shown.note}</p>
      <pre className={CODE_CLASS}>{shown.text}</pre>
      {!token ? <p className="text-[11px] text-muted-foreground">Make a token below and it’s filled in here.</p> : null}
      {shown.id === "claude-desktop" && token ? (
        <div>
          <AppButton type="button" size="sm" variant="outline" disabled={connecting} onClick={connectDesktop}>
            {connecting ? <Spinner size={14} tone="current" /> : null}Add to Claude Desktop
          </AppButton>
        </div>
      ) : null}
      {message ? (
        <p role={message.error ? "alert" : "status"} className={message.error ? ERROR_CLASS : NOTE_CLASS}>
          {message.text}
        </p>
      ) : null}
    </div>
  );
}

function TokenCard({ state, reload, onToken }) {
  const [name, setName] = React.useState(""),
    [scopes, setScopes] = React.useState(() => state.scopes.filter((s) => s.default).map((s) => s.id)),
    [accounts, setAccounts] = React.useState(() => state.accounts.map((a) => a.id)),
    [made, setMade] = React.useState(null),
    { busy, error, run } = useAction(reload),
    create = async () => {
      const out = await run(() => centralControlApi.agentCreateToken({ name: name.trim() || "AI agent", scopes, accountIds: accounts }), "Couldn’t make the token");
      if (out) {
        setMade(out);
        onToken(out.token);
        setName("");
      }
    };
  return (
    <details className={CARD_CLASS}>
      <summary className={SUMMARY_CLASS}>
        <KeyRound aria-hidden="true" className="mr-1 inline size-3.5 text-primary" />
        Make an access token
      </summary>
      <p className="text-[11px] text-muted-foreground">
        For agents that don’t sign in with OAuth. The token is shown once; it lasts 90 days and can be revoked below.
      </p>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name, such as Claude Code on this device" aria-label="Token name" className={INPUT_CLASS} />
      <GrantPicker scopes={state.scopes} accounts={state.accounts} chosenScopes={scopes} chosenAccounts={accounts} onScopes={setScopes} onAccounts={setAccounts} disabled={busy} />
      <div className="flex flex-wrap items-center gap-2">
        <AppButton type="button" size="sm" disabled={busy || accounts.length === 0 || scopes.length === 0} onClick={create}>
          {busy ? <Spinner size={14} tone="current" /> : null}Make token
        </AppButton>
        {accounts.length === 0 ? <span className="text-[11px] text-muted-foreground">Tick at least one account.</span> : null}
      </div>
      {made ? (
        <div className="flex flex-col gap-1.5">
          <p className={NOTE_CLASS}>Copy it now: it won’t be shown again. The setup above has it filled in.</p>
          <div className="flex items-center gap-2">
            <span className={`${INLINE_CODE_CLASS} min-w-0 flex-1 truncate`}>{made.token}</span>
            <CopyButton text={made.token} what="the token" label="Copy token" />
          </div>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className={ERROR_CLASS}>
          {error}
        </p>
      ) : null}
    </details>
  );
}

/** The edit form for one client. It starts from what's saved, so closing it drops unsaved edits. */
function ClientEditor({ client, state, busy, onSave }) {
  const [name, setName] = React.useState(client.name),
    [scopes, setScopes] = React.useState(client.scopes),
    [accounts, setAccounts] = React.useState(client.accountIds),
    [autoSend, setAutoSend] = React.useState(client.policy?.autoSend ?? "off"),
    [domains, setDomains] = React.useState((client.policy?.domains ?? []).join(", ")),
    [folders, setFolders] = React.useState((client.attachmentFolders ?? []).join("\n"));
  return (
    <div className="flex flex-col gap-2.5">
      <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Client name" className={INPUT_CLASS} />
      <GrantPicker scopes={state.scopes} accounts={state.accounts} chosenScopes={scopes} chosenAccounts={accounts} onScopes={setScopes} onAccounts={setAccounts} disabled={busy} />
      <div className="flex flex-col gap-1">
        <span className="text-xs font-bold text-foreground">Send without asking</span>
        <Select value={autoSend} onValueChange={setAutoSend}>
          <SelectTrigger size="sm" aria-label="When this agent may send without asking" className="max-w-64">
            <SelectValue />
          </SelectTrigger>
          <AppSelectContent align="start">
            <AppSelectGroup>
              {Object.entries(AUTO_SEND).map(([id, label]) => (
                <AppSelectItem key={id} value={id}>
                  {label}
                </AppSelectItem>
              ))}
            </AppSelectGroup>
          </AppSelectContent>
        </Select>
        {autoSend === "domains" ? (
          <input value={domains} onChange={(e) => setDomains(e.target.value)} placeholder="example.com, partner.org" aria-label="Domains it may send to without asking" className={INPUT_CLASS} />
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs font-bold text-foreground">Folders it may attach files from</span>
        <textarea
          value={folders}
          rows={2}
          onChange={(e) => setFolders(e.target.value)}
          placeholder="One full path per line, such as /Users/you/Documents/Shared"
          aria-label="Folders it may attach files from"
          className={TEXTAREA_CLASS}
        />
      </div>
      <div>
        <AppButton
          type="button"
          size="sm"
          disabled={busy || accounts.length === 0}
          onClick={() =>
            onSave({
              name,
              scopes,
              accountIds: accounts,
              policy: { autoSend, domains: domains.split(/[\s,]+/).filter(Boolean) },
              attachmentFolders: folders.split("\n").map((f) => f.trim()).filter(Boolean),
            })
          }
        >
          {busy ? <Spinner size={14} tone="current" /> : null}Save
        </AppButton>
      </div>
    </div>
  );
}

function ClientRow({ client, state, reload, first }) {
  const [open, setOpen] = React.useState(false),
    [confirmRevoke, setConfirmRevoke] = React.useState(false),
    [notice, setNotice] = React.useState(null),
    { busy, error, run } = useAction(reload),
    revoked = client.status === "revoked",
    save = async (edit) => {
      const saved = await run(() => centralControlApi.agentUpdateClient(client.id, edit), "Couldn’t save it");
      if (!saved) return;
      setOpen(false);
      const dropped = droppedEdits(edit, saved),
        left = [
          dropped.domains.length ? `domains it couldn’t read (${dropped.domains.join(", ")})` : null,
          dropped.folders.length ? `folders that aren’t full paths (${dropped.folders.join(", ")})` : null,
        ].filter(Boolean);
      setNotice(left.length ? `Saved, without ${left.join(" and ")}.` : null);
    };
  return (
    <li className={first ? "flex flex-col gap-2" : "flex flex-col gap-2 border-t border-border pt-2.5"}>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold text-foreground">{client.name}</span>
          <span className="block truncate text-[11px] text-muted-foreground">
            {client.kind === "oauth" ? "Signed in with OAuth" : "Access token"}
            {revoked ? " · revoked" : client.lastUsedAt ? ` · last used ${formatMonthDayTime(client.lastUsedAt)}` : " · not used yet"}
            {` · ${client.scopes.length} permissions · ${client.accountIds.length} accounts`}
          </span>
        </div>
        {!revoked && !confirmRevoke ? (
          <>
            <button type="button" aria-expanded={open} onClick={() => (setOpen(!open), setNotice(null))} className={LINK_CLASS}>
              {open ? "Close" : "Edit"}
            </button>
            <button type="button" disabled={busy} onClick={() => setConfirmRevoke(true)} className={DANGER_LINK_CLASS}>
              Revoke
            </button>
          </>
        ) : null}
      </div>
      {confirmRevoke && !revoked ? (
        <div role="alertdialog" aria-label={`Revoke ${client.name}`} className="flex flex-wrap items-center gap-2 text-[11px] text-foreground">
          <span className="min-w-0 flex-1">Revoke “{client.name}”? It stops working at once and has to be connected again.</span>
          <AppButton
            type="button"
            size="sm"
            variant="destructive"
            disabled={busy}
            onClick={() => run(() => centralControlApi.agentRevokeClient(client.id), "Couldn’t revoke it").then(() => setConfirmRevoke(false))}
          >
            Revoke
          </AppButton>
          <AppButton type="button" size="sm" variant="outline" disabled={busy} onClick={() => setConfirmRevoke(false)}>
            Keep
          </AppButton>
        </div>
      ) : null}
      {open && !revoked ? <ClientEditor client={client} state={state} busy={busy} onSave={save} /> : null}
      {notice ? (
        <p role="status" className={NOTE_CLASS}>
          {notice}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className={ERROR_CLASS}>
          {error}
        </p>
      ) : null}
    </li>
  );
}

function ClientsCard({ state, reload }) {
  const [showRevoked, setShowRevoked] = React.useState(false),
    clients = state.clients.filter((c) => showRevoked || c.status !== "revoked");
  return (
    <div className={CARD_CLASS}>
      <div className="flex items-center gap-2">
        <span className="flex-1 text-xs font-semibold text-foreground">Connected agents</span>
        <button type="button" onClick={() => setShowRevoked(!showRevoked)} className={LINK_CLASS}>
          {showRevoked ? "Hide revoked" : "Show revoked"}
        </button>
      </div>
      {clients.length ? (
        <ul className="flex flex-col gap-2.5">
          {clients.map((c, i) => (
            <ClientRow key={c.id} client={c} state={state} reload={reload} first={i === 0} />
          ))}
        </ul>
      ) : (
        <p className="text-[11px] text-muted-foreground">None yet.</p>
      )}
    </div>
  );
}

function ApprovalsCard({ state }) {
  const pending = state.requests.approvals.length + state.requests.consents.length;
  return (
    <div className={CARD_CLASS}>
      <div className="flex items-start gap-2">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-primary" />
        <div className="min-w-0">
          <span className="text-xs font-semibold text-foreground">Approvals</span>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Sending, inviting people, cancelling meetings, deleting for good and AI rules wait for you. Requests open in a
            dialog in the main window. Actions run out after 15 minutes, connection requests after 10.
            {pending ? ` ${pending} waiting now.` : ""}
          </p>
        </div>
      </div>
      {pending ? (
        <div>
          <AppButton type="button" size="sm" onClick={() => agentRequestsDialog.setState({ dismissed: [] })}>
            Answer waiting requests
          </AppButton>
        </div>
      ) : null}
      {state.recentApprovals.length ? (
        <ul className="flex flex-col gap-1 text-[11px]">
          {state.recentApprovals.slice(0, 10).map((a) => (
            <li key={a.id} className="flex gap-2">
              <span className="w-16 shrink-0 font-medium text-foreground">{a.status}</span>
              <span className="min-w-0 flex-1 truncate text-muted-foreground" title={a.summary}>
                {a.clientName}: {a.summary}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function WorkingHoursCard({ state, reload }) {
  const hours = state.settings.workingHours,
    [days, setDays] = React.useState(hours.days),
    [start, setStart] = React.useState(hours.start),
    [end, setEnd] = React.useState(hours.end),
    { busy, error, run } = useAction(reload);
  return (
    <div className={CARD_CLASS}>
      <span className="text-xs font-semibold text-foreground">Working hours</span>
      <p className="text-[11px] text-muted-foreground">Agents look for free time inside these hours, in the calendar’s time zone.</p>
      <div className="flex flex-wrap items-center gap-1">
        {DAYS.map((label, d) => (
          <AppButton
            key={label}
            type="button"
            size="sm"
            variant={days.includes(d) ? "default" : "outline"}
            aria-pressed={days.includes(d)}
            onClick={() => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort())}
          >
            {label}
          </AppButton>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-foreground">
        <label htmlFor="agent-hours-start">From</label>
        <input id="agent-hours-start" type="time" value={start} onChange={(e) => setStart(e.target.value)} className="field h-7 w-28 rounded-lg bg-card px-2.5 text-xs" />
        <label htmlFor="agent-hours-end">to</label>
        <input id="agent-hours-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} className="field h-7 w-28 rounded-lg bg-card px-2.5 text-xs" />
        <AppButton
          type="button"
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => run(() => centralControlApi.agentSaveSettings({ workingHours: { days, start, end } }), "Couldn’t save the hours")}
        >
          Save
        </AppButton>
      </div>
      {error ? (
        <p role="alert" className={ERROR_CLASS}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

function ToolsCard({ state }) {
  const groups = Object.keys(DOMAIN_LABELS)
    .map((id) => [id, state.tools.filter((t) => t.domain === id)])
    .filter(([, tools]) => tools.length);
  return (
    <details className={CARD_CLASS}>
      <summary className={SUMMARY_CLASS}>What agents can do ({state.tools.filter((t) => t.available).length} tools)</summary>
      {groups.map(([id, tools]) => (
        <section key={id} aria-label={DOMAIN_LABELS[id]} className="flex flex-col gap-1">
          <span className="text-xs font-bold text-foreground">{DOMAIN_LABELS[id]}</span>
          <ul className="flex flex-col gap-0.5 text-[11px] text-muted-foreground">
            {tools.map((t) => (
              <li key={t.name} title={t.description} className={t.available ? undefined : "opacity-55"}>
                <span className={INLINE_CODE_CLASS}>{t.name}</span> {t.title}
                {t.approval ? " · asks you first" : ""}
                {t.available ? "" : " · full edition only"}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </details>
  );
}

function AuditCard({ state }) {
  const [clientId, setClientId] = React.useState("all"),
    [result, setResult] = React.useState("all"),
    [tool, setTool] = React.useState(""),
    [rows, setRows] = React.useState(null),
    [error, setError] = React.useState(null),
    load = React.useCallback(() => {
      centralControlApi
        .agentAudit({ clientId: clientId === "all" ? undefined : clientId, result: result === "all" ? undefined : result, tool: tool.trim() || undefined, limit: 200 })
        .then((found) => (setRows(found), setError(null)))
        .catch((err) => setError(getIpcErrorMessage(err, "Couldn’t read the log")));
    }, [clientId, result, tool]),
    names = Object.fromEntries(state.clients.map((c) => [c.id, c.name]));
  React.useEffect(() => load(), [load]);
  return (
    <details className={CARD_CLASS}>
      <summary className={SUMMARY_CLASS}>Activity log</summary>
      <p className="text-[11px] text-muted-foreground">Every call an agent made in the last 90 days: never message text or secrets.</p>
      <div className="flex flex-wrap items-center gap-2">
        <Select value={clientId} onValueChange={setClientId}>
          <SelectTrigger size="sm" aria-label="Agent" className="max-w-44">
            <SelectValue />
          </SelectTrigger>
          <AppSelectContent align="start">
            <AppSelectGroup>
              <AppSelectItem value="all">All agents</AppSelectItem>
              {state.clients.map((c) => (
                <AppSelectItem key={c.id} value={c.id}>
                  {c.name}
                </AppSelectItem>
              ))}
            </AppSelectGroup>
          </AppSelectContent>
        </Select>
        <Select value={result} onValueChange={setResult}>
          <SelectTrigger size="sm" aria-label="Result" className="max-w-40">
            <SelectValue />
          </SelectTrigger>
          <AppSelectContent align="start">
            <AppSelectGroup>
              <AppSelectItem value="all">Any result</AppSelectItem>
              <AppSelectItem value="ok">Done</AppSelectItem>
              <AppSelectItem value="error">Refused or failed</AppSelectItem>
            </AppSelectGroup>
          </AppSelectContent>
        </Select>
        <input value={tool} onChange={(e) => setTool(e.target.value)} placeholder="Tool" aria-label="Tool name contains" className="field h-7 w-32 rounded-lg bg-card px-2.5 text-xs" />
        <AppButton
          type="button"
          size="sm"
          variant="outline"
          className="ml-auto"
          onClick={() =>
            centralControlApi
              .agentExportAudit()
              .then((path) => path && useAppStore.getState().showUndoBanner("Saved the activity log"))
              .catch((err) => setError(getIpcErrorMessage(err, "Couldn’t save the log")))
          }
        >
          <Download aria-hidden="true" />
          Export
        </AppButton>
      </div>
      {error ? (
        <p role="alert" className={ERROR_CLASS}>
          {error}
        </p>
      ) : null}
      {rows === null ? (
        <Spinner size={16} />
      ) : rows.length ? (
        <ul className="flex max-h-72 flex-col gap-1 overflow-y-auto text-[11px]">
          {rows.map((r) => (
            <li key={r.seq} className="flex gap-2">
              <span className="w-28 shrink-0 tabular-nums text-muted-foreground">{formatMonthDayTime(r.at)}</span>
              <span className="min-w-0 flex-1 truncate text-foreground" title={r.targets.join(", ")}>
                {names[r.clientId] ?? r.clientId} · {r.tool}
              </span>
              <span className={RESULT_CLASS[r.result] ?? "shrink-0 text-destructive"}>{r.result}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[11px] text-muted-foreground">Nothing yet.</p>
      )}
    </details>
  );
}

function SkillsCard({ state }) {
  const [message, setMessage] = React.useState(null),
    skills = state.skills,
    install = async (target) => {
    try {
      const out = await centralControlApi.agentInstallSkills(target),
        skipped = out.skipped?.length
          ? ` Left ${out.skipped.join(", ")} alone: you have your own skill by that name. Remove or rename yours to install this app’s.`
          : "";
      setMessage({ error: false, text: `Installed ${out.installed.length} skills in ${out.folder}.${skipped}` });
    } catch (err) {
      setMessage({ error: true, text: getIpcErrorMessage(err, "Couldn’t install the skills") });
    }
  },
    download = async () => {
      try {
        const out = await centralControlApi.agentDownloadSkills();
        if (out)
          setMessage({
            error: false,
            text: `Saved ${out.count} skills to ${out.file}. For Claude Code or Codex, unzip it into the skills folder. For Claude Desktop, open it and upload each file in its claude-desktop folder in Customize > Skills, one at a time.`,
          });
      } catch (err) {
        setMessage({ error: true, text: getIpcErrorMessage(err, "Couldn’t save the skills") });
      }
    };
  return (
    <div className={CARD_CLASS}>
      <span className="text-xs font-semibold text-foreground">Agent skills</span>
      <p className="text-[11px] text-muted-foreground">
        Instructions that teach agents to triage mail, plan the week, schedule interviews and more with these tools. Nothing
        is written until you click.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {Object.entries(state.skillTargets).map(([id, t]) => (
          <AppButton key={id} type="button" size="sm" variant="outline" title={t.folder} onClick={() => install(id)}>
            Install for {t.label}
          </AppButton>
        ))}
        <AppButton type="button" size="sm" variant="outline" title="Every skill in one ZIP file, with one ZIP per skill for Claude Desktop" onClick={download}>
          Download skills (.zip)
        </AppButton>
      </div>
      {skills.length ? (
        <ul className="flex flex-wrap gap-1 text-[11px]">
          {skills.map((name) => (
            <li key={name}>
              <button
                type="button"
                onClick={() =>
                  centralControlApi
                    .agentSkillText(name)
                    .then((text) => copy(text, name))
                    .catch((err) => setMessage({ error: true, text: getIpcErrorMessage(err, `Couldn’t copy ${name}`) }))
                }
                className={LINK_CLASS}
                aria-label={`Copy the ${name} skill`}
                title="Copy SKILL.md"
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {message ? (
        <p role={message.error ? "alert" : "status"} className={message.error ? ERROR_CLASS : NOTE_CLASS}>
          {message.text}
        </p>
      ) : null}
    </div>
  );
}

export function AgentIntegrationsPanel() {
  const [state, reload, error] = useAgentState(),
    [token, setToken] = React.useState(null);
  if (error)
    return (
      <p role="alert" className={ERROR_CLASS}>
        {error}
      </p>
    );
  if (!state) return <Spinner size={20} />;
  return (
    <div className="flex flex-col gap-4">
      <ServerCard state={state} reload={reload} />
      {state.settings.enabled ? (
        <>
          <SetupCard state={state} token={token} />
          <TokenCard state={state} reload={reload} onToken={setToken} />
          <ClientsCard state={state} reload={reload} />
          <ApprovalsCard state={state} />
          <WorkingHoursCard state={state} reload={reload} />
          <ToolsCard state={state} />
          <AuditCard state={state} />
        </>
      ) : null}
      <SkillsCard state={state} />
    </div>
  );
}
