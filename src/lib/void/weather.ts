export type WeatherData = {
  place: string;
  temp: number;
  code: number;
  high: number;
  low: number;
  humidity: number;
  wind: number;
  sunrise: string;
  sunset: string;
  hourly: { time: string; temp: number }[];
  daily: { date: string; high: number; low: number; code: number }[];
  fetchedAt: number;
};

const CACHE_KEY = "void:weather";
const TTL = 30 * 60 * 1000;

type Cached = { city: string; data: WeatherData };

export function readCache(city: string): { data: WeatherData; fresh: boolean } | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Cached;
    if (c.city.toLowerCase() !== city.toLowerCase()) return null;
    return { data: c.data, fresh: Date.now() - c.data.fetchedAt < TTL };
  } catch {
    return null;
  }
}

export async function fetchWeather(city: string): Promise<WeatherData> {
  const geo = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`,
  ).then((r) => r.json() as Promise<{ results?: { name: string; latitude: number; longitude: number }[] }>);
  const hit = geo.results?.[0];
  if (!hit) throw new Error("City not found");

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${hit.latitude}&longitude=${hit.longitude}` +
    `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset` +
    `&timezone=auto&forecast_days=6`;
  type Res = {
    current: { time: string; temperature_2m: number; relative_humidity_2m: number; weather_code: number; wind_speed_10m: number };
    hourly: { time: string[]; temperature_2m: number[] };
    daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; sunrise: string[]; sunset: string[] };
  };
  const w = (await fetch(url).then((r) => r.json())) as Res;

  const nowHour = w.current.time.slice(0, 13);
  let start = w.hourly.time.findIndex((t) => t.slice(0, 13) >= nowHour);
  if (start < 0) start = 0;
  const hourly: WeatherData["hourly"] = [];
  for (let k = 1; k <= 5; k++) {
    const idx = start + k * 3;
    const t = w.hourly.time[idx];
    const v = w.hourly.temperature_2m[idx];
    if (t !== undefined && v !== undefined) hourly.push({ time: t.slice(11, 16), temp: Math.round(v) });
  }
  const daily: WeatherData["daily"] = w.daily.time.slice(0, 5).map((d, k) => ({
    date: d,
    high: Math.round(w.daily.temperature_2m_max[k] ?? 0),
    low: Math.round(w.daily.temperature_2m_min[k] ?? 0),
    code: w.daily.weather_code[k] ?? 0,
  }));

  const data: WeatherData = {
    place: hit.name,
    temp: Math.round(w.current.temperature_2m),
    code: w.current.weather_code,
    high: Math.round(w.daily.temperature_2m_max[0] ?? 0),
    low: Math.round(w.daily.temperature_2m_min[0] ?? 0),
    humidity: Math.round(w.current.relative_humidity_2m),
    wind: Math.round(w.current.wind_speed_10m),
    sunrise: (w.daily.sunrise[0] ?? "").slice(11, 16),
    sunset: (w.daily.sunset[0] ?? "").slice(11, 16),
    hourly,
    daily,
    fetchedAt: Date.now(),
  };
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ city, data } satisfies Cached));
  } catch {
    /* ignore */
  }
  return data;
}

export function weatherLabel(code: number): string {
  if (code === 0) return "Clear";
  if (code <= 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code <= 48) return "Fog";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Showers";
  if (code <= 86) return "Snow showers";
  return "Thunderstorm";
}

export type WeatherKind = "clear" | "cloud" | "fog" | "rain" | "snow" | "storm";
export function weatherKind(code: number): WeatherKind {
  if (code <= 1) return "clear";
  if (code <= 3) return "cloud";
  if (code <= 48) return "fog";
  if (code <= 67 || (code >= 80 && code <= 82)) return "rain";
  if (code <= 86) return "snow";
  return "storm";
}
