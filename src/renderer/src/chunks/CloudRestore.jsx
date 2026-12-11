import { AlertTriangle, ArrowLeft, Cloud } from "lucide-react";
import React from "react";
import {
  AppButton,
  GoogleLogo,
  MicrosoftLogo,
  Spinner,
  centralControlApi,
  formatRelativeTime,
  getIpcErrorMessage,
  useAppStore,
} from "../main.jsx";
import { GoogleKeySetup } from "./GoogleKeySetup.jsx";

const ERROR_KINDS = [
    ["google-key", /Google Cloud key first|Google didn’t accept your Google key/],
    ["no-backup", /no Blackhole cloud backup|nothing has been backed up|cloud backup is empty/],
    ["offline", /Couldn’t reach Blackhole cloud/],
    ["not-configured", /isn’t switched on at Blackhole cloud/],
    ["restart", /Start the restore first/],
  ],
  ERROR_WORDS = {
    "no-backup": {
      title: "No backup found",
      text: "Blackhole cloud has no backup for that account. Check that you chose the same provider, and signed in with the same account, that you used as your main account when you turned cloud sync on.",
    },
    offline: {
      title: "Can’t reach Blackhole cloud",
      text: "Check your internet connection, then try again.",
    },
    "not-configured": {
      title: "Cloud backup isn’t available yet",
      text: "Blackhole cloud hasn’t switched cloud backup on yet. Try again later.",
    },
    restart: {
      title: "The restore timed out",
      text: "Choose your account again to start over.",
    },
  },
  INPUT_CLASS = "field h-9 w-full rounded-lg bg-card px-3 font-mono text-xs uppercase",
  LINK_CLASS =
    "inline-flex w-fit items-center gap-0.5 rounded-sm text-[11px] font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer";

function describeError(err, fallback) {
  const message = getIpcErrorMessage(err, fallback),
    kind = ERROR_KINDS.find(([, pattern]) => pattern.test(message))?.[0] ?? "other";
  return { kind, ...(ERROR_WORDS[kind] ?? { title: null, text: message }) };
}

function Problem({ error }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg bg-destructive-soft px-3 py-2 text-left text-[11px] text-destructive-soft-foreground"
    >
      <AlertTriangle aria-hidden="true" className="mt-px size-3 shrink-0" />
      <span className="min-w-0">
        {error.title && <b className="block text-xs">{error.title}</b>}
        {error.text}
      </span>
    </div>
  );
}

function Heading({ title, children }) {
  return (
    <div className="text-center">
      <h3 id="cloud-restore-title" className="flex items-center justify-center gap-1.5 text-sm font-semibold text-foreground">
        <Cloud aria-hidden="true" className="size-4 text-primary" />
        {title}
      </h3>
      <p className="mt-0.5 text-balance text-[11px] text-muted-foreground">{children}</p>
    </div>
  );
}

export function CloudRestore({ onBack }) {
  const googleKey = useAppStore((s) => s.settings.googleSignInClientId),
    [step, setStep] = React.useState("choose"),
    [provider, setProvider] = React.useState(null),
    [found, setFound] = React.useState(null),
    [recoveryKey, setRecoveryKey] = React.useState(""),
    [error, setError] = React.useState(null),
    [signedIn, setSignedIn] = React.useState(false),
    cancelled = React.useRef(false);
  React.useEffect(() => centralControlApi.onSignInAuthorized?.(() => setSignedIn(true)), []);

  const fail = (err, fallback, backTo) => {
      const described = describeError(err, fallback);
      setError(described);
      if (described.kind === "google-key") setStep("google-key");
      else if (described.kind === "restart") setStep("choose");
      else setStep(backTo);
    },
    adopt = (result) => {
      setFound(result);
      setStep(result.needsRecoveryKey ? "recovery-key" : "found");
    },
    start = async (next) => {
      cancelled.current = false;
      setSignedIn(false);
      setProvider(next);
      setError(null);
      setStep("signing-in");
      try {
        adopt(await centralControlApi.cloudBackupRestoreStart({ provider: next }));
      } catch (err) {
        if (cancelled.current) setStep("choose");
        else fail(err, "The sign-in didn’t finish.", "choose");
      }
    },
    choose = (next) => {
      if (next === "google" && !googleKey) {
        setError(null);
        setProvider(next);
        setStep("google-key");
      } else start(next);
    },
    submitKey = async (event) => {
      event.preventDefault();
      setError(null);
      setStep("checking-key");
      try {
        adopt(await centralControlApi.cloudBackupRestoreWithKey({ recoveryKey }));
      } catch (err) {
        fail(err, "That key couldn’t be used.", "recovery-key");
      }
    },
    finish = async () => {
      setError(null);
      setStep("restoring");
      try {
        await centralControlApi.cloudBackupRestoreFinish();
        await useAppStore.getState().bootstrap();
        await useAppStore.getState().loadSyncProgress();
      } catch (err) {
        fail(err, "The restore didn’t finish.", "found");
      }
    },
    back = () => {
      setError(null);
      setStep("choose");
    };

  return (
    <section aria-labelledby="cloud-restore-title" className="home-glass rounded-[26px] p-6">
      <div className="mx-auto flex max-w-sm flex-col gap-3">
        {step === "choose" && (
          <>
            <button type="button" onClick={onBack} className={LINK_CLASS}>
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              Back
            </button>
            <Heading title="Restore from Blackhole cloud">
              Choose the account you used as your main account when you turned on cloud sync. Your mailboxes, settings
              and data come back, and you won’t sign in to each mailbox again.
            </Heading>
            {error && <Problem error={error} />}
            <AppButton size="lg" variant="outline" onClick={() => choose("google")}>
              <GoogleLogo />
              Continue with Google
            </AppButton>
            <AppButton size="lg" variant="outline" onClick={() => choose("microsoft")}>
              <MicrosoftLogo />
              Continue with Microsoft
            </AppButton>
          </>
        )}
        {step === "google-key" && (
          <>
            <button type="button" onClick={back} className={LINK_CLASS}>
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              Back
            </button>
            <Heading title="Set up your Google key first">
              Signing in with Google uses a Google Cloud key of your own. Add it, and the restore carries on.
            </Heading>
            {error && <Problem error={error} />}
            <GoogleKeySetup onCancel={back} onSaved={() => start("google")} />
          </>
        )}
        {step === "signing-in" && (
          <>
            <Heading title="Signing in">
              Sign in with the {provider === "google" ? "Google" : "Microsoft"} account you used as your main account, and
              allow Blackhole Email to read its backup key.
            </Heading>
            <div role="status" className="flex flex-col items-center gap-1 text-center text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Spinner size={14} />
                {signedIn ? "Signed in. Looking for your backup…" : "Continue in your browser. You’ll come back here when you’re done."}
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
          </>
        )}
        {(step === "recovery-key" || step === "checking-key") && (
          <form onSubmit={submitKey} className="flex flex-col gap-3">
            <button type="button" onClick={back} className={LINK_CLASS + " self-start"}>
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              Back
            </button>
            <Heading title="Enter your recovery key">
              {"Found a backup for "}
              <span translate="no">{found?.email}</span>
              {", but its key isn’t in your account’s app folder. Enter the recovery key you saved when you turned cloud sync on."}
            </Heading>
            <input
              value={recoveryKey}
              onChange={(event) => setRecoveryKey(event.target.value)}
              placeholder="XXXX-XXXX-XXXX-…"
              aria-label="Recovery key"
              autoComplete="off"
              spellCheck={false}
              autoFocus={true}
              className={INPUT_CLASS}
            />
            {error && <Problem error={error} />}
            <AppButton type="submit" size="lg" disabled={step === "checking-key" || !recoveryKey.trim()}>
              {step === "checking-key" ? <Spinner size={14} tone="current" /> : null}
              {step === "checking-key" ? "Checking the key…" : "Continue"}
            </AppButton>
          </form>
        )}
        {step === "found" && (
          <>
            <button type="button" onClick={back} className={LINK_CLASS + " self-start"}>
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              Back
            </button>
            <Heading title="Your backup is ready">
              {"Backed up "}
              {found?.createdAt ? formatRelativeTime(found.createdAt) : "earlier"}
              {" for "}
              <span translate="no">{found?.email}</span>.
            </Heading>
            {found?.mailboxes?.length > 0 && (
              <ul aria-label="Mailboxes in this backup" className="flex flex-col gap-1 rounded-lg border border-border bg-card px-3 py-2 text-xs">
                {found.mailboxes.map((email) => (
                  <li key={email} translate="no" className="truncate text-foreground">
                    {email}
                  </li>
                ))}
              </ul>
            )}
            <p className="text-center text-[11px] text-muted-foreground">
              Restoring brings these mailboxes back without signing in again, with everything your devices have synced
              since. Their mail is downloaded again from each provider, which takes a little while.
            </p>
            {error && <Problem error={error} />}
            <AppButton size="lg" onClick={finish}>
              Restore
            </AppButton>
          </>
        )}
        {step === "restoring" && (
          <>
            <Heading title="Restoring">Putting your mailboxes, settings and data back, and getting what your devices have synced since.</Heading>
            <div role="status" className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <Spinner size={14} />
              Restoring…
            </div>
          </>
        )}
      </div>
    </section>
  );
}
