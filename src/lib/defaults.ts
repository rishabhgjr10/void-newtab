import type { LinkItem, Settings, VoidStore } from './types'

export const defaultLinks: LinkItem[] = [
  { id: 'portfolio', title: 'Portfolio', url: 'https://rishabhgjr.vercel.app', icon: 'globe', key: '1' },
  { id: 'github', title: 'GitHub', url: 'https://github.com', icon: 'github', key: '2' },
  { id: 'linkedin', title: 'LinkedIn', url: 'https://linkedin.com', icon: 'linkedin', key: '3' },
  { id: 'leetcode', title: 'LeetCode', url: 'https://leetcode.com', icon: 'leetcode', key: '4' },
  { id: 'youtube', title: 'YouTube', url: 'https://youtube.com', icon: 'youtube', key: '5' },
  { id: 'work', title: 'Work', url: 'https://mail.google.com', icon: 'work', key: '6' },
]

export const initialSettings: Settings = {
  name: '',
  city: 'Pindwara',
  lat: 24.789,
  lon: 73.0375,
  theme: 'orange',
  customAccent: '#ff6a24',
  format24: true,
  showSeconds: false,
  clockStyle: 'large',
  wallpaper: 'solid',
  wallpaperUrl: '',
  wallpaperOpacity: 0.35,
  blur: false,
  searchEngine: 'google',
  openLinksInNewTab: false,
  autoFocusSearch: false,
  showGreeting: true,
  showWeather: true,
  showTasks: true,
  showNotes: true,
  showQuote: true,
  showLinks: true,
  showProgress: true,
  shortcutColumns: 6,
  shortcutLayout: 'grid',
  density: 'comfortable',
  focusMinutes: 25,
  breakMinutes: 5,
  oledMode: false,
  scanlines: false,
  spotlight: true,
  showUtc: true,
  showDayProgress: true,
  soundEffects: false,
  ambientSound: 'brown',
}

export const emptyStore = (): VoidStore => ({
  version: 2,
  settings: { ...initialSettings },
  links: defaultLinks.map((l) => ({ ...l })),
  tasks: [],
  captures: [],
})

export const quotes: [string, string][] = [
  ['The secret of getting ahead is getting started.', 'Mark Twain'],
  ['Great things are done by a series of small things brought together.', 'Vincent van Gogh'],
  ['Simplicity boils down to two steps: identify the essential. Eliminate the rest.', 'Leo Babauta'],
  ['First, solve the problem. Then, write the code.', 'John Johnson'],
  ['It always seems impossible until it is done.', 'Nelson Mandela'],
  ['Stay hungry, stay foolish.', 'Steve Jobs'],
  ['Do what you can, with what you have, where you are.', 'Theodore Roosevelt'],
  ['Discipline is the bridge between goals and accomplishment.', 'Jim Rohn'],
]

export const uid = () => Math.random().toString(36).slice(2, 9)
