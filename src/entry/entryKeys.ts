/** Long enough for the largest number, 999,999,999,999. */
export const MAX_DIGITS = 12

export type EntryKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'clear' | 'submit'

export interface EntryResult {
  entry: string
  /** The digits to judge, set only when the player submits. */
  submitted?: string
}

/** Applies one key press to the digits typed so far. */
export function pressKey(entry: string, key: EntryKey): EntryResult {
  if (key === 'clear') return { entry: '' }
  // Right or wrong, a submitted answer always leaves an empty entry.
  if (key === 'submit') return entry === '' ? { entry } : { entry: '', submitted: entry }
  return { entry: entry.length < MAX_DIGITS ? entry + key : entry }
}

/** Maps a keyboard key to an entry key. There is deliberately no way to delete one digit. */
export function fromKeyboard(key: string): EntryKey | undefined {
  if (/^[0-9]$/.test(key)) return key as EntryKey
  if (key === 'Escape' || key === 'Backspace') return 'clear'
  if (key === 'Enter') return 'submit'
  return undefined
}

/** For a button whose next screen has another one in its place: holding Enter must not press both. */
export function ignoreHeldKey(event: { repeat: boolean; preventDefault: () => void }) {
  if (event.repeat) event.preventDefault()
}
