import { useRef, useState } from 'react'
import { Ico } from '../lib/icons'
import { THEMES, type Settings } from '../lib/types'

type Tab = 'appearance' | 'layout' | 'behavior' | 'data'

export function SettingsDrawer({
  settings,
  update,
  onClose,
  onExport,
  onImport,
  onReset,
}: {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  onClose: () => void
  onExport: () => void
  onImport: (file: File) => void
  onReset: () => void
}) {
  const [tab, setTab] = useState<Tab>('appearance')
  const file = useRef<HTMLInputElement>(null)

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer">
        <div className="drawer-head">
          <div>
            <span className="drawer-kicker">PREFERENCES</span>
            <h2>Settings</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close settings">
            {Ico.x(18)}
          </button>
        </div>
        <div className="tabs">
          {(['appearance', 'layout', 'behavior', 'data'] as Tab[]).map((id) => (
            <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
              {id}
            </button>
          ))}
        </div>

        {tab === 'appearance' && (
          <>
            <div className="field">
              THEME
              <div className="theme-grid">
                {THEMES.map((t) => (
                  <button key={t.id} className={`theme-card theme-${t.id} ${settings.theme === t.id ? 'chosen' : ''}`} onClick={() => update({ theme: t.id })}>
                    <span />
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            {settings.theme === 'custom' && (
              <label className="field">
                CUSTOM ACCENT COLOR
                <div className="accent-row">
                  <input
                    type="color"
                    value={settings.customAccent}
                    onChange={(e) => update({ customAccent: e.target.value })}
                    className="color-input"
                  />
                  <input
                    value={settings.customAccent}
                    onChange={(e) => {
                      const v = e.target.value
                      if (/^#[0-9a-fA-F]{6}$/.test(v)) update({ customAccent: v })
                    }}
                    placeholder="#ff6a24"
                    maxLength={7}
                    className="hex-input"
                  />
                </div>
              </label>
            )}
            <div className="field">
              CLOCK TYPOGRAPHY & STYLE
              <div className="wallpapers">
                {(
                  [
                    ['large', 'BRUTALIST'],
                    ['minimal', 'MINIMAL'],
                    ['mono', 'MONOSPACE'],
                    ['word', 'WORD CLOCK'],
                    ['matrix', 'DOT MATRIX'],
                  ] as const
                ).map(([c, label]) => (
                  <button key={c} className={settings.clockStyle === c ? 'chosen' : ''} onClick={() => update({ clockStyle: c })}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="setting-row">
              <div>
                <b>24-hour clock</b>
                <small>Use 00:00 instead of AM/PM</small>
              </div>
              <input type="checkbox" checked={settings.format24} onChange={(e) => update({ format24: e.target.checked })} />
            </div>
            <div className="setting-row">
              <div>
                <b>Show seconds</b>
                <small>Add seconds to the clock</small>
              </div>
              <input type="checkbox" checked={settings.showSeconds} onChange={(e) => update({ showSeconds: e.target.checked })} />
            </div>
            <div className="setting-row">
              <div>
                <b>Show UTC secondary pill</b>
                <small>World time reference beneath date</small>
              </div>
              <input type="checkbox" checked={settings.showUtc} onChange={(e) => update({ showUtc: e.target.checked })} />
            </div>
            <div className="setting-row">
              <div>
                <b>Show day progress bar</b>
                <small>Visual % of daylight hours elapsed today</small>
              </div>
              <input type="checkbox" checked={settings.showDayProgress} onChange={(e) => update({ showDayProgress: e.target.checked })} />
            </div>

            <div className="field">
              ATMOSPHERIC SURFACES & SHADERS
            </div>
            <div className="setting-row">
              <div>
                <b>OLED Pitch Black</b>
                <small>Absolute #000000 with ultra-high contrast</small>
              </div>
              <input type="checkbox" checked={settings.oledMode} onChange={(e) => update({ oledMode: e.target.checked })} />
            </div>
            <div className="setting-row">
              <div>
                <b>CRT Terminal Scanlines</b>
                <small>Subtle horizontal scanline texture</small>
              </div>
              <input type="checkbox" checked={settings.scanlines} onChange={(e) => update({ scanlines: e.target.checked })} />
            </div>
            <div className="setting-row">
              <div>
                <b>Interactive Mouse Spotlight</b>
                <small>Smooth radial flashlight following cursor</small>
              </div>
              <input type="checkbox" checked={settings.spotlight} onChange={(e) => update({ spotlight: e.target.checked })} />
            </div>
            <div className="setting-row">
              <div>
                <b>Soft blur</b>
                <small>Glassmorphism backdrop-blur on panels</small>
              </div>
              <input type="checkbox" checked={settings.blur} onChange={(e) => update({ blur: e.target.checked })} />
            </div>

            <div className="field">
              BACKGROUND PATTERN
              <div className="wallpapers">
                {(['solid', 'gradient', 'grain', 'grid', 'image'] as const).map((w) => (
                  <button key={w} className={settings.wallpaper === w ? 'chosen' : ''} onClick={() => update({ wallpaper: w })}>
                    {w.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            {settings.wallpaper === 'image' && (
              <label className="field">
                IMAGE URL
                <input value={settings.wallpaperUrl} onChange={(e) => update({ wallpaperUrl: e.target.value })} placeholder="https://..." />
              </label>
            )}
            <label className="field">
              OVERLAY OPACITY {Math.round(settings.wallpaperOpacity * 100)}%
              <input
                type="range"
                min="0.1"
                max="0.85"
                step="0.05"
                value={settings.wallpaperOpacity}
                onChange={(e) => update({ wallpaperOpacity: Number(e.target.value) })}
              />
            </label>
          </>
        )}

        {tab === 'layout' && (
          <>
            <div className="field">
              SHORTCUT PRESENTATION STYLE
              <div className="wallpapers">
                {(
                  [
                    ['grid', 'CARD GRID'],
                    ['dock', 'COMPACT DOCK'],
                    ['list', 'COMMAND LIST'],
                  ] as const
                ).map(([l, label]) => (
                  <button key={l} className={settings.shortcutLayout === l ? 'chosen' : ''} onClick={() => update({ shortcutLayout: l })}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {settings.shortcutLayout === 'grid' && (
              <div className="field">
                SHORTCUT COLUMNS
                <div className="wallpapers">
                  {([3, 4, 5, 6] as const).map((n) => (
                    <button key={n} className={settings.shortcutColumns === n ? 'chosen' : ''} onClick={() => update({ shortcutColumns: n })}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="field">
              SPACING & DENSITY
              <div className="wallpapers">
                {(['comfortable', 'compact'] as const).map((d) => (
                  <button key={d} className={settings.density === d ? 'chosen' : ''} onClick={() => update({ density: d })}>
                    {d.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">WIDGET VISIBILITY</div>
            {([
              ['showWeather', 'Weather forecast'],
              ['showLinks', 'Quick links & shortcuts'],
              ['showTasks', 'Today’s tasks'],
              ['showNotes', 'Quick capture notes'],
              ['showProgress', 'Task completion meter'],
              ['showQuote', 'Daily quote'],
              ['showGreeting', 'Greeting headline'],
            ] as const).map(([key, label]) => (
              <div className="setting-row" key={key}>
                <div>
                  <b>{label}</b>
                </div>
                <input type="checkbox" checked={settings[key]} onChange={(e) => update({ [key]: e.target.checked })} />
              </div>
            ))}
          </>
        )}

        {tab === 'behavior' && (
          <>
            <label className="field">
              YOUR NAME
              <input value={settings.name} onChange={(e) => update({ name: e.target.value })} placeholder="What should VOID call you?" />
            </label>
            <label className="field">
              SEARCH ENGINE
              <select value={settings.searchEngine} onChange={(e) => update({ searchEngine: e.target.value as Settings['searchEngine'] })}>
                <option value="google">Google</option>
                <option value="duckduckgo">DuckDuckGo</option>
                <option value="bing">Bing</option>
                <option value="brave">Brave Search</option>
              </select>
            </label>
            <div className="setting-row">
              <div>
                <b>Tactile audio feedback</b>
                <small>Mechanical clicks & task complete chimes</small>
              </div>
              <input type="checkbox" checked={settings.soundEffects} onChange={(e) => update({ soundEffects: e.target.checked })} />
            </div>
            <div className="setting-row">
              <div>
                <b>Open links in a new tab</b>
                <small>Shortcuts leave this page in place</small>
              </div>
              <input type="checkbox" checked={settings.openLinksInNewTab} onChange={(e) => update({ openLinksInNewTab: e.target.checked })} />
            </div>
            <div className="setting-row">
              <div>
                <b>Auto-focus search</b>
                <small>Cursor starts in the search bar on tab load</small>
              </div>
              <input type="checkbox" checked={settings.autoFocusSearch} onChange={(e) => update({ autoFocusSearch: e.target.checked })} />
            </div>
            <label className="field">
              WEATHER CITY
              <input value={settings.city} onChange={(e) => update({ city: e.target.value })} placeholder="City name" />
            </label>
            <div className="field">
              COORDINATES
              <div className="two-fields">
                <input type="number" step="0.0001" value={settings.lat} onChange={(e) => update({ lat: Number(e.target.value) })} />
                <input type="number" step="0.0001" value={settings.lon} onChange={(e) => update({ lon: Number(e.target.value) })} />
              </div>
              <small>City names are geocoded via Open-Meteo. You can also set coordinates directly.</small>
            </div>
            <div className="field">
              FOCUS SESSION LENGTH
              <div className="wallpapers">
                {[25, 50].map((n) => (
                  <button key={n} className={settings.focusMinutes === n ? 'chosen' : ''} onClick={() => update({ focusMinutes: n, breakMinutes: n === 50 ? 10 : 5 })}>
                    {n}/{n === 50 ? 10 : 5}
                  </button>
                ))}
              </div>
            </div>
            <label className="field">
              CUSTOM MINUTES
              <input
                type="number"
                min={1}
                max={180}
                value={settings.focusMinutes}
                onChange={(e) => update({ focusMinutes: Math.max(1, Number(e.target.value) || 25) })}
              />
            </label>
          </>
        )}

        {tab === 'data' && (
          <>
            <p className="privacy-note" style={{ marginTop: 0 }}>
              VOID keeps shortcuts, tasks, captures and settings strictly local in Chrome storage on this device.
            </p>
            <button className="reset" onClick={onExport}>
              {Ico.download()} EXPORT void-backup.json
            </button>
            <button className="reset" onClick={() => file.current?.click()}>
              {Ico.upload()} IMPORT BACKUP
            </button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) onImport(f)
                e.target.value = ''
              }}
            />
            <button
              className="reset danger"
              onClick={() => {
                if (confirm('Reset VOID to defaults? Shortcuts, tasks and captures will be cleared.')) onReset()
              }}
            >
              {Ico.rotate(14)} RESET VOID
            </button>
          </>
        )}
      </aside>
    </div>
  )
}
