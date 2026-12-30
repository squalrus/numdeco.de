import { isSoundOn } from '../sound/sounds'

/** Long enough to feel, but over before the next key. */
const KEY_MS = 15

/** Confirms a touch on the keypad, unless sound is off. iPhones and computers don't support it. */
export function vibrate(): void {
  if (isSoundOn() && 'vibrate' in navigator) navigator.vibrate(KEY_MS)
}
