import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { playSound } from '../sound/sounds'
import { useText } from '../text/text'
import { fromKeyboard, pressKey, type EntryKey } from './entryKeys'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { vibrate } from './vibrate'
import './DigitEntry.css'

const KEYS: readonly EntryKey[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'submit']

interface DigitEntryProps {
  /** Called with the raw digits when the player submits. The entry is then cleared. */
  onSubmit: (digits: string) => void
  /** How the last submitted answer was judged. Its digits stay visible for a moment. */
  verdict?: 'right' | 'wrong'
  /** Shown above the digits, such as the number to read. */
  children?: ReactNode
  /** Shown under the digits. */
  hint?: ReactNode
}

/** How long a judged answer stays visible. Typing the next one ends it early. */
const VERDICT_MS = 360

/** Shows the digits typed so far and takes input from the keyboard or the on-screen keypad. */
export function DigitEntry({ onSubmit, verdict, children, hint }: DigitEntryProps) {
  const t = useText()
  const [entry, setEntry] = useState('')
  const [judged, setJudged] = useState<{ digits: string }>()
  // Keyboard keys being held down, by physical key, to highlight their buttons.
  const [held, setHeld] = useState<ReadonlyMap<string, EntryKey>>(new Map())
  // Holds the newest digits, so fast presses never build on an outdated render.
  const latest = useRef('')
  const container = useRef<HTMLDivElement>(null)

  function press(key: EntryKey) {
    const result = pressKey(latest.current, key)
    latest.current = result.entry
    setEntry(result.entry)
    if (result.submitted === undefined) {
      if (key !== 'submit') playSound('key')
      return
    }
    setJudged({ digits: result.submitted })
    onSubmit(result.submitted)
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

  useEffect(() => {
    if (!judged) return
    const timer = setTimeout(() => setJudged(undefined), VERDICT_MS)
    return () => clearTimeout(timer)
  }, [judged])

  const highlighted = new Set(held.values())

  return (
    <div className="digit-entry" ref={container}>
      <div className="reading">
        {children}
        <output className="digits" aria-label={t.entry.answer}>
          {judged && verdict && entry === '' ? (
            <span className={`judged ${verdict}`}>
              {/* The verdict is announced, so the old digits don't need to be. */}
              <SegmentDisplay digits={judged.digits} spoken="" />
            </span>
          ) : (
            <SegmentDisplay digits={entry} />
          )}
        </output>
        {hint}
      </div>
      <div className="keypad" ref={preventTouchClicks} role="group" aria-label={t.entry.keypad}>
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className={highlighted.has(key) ? 'pressed' : undefined}
            // A tap that slides, or overlaps with another finger's, never becomes a click.
            onPointerDown={(event) => {
              if (event.pointerType !== 'touch') return
              vibrate()
              press(key)
            }}
            // For the mouse, a pen, and screen readers.
            onClick={() => press(key)}
          >
            {key === 'clear' ? t.entry.clear : key === 'submit' ? t.entry.enter : key}
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * A touch counts when it starts, so the click after it must not count again, neither here nor on
 * whatever has replaced the keypad by then. The listener is never removed for that reason: the
 * touch still ends on the old keypad.
 */
function preventTouchClicks(keypad: HTMLElement | null): void {
  keypad?.addEventListener('touchend', preventDefault, { passive: false })
}

const preventDefault = (event: Event) => event.preventDefault()

/**
 * Decides whether a key belongs to the answer when another control has focus.
 * Text fields keep every key. Links, buttons and dropdowns keep Enter and Escape,
 * but typing a digit moves focus back to the game, so the next Enter submits.
 */
function takeKey(event: KeyboardEvent, container: HTMLElement | null): boolean {
  // Over a dialog, such as the one for themes, no key is meant for the answer.
  if (document.querySelector('dialog[open]')) return false
  const { target, key } = event
  if (!(target instanceof HTMLElement) || container?.contains(target)) return true
  if (target.closest('input, textarea, [contenteditable]')) return false
  const control = target.closest<HTMLElement>('a, button, select')
  if (!control) return true
  if (key === 'Enter' || key === 'Escape') return false
  control.blur()
  return true
}
