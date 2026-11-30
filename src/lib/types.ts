export type LinkIcon =
  | 'globe'
  | 'github'
  | 'linkedin'
  | 'youtube'
  | 'leetcode'
  | 'twitter'
  | 'reddit'
  | 'discord'
  | 'twitch'
  | 'spotify'
  | 'notion'
  | 'figma'
  | 'dribbble'
  | 'stackoverflow'
  | 'gmail'
  | 'slack'
  | 'netflix'
  | 'amazon'
  | 'steam'
  | 'pinterest'
  | 'code'
  | 'mail'
  | 'work'
  | 'music'
  | 'book'
  | 'camera'
  | 'heart'
  | 'star'

export type LinkItem = {
  id: string
  title: string
  url: string
  icon: LinkIcon
  key?: string
}

export type TaskPriority = 'normal' | 'high'

export type Task = {
  id: string
  text: string
  done: boolean
  priority: TaskPriority
  created: number
}

export type CaptureKind = 'note' | 'todo' | 'idea' | 'link'

export type Capture = {
  id: string
  text: string
  kind: CaptureKind
  created: number
}

export type ThemeId = 'orange' | 'emerald' | 'ice' | 'mono' | 'custom'
export type WallpaperId = 'solid' | 'gradient' | 'grain' | 'grid' | 'image'
export type Density = 'comfortable' | 'compact'
export type ClockStyle = 'large' | 'minimal' | 'mono' | 'word' | 'matrix'
export type ShortcutLayout = 'grid' | 'dock' | 'list'
export type SearchEngine = 'google' | 'duckduckgo' | 'bing' | 'brave'
export type AmbientSound = 'off' | 'brown' | 'rain' | 'drone'

export type Settings = {
  name: string
  city: string
  lat: number
  lon: number
  theme: ThemeId
  customAccent: string
  format24: boolean
  showSeconds: boolean
  clockStyle: ClockStyle
  wallpaper: WallpaperId
  wallpaperUrl: string
  wallpaperOpacity: number
  blur: boolean
  searchEngine: SearchEngine
  openLinksInNewTab: boolean
  autoFocusSearch: boolean
  showGreeting: boolean
  showWeather: boolean
  showTasks: boolean
  showNotes: boolean
  showQuote: boolean
  showLinks: boolean
  showProgress: boolean
  shortcutColumns: 3 | 4 | 5 | 6
  shortcutLayout: ShortcutLayout
  density: Density
  focusMinutes: number
  breakMinutes: number
  // Advanced Design & Atmospheric Features
  oledMode: boolean
  scanlines: boolean
  spotlight: boolean
  showUtc: boolean
  showDayProgress: boolean
  soundEffects: boolean
  ambientSound: AmbientSound
}

export type WeatherSnapshot = {
  temp: number
  code: number
  humidity: number
  wind: number
  high: number
  low: number
  sunrise: string
  sunset: string
  hourly: { hour: string; temp: number }[]
  daily: { date: string; high: number; low: number; code: number }[]
  fetchedAt: number
  lat: number
  lon: number
}

export type VoidStore = {
  version: 2
  settings: Settings
  links: LinkItem[]
  tasks: Task[]
  captures: Capture[]
}

export const THEMES: { id: ThemeId; label: string }[] = [
  { id: 'orange', label: 'VOID Orange' },
  { id: 'emerald', label: 'VOID Emerald' },
  { id: 'ice', label: 'VOID Ice' },
  { id: 'mono', label: 'VOID Mono' },
  { id: 'custom', label: 'Custom' },
]
