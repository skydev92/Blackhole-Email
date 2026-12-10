import { Bot, ShieldCheck } from "lucide-react";
import React from "react";
import {
  DialogRoot,
  AppDialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  AppButton,
  Spinner,
  CheckboxMark,
  centralControlApi,
  getIpcErrorMessage,
  formatTime,
  formatFileSize,
  agentRequestsDialog,
} from "../main.jsx";
import { approvalFacts, consentStart, dismissRequests, requestsDialogOpen } from "./agent-ui.js";

const ROW_CLASS =
  "flex w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-foreground/[0.04] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const CARD_CLASS = "flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3.5 text-left";
const ERROR_CLASS = "rounded-lg bg-destructive-soft px-3 py-2 text-[11px] text-destructive-soft-foreground";

function Tick({ checked, label, hint, onChange, disabled }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)} className={ROW_CLASS}>
      <CheckboxMark checked={checked} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-medium text-foreground">{label}</span>
        {hint ? <span className="block truncate text-[11px] text-muted-foreground">{hint}</span> : null}
      </span>
    </button>
  );
}

const toggled = (list, id, on) => (on ? [...new Set([...list, id])] : list.filter((x) => x !== id));

/** What an agent may do and with which accounts: shared by the consent dialog and Settings. */
export function GrantPicker({ scopes, accounts, chosenScopes, chosenAccounts, onScopes, onAccounts, disabled }) {
  return (
    <div className="flex flex-col gap-3">
      <section aria-label="Accounts" className="flex flex-col gap-1">
        <span className="text-xs font-bold text-foreground">Accounts it may use</span>
        {accounts.map((a) => (
          <Tick key={a.id} checked={chosenAccounts.includes(a.id)} label={a.email} disabled={disabled} onChange={(on) => onAccounts(toggled(chosenAccounts, a.id, on))} />
        ))}
      </section>
      <section aria-label="Permissions" className="flex flex-col gap-1">
        <span className="text-xs font-bold text-foreground">What it may do</span>
        {scopes.map((s) => (
          <Tick key={s.id} checked={chosenScopes.includes(s.id)} label={s.label} hint={s.id} disabled={disabled} onChange={(on) => onScopes(toggled(chosenScopes, s.id, on))} />
        ))}
      </section>
    </div>
  );
}

function ConsentCard({ consent, catalog }) {
  const [scopes, setScopes] = React.useState(() => (catalog ? consentStart(consent, catalog).scopes : [])),
    [accounts, setAccounts] = React.useState(() => (catalog ? consentStart(consent, catalog).accounts : [])),
    [busy, setBusy] = React.useState(false),
    [error, setError] = React.useState(null),
    decide = async (approve) => {
      setBusy(true);
      setError(null);
      try {
        await centralControlApi.agentDecideConsent(consent.id, { approve, scopes, accountIds: accounts, name: consent.clientName });
      } catch (err) {
        setError(getIpcErrorMessage(err, "Couldn’t save your answer"));
      } finally {
        setBusy(false);
      }
    },
    filled = React.useRef(Boolean(catalog));
  React.useEffect(() => {
    if (!catalog || filled.current) return;
    filled.current = true;
    const start = consentStart(consent, catalog);
    setScopes(start.scopes);
    setAccounts(start.accounts);
  }, [catalog, consent]);
  return (
    <div className={CARD_CLASS}>
      <div className="flex items-start gap-2">
        <Bot aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-primary" />
        <div className="min-w-0">
          <h4 className="text-xs font-semibold text-foreground">“{consent.clientName}” wants to connect</h4>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Pick the accounts and permissions it gets. Only reading starts ticked: tick anything more it needs. Sending email,
            inviting people and other changes that reach someone else still ask you first, here.
          </p>
          {consent.returnsTo ? <p className="mt-0.5 text-[11px] text-muted-foreground">Signs in through {consent.returnsTo}</p> : null}
        </div>
      </div>
      {catalog ? (
        <GrantPicker
          scopes={catalog.scopes}
          accounts={catalog.accounts}
          chosenScopes={scopes}
          chosenAccounts={accounts}
          onScopes={setScopes}
          onAccounts={setAccounts}
          disabled={busy}
        />
      ) : (
        <Spinner size={16} />
      )}
      {error ? (
        <p role="alert" className={ERROR_CLASS}>
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <AppButton type="button" size="sm" disabled={busy || accounts.length === 0 || scopes.length === 0} onClick={() => decide(true)}>
          {busy ? <Spinner size={14} tone="current" /> : null}Allow
        </AppButton>
        <AppButton type="button" size="sm" variant="outline" disabled={busy} onClick={() => decide(false)}>
          Don’t allow
        </AppButton>
        {accounts.length === 0 ? <span className="text-[11px] text-muted-foreground">Tick at least one account.</span> : null}
      </div>
    </div>
  );
}

function ApprovalCard({ approval }) {
  const [busy, setBusy] = React.useState(false),
    [error, setError] = React.useState(null),
    decide = async (approve) => {
      setBusy(true);
      setError(null);
      try {
        await centralControlApi.agentDecideApproval(approval.id, approve);
      } catch (err) {
        setError(getIpcErrorMessage(err, "Couldn’t save your answer"));
        setBusy(false);
      }
    },
    details = approval.details ?? {},
    facts = approvalFacts(details, formatFileSize);
  return (
    <div className={CARD_CLASS}>
      <div className="flex items-start gap-2">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <h4 className="text-xs font-semibold text-foreground">{approval.clientName}</h4>
          <p className="mt-0.5 text-[11px] text-foreground">{approval.summary}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {approval.tool} · waits until {formatTime(approval.expiresAt)}
          </p>
        </div>
      </div>
      {facts.length ? (
        <div className="flex max-h-40 flex-col gap-1 overflow-y-auto rounded-lg bg-secondary px-3 py-2 text-[11px] text-foreground">
          {facts.map((f) => (
            <p key={f.label} className="break-words">
              <span className="font-medium text-muted-foreground">{f.label}: </span>
              {f.items.join(", ")}
            </p>
          ))}
        </div>
      ) : null}
      {details.body ? (
        <details className="group text-[11px] text-muted-foreground">
          <summary className="w-fit cursor-pointer rounded-sm font-medium text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Show the email
          </summary>
          <div className="mt-1.5 rounded-lg bg-secondary px-3 py-2 text-foreground">
            <span className="whitespace-pre-wrap">{details.body}</span>
          </div>
        </details>
      ) : null}
      {error ? (
        <p role="alert" className={ERROR_CLASS}>
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <AppButton type="button" size="sm" disabled={busy} onClick={() => decide(true)}>
          Approve
        </AppButton>
        <AppButton type="button" size="sm" variant="outline" disabled={busy} onClick={() => decide(false)}>
          Deny
        </AppButton>
      </div>
    </div>
  );
}

/**
 * What AI agents are waiting on: a client asking to connect, and actions that need the user's
 * approval. Only answers given here count; an agent can't approve its own request.
 */
export function AgentRequests({ requests }) {
  const dismissed = agentRequestsDialog((s) => s.dismissed),
    [catalog, setCatalog] = React.useState(null);
  React.useEffect(() => {
    if (requests.consents.length === 0 || catalog) return;
    let live = true;
    centralControlApi
      .agentState()
      .then((state) => live && setCatalog({ scopes: state.scopes, accounts: state.accounts }))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [requests.consents.length, catalog]);
  const open = requestsDialogOpen(requests, dismissed),
    consent = requests.consents[0];
  return (
    <DialogRoot open={open} onOpenChange={(o) => !o && agentRequestsDialog.setState({ dismissed: dismissRequests(dismissed, requests) })}>
      <AppDialogContent className="max-h-[calc(100vh-2rem)] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>AI agent requests</DialogTitle>
          <DialogDescription>
            Answer here. Actions you leave run out after 15 minutes and connection requests after 10, and the agent is told
            it wasn’t approved. Reopen this from the notification or Settings.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-3 flex flex-col gap-3">
          {consent ? <ConsentCard key={consent.id} consent={consent} catalog={catalog} /> : null}
          {requests.approvals.map((a) => (
            <ApprovalCard key={a.id} approval={a} />
          ))}
        </div>
      </AppDialogContent>
    </DialogRoot>
  );
}
