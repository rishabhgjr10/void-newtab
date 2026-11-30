import { useEffect, useState } from 'react'
import { sound } from '../lib/audio'
import { Ico } from '../lib/icons'
import type { AmbientSound } from '../lib/types'

export function FocusMode({
  remaining,
  total,
  label,
  initialAmbient = 'brown',
  onExit,
}: {
  remaining: number
  total: number
  label: string
  initialAmbient?: AmbientSound
  onExit: () => void
}) {
  const [ambient, setAmbient] = useState<AmbientSound>(initialAmbient)
  const m = Math.floor(remaining / 60)
  const s = remaining % 60
  const pct = total ? 1 - remaining / total : 0

  useEffect(() => {
    sound.startAmbient(ambient)
    return () => {
      sound.stopAmbient()
    }
  }, [ambient])

  const toggleAmbient = (type: AmbientSound) => {
    setAmbient(type)
  }

  return (
    <div className="focus-screen" role="dialog" aria-label="Focus mode">
      <div className="focus-kicker">FOCUS SESSION</div>
      <div className="focus-time">
        {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
      </div>
      <div className="focus-bar" aria-hidden="true">
        <span style={{ width: `${Math.min(100, pct * 100)}%` }} />
      </div>
      <div className="focus-label">{label || 'BREATHE'}</div>

      <div className="focus-ambient">
        <span className="focus-ambient-title">AMBIENT SOUND:</span>
        <div className="focus-ambient-pills">
          {(['off', 'brown', 'rain', 'drone'] as const).map((t) => (
            <button
              key={t}
              className={`focus-pill ${ambient === t ? 'active' : ''}`}
              onClick={() => toggleAmbient(t)}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <button className="text-button" onClick={onExit} style={{ marginTop: '12px' }}>
        {Ico.x(14)} ESC TO EXIT
      </button>
    </div>
  )
}
