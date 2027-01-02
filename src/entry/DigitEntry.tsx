import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { holdKey } from '../sound/sounds'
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
  /** The sound of the newest key being pressed, and the keyboard key or pointer that presses it. */
  const sounding = useRef<{ source: string | number; end: () => void }>(undefined)
  /** A key whose sound a mouse or pen has started. Its digit follows with the click. */
  const heard = useRef<EntryKey>(undefined)

  /** Like a phone, it plays one key at a time. Enter is silent, because its answer has a sound. */
  function startSound(key: EntryKey, source: string | number) {
    sounding.current?.end()
    sounding.current = key === 'submit' ? undefined : { source, end: holdKey(key) }
  }

  function endSound(source?: string | number) {
    if (source !== undefined && sounding.current?.source !== source) return
    sounding.current?.end()
    sounding.current = undefined
  }

  function press(key: EntryKey) {
    const result = pressKey(latest.current, key)
    latest.current = result.entry
    setEntry(result.entry)
    if (result.submitted === undefined) return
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
    startSound(key, event.code)
    press(key)
  })

  const onRelease = useEffectEvent(endSound)

  useEffect(() => {
    const down = (event: KeyboardEvent) => onKeyDown(event)
    const up = (event: KeyboardEvent) => {
      onRelease(event.code)
      setHeld((current) => {
        if (!current.has(event.code)) return current
        const next = new Map(current)
        next.delete(event.code)
        return next
      })
    }
    // On the window, because a mouse or pen can be let go beside the key.
    const pointerUp = (event: PointerEvent) => onRelease(event.pointerId)
    // Keys released while another window has focus are never reported.
    const releaseAll = () => {
      onRelease()
      setHeld(new Map())
    }

    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', releaseAll)
    window.addEventListener('pointerup', pointerUp)
    window.addEventListener('pointercancel', pointerUp)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', releaseAll)
      window.removeEventListener('pointerup', pointerUp)
      window.removeEventListener('pointercancel', pointerUp)
    }
  }, [])

  // The game can end while a key is held.
  useEffect(() => () => sounding.current?.end(), [])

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
              if (event.pointerType !== 'touch') {
                // Heard at once, although the digit waits for the click.
                if (event.button !== 0) return
                heard.current = key
                startSound(key, event.pointerId)
                return
              }
              vibrate()
              startSound(key, event.pointerId)
              press(key)
            }}
            // For the mouse, a pen, and screen readers.
            onClick={() => {
              // A screen reader may only click, without pressing anything first.
              if (heard.current !== key) {
                startSound(key, 'click')
                endSound('click')
              }
              heard.current = undefined
              press(key)
            }}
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
