import { useEffect, useMemo, useRef, useState } from 'react'
import { Ico } from '../lib/icons'
import type { LinkItem, Task } from '../lib/types'

export type PaletteAction =
  | { type: 'search'; query: string }
  | { type: 'open'; url: string }
  | { type: 'task' }
  | { type: 'note' }
  | { type: 'focus' }
  | { type: 'settings' }
  | { type: 'copy'; text: string }

type Item = { id: string; label: string; hint?: string; run: () => void }

// Safe lightweight math expression evaluator for quick calculations (e.g. 24 * 7, 1024 / 8, 15% of 250)
function evaluateMath(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase()
  // Pattern 1: e.g. "15% of 250" or "20% of 80"
  const pctMatch = cleaned.match(/^(\d+(?:\.\d+)?)\s*%\s*(?:of)?\s*(\d+(?:\.\d+)?)$/)
  if (pctMatch) {
    const pct = parseFloat(pctMatch[1])
    const total = parseFloat(pctMatch[2])
    const res = (pct / 100) * total
    return String(Math.round(res * 1000) / 1000)
  }

  // Pattern 2: Basic arithmetic with safe operators: digits, +, -, *, /, %, (, ), ., spaces
  if (!/^[\d\s+\-*/%().^]+$/.test(cleaned)) return null
  // Must contain at least one arithmetic operator
  if (!/[+\-*/^]/.test(cleaned)) return null

  try {
    const sanitized = cleaned.replace(/\^/g, '**')
    // Safe evaluation without arbitrary code execution
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const fn = new Function(`"use strict"; return (${sanitized});`)
    const result = fn()
    if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
      return String(Math.round(result * 100000) / 100000)
    }
  } catch {
    return null
  }
  return null
}

export function CommandPalette({
  open,
  links,
  tasks,
  engine,
  onClose,
  onAction,
}: {
  open: boolean
  links: LinkItem[]
  tasks: Task[]
  engine: string
  onClose: () => void
  onAction: (a: PaletteAction) => void
}) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setQ('')
    setActive(0)
    const t = requestAnimationFrame(() => input.current?.focus())
    return () => cancelAnimationFrame(t)
  }, [open])

  const items = useMemo<Item[]>(() => {
    const query = q.trim()
    const low = query.toLowerCase()
    const list: Item[] = []

    // Quick Calculator check
    if (query) {
      const calcResult = evaluateMath(query)
      if (calcResult !== null) {
        list.push({
          id: 'calc-result',
          label: `= ${calcResult}`,
          hint: 'Copy result (Enter)',
          run: () => {
            navigator.clipboard.writeText(calcResult).catch(() => {})
            onAction({ type: 'copy', text: calcResult })
          },
        })
      }
    }

    if (query) {
      const eName = { google: 'Google', duckduckgo: 'DuckDuckGo', bing: 'Bing', brave: 'Brave' }[engine] || 'Google'
      list.push({
        id: 'search',
        label: `Search ${eName}`,
        hint: query,
        run: () => onAction({ type: 'search', query }),
      })
    } else {
      const eName = { google: 'Google', duckduckgo: 'DuckDuckGo', bing: 'Bing', brave: 'Brave' }[engine] || 'Google'
      list.push({
        id: 'search-empty',
        label: `Search ${eName}`,
        hint: 'Type to search or calculate',
        run: () => input.current?.focus(),
      })
    }

    list.push(
      { id: 'task', label: 'Add task', hint: 'T', run: () => onAction({ type: 'task' }) },
      { id: 'note', label: 'New capture', hint: 'N', run: () => onAction({ type: 'note' }) },
      { id: 'focus', label: 'Start focus timer', hint: 'F', run: () => onAction({ type: 'focus' }) },
      { id: 'settings', label: 'Open settings', run: () => onAction({ type: 'settings' }) },
    )

    for (const link of links) {
      list.push({
        id: 'link-' + link.id,
        label: `Open ${link.title}`,
        hint: link.key ? link.key : undefined,
        run: () => onAction({ type: 'open', url: link.url }),
      })
    }

    const openTasks = tasks.filter((t) => !t.done)
    if (openTasks.length && !query) {
      list.push({
        id: 'next-task',
        label: `Focus: ${openTasks[0].text}`,
        run: () => onAction({ type: 'focus' }),
      })
    }

    if (!low) return list
    return list.filter((item) => (item.label + ' ' + (item.hint || '')).toLowerCase().includes(low) || item.id === 'search' || item.id === 'calc-result')
  }, [q, links, tasks, engine, onAction])

  useEffect(() => {
    setActive(0)
  }, [q, open])

  if (!open) return null

  const run = (i: number) => {
    items[i]?.run()
    onClose()
  }

  return (
    <div className="overlay center" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette" role="dialog" aria-label="Command palette">
        <div className="palette-search">
          {Ico.search(16)}
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search VOID, run commands, or calculate (e.g. 24*7)..."
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((v) => Math.min(items.length - 1, v + 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((v) => Math.max(0, v - 1))
              } else if (e.key === 'Enter') {
                e.preventDefault()
                run(active)
              } else if (e.key === 'Escape') onClose()
            }}
          />
          <kbd>ESC</kbd>
        </div>
        <div className="palette-list">
          {items.length === 0 && <p className="empty">No matches.</p>}
          {items.map((item, i) => (
            <button key={item.id} className={i === active ? 'on' : ''} onMouseEnter={() => setActive(i)} onClick={() => run(i)}>
              <span>→ {item.label}</span>
              {item.hint && <em>{item.hint}</em>}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
