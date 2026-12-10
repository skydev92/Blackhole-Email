import { ExternalLink, RefreshCw } from "lucide-react";
import React from "react";
import {
  ah as isSameDay,
  formatTime,
  formatWeekdayShort,
  formatMonthDayTime,
  ad as cn,
  af as aiToolNames,
  centralControlApi,
} from "../main.jsx";
const USAGE_REFRESH_INTERVAL_MS = 5 * 6e4,
  USAGE_CACHE_TTL_MS = 6e4;
let aiUsageCache = null;
function formatUsageResetText(meter) {
  if (meter.resetText) return `Resets ${meter.resetText}`;
  if (!meter.resetsAt) return null;
  const at = new Date(meter.resetsAt);
  return isSameDay(at, new Date())
    ? `Resets ${formatTime(meter.resetsAt)}`
    : at.getTime() - Date.now() < 7 * 864e5
      ? `Resets ${formatWeekdayShort(at)} ${formatTime(meter.resetsAt)}`
      : `Resets ${formatMonthDayTime(meter.resetsAt)}`;
}
function UsageMeterRow({ meter, reset }) {
  const used = meter.usedPercent === null ? null : Math.min(100, Math.max(0, meter.usedPercent));
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="shrink-0 font-medium text-foreground">{meter.label}</span>
        <span className="min-w-0 text-right tabular-nums text-muted-foreground">
          {meter.amount ?? `${Math.round(used ?? 0)}% used`}
        </span>
      </div>
      {used !== null ? (
        <div
          role="progressbar"
          aria-label={`${meter.label} used`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(used)}
          className="h-1.5 overflow-hidden rounded-full bg-secondary"
        >
          <div
            className={cn(
              "h-full rounded-full",
              used >= 90 ? "bg-destructive" : used >= 70 ? "bg-warning" : "bg-linear-to-r from-primary to-ai",
            )}
            style={{ width: `${used}%` }}
          />
        </div>
      ) : null}
      {reset ? <span className="text-[11px] text-muted-foreground">{reset}</span> : null}
    </div>
  );
}
function ProviderUsageCard({ usage }) {
  const name = aiToolNames[usage.id],
    resets = usage.meters.map(formatUsageResetText),
    sharedReset = resets.length > 1 && resets[0] && resets.every((r) => r === resets[0]) ? resets[0] : null;
  return (
    <div
      role="group"
      aria-label={`${name} usage`}
      className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-secondary/20 px-3.5 py-3"
    >
      <h3 className="flex min-h-5 items-center justify-between gap-2 text-xs font-semibold text-foreground">
        <span>{name}</span>
        {usage.plan ? (
          <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
            {usage.plan}
          </span>
        ) : null}
      </h3>
      {usage.meters.map((meter, i) => (
        <UsageMeterRow key={meter.label} meter={meter} reset={sharedReset ? null : resets[i]} />
      ))}
      {sharedReset ? <p className="text-[11px] text-muted-foreground">{sharedReset}</p> : null}
      {usage.error ? <p className="text-[11px] text-destructive">{usage.error}</p> : null}
      {usage.note ? <p className="text-[11px] text-muted-foreground">{usage.note}</p> : null}
      {usage.detailsUrl ? (
        <a
          href={usage.detailsUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-auto inline-flex w-fit items-center gap-1 rounded text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>
            Open usage page
            <span className="sr-only">
              {" for "}
              {name}
            </span>
          </span>
          <ExternalLink aria-hidden="true" className="size-3" />
        </a>
      ) : null}
    </div>
  );
}
export function AiUsagePanel() {
  const [report, setReport] = React.useState(() => aiUsageCache?.report ?? null),
    [checking, setChecking] = React.useState(false),
    load = React.useCallback(async (fresh) => {
      if (!centralControlApi.readAiUsage) return;
      if (!fresh && aiUsageCache && Date.now() - aiUsageCache.at < USAGE_CACHE_TTL_MS) {
        setReport(aiUsageCache.report);
        return;
      }
      setChecking(true);
      try {
        const next = await centralControlApi.readAiUsage(fresh);
        aiUsageCache = { report: next, at: Date.now() };
        setReport(next);
      } finally {
        setChecking(false);
      }
    }, []);
  React.useEffect(() => {
    load(false);
    const timer = setInterval(() => load(true), USAGE_REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [load]);
  if (!centralControlApi.readAiUsage) {
    return <p className="text-xs text-muted-foreground">AI usage isn't available in this build.</p>;
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] text-muted-foreground">Limits for the AI coding tools signed in on this PC.</span>
        <button
          type="button"
          onClick={() => load(true)}
          disabled={checking}
          className="inline-flex shrink-0 items-center gap-1.5 rounded text-[11px] text-muted-foreground hover:text-foreground disabled:cursor-default cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span aria-hidden="true" className={cn("inline-flex", checking && "animate-spin")}>
            <RefreshCw className="size-3" />
          </span>
          <span aria-live="polite">
            {checking ? "Checking…" : report ? `Updated ${formatTime(report.checkedAt)}` : "Refresh"}
          </span>
        </button>
      </div>
      {!report ? (
        <p className="text-xs text-muted-foreground">Checking your AI tools…</p>
      ) : report.tools.length === 0 ? (
        <p className="text-xs text-muted-foreground">No AI coding tools were found on this PC.</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(15.5rem,1fr))] gap-2">
          {report.tools.map((usage) => (
            <ProviderUsageCard key={usage.id} usage={usage} />
          ))}
        </div>
      )}
    </div>
  );
}
