import { AlertTriangle, KeyRound, FileUp } from "lucide-react";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import { useAppStore, centralControlApi, getIpcErrorMessage, AppButton, Spinner } from "../main.jsx";
const GOOGLE_CLIENT_ID_REGEX = /^[\w-]+\.apps\.googleusercontent\.com$/,
  GOOGLE_CLIENT_SECRET_REGEX = /^[\w-]{10,200}$/,
  GOOGLE_CLIENTS_CONSOLE_URL = "https://console.cloud.google.com/auth/clients";
function parseGoogleClientCredentials(o) {
  const n = o && typeof o == "object" ? o : {},
    s = typeof n.clientId == "string" ? n.clientId.trim() : "",
    i = typeof n.clientSecret == "string" ? n.clientSecret.trim() : "";
  if (!GOOGLE_CLIENT_ID_REGEX.test(s))
    throw new Error("That isn’t a Google Client ID: copy the whole ID, which ends in .apps.googleusercontent.com.");
  if (!GOOGLE_CLIENT_SECRET_REGEX.test(i))
    throw new Error("That isn’t a Google Client secret: copy it from the same client, where newer ones begin GOCSPX-.");
  return {
    clientId: s,
    clientSecret: i,
  };
}
function parseGoogleKeyJson(o) {
  let n;
  try {
    n = JSON.parse(o);
  } catch {
    n = null;
  }
  const s = n && typeof n == "object" ? n : {};
  if (s.web && !s.installed)
    throw new Error("That’s a Web application’s key. Create a client of the Desktop app type, then download its JSON.");
  const i = s.installed && typeof s.installed == "object" ? s.installed : null;
  if (!i)
    throw new Error(
      "That file isn’t a Google Cloud key: download the JSON of a Desktop app client (client_secret_….json).",
    );
  return parseGoogleClientCredentials({
    clientId: i.client_id,
    clientSecret: i.client_secret,
  });
}
const GOOGLE_KEY_INPUT_CLASS = "field h-8 w-full rounded-lg bg-card px-2.5 text-xs",
  TEXT_LINK_BUTTON_CLASS =
    "rounded font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
function GoogleSignInFailed({ reason, onSetUpKey }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-1.5 rounded-lg bg-warning-soft px-3 py-2 text-[11px] text-warning-soft-foreground"
    >
      <span className="flex items-start gap-1.5">
        {<AlertTriangle aria-hidden="true" className="mt-px size-3 shrink-0" />}
        <span className="min-w-0">
          {reason ? <span className="block font-semibold">{reason}</span> : null}Check your Google key in Google Cloud:
          a Desktop app client, its app published (In production), the Gmail and Google Calendar APIs enabled, and its
          OAuth user count under 100. A key that has signed in 100 Google accounts can’t sign in more: make a new one
          and set it up here.
        </span>
      </span>
      <button
        type="button"
        onClick={onSetUpKey}
        className="w-fit rounded-sm font-semibold underline-offset-2 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Set up Google key
      </button>
    </div>
  );
}
function GoogleKeySetup({ onSaved, onCancel }) {
  const s = useAppStore((t) => t.settings.googleSignInClientId),
    [i, f] = React.useState(""),
    [d, x] = React.useState(""),
    [a, m] = React.useState(false),
    [b, c] = React.useState(null),
    y = React.useRef(null),
    u = async (t) => {
      (m(true), c(null));
      try {
        const l = await centralControlApi.saveGoogleSignInKey(t);
        (useAppStore.setState({
          settings: l,
        }),
          useAppStore.getState().showUndoBanner(t ? "Saved your Google key" : "Removed your Google key"),
          f(""),
          x(""),
          t && onSaved?.());
      } catch (l) {
        c(getIpcErrorMessage(l, "Couldn’t save your Google key"));
      } finally {
        m(false);
      }
    },
    C = (t) => {
      t.preventDefault();
      try {
        u(
          parseGoogleClientCredentials({
            clientId: i,
            clientSecret: d,
          }),
        );
      } catch (l) {
        c(getIpcErrorMessage(l, "That key can’t be used"));
      }
    },
    S = async (t) => {
      const l = t.target.files?.[0];
      if (((t.target.value = ""), !!l))
        try {
          await u(parseGoogleKeyJson(await l.text()));
        } catch (N) {
          c(getIpcErrorMessage(N, "That file can’t be read"));
        }
    };
  return (
    <form
      onSubmit={C}
      aria-labelledby="google-key-title"
      className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3.5 text-left"
    >
      <div className="flex items-start gap-2">
        <KeyRound aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-primary" />
        <div className="min-w-0">
          <h4 id="google-key-title" className="text-xs font-semibold text-foreground">
            Your Google key
          </h4>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {s ? (
              <>
                {"Signing in with "}
                <span className="font-mono text-foreground/85">{s.split(".")[0]}</span>. Mailboxes signed in with an
                earlier key keep it.
              </>
            ) : (
              "Gmail sign-in uses a Google Cloud key of your own. One key can sign in up to 100 Google accounts."
            )}
          </p>
        </div>
      </div>
      <details className="group text-[11px] text-muted-foreground">
        <summary className="w-fit cursor-pointer rounded-sm font-medium text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          How to make one (5 minutes, free)
        </summary>
        <ol className="mt-1.5 flex list-decimal flex-col gap-1 pl-4">
          <li>
            {"In"}{" "}
            <a
              href="https://console.cloud.google.com/projectcreate"
              target="_blank"
              rel="noreferrer"
              className={TEXT_LINK_BUTTON_CLASS}
            >
              Google Cloud
            </a>
            , create a project.
          </li>
          <li>
            {"In APIs & Services › Library, enable the "}
            <b>Gmail API</b>
            {" and the "}
            <b>Google Calendar API</b>.
          </li>
          <li>
            {"In Google Auth Platform, set it up as "}
            <b>External</b>
            {", then under Audience choose "}
            <b>Publish app</b>, so sign-ins don’t end after 7 days. It doesn’t need verifying.
          </li>
          <li>
            {"In"}{" "}
            <a href={GOOGLE_CLIENTS_CONSOLE_URL} target="_blank" rel="noreferrer" className={TEXT_LINK_BUTTON_CLASS}>
              Clients
            </a>
            {", create a client of the "}
            <b>Desktop app</b>
            {" type and download its JSON."}
          </li>
          <li>Choose that file below. When Google warns the app isn’t verified, choose Advanced, then go on.</li>
        </ol>
      </details>
      <input
        ref={y}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(t) => {
          S(t);
        }}
      />
      {
        <AppButton type="button" variant="outline" size="sm" disabled={a} onClick={() => y.current?.click()}>
          <FileUp aria-hidden="true" />
          Choose the key’s JSON file…
        </AppButton>
      }
      <div className="flex items-center gap-3 text-[11px] text-muted-foreground" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        or paste it
        <span className="h-px flex-1 bg-border" />
      </div>
      <input
        value={i}
        onChange={(t) => f(t.target.value)}
        placeholder="Client ID (…apps.googleusercontent.com)"
        aria-label="Google Client ID"
        autoComplete="off"
        spellCheck={false}
        className={GOOGLE_KEY_INPUT_CLASS}
      />
      <input
        type="password"
        value={d}
        onChange={(t) => x(t.target.value)}
        placeholder="Client secret (GOCSPX-…)"
        aria-label="Google Client secret"
        autoComplete="off"
        spellCheck={false}
        className={GOOGLE_KEY_INPUT_CLASS}
      />
      <div className="flex flex-wrap items-center gap-2">
        {
          <AppButton type="submit" size="sm" disabled={a || !i.trim() || !d.trim()}>
            {a ? <Spinner size={14} tone="current" /> : null}Save key
          </AppButton>
        }
        {onCancel && (
          <AppButton type="button" variant="ghost" size="sm" disabled={a} onClick={onCancel}>
            Cancel
          </AppButton>
        )}
        {s && (
          <button
            type="button"
            disabled={a}
            onClick={() => {
              u(null);
            }}
            className="ml-auto rounded-sm text-[11px] font-medium text-destructive hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Remove key
          </button>
        )}
      </div>
      {b && (
        <p
          role="alert"
          className="rounded-lg bg-destructive-soft px-3 py-2 text-[11px] text-destructive-soft-foreground"
        >
          {b}
        </p>
      )}
    </form>
  );
}
export { GoogleKeySetup, GoogleSignInFailed };
