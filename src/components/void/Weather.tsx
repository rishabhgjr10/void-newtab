import {
  ChevronDown,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  RefreshCw,
  Snowflake,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchWeather,
  readCache,
  weatherKind,
  weatherLabel,
  type WeatherData,
} from "@/lib/void/weather";

import { Panel } from "./Panel";

export function WeatherIcon({ code, className }: { code: number; className?: string }) {
  const k = weatherKind(code);
  const Icon =
    k === "clear"
      ? Sun
      : k === "cloud"
        ? code === 3
          ? Cloud
          : CloudSun
        : k === "fog"
          ? CloudFog
          : k === "rain"
            ? CloudRain
            : k === "snow"
              ? Snowflake
              : CloudLightning;
  return <Icon className={className} aria-hidden />;
}

export function useWeather(city: string) {
  const [data, setData] = useState<WeatherData | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "offline" | "error">("loading");

  const load = useCallback(
    async (force = false) => {
      if (!city.trim()) return;
      const cached = readCache(city);
      if (cached) setData(cached.data);
      if (cached?.fresh && !force) {
        setState("ok");
        return;
      }
      setState(cached ? "ok" : "loading");
      try {
        setData(await fetchWeather(city));
        setState("ok");
      } catch {
        setState(cached ? "offline" : "error");
      }
    },
    [city],
  );

  useEffect(() => {
    const id = window.setTimeout(() => void load(), 300);
    return () => window.clearTimeout(id);
  }, [load]);

  return { data, state, reload: () => void load(true) };
}

const dayName = (iso: string, i: number) =>
  i === 0 ? "Today" : new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short" });

export function Weather({ weather }: { weather: ReturnType<typeof useWeather> }) {
  const { data, state, reload } = weather;
  const [showWeek, setShowWeek] = useState(false);
  const lo = data ? Math.min(...data.daily.map((d) => d.low)) : 0;
  const hi = data ? Math.max(...data.daily.map((d) => d.high)) : 1;
  const span = Math.max(1, hi - lo);

  return (
    <Panel
      icon={<Sun />}
      title="Weather"
      meta={
        <button
          type="button"
          onClick={reload}
          className="flex items-center gap-1.5 rounded outline-hidden hover:text-foreground focus-visible:text-foreground focus-visible:ring-1 focus-visible:ring-brand"
          aria-label="Refresh weather"
        >
          {state === "offline" ? <span className="text-brand">Offline cache</span> : "Open-Meteo"}
          <RefreshCw className="size-3" />
        </button>
      }
    >
      {state === "error" && !data ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <p className="text-sm text-muted-foreground">Couldn't load the weather.</p>
          <button
            type="button"
            onClick={reload}
            className="mt-2 text-xs text-brand hover:underline"
          >
            Try again
          </button>
        </div>
      ) : !data ? (
        <div className="grid gap-3">
          <Skeleton className="h-14 w-40" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="text-5xl font-semibold tracking-[-0.04em] tabular-nums">
                {data.temp}°
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-brand">{weatherLabel(data.code)}</p>
                <p className="truncate text-sm text-muted-foreground">{data.place}</p>
                <p className="text-xs text-faint tabular-nums">
                  H {data.high}° · L {data.low}°
                </p>
              </div>
            </div>
            <WeatherIcon code={data.code} className="size-10 shrink-0 text-brand/80" />
          </div>

          <ul className="mt-4 grid grid-cols-5 gap-1.5">
            {data.hourly.map((h) => (
              <li key={h.time} className="rounded-lg border bg-background/50 py-2 text-center">
                <p className="font-mono text-[10px] text-faint">{h.time}</p>
                <p className="mt-1 text-sm font-medium tabular-nums">{h.temp}°</p>
              </li>
            ))}
          </ul>

          <dl className="mt-3 grid grid-cols-4 gap-2 text-xs text-muted-foreground">
            <Meta icon={<Droplets />} label="Humidity" value={`${data.humidity}%`} />
            <Meta icon={<Wind />} label="Wind" value={`${data.wind} km/h`} />
            <Meta icon={<Sunrise />} label="Sunrise" value={data.sunrise} />
            <Meta icon={<Sunset />} label="Sunset" value={data.sunset} />
          </dl>

          <div className="min-h-4 flex-1" aria-hidden />
          <button
            type="button"
            onClick={() => setShowWeek((v) => !v)}
            aria-expanded={showWeek}
            className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground outline-hidden hover:text-foreground focus-visible:text-foreground"
          >
            5-day forecast
            <ChevronDown
              className={`size-3.5 transition-transform ${showWeek ? "rotate-180" : ""}`}
            />
          </button>
          {showWeek && (
            <ul className="mt-3 flex flex-col gap-1.5">
              {data.daily.map((d, i) => (
                <li
                  key={d.date}
                  className="grid grid-cols-[3rem_1rem_2rem_1fr_2rem] items-center gap-2 text-xs"
                >
                  <span className="text-muted-foreground">{dayName(d.date, i)}</span>
                  <WeatherIcon code={d.code} className="size-3.5 text-faint" />
                  <span className="text-right tabular-nums text-faint">{d.low}°</span>
                  <span className="relative h-1 rounded-full bg-secondary">
                    <span
                      className="absolute inset-y-0 rounded-full bg-linear-to-r from-chart-3 to-brand"
                      style={{
                        left: `${((d.low - lo) / span) * 100}%`,
                        right: `${100 - ((d.high - lo) / span) * 100}%`,
                      }}
                    />
                  </span>
                  <span className="tabular-nums text-foreground">{d.high}°</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Panel>
  );
}

function Meta({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5" title={label}>
      <span className="text-faint [&_svg]:size-3.5">{icon}</span>
      <dt className="sr-only">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
