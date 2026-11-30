import { defaultLinks, emptyStore, initialSettings } from './defaults'
import type { Capture, LinkItem, Settings, Task, VoidStore } from './types'

const CACHE_KEY = 'void:v2'
const LEGACY_PREFIX = 'void:'

type ChromeLocal = {
  storage?: { local?: { get: Function; set: Function } }
}

const chromeLocal = () => {
  const c = (globalThis as { chrome?: ChromeLocal }).chrome
  return c?.storage?.local
}

const parse = <T,>(raw: string | null, fallback: T): T => {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function migrateLegacy(): VoidStore | null {
  try {
    const settings = parse<Settings | null>(localStorage.getItem(LEGACY_PREFIX + 'settings'), null)
    const links = parse<LinkItem[] | null>(localStorage.getItem(LEGACY_PREFIX + 'links'), null)
    const tasks = parse<unknown[] | null>(localStorage.getItem(LEGACY_PREFIX + 'tasks'), null)
    const note = parse<string>(localStorage.getItem(LEGACY_PREFIX + 'note'), '')
    if (!settings && !links && !tasks && !note) return null
    const store = emptyStore()
    if (settings) {
      store.settings = {
        ...initialSettings,
        ...settings,
        theme: (settings as Settings).theme || ((settings as { accent?: string }).accent as Settings['theme']) || 'orange',
      }
    }
    if (links?.length) store.links = links.map((l) => ({ ...l, icon: l.icon || 'globe' }))
    if (tasks?.length) {
      store.tasks = tasks.map((t) => {
        const item = t as Task
        return {
          id: item.id,
          text: item.text,
          done: Boolean(item.done),
          priority: item.priority === 'high' ? 'high' : 'normal',
          created: item.created || Date.now(),
        }
      })
    }
    if (note.trim()) {
      store.captures = [
        {
          id: 'migrated-note',
          text: note,
          kind: 'note',
          created: Date.now(),
        },
      ]
    }
    return store
  } catch {
    return null
  }
}

export async function loadStore(): Promise<VoidStore> {
  const fallback = parse<VoidStore | null>(localStorage.getItem(CACHE_KEY), null) || migrateLegacy() || emptyStore()
  const api = chromeLocal()
  if (!api) return normalize(fallback)
  try {
    const result = await api.get(CACHE_KEY)
    const remote = result?.[CACHE_KEY] as VoidStore | undefined
    if (remote?.version) return normalize(remote)
  } catch {
    /* use local cache */
  }
  return normalize(fallback)
}

export async function saveStore(store: VoidStore): Promise<void> {
  const payload = normalize(store)
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload))
  } catch {
    /* quota */
  }
  const api = chromeLocal()
  if (!api) return
  try {
    await api.set({ [CACHE_KEY]: payload })
  } catch {
    /* ignore */
  }
}

export function exportStore(store: VoidStore): string {
  return JSON.stringify(normalize(store), null, 2)
}

export function importStore(json: string): VoidStore {
  const parsed = JSON.parse(json) as Partial<VoidStore>
  return normalize({
    version: 2,
    settings: { ...initialSettings, ...(parsed.settings || {}) },
    links: Array.isArray(parsed.links) && parsed.links.length ? parsed.links : defaultLinks,
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    captures: Array.isArray(parsed.captures) ? parsed.captures : [],
  })
}

function normalize(store: VoidStore): VoidStore {
  return {
    version: 2,
    settings: { ...initialSettings, ...store.settings },
    links: (store.links || []).map((l) => ({
      id: l.id,
      title: l.title,
      url: l.url,
      icon: l.icon || 'globe',
      key: l.key,
    })),
    tasks: (store.tasks || []).map((t) => ({
      id: t.id,
      text: t.text,
      done: Boolean(t.done),
      priority: t.priority === 'high' ? 'high' : 'normal',
      created: t.created || Date.now(),
    })),
    captures: store.captures || [],
  }
}

const WEATHER_KEY = 'void:weather'

export function readWeatherCache() {
  return parse<{ snapshot: import('./types').WeatherSnapshot } | null>(localStorage.getItem(WEATHER_KEY), null)
}

export function writeWeatherCache(snapshot: import('./types').WeatherSnapshot) {
  try {
    localStorage.setItem(WEATHER_KEY, JSON.stringify({ snapshot }))
  } catch {
    /* ignore */
  }
}
