import { AlertTriangle, Check, Cloud, Copy, KeyRound, RefreshCw } from "lucide-react";
import React from "react";
import {
  AppButton,
  Spinner,
  centralControlApi,
  formatFileSize,
  formatRelativeTime,
  getIpcErrorMessage,
  resolveMainMailAccount,
  useAppStore,
} from "../main.jsx";

const PROVIDER_LABELS = {
    google: "Google",
    "microsoft-personal": "Microsoft",
    "microsoft-work": "Microsoft work or school",
  },
  KEY_LOCATION_LABELS = {
    "google-appdata": "Your Google Drive app folder, which only Blackhole Email can see",
    "onedrive-approot": "Your OneDrive app folder, which only Blackhole Email can see",
    "recovery-only": "Your recovery key only",
  },
  MAIN_PROVIDER_FAMILIES = { gmail: "Google", outlook: "Microsoft" },
  RECOVERY_KEY_NOTE =
    "The recovery key is your backup key written in groups of four letters and digits, with a last group that checks for typing mistakes. Keep it somewhere safe, such as a password manager or a printout. Anyone with it can read your backup, and without it a backup can’t be restored on a work or school Microsoft account or if the app folder is lost.",
  CARD_CLASS = "flex flex-col gap-3 rounded-xl border border-border bg-secondary/20 p-4",
  NOTE_CLASS = "text-[11px] text-muted-foreground",
  ALERT_CLASS = "flex items-start gap-2 rounded-lg px-3 py-2 text-[11px]",
  LINK_BUTTON_CLASS =
    "w-fit rounded-sm text-[11px] font-semibold underline-offset-2 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function useCloudBackup() {
  const [status, setStatus] = React.useState(null),
    [loadError, setLoadError] = React.useState(null),
    [busy, setBusy] = React.useState(null),
    [actionError, setActionError] = React.useState(null);
  React.useEffect(() => {
    let live = true;
    centralControlApi.cloudBackupStatus().then(
      (next) => live && setStatus(next),
      (err) => live && setLoadError(getIpcErrorMessage(err, "Cloud backup couldn’t be checked.")),
    );
    const stop = centralControlApi.onCloudBackupStatus?.((next) => live && setStatus(next));
    return () => {
      live = false;
      stop?.();
    };
  }, []);
  const run = async (name, call, fallback) => {
    setBusy(name);
    setActionError(null);
    try {
      const next = await call();
      if (next && typeof next === "object" && "state" in next) setStatus(next);
      return next ?? true;
    } catch (err) {
      setActionError(getIpcErrorMessage(err, fallback));
      return null;
    } finally {
      setBusy(null);
    }
  };
  return { status, loadError, busy, actionError, run, apply: setStatus, clearError: () => setActionError(null) };
}

function Problem({ children, tone = "destructive" }) {
  return (
    <p
      role="alert"
      className={`${ALERT_CLASS} ${tone === "warning" ? "bg-warning-soft text-warning-soft-foreground" : "bg-destructive-soft text-destructive-soft-foreground"}`}
    >
      <AlertTriangle aria-hidden="true" className="mt-px size-3 shrink-0" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

function Fact({ label, children }) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-xs">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-medium text-foreground">{children}</dd>
    </div>
  );
}

function Intro() {
  return (
    <p className={NOTE_CLASS}>
      Cloud backup keeps your mailboxes’ sign-ins, settings, profiles, templates, rules and other data you made, so a new
      Mac can pick up where this one is. It stays off unless you turn it on. Everything is encrypted on this Mac before it
      leaves, so Blackhole cloud only ever holds data it can’t read. The key is kept in your main account’s own Google
      Drive or OneDrive app folder, or in a recovery key you save yourself, which work and school Microsoft accounts
      need. Your mail is not uploaded: it is downloaded again from your provider.
    </p>
  );
}

function TurnOn({ status, backup }) {
  const accounts = useAppStore((s) => s.accounts),
    mainAccountId = useAppStore((s) => s.settings.mainAccountId),
    openSettings = useAppStore((s) => s.openSettings),
    main = resolveMainMailAccount(accounts, mainAccountId),
    family = main?.authMode === "oauth" ? MAIN_PROVIDER_FAMILIES[main.provider] : null,
    [signedIn, setSignedIn] = React.useState(false),
    cancelled = React.useRef(false),
    enabling = backup.busy === "enable";
  React.useEffect(() => centralControlApi.onSignInAuthorized?.(() => setSignedIn(true)), []);
  const turnOn = async () => {
    cancelled.current = false;
    setSignedIn(false);
    const done = await backup.run("enable", () => centralControlApi.cloudBackupEnable(), "Cloud backup couldn’t be turned on.");
    if (!done && cancelled.current) backup.clearError();
  };
  return (
    <section aria-labelledby="cloud-backup-main" className={CARD_CLASS}>
      <div className="flex items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <Cloud aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id="cloud-backup-main" className="text-sm font-semibold text-foreground">
            Cloud backup is off
          </h3>
          {family ? (
            <p className={NOTE_CLASS}>
              {"It would use your main account, "}
              <span translate="no" className="font-medium text-foreground">
                {main.email}
              </span>
              {` (${family}), to identify your backup.`}
            </p>
          ) : (
            <p className={NOTE_CLASS}>Nothing leaves this Mac.</p>
          )}
        </div>
        {family && !enabling && (
          <AppButton size="sm" onClick={turnOn}>
            Turn on
          </AppButton>
        )}
      </div>
      {!family && (
        <div className="flex flex-col gap-1.5">
          <Problem tone="warning">
            {main
              ? `Your main account, ${main.email}, signs in with a password, so it can’t identify a backup. `
              : "Add an account first. "}
            Cloud backup needs a Google or Microsoft account as your main account. Add one under Accounts, then use
            Change next to Main account to make it your main account.
          </Problem>
          <button type="button" onClick={() => openSettings("accounts")} className={LINK_BUTTON_CLASS + " text-primary"}>
            Go to Accounts
          </button>
        </div>
      )}
      {enabling && (
        <div role="status" className="flex flex-col items-center gap-1 text-center text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Spinner size={14} />
            {signedIn
              ? "Signed in. Making your first backup…"
              : "Continue in your browser, and allow Blackhole Email to keep its backup key in your account’s app folder."}
          </span>
          {!signedIn && (
            <button
              type="button"
              onClick={() => {
                cancelled.current = true;
                centralControlApi.cancelSignIn();
              }}
              className="rounded-sm font-medium text-foreground hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Cancel
            </button>
          )}
        </div>
      )}
      {status.email && !status.enabled && (
        <p className={NOTE_CLASS}>
          {"The cloud copy for "}
          <span translate="no">{status.email}</span>
          {" was kept when you turned backup off. Turning it on again carries on from it."}
        </p>
      )}
    </section>
  );
}

function RecoveryKey({ backup, mustSave }) {
  const [key, setKey] = React.useState(null),
    [copied, setCopied] = React.useState(false),
    showUndoBanner = useAppStore((s) => s.showUndoBanner),
    reveal = async () => {
      const next = await backup.run("recovery-key", () => centralControlApi.cloudBackupRecoveryKey(), "The recovery key couldn’t be shown.");
      if (typeof next === "string") setKey(next);
    },
    copy = async () => {
      try {
        await navigator.clipboard.writeText(key);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        showUndoBanner("Couldn’t copy to clipboard");
      }
    };
  return (
    <div className="flex flex-col gap-2.5 rounded-lg border border-border bg-card p-3.5">
      <div className="flex items-start gap-2">
        <KeyRound aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-primary" />
        <div className="min-w-0">
          <h4 className="text-xs font-semibold text-foreground">Recovery key</h4>
          <p className={NOTE_CLASS + " mt-0.5"}>
            {mustSave
              ? "Your account has no app folder for the key, so this recovery key is the only way to restore your backup. Save it now."
              : "Save it now. If you lose access to your account’s app folder, it is the only way back into your backup."}
          </p>
        </div>
      </div>
      {key ? (
        <>
          <div className="flex items-center gap-2">
            <code
              className="min-w-0 flex-1 rounded-lg bg-secondary px-3 py-2 font-mono text-xs break-all text-foreground select-all"
            >
              {key}
            </code>
            <AppButton size="sm" variant="outline" onClick={copy}>
              {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copied ? "Copied" : "Copy"}
            </AppButton>
          </div>
          <p className={NOTE_CLASS}>{RECOVERY_KEY_NOTE}</p>
          <AppButton size="sm" variant="ghost" className="w-fit" onClick={() => setKey(null)}>
            Hide
          </AppButton>
        </>
      ) : (
        <AppButton size="sm" variant="outline" className="w-fit" disabled={backup.busy !== null} onClick={reveal}>
          {backup.busy === "recovery-key" ? <Spinner size={14} tone="current" /> : null}Show recovery key
        </AppButton>
      )}
    </div>
  );
}

function TurnedOn({ status, backup }) {
  const failed = status.state === "error",
    mustSave = status.keyLocation === "recovery-only",
    backingUp = backup.busy === "backup";
  return (
    <div className="flex flex-col gap-4">
      <section aria-labelledby="cloud-backup-on" className={CARD_CLASS}>
        <div className="flex items-center gap-3">
          <span
            className={`flex size-8 shrink-0 items-center justify-center rounded-full ${failed ? "bg-warning-soft text-warning-soft-foreground" : "bg-success-soft text-success-soft-foreground"}`}
          >
            {failed ? (
              <AlertTriangle aria-hidden="true" className="size-4" />
            ) : (
              <Check aria-hidden="true" className="size-4" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <h3 id="cloud-backup-on" className="text-sm font-semibold text-foreground">
              {failed ? "Backup needs attention" : "Cloud backup is on"}
            </h3>
            <p className={NOTE_CLASS}>
              Changes are backed up a couple of minutes after they settle, and at least once a day.
            </p>
          </div>
          <AppButton
            size="sm"
            variant="outline"
            disabled={backup.busy !== null}
            onClick={() => backup.run("backup", () => centralControlApi.cloudBackupNow(), "The backup couldn’t be made.")}
          >
            {backingUp ? <Spinner size={14} tone="current" /> : <RefreshCw aria-hidden="true" />}
            {backingUp ? "Backing up…" : "Back up now"}
          </AppButton>
        </div>
        <dl className="flex flex-col gap-1.5 border-t border-border pt-3">
          <Fact label="Backs up for">
            <span translate="no">{status.email}</span>
            {status.provider ? ` (${PROVIDER_LABELS[status.provider] ?? status.provider})` : ""}
          </Fact>
          <Fact label="Last backup">
            {status.lastBackupAt ? (
              <span title={new Date(status.lastBackupAt).toLocaleString()}>
                {formatRelativeTime(status.lastBackupAt)}
                {status.lastSizeBytes ? `, ${formatFileSize(status.lastSizeBytes)}` : ""}
              </span>
            ) : (
              "Not yet"
            )}
          </Fact>
          <Fact label="Key kept in">{KEY_LOCATION_LABELS[status.keyLocation] ?? "Unknown"}</Fact>
        </dl>
        {status.lastError && <Problem>{status.lastError}</Problem>}
      </section>
      <RecoveryKey backup={backup} mustSave={mustSave} />
    </div>
  );
}

export function CloudBackupPanel() {
  const backup = useCloudBackup(),
    { status } = backup;
  return (
    <div className="flex flex-col gap-4">
      <Intro />
      {backup.loadError && <Problem>{backup.loadError}</Problem>}
      {!status && !backup.loadError && (
        <div role="status" className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <Spinner size={14} />
          Checking cloud backup…
        </div>
      )}
      {status && (status.enabled ? <TurnedOn status={status} backup={backup} /> : <TurnOn status={status} backup={backup} />)}
      {backup.actionError && <Problem>{backup.actionError}</Problem>}
    </div>
  );
}
