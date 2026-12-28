import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { fromKeyboard, pressKey, type EntryKey } from './entryKeys'
import { SegmentDisplay } from '../display/SegmentDisplay'
import './DigitEntry.css'

const KEYS: { key: EntryKey; label: string }[] = [
  ...(['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const).map((key) => ({ key, label: key })),
  { key: 'clear', label: 'Clear' },
  { key: '0', label: '0' },
  { key: 'submit', label: 'Enter' },
]

interface DigitEntryProps {
  /** Called with the raw digits when the player submits. The entry is then cleared. */
  onSubmit: (digits: string) => void
}

/** Shows the digits typed so far and takes input from the keyboard or the on-screen keypad. */
export function DigitEntry({ onSubmit }: DigitEntryProps) {
  const [entry, setEntry] = useState('')
  // Keyboard keys being held down, by physical key, to highlight their buttons.
  const [held, setHeld] = useState<ReadonlyMap<string, EntryKey>>(new Map())
  // Holds the newest digits, so fast presses never build on an outdated render.
  const latest = useRef('')
  const container = useRef<HTMLDivElement>(null)

  function press(key: EntryKey) {
    const result = pressKey(latest.current, key)
    latest.current = result.entry
    setEntry(result.entry)
    if (result.submitted !== undefined) onSubmit(result.submitted)
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const key = fromKeyboard(event.key)
    if (!key || !takeKey(event, container.current)) return
    // Also stops Enter from clicking a keypad button that has focus.
    event.preventDefault()
    if (event.repeat) return
    setHeld((current) => new Map(current).set(event.code, key))
    press(key)
  })

  useEffect(() => {
    const down = (event: KeyboardEvent) => onKeyDown(event)
    const up = (event: KeyboardEvent) =>
      setHeld((current) => {
        if (!current.has(event.code)) return current
        const next = new Map(current)
        next.delete(event.code)
        return next
      })
    // Keys released while another window has focus are never reported.
    const releaseAll = () => setHeld(new Map())

    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', releaseAll)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', releaseAll)
    }
  }, [])

  const highlighted = new Set(held.values())

  return (
    <div className="digit-entry" ref={container}>
      <output className="digits" aria-label="Your answer">
        <SegmentDisplay digits={entry} />
      </output>
      <div className="keypad" role="group" aria-label="Keypad">
        {KEYS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            className={highlighted.has(key) ? 'pressed' : undefined}
            onClick={() => press(key)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * Decides whether a key belongs to the answer when another control has focus.
 * Text fields keep every key. Links, buttons and dropdowns keep Enter and Escape,
 * but typing a digit moves focus back to the game, so the next Enter submits.
 */
function takeKey(event: KeyboardEvent, container: HTMLElement | null): boolean {
  const { target, key } = event
  if (!(target instanceof HTMLElement) || container?.contains(target)) return true
  if (target.closest('input, textarea, [contenteditable]')) return false
  const control = target.closest<HTMLElement>('a, button, select')
  if (!control) return true
  if (key === 'Enter' || key === 'Escape') return false
  control.blur()
  return true
}
