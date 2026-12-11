import { AlertTriangle, Check, Cloud, Copy, KeyRound, Laptop, Monitor, RefreshCw, Sparkles } from "lucide-react";
import React from "react";
import {
  AppButton,
  AppDialogContent,
  DialogDescription,
  DialogHeader,
  DialogRoot,
  DialogTitle,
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
  PLATFORM_LABELS = { darwin: "Mac", win32: "Windows", linux: "Linux" },
  KEY_LOCATION_LABELS = {
    "google-appdata": "Your Google Drive app folder, which only Blackhole Email can see",
    "onedrive-approot": "Your OneDrive app folder, which only Blackhole Email can see",
    "recovery-only": "Your recovery key only",
  },
  MAIN_PROVIDER_FAMILIES = { gmail: "Google", outlook: "Microsoft" },
  STALE_BACKUP_MS = 3 * 24 * 60 * 60 * 1000,
  RECOVERY_KEY_NOTE =
    "The recovery key is your sync key written in groups of four letters and digits, with a last group that checks for typing mistakes. Keep it somewhere safe, such as a password manager or a printout. Anyone with it can read your synced data and backup, and without it a new device can’t join on a work or school Microsoft account or if the app folder is lost.",
  CARD_CLASS = "flex flex-col gap-3 rounded-xl border border-border bg-secondary/20 p-4",
  NOTE_CLASS = "text-[11px] text-muted-foreground",
  BADGE_CLASS = "inline-flex h-[18px] shrink-0 items-center rounded-md px-1.5 text-[11px] font-semibold",
  ALERT_CLASS = "flex items-start gap-2 rounded-lg px-3 py-2 text-[11px]",
  INPUT_CLASS = "field h-9 w-full rounded-lg bg-card px-3 font-mono text-xs uppercase",
  LINK_BUTTON_CLASS =
    "w-fit rounded-sm text-[11px] font-semibold underline-offset-2 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  TONE_CLASSES = {
    ok: "bg-success-soft text-success-soft-foreground",
    warning: "bg-warning-soft text-warning-soft-foreground",
    info: "bg-secondary text-muted-foreground",
  };

function useCloudBackup() {
  const [status, setStatus] = React.useState(null),
    [loadError, setLoadError] = React.useState(null),
    [busy, setBusy] = React.useState(null),
    [actionError, setActionError] = React.useState(null);
  React.useEffect(() => {
    let live = true;
    centralControlApi.cloudBackupStatus().then(
      (next) => live && setStatus(next),
      (err) => live && setLoadError(getIpcErrorMessage(err, "Cloud sync couldn’t be checked.")),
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
      Cloud sync keeps your devices the same. It shares your mailboxes’ sign-ins, settings, profiles, templates, rules and
      other data you made, and the emails the AI has sorted, so each email is sorted once. It also keeps a backup, so a
      new device can pick up where you left off. It stays off unless you turn it on. Everything is encrypted on this
      device before it leaves, so Blackhole cloud only ever holds data it can’t read. The key is kept in your main
      account’s own Google Drive or OneDrive app folder, or in a recovery key you save yourself, which work and school
      Microsoft accounts need. Your mail is not uploaded: it is downloaded again from your provider.
    </p>
  );
}

function RecoveryKeyEntry({ backup, email, onCancel }) {
  const [value, setValue] = React.useState(""),
    joining = backup.busy === "enable",
    submit = (event) => {
      event.preventDefault();
      backup.run("enable", () => centralControlApi.cloudBackupEnable({ recoveryKey: value }), "Cloud sync couldn’t be turned on.");
    };
  return (
    <form onSubmit={submit} className="flex flex-col gap-2.5 rounded-lg border border-border bg-card p-3.5">
      <div className="flex items-start gap-2">
        <KeyRound aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-primary" />
        <div className="min-w-0">
          <h4 className="text-xs font-semibold text-foreground">Enter your recovery key</h4>
          <p className={NOTE_CLASS + " mt-0.5"}>
            {"Cloud sync is already on for "}
            <span translate="no">{email}</span>
            {", but this device doesn’t have its key. Enter the recovery key you saved on your other device. You sign in once more to finish."}
          </p>
        </div>
      </div>
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="XXXX-XXXX-XXXX-…"
        aria-label="Recovery key"
        autoComplete="off"
        spellCheck={false}
        autoFocus={true}
        disabled={joining}
        className={INPUT_CLASS}
      />
      <div className="flex items-center gap-2">
        <AppButton type="submit" size="sm" disabled={joining || !value.trim()}>
          {joining ? <Spinner size={14} tone="current" /> : null}
          {joining ? "Joining…" : "Join"}
        </AppButton>
        {!joining && (
          <AppButton type="button" size="sm" variant="ghost" onClick={onCancel}>
            Cancel
          </AppButton>
        )}
      </div>
    </form>
  );
}

function TurnOn({ status, backup }) {
  const accounts = useAppStore((s) => s.accounts),
    mainAccountId = useAppStore((s) => s.settings.mainAccountId),
    openSettings = useAppStore((s) => s.openSettings),
    main = resolveMainMailAccount(accounts, mainAccountId),
    family = main?.authMode === "oauth" ? MAIN_PROVIDER_FAMILIES[main.provider] : null,
    [signedIn, setSignedIn] = React.useState(false),
    [needsKey, setNeedsKey] = React.useState(false),
    cancelled = React.useRef(false),
    enabling = backup.busy === "enable";
  React.useEffect(() => centralControlApi.onSignInAuthorized?.(() => setSignedIn(true)), []);
  const turnOn = async () => {
    cancelled.current = false;
    setSignedIn(false);
    const done = await backup.run("enable", () => centralControlApi.cloudBackupEnable(), "Cloud sync couldn’t be turned on.");
    if (!done && cancelled.current) backup.clearError();
    if (done?.needsRecoveryKey) setNeedsKey(true);
  };
  return (
    <section aria-labelledby="cloud-backup-main" className={CARD_CLASS}>
      <div className="flex items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <Cloud aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id="cloud-backup-main" className="text-sm font-semibold text-foreground">
            Cloud sync is off
          </h3>
          {family ? (
            <p className={NOTE_CLASS}>
              {"It would use your main account, "}
              <span translate="no" className="font-medium text-foreground">
                {main.email}
              </span>
              {` (${family}), to link your devices.`}
            </p>
          ) : (
            <p className={NOTE_CLASS}>Nothing leaves this device.</p>
          )}
        </div>
        {family && !enabling && !needsKey && (
          <AppButton size="sm" onClick={turnOn}>
            Turn on
          </AppButton>
        )}
      </div>
      {!family && (
        <div className="flex flex-col gap-1.5">
          <Problem tone="warning">
            {main
              ? `Your main account, ${main.email}, signs in with a password, so it can’t link your devices. `
              : "Add an account first. "}
            Cloud sync needs a Google or Microsoft account as your main account. Add one under Accounts, then use Change
            next to Main account to make it your main account.
          </Problem>
          <button type="button" onClick={() => openSettings("accounts")} className={LINK_BUTTON_CLASS + " text-primary"}>
            Go to Accounts
          </button>
        </div>
      )}
      {status.lastError && !needsKey && !enabling && <Problem tone="warning">{status.lastError}</Problem>}
      {needsKey && <RecoveryKeyEntry backup={backup} email={main?.email} onCancel={() => setNeedsKey(false)} />}
      {enabling && (
        <div role="status" className="flex flex-col items-center gap-1 text-center text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Spinner size={14} />
            {signedIn
              ? "Signed in. Setting up cloud sync…"
              : "Continue in your browser, and allow Blackhole Email to keep its key in your account’s app folder."}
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
      {status.email && !status.enabled && !needsKey && (
        <p className={NOTE_CLASS}>
          {"The cloud copy for "}
          <span translate="no">{status.email}</span>
          {" was kept when sync was turned off. Turning it on again carries on from it and sends what changed here."}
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
              ? "Your account has no app folder for the key, so this recovery key is the only way to add a new device. Save it now."
              : "Save it now. If you lose access to your account’s app folder, it is the only way to add a new device."}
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

function describeSync(sync, syncing) {
  const since = sync.lastSyncedAt ? `Last synced ${formatRelativeTime(sync.lastSyncedAt)}.` : "";
  if (syncing || sync.state === "syncing") {
    return { tone: "info", title: "Syncing…", text: "Your devices are catching up.", spinning: true };
  }
  if (sync.state === "offline") {
    return {
      tone: "warning",
      title: "Can’t reach Blackhole cloud",
      text: `Your changes wait on this device and are sent when it is back. ${since}`.trim(),
    };
  }
  if (sync.state === "signed-out") {
    return {
      tone: "warning",
      title: "Signed out of cloud sync",
      text: "Your sign-in has expired, so nothing is syncing. Sign in again to carry on. Nothing on this device is lost.",
    };
  }
  if (sync.state === "full") {
    return {
      tone: "warning",
      title: "Blackhole cloud is full",
      text: `There is no room for new changes. They stay on this device and nothing is lost. ${since}`.trim(),
    };
  }
  if (sync.state === "unsupported") {
    return {
      tone: "info",
      title: "Sync isn’t ready yet",
      text: "Blackhole cloud hasn’t been updated for sync yet. Nothing is wrong on this device. Your data stays here, and sync starts by itself when it is ready.",
    };
  }
  if (sync.error) {
    return { tone: "warning", title: "Some items didn’t sync", text: sync.error };
  }
  if (!sync.lastSyncedAt) {
    return { tone: "info", title: "Waiting for the first sync", text: "It starts on its own. Sync now starts it at once." };
  }
  return { tone: "ok", title: "Your devices are in sync", text: since };
}

function AiSavings({ count }) {
  return (
    <p className="flex items-start gap-2 rounded-lg bg-success-soft px-3 py-2 text-[11px] text-success-soft-foreground">
      <Sparkles aria-hidden="true" className="mt-px size-3 shrink-0" />
      <span className="min-w-0">
        <b className="font-semibold">{`Other devices have already sorted ${count.toLocaleString()} ${count === 1 ? "email" : "emails"} for this one.`}</b>{" "}
        This device didn’t have to.
      </span>
    </p>
  );
}

function FirstMerge({ merge, backup }) {
  const [hidden, setHidden] = React.useState(false),
    dismiss = async () => {
      setHidden(true);
      await backup.run("dismiss", () => centralControlApi.cloudBackupDismissFirstMerge?.(), "That couldn’t be done.");
    };
  if (hidden) return null;
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-secondary px-3 py-2.5 text-[11px] text-foreground">
      <span>
        <b className="block text-xs">This device was joined to your cloud copy.</b>
        {"Where both had the same item, the cloud copy was used. Nothing on this device was deleted. A backup of this device’s data from before is saved here"}
        {merge.backupFile ? ":" : "."}
        {merge.backupFile && (
          <code className="mt-1 block break-all font-mono select-all" translate="no">
            {merge.backupFile}
          </code>
        )}
      </span>
      <AppButton size="sm" variant="outline" className="w-fit" disabled={backup.busy !== null} onClick={dismiss}>
        Got it
      </AppButton>
    </div>
  );
}

function SyncCard({ status, backup }) {
  const sync = status.sync ?? {},
    signedOut = sync.state === "signed-out",
    syncing = backup.busy === "sync" || sync.state === "syncing",
    words = describeSync(sync, syncing),
    signInAgain = () =>
      backup.run(
        "sign-in-again",
        async () => {
          await centralControlApi.cloudBackupDisable({ deleteCloudCopy: false });
          return centralControlApi.cloudBackupEnable();
        },
        "Cloud sync couldn’t sign in again.",
      );
  return (
    <section aria-labelledby="cloud-sync-on" className={CARD_CLASS}>
      <div className="flex items-center gap-3">
        <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${TONE_CLASSES[words.tone]}`}>
          {words.spinning ? (
            <Spinner size={16} />
          ) : words.tone === "ok" ? (
            <Check aria-hidden="true" className="size-4" />
          ) : words.tone === "warning" ? (
            <AlertTriangle aria-hidden="true" className="size-4" />
          ) : (
            <Cloud aria-hidden="true" className="size-4" />
          )}
        </span>
        <div className="min-w-0 flex-1" role="status">
          <h3 id="cloud-sync-on" className="text-sm font-semibold text-foreground">
            {words.title}
          </h3>
          <p className={NOTE_CLASS}>{words.text}</p>
        </div>
        {signedOut ? (
          <AppButton size="sm" disabled={backup.busy !== null} onClick={signInAgain}>
            {backup.busy === "sign-in-again" ? <Spinner size={14} tone="current" /> : null}Sign in again
          </AppButton>
        ) : (
          <AppButton size="sm" variant="outline" disabled={backup.busy !== null || syncing} onClick={() => backup.run("sync", () => centralControlApi.cloudBackupSyncNow(), "Sync couldn’t run.")}>
            {syncing ? <Spinner size={14} tone="current" /> : <RefreshCw aria-hidden="true" />}
            {syncing ? "Syncing…" : "Sync now"}
          </AppButton>
        )}
      </div>
      <dl className="flex flex-col gap-1.5 border-t border-border pt-3">
        <Fact label="Syncs for">
          <span translate="no">{status.email}</span>
          {status.provider ? ` (${PROVIDER_LABELS[status.provider] ?? status.provider})` : ""}
        </Fact>
        <Fact label="Key kept in">{KEY_LOCATION_LABELS[status.keyLocation] ?? "Unknown"}</Fact>
      </dl>
      {sync.aiFromOthers > 0 && <AiSavings count={sync.aiFromOthers} />}
      {sync.firstMerge && <FirstMerge merge={sync.firstMerge} backup={backup} />}
    </section>
  );
}

function BackupCard({ status, backup }) {
  const sync = status.sync ?? {},
    owner = sync.role !== "member",
    lastAt = status.lastBackupAt,
    stale = !owner && lastAt && Date.now() - Date.parse(lastAt) > STALE_BACKUP_MS,
    backingUp = backup.busy === "backup",
    taking = backup.busy === "make-backup-device",
    last = lastAt ? (
      <span title={new Date(lastAt).toLocaleString()}>
        {formatRelativeTime(lastAt)}
        {owner && status.lastSizeBytes ? `, ${formatFileSize(status.lastSizeBytes)}` : ""}
      </span>
    ) : (
      "Not yet"
    ),
    takeOver = () =>
      backup.run("make-backup-device", () => centralControlApi.cloudBackupMakeBackupDevice(), "This device couldn’t become the backup device.");
  return (
    <section aria-labelledby="cloud-sync-backup" className={CARD_CLASS}>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h3 id="cloud-sync-backup" className="text-sm font-semibold text-foreground">
            {owner ? "This is the backup device" : "Another device makes the backups"}
          </h3>
          <p className={NOTE_CLASS}>
            {owner
              ? "It saves a full backup a couple of minutes after changes settle, and at least once a day."
              : "Only one device at a time makes backups. If you choose this one, the other stops."}
          </p>
        </div>
        {owner ? (
          <AppButton
            size="sm"
            variant="outline"
            disabled={backup.busy !== null || sync.state === "signed-out"}
            onClick={() => backup.run("backup", () => centralControlApi.cloudBackupNow(), "The backup couldn’t be made.")}
          >
            {backingUp ? <Spinner size={14} tone="current" /> : <RefreshCw aria-hidden="true" />}
            {backingUp ? "Backing up…" : "Back up now"}
          </AppButton>
        ) : (
          !stale && (
            <AppButton size="sm" variant="outline" disabled={backup.busy !== null} onClick={takeOver}>
              {taking ? <Spinner size={14} tone="current" /> : null}Make this the backup device
            </AppButton>
          )
        )}
      </div>
      <dl className="flex flex-col gap-1.5 border-t border-border pt-3">
        <Fact label="Last backup">{last}</Fact>
      </dl>
      {stale && (
        <div className="flex flex-col gap-2">
          <Problem tone="warning">{`No device has backed up since ${new Date(lastAt).toLocaleDateString(void 0, { month: "long", day: "numeric" })}.`}</Problem>
          <AppButton size="sm" className="w-fit" disabled={backup.busy !== null} onClick={takeOver}>
            {taking ? <Spinner size={14} tone="current" /> : null}Make this the backup device
          </AppButton>
        </div>
      )}
      {sync.state !== "signed-out" && status.lastError && <Problem>{status.lastError}</Problem>}
    </section>
  );
}

function RemoveDeviceDialog({ device, onClose, backup }) {
  const [error, setError] = React.useState(null),
    [working, setWorking] = React.useState(false),
    close = () => {
      if (working) return;
      setError(null);
      onClose();
    },
    remove = async () => {
      setWorking(true);
      setError(null);
      try {
        backup.apply(await centralControlApi.cloudBackupRemoveDevice(device.id));
        onClose();
      } catch (err) {
        setError(getIpcErrorMessage(err, "That device couldn’t be removed."));
      } finally {
        setWorking(false);
      }
    };
  return (
    <DialogRoot open={Boolean(device)} onOpenChange={(next) => !next && close()}>
      <AppDialogContent hideClose={true} className="max-w-sm rounded-[24px] p-5">
        <DialogHeader>
          <DialogTitle className="text-[16px] text-pretty">
            {"Remove "}
            <span translate="no">{device?.name}</span>?
          </DialogTitle>
          <DialogDescription className="text-[13px] text-pretty">
            It stops getting new data from your other devices. It does not erase anything: its mail, settings and data stay
            on it. It can join again by signing in to cloud sync.
            {device?.backup ? " It is the backup device. Until you choose another, no device makes backups." : ""}
          </DialogDescription>
        </DialogHeader>
        {error && (
          <div className="mt-3">
            <Problem>{error}</Problem>
          </div>
        )}
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={working}
            onClick={close}
            className="pressable h-8 rounded-full px-3.5 text-xs font-semibold text-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Cancel
          </button>
          <button
            type="button"
            autoFocus={true}
            disabled={working}
            onClick={remove}
            className="pressable flex h-8 items-center gap-1.5 rounded-full bg-destructive px-3.5 text-xs font-semibold text-destructive-foreground hover:bg-destructive/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {working ? <Spinner size={14} tone="current" /> : null}Remove device
          </button>
        </div>
      </AppDialogContent>
    </DialogRoot>
  );
}

function Devices({ devices, backup }) {
  const [removing, setRemoving] = React.useState(null);
  return (
    <section aria-label="Devices" className="flex flex-col gap-1.5">
      <span className="text-xs font-bold text-foreground">Your devices</span>
      <ul className="flex flex-col gap-1.5">
        {devices.map((device) => {
          const DeviceIcon = device.platform === "win32" ? Monitor : Laptop;
          return (
            <li
              key={device.id}
              className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2 text-xs"
            >
              <DeviceIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span translate="no" className="truncate font-medium text-foreground">
                    {device.name}
                  </span>
                  {device.current && <span className={`${BADGE_CLASS} bg-accent text-accent-foreground`}>This device</span>}
                  {device.backup && <span className={`${BADGE_CLASS} bg-success-soft text-success-soft-foreground`}>Backup device</span>}
                </span>
                <span className={NOTE_CLASS}>
                  {[
                    PLATFORM_LABELS[device.platform] ?? device.platform,
                    device.appVersion ? `Version ${device.appVersion}` : null,
                    device.current ? "Active now" : device.lastSeenAt ? `Last seen ${formatRelativeTime(device.lastSeenAt)}` : "Not seen yet",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </span>
              {!device.current && (
                <AppButton
                  size="sm"
                  variant="ghost"
                  className="shrink-0 text-destructive hover:text-destructive"
                  disabled={backup.busy !== null}
                  aria-label={`Remove ${device.name}`}
                  onClick={() => setRemoving(device)}
                >
                  Remove
                </AppButton>
              )}
            </li>
          );
        })}
      </ul>
      <RemoveDeviceDialog key={removing?.id} device={removing} onClose={() => setRemoving(null)} backup={backup} />
    </section>
  );
}

function TurnOffDialog({ open, onClose, backup, email }) {
  const [deleteCopy, setDeleteCopy] = React.useState(false),
    [confirming, setConfirming] = React.useState(false),
    [error, setError] = React.useState(null),
    [working, setWorking] = React.useState(false),
    reset = () => {
      setDeleteCopy(false);
      setConfirming(false);
      setError(null);
    },
    close = () => {
      if (working) return;
      reset();
      onClose();
    },
    submit = async () => {
      if (deleteCopy && !confirming) {
        setConfirming(true);
        return;
      }
      setWorking(true);
      setError(null);
      try {
        const next = await centralControlApi.cloudBackupDisable({ deleteCloudCopy: deleteCopy });
        backup.apply(next);
        reset();
        onClose();
      } catch (err) {
        setError(getIpcErrorMessage(err, "Cloud sync couldn’t be turned off."));
      } finally {
        setWorking(false);
      }
    };
  return (
    <DialogRoot open={open} onOpenChange={(next) => !next && close()}>
      <AppDialogContent hideClose={true} className="max-w-sm rounded-[24px] p-5">
        {confirming ? (
          <DialogHeader>
            <DialogTitle className="text-[16px] text-pretty">Delete the cloud copy for every device?</DialogTitle>
            <DialogDescription className="text-[13px] text-pretty">
              {"This deletes the synced data and the backup of "}
              <span translate="no">{email}</span>
              {" and its list of devices from Blackhole cloud, and removes the key from this device. Every device stops syncing, and each keeps the data it already has. It cannot be undone, and the cloud copy can’t be restored afterwards."}
            </DialogDescription>
          </DialogHeader>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-[16px] text-pretty">Turn off cloud sync?</DialogTitle>
              <DialogDescription className="text-[13px] text-pretty">
                This device stops syncing. Your mailboxes and data on this device are not touched. If you keep the cloud
                copy, what you change here is sent when you turn sync on again.
              </DialogDescription>
            </DialogHeader>
            <fieldset className="mt-4 flex flex-col gap-2">
              <legend className="sr-only">What happens to the cloud copy</legend>
              {[
                [false, "Keep the cloud copy", "Your other devices keep syncing. You can turn sync on here again."],
                [true, "Delete the cloud copy", "Removes the synced data and backup from Blackhole cloud for every device. All your devices stop syncing."],
              ].map(([value, label, hint]) => (
                <label
                  key={label}
                  className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-card px-3 py-2 text-xs"
                >
                  <input
                    type="radio"
                    name="cloud-copy"
                    checked={deleteCopy === value}
                    onChange={() => setDeleteCopy(value)}
                    className="mt-0.5"
                  />
                  <span className="min-w-0">
                    <span className="block font-semibold text-foreground">{label}</span>
                    <span className={NOTE_CLASS}>{hint}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          </>
        )}
        {error && (
          <div className="mt-3">
            <Problem>{error}</Problem>
          </div>
        )}
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={working}
            onClick={confirming ? () => setConfirming(false) : close}
            className="pressable h-8 rounded-full px-3.5 text-xs font-semibold text-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {confirming ? "Back" : "Cancel"}
          </button>
          <button
            type="button"
            autoFocus={true}
            disabled={working}
            onClick={submit}
            className={`pressable flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${deleteCopy ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}
          >
            {working ? <Spinner size={14} tone="current" /> : null}
            {confirming ? "Delete cloud copy" : deleteCopy ? "Continue" : "Turn off"}
          </button>
        </div>
      </AppDialogContent>
    </DialogRoot>
  );
}

function TurnedOn({ status, backup }) {
  const [turningOff, setTurningOff] = React.useState(false),
    devices = status.sync?.devices?.length ? status.sync.devices : (status.devices ?? []),
    mustSave = status.keyLocation === "recovery-only";
  return (
    <div className="flex flex-col gap-4">
      <SyncCard status={status} backup={backup} />
      {devices.length > 0 && <Devices devices={devices} backup={backup} />}
      <BackupCard status={status} backup={backup} />
      <RecoveryKey backup={backup} mustSave={mustSave} />
      <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
        <p className={NOTE_CLASS}>Turning off stops this device syncing. You choose whether the cloud copy stays.</p>
        <AppButton
          size="sm"
          variant="ghost"
          className="shrink-0 text-destructive hover:text-destructive"
          disabled={backup.busy !== null}
          onClick={() => setTurningOff(true)}
        >
          Turn off
        </AppButton>
      </div>
      <TurnOffDialog open={turningOff} onClose={() => setTurningOff(false)} backup={backup} email={status.email} />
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
          Checking cloud sync…
        </div>
      )}
      {status && (status.enabled ? <TurnedOn status={status} backup={backup} /> : <TurnOn status={status} backup={backup} />)}
      {backup.actionError && <Problem>{backup.actionError}</Problem>}
    </div>
  );
}
