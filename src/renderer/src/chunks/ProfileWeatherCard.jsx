import {
  Sun,
  Moon,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  MapPin,
  Copy,
  ExternalLink,
  RefreshCw,
  CalendarClock,
  Droplets,
  Wind,
} from "lucide-react";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import {
  ad as i,
  useAppStore,
  useCurrentMinute,
  formatTimeInTimeZone,
  getInitials,
  formatAddressSummary,
  AppTooltip,
  AppTooltipTrigger,
  AppTooltipContent,
  buildGoogleMapsUrl,
  findTimeZoneInfo,
  getTimeZoneCityName,
  formatUtcOffset,
  getTimeZoneAbbreviation,
} from "../main.jsx";
function WeatherIcon({ icon, isDay = true, className = "size-4" }) {
  switch (icon) {
    case "clear":
      return isDay ? (
        <Sun aria-hidden="true" className={i(className, "text-warning")} />
      ) : (
        <Moon aria-hidden="true" className={i(className, "text-primary")} />
      );
    case "partly-cloudy":
      return <CloudSun aria-hidden="true" className={i(className, "text-warning")} />;
    case "cloudy":
      return <Cloud aria-hidden="true" className={i(className, "text-muted-foreground")} />;
    case "fog":
      return <CloudFog aria-hidden="true" className={i(className, "text-muted-foreground")} />;
    case "drizzle":
      return <CloudDrizzle aria-hidden="true" className={i(className, "text-primary")} />;
    case "rain":
      return <CloudRain aria-hidden="true" className={i(className, "text-primary")} />;
    case "snow":
      return <CloudSnow aria-hidden="true" className={i(className, "text-primary")} />;
    case "thunder":
      return <CloudLightning aria-hidden="true" className={i(className, "text-warning")} />;
  }
}
function WeatherBadge({ weather, className }) {
  return weather ? (
    <span
      title={`${weather.condition} · ${weather.temperatureC}°C / ${weather.temperatureF}°F · Feels like ${weather.feelsLikeC}°C / ${weather.feelsLikeF}°F · Wind ${weather.windMph} mph`}
      className={i(
        "inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-card px-1.5 py-px text-[10.5px] font-medium text-foreground tabular-nums",
        className,
      )}
    >
      <WeatherIcon icon={weather.icon} isDay={weather.isDay} className="size-3" />
      <span>
        {weather.temperatureC}
        {"°C · "}
        {weather.temperatureF}°F
      </span>
    </span>
  ) : null;
}
function formatLocalTime(a, r) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: r,
    }).format(a);
  } catch {
    return null;
  }
}
function formatWeatherAge(a, r) {
  const n = Math.max(0, Math.round((r - Date.parse(a)) / 6e4));
  return n < 1 ? "Updated just now" : n === 1 ? "Updated 1m ago" : `Updated ${n}m ago`;
}
function ProfileWeatherCard({ profiles, eventRange, compact = false }) {
  const u = useAppStore((t) => t.refreshProfileWeather),
    g = useAppStore((t) => t.weatherRefreshing),
    T = useAppStore((t) => t.openSettings),
    L = useAppStore((t) => t.inspectEvent),
    y = useAppStore((t) => t.showUndoBanner),
    j = useCurrentMinute(),
    c = React.useMemo(() => new Date(j), [j]),
    p = profiles.find((t) => !t.weather)?.id;
  if (
    (React.useEffect(() => {
      p && u(p, true);
    }, [p, u]),
    profiles.length === 0)
  )
    return null;
  const S = async (t) => {
    try {
      (await navigator.clipboard.writeText(t.address.formattedAddress), y(`Copied ${t.name}’s address`));
    } catch {
      y("Couldn’t copy address");
    }
  };
  return (
    <div className="flex flex-col gap-2">
      {profiles.map((t) => {
        const s = t.weather,
          o = s?.timezone,
          b = o ? formatLocalTime(c, o) : null,
          h = eventRange && !eventRange.isAllDay ? formatTimeInTimeZone(eventRange.startAt, s?.timezone) : null;
        return (
          <section
            key={t.id}
            aria-label={`Profile and weather for ${t.name}`}
            className="flex flex-col gap-2 rounded-xl border border-border bg-surface-subtle/85 p-3 text-xs"
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: t.avatarHex,
                  }}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full text-[11.5px] font-bold text-white shadow-pill ring-2 ring-card"
                >
                  <span translate="no">{getInitials(t.name)}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        (L(null), T("profiles"));
                      }}
                      className="truncate text-[12.5px] font-semibold text-foreground hover:text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    >
                      {t.name}
                    </button>
                    <span
                      style={{
                        "--tone": "var(--primary)",
                      }}
                      className="tone-pill rounded-full px-1.5 py-px text-[10px] font-semibold"
                    >
                      Profile
                    </span>
                  </div>
                  <div className="mt-0.5 flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
                    <MapPin aria-hidden="true" className="size-3 shrink-0 text-success" />
                    <span title={t.address.formattedAddress} className="min-w-0 truncate text-foreground/85">
                      {compact ? formatAddressSummary(t.address) : t.address.formattedAddress}
                    </span>
                    {
                      <AppTooltip>
                        <AppTooltipTrigger asChild={true}>
                          <button
                            type="button"
                            aria-label={`Copy address for ${t.name}`}
                            onClick={() => {
                              S(t);
                            }}
                            className="pressable inline-flex size-4 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Copy aria-hidden="true" className="size-2.5" />
                          </button>
                        </AppTooltipTrigger>
                        <AppTooltipContent>{t.address.formattedAddress}</AppTooltipContent>
                      </AppTooltip>
                    }
                    {
                      <AppTooltip>
                        <AppTooltipTrigger asChild={true}>
                          <a
                            href={buildGoogleMapsUrl(t.address)}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${t.name} address in Google Maps`}
                            className="pressable inline-flex size-4 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <ExternalLink aria-hidden="true" className="size-2.5" />
                          </a>
                        </AppTooltipTrigger>
                        <AppTooltipContent>Open in Google Maps</AppTooltipContent>
                      </AppTooltip>
                    }
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 justify-end">
                {s ? (
                  <div
                    style={{
                      "--tone": s.isDay ? "var(--warning)" : "var(--primary)",
                    }}
                    className="tone-pill flex flex-col gap-1 rounded-2xl px-3 py-2 whitespace-nowrap"
                  >
                    {o && b && (
                      <span
                        title={`${findTimeZoneInfo(o)?.name ?? getTimeZoneCityName(o)} · ${formatUtcOffset(o, c.getTime())}`}
                        className="flex items-baseline gap-1 tabular-nums"
                      >
                        <span className="text-[15px] leading-none font-bold tracking-tight text-foreground">{b}</span>
                        <span className="text-[10px] leading-none font-bold">
                          {getTimeZoneAbbreviation(o, c.getTime())}
                        </span>
                      </span>
                    )}
                    <span className="mt-0.5 flex items-center gap-1 text-[11px] leading-none font-semibold text-foreground tabular-nums">
                      <WeatherIcon icon={s.icon} isDay={s.isDay} className="size-3.5 shrink-0" />
                      {s.temperatureC}
                      {"°C · "}
                      {s.temperatureF}°F
                    </span>
                    <span
                      title={s.condition}
                      className="max-w-32 truncate text-[10.5px] leading-tight text-muted-foreground"
                    >
                      {s.condition}
                    </span>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    {<RefreshCw aria-hidden="true" className="size-3 animate-spin" />}
                    <span>Loading weather…</span>
                  </span>
                )}
              </div>
            </div>
            {s && (
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-border-faint pt-2 text-[11px] text-muted-foreground">
                <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5 tabular-nums">
                  {h && (
                    <span
                      title={`Event starts at ${h} (${s.timezone})`}
                      className="inline-flex items-center gap-1 font-medium text-foreground/85 whitespace-nowrap"
                    >
                      <CalendarClock aria-hidden="true" className="size-3 text-primary" />
                      <span>
                        {"Event "}
                        {h}
                      </span>
                    </span>
                  )}
                  <span className="whitespace-nowrap">
                    {"Feels "}
                    {s.feelsLikeC}
                    {"°C / "}
                    {s.feelsLikeF}°F
                  </span>
                  <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
                    {<Droplets aria-hidden="true" className="size-2.5" />}
                    {s.humidityPercent}%
                  </span>
                  <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
                    {<Wind aria-hidden="true" className="size-2.5" />}
                    {s.windMph}
                    {" mph"}
                  </span>
                </div>
                {
                  <AppTooltip>
                    <AppTooltipTrigger asChild={true}>
                      <button
                        type="button"
                        disabled={g}
                        aria-label={`Refresh weather for ${t.name}`}
                        onClick={() => {
                          u(t.id, true);
                        }}
                        className="pressable inline-flex shrink-0 items-center gap-1 rounded px-1 py-0.5 text-[10.5px] whitespace-nowrap text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span>{formatWeatherAge(s.fetchedAt, c.getTime()).replace(/^Updated /, "")}</span>
                        {<RefreshCw aria-hidden="true" className={i("size-2.5", g && "animate-spin")} />}
                      </button>
                    </AppTooltipTrigger>
                    <AppTooltipContent>Auto-refreshes every 30 min · Click to refresh now</AppTooltipContent>
                  </AppTooltip>
                }
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
export { WeatherBadge, ProfileWeatherCard };
