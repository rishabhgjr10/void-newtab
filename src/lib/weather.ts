import { readWeatherCache, writeWeatherCache } from './storage'
import type { WeatherSnapshot } from './types'

const TTL = 30 * 60 * 1000

const LABELS: Record<number, string> = {
  0: 'Clear',
  1: 'Mostly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Fog',
  51: 'Drizzle',
  53: 'Drizzle',
  55: 'Drizzle',
  61: 'Rain',
  63: 'Rain',
  65: 'Heavy rain',
  71: 'Snow',
  80: 'Showers',
  81: 'Showers',
  82: 'Showers',
  95: 'Thunder',
}

export const weatherLabel = (code: number) => LABELS[code] || 'Clouds'

export const weatherKind = (code: number): 'sun' | 'partly' | 'cloud' | 'rain' => {
  if (code === 0) return 'sun'
  if ([1, 2].includes(code)) return 'partly'
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82, 95].includes(code)) return 'rain'
  return 'cloud'
}

const pad = (n: number) => String(n).padStart(2, '0')

function pickHours(times: string[], temps: number[]) {
  const wanted = [6, 9, 12, 15, 18]
  const today = new Date().toISOString().slice(0, 10)
  return wanted.map((h) => {
    const stamp = `${today}T${pad(h)}:00`
    const idx = times.findIndex((t) => t.startsWith(stamp))
    if (idx < 0) return { hour: `${pad(h)}:00`, temp: Math.round(temps[0] || 0) }
    return { hour: `${pad(h)}:00`, temp: Math.round(temps[idx]) }
  })
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherSnapshot> {
  const cached = readWeatherCache()?.snapshot
  if (cached && cached.lat === lat && cached.lon === lon && Date.now() - cached.fetchedAt < TTL) {
    return cached
  }

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m',
    hourly: 'temperature_2m',
    daily: 'temperature_2m_max,temperature_2m_min,sunrise,sunset,weather_code',
    forecast_days: '5',
    timezone: 'auto',
    temperature_unit: 'celsius',
  })
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`)
  if (!res.ok) {
    if (cached) return cached
    throw new Error('weather')
  }
  const d = await res.json()
  const snapshot: WeatherSnapshot = {
    temp: Math.round(d.current.temperature_2m),
    code: d.current.weather_code,
    humidity: Math.round(d.current.relative_humidity_2m),
    wind: Math.round(d.current.wind_speed_10m),
    high: Math.round(d.daily.temperature_2m_max[0]),
    low: Math.round(d.daily.temperature_2m_min[0]),
    sunrise: String(d.daily.sunrise[0]).slice(11, 16),
    sunset: String(d.daily.sunset[0]).slice(11, 16),
    hourly: pickHours(d.hourly.time, d.hourly.temperature_2m),
    daily: d.daily.time.map((date: string, i: number) => ({
      date,
      high: Math.round(d.daily.temperature_2m_max[i]),
      low: Math.round(d.daily.temperature_2m_min[i]),
      code: d.daily.weather_code[i],
    })),
    fetchedAt: Date.now(),
    lat,
    lon,
  }
  writeWeatherCache(snapshot)
  return snapshot
}

export async function geocodeCity(city: string): Promise<{ lat: number; lon: number; name: string } | null> {
  const q = city.trim()
  if (!q) return null
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`,
  )
  if (!res.ok) return null
  const d = await res.json()
  const hit = d.results?.[0]
  if (!hit) return null
  return { lat: hit.latitude, lon: hit.longitude, name: hit.name }
}
