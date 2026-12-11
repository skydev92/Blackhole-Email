import { FileUp, KeyRound } from "lucide-react";
import React from "react";
import { useAppStore, centralControlApi, getIpcErrorMessage, AppButton, Spinner } from "../main.jsx";
import { GoogleKeySetup } from "./GoogleKeySetup.jsx";
const INPUT_CLASS = "field h-8 w-full rounded-lg bg-card px-2.5 text-xs",
  LINK_CLASS =
    "rounded font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  AZURE_APPS_URL = "https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade";
// signInAudience in an Azure app manifest → the tenant its sign-ins go through. One organization's
// own app needs that organization's ID, which the manifest doesn't carry.
const TENANT_FOR_AUDIENCE = {
  AzureADandPersonalMicrosoftAccount: "common",
  AzureADMultipleOrgs: "organizations",
  PersonalMicrosoftAccount: "consumers",
  AzureADMyOrg: "",
};
const pick = (obj, ...keys) => keys.map((k) => obj[k]).find((v) => typeof v === "string" && v.trim())?.trim() ?? "";
/** Reads an Azure app manifest, or a small { clientId, tenantId } file, into the form's two fields. */
function readMicrosoftAppJson(text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  const raw = json && typeof json === "object" ? json : {};
  const clientId = pick(raw, "appId", "clientId", "client_id", "applicationId", "application_id");
  if (!clientId) {
    throw new Error("That file has no Application ID: download the app’s Manifest from Microsoft Entra, or use a file with clientId.");
  }
  const tenant = pick(raw, "tenantId", "tenant_id", "tenant") || TENANT_FOR_AUDIENCE[raw.signInAudience] || "";
  return { clientId, tenant, needsTenant: raw.signInAudience === "AzureADMyOrg" && !tenant };
}
function MicrosoftAppSetup() {
  const savedId = useAppStore((s) => s.settings.microsoftSignInClientId),
    [clientId, setClientId] = React.useState(""),
    [tenant, setTenant] = React.useState(""),
    [saving, setSaving] = React.useState(false),
    [message, setMessage] = React.useState(null),
    fileInput = React.useRef(null),
    save = async (app) => {
      setSaving(true);
      setMessage(null);
      try {
        const settings = await centralControlApi.saveMicrosoftSignInApp(app);
        useAppStore.setState({ settings });
        useAppStore.getState().showUndoBanner(app ? "Saved your Microsoft app" : "Removed your Microsoft app");
        setClientId("");
        setTenant("");
      } catch (err) {
        setMessage({ error: true, text: getIpcErrorMessage(err, "Couldn’t save your Microsoft app") });
      } finally {
        setSaving(false);
      }
    },
    loadFile = async (event) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      try {
        const read = readMicrosoftAppJson(await file.text());
        setClientId(read.clientId);
        setTenant(read.tenant);
        setMessage(
          read.needsTenant
            ? { error: true, text: "This app signs in one organization only: add its Directory (tenant) ID, then save." }
            : { error: false, text: `Read ${file.name}. Check the fields, then save.` },
        );
      } catch (err) {
        setMessage({ error: true, text: getIpcErrorMessage(err, "That file can’t be read") });
      }
    };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save({ clientId, tenant });
      }}
      aria-labelledby="microsoft-app-title"
      className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3.5 text-left"
    >
      <div className="flex items-start gap-2">
        <KeyRound aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-primary" />
        <div className="min-w-0">
          <h4 id="microsoft-app-title" className="text-xs font-semibold text-foreground">
            Your Microsoft app
          </h4>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {savedId ? (
              <>
                {"Signing in with "}
                <span className="font-mono text-foreground/85">{savedId.split("-")[0]}</span>. Mailboxes signed in with
                an earlier app keep it.
              </>
            ) : (
              "Outlook sign-in uses the app built into Blackhole Email. Add an Azure app of your own to use it instead."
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
            {"In "}
            <a href={AZURE_APPS_URL} target="_blank" rel="noreferrer" className={LINK_CLASS}>
              Microsoft Entra › App registrations
            </a>
            {", choose "}
            <b>New registration</b>.
          </li>
          <li>
            {"For account types, choose "}
            <b>Any Entra ID tenant + personal Microsoft accounts</b>
            {" to sign in any Outlook or Microsoft 365 mailbox."}
          </li>
          <li>
            {"Under Redirect URI, pick "}
            <b>Public client/native (mobile & desktop)</b>
            {" and enter "}
            <b className="font-mono">http://localhost</b>.
          </li>
          <li>
            {"Copy the "}
            <b>Application (client) ID</b>
            {" below, or download the app’s "}
            <b>Manifest</b>
            {" and choose it."}
          </li>
        </ol>
      </details>
      <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={loadFile} />
      <AppButton type="button" variant="outline" size="sm" disabled={saving} onClick={() => fileInput.current?.click()}>
        <FileUp aria-hidden="true" />
        Choose the app’s JSON file…
      </AppButton>
      <div className="flex items-center gap-3 text-[11px] text-muted-foreground" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        or type it
        <span className="h-px flex-1 bg-border" />
      </div>
      <input
        value={clientId}
        onChange={(event) => setClientId(event.target.value)}
        placeholder="Application (client) ID"
        aria-label="Microsoft Application (client) ID"
        autoComplete="off"
        spellCheck={false}
        className={INPUT_CLASS}
      />
      <input
        value={tenant}
        onChange={(event) => setTenant(event.target.value)}
        placeholder="Directory (tenant) ID, optional: empty signs in any account"
        aria-label="Microsoft Directory (tenant) ID"
        autoComplete="off"
        spellCheck={false}
        className={INPUT_CLASS}
      />
      <div className="flex flex-wrap items-center gap-2">
        <AppButton type="submit" size="sm" disabled={saving || !clientId.trim()}>
          {saving ? <Spinner size={14} tone="current" /> : null}Save app
        </AppButton>
        {savedId && (
          <button
            type="button"
            disabled={saving}
            onClick={() => save(null)}
            className="ml-auto rounded-sm text-[11px] font-medium text-destructive hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Use the built-in app
          </button>
        )}
      </div>
      {message && (
        <p
          role={message.error ? "alert" : "status"}
          className={
            message.error
              ? "rounded-lg bg-destructive-soft px-3 py-2 text-[11px] text-destructive-soft-foreground"
              : "rounded-lg bg-secondary px-3 py-2 text-[11px] text-foreground"
          }
        >
          {message.text}
        </p>
      )}
    </form>
  );
}
export function SignInAppsPanel() {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-[11px] text-muted-foreground">
        The apps new Gmail and Outlook sign-ins go through. Secrets are encrypted by macOS and stay on this device unless you turn on Cloud sync.
      </p>
      <section aria-label="Gmail" className="flex flex-col gap-2">
        <span className="text-xs font-bold text-foreground">Gmail</span>
        <GoogleKeySetup />
      </section>
      <section aria-label="Microsoft" className="flex flex-col gap-2">
        <span className="text-xs font-bold text-foreground">Outlook and Microsoft 365</span>
        <MicrosoftAppSetup />
      </section>
    </div>
  );
}
