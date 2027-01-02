import { useSyncExternalStore } from 'react'
import type { EntryKey } from '../entry/entryKeys'
import { onSettingChange } from '../settings/onSettingChange'
import { readSetting, saveSetting } from '../settings/storage'
import { isSoundChoice, replacementFor, type SoundChoice, type SoundStyle } from './soundStyles'

/** 'count' is for each of the last seconds before a game, and 'go', which is longer, for its first number. */
export type Sound = 'key' | 'count' | 'go' | 'right' | 'wrong' | 'end'

interface Tone {
  hertz: number
  /** Seconds from the start of the sound. */
  at: number
  seconds: number
  shape: OscillatorType
  volume: number
  /** Stays as loud until it ends, like a phone's tones. Any other fades out from the start, as if it had been struck. */
  steady?: boolean
  /** The pitch it slides to. */
  to?: number
  /** Shakes the pitch up and down by this much, this many times a second. */
  wobble?: { hertz: number; depth: number }
}

/** A phone's keypad. Clear and Enter are where the star and the hash are. */
const PHONE_KEYS: readonly (readonly EntryKey[])[] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['clear', '0', 'submit'],
]
const ROW_HERTZ = [697, 770, 852, 941]
const COLUMN_HERTZ = [1209, 1336, 1477]

/** Two or more tones at once that stay as loud until they end, as on a phone line. */
const phoneTones = (hertz: readonly number[], at: number, seconds: number): Tone[] =>
  hertz.map((hertz) => ({ hertz, at, seconds, shape: 'sine', volume: 0.09, steady: true }))

/** The shortest a real phone plays a key, however quickly it's let go. */
const TAP_SECONDS = 0.1

/** What a real phone plays for a key: one tone for its row and one for its column. */
function phoneKey(key: EntryKey, at = 0, seconds = TAP_SECONDS): Tone[] {
  const row = PHONE_KEYS.findIndex((keys) => keys.includes(key))
  return phoneTones([ROW_HERTZ[row]!, COLUMN_HERTZ[PHONE_KEYS[row]!.indexOf(key)]!], at, seconds)
}

/**
 * Made in the browser, so there are no audio files to load. The one for a key has a single tone, or
 * two for a phone, loud enough for a phone's small speaker, which plays little below 500 hertz.
 */
const SOUNDS: Record<SoundStyle, Record<Sound, readonly Tone[]>> = {
  on: {
    key: [{ hertz: 520, at: 0, seconds: 0.06, shape: 'triangle', volume: 0.2 }],
    count: [{ hertz: 740, at: 0, seconds: 0.12, shape: 'triangle', volume: 0.18 }],
    go: [{ hertz: 1109, at: 0, seconds: 0.4, shape: 'triangle', volume: 0.18 }],
    right: [
      { hertz: 660, at: 0, seconds: 0.08, shape: 'sine', volume: 0.14 },
      { hertz: 990, at: 0.07, seconds: 0.13, shape: 'sine', volume: 0.14 },
    ],
    wrong: [{ hertz: 160, at: 0, seconds: 0.2, shape: 'square', volume: 0.06 }],
    end: [
      { hertz: 523, at: 0.12, seconds: 0.12, shape: 'triangle', volume: 0.14 },
      { hertz: 659, at: 0.24, seconds: 0.12, shape: 'triangle', volume: 0.14 },
      { hertz: 784, at: 0.36, seconds: 0.3, shape: 'triangle', volume: 0.14 },
    ],
  },
  marimba: {
    key: [{ hertz: 392, at: 0, seconds: 0.08, shape: 'sine', volume: 0.28 }],
    count: [{ hertz: 587, at: 0, seconds: 0.18, shape: 'sine', volume: 0.26 }],
    go: [{ hertz: 880, at: 0, seconds: 0.5, shape: 'sine', volume: 0.26 }],
    right: [
      { hertz: 523, at: 0, seconds: 0.14, shape: 'sine', volume: 0.16 },
      { hertz: 784, at: 0.08, seconds: 0.2, shape: 'sine', volume: 0.16 },
    ],
    wrong: [
      { hertz: 196, at: 0, seconds: 0.12, shape: 'sine', volume: 0.18 },
      { hertz: 185, at: 0.1, seconds: 0.2, shape: 'sine', volume: 0.18 },
    ],
    end: [
      { hertz: 392, at: 0.12, seconds: 0.15, shape: 'sine', volume: 0.16 },
      { hertz: 523, at: 0.22, seconds: 0.15, shape: 'sine', volume: 0.16 },
      { hertz: 659, at: 0.32, seconds: 0.15, shape: 'sine', volume: 0.16 },
      { hertz: 1047, at: 0.42, seconds: 0.35, shape: 'sine', volume: 0.16 },
    ],
  },
  /* The quiet higher tone makes each one ring. */
  bells: {
    key: [{ hertz: 1568, at: 0, seconds: 0.1, shape: 'sine', volume: 0.12 }],
    count: [{ hertz: 784, at: 0, seconds: 0.35, shape: 'sine', volume: 0.13 }],
    go: [{ hertz: 1175, at: 0, seconds: 0.9, shape: 'sine', volume: 0.13 }],
    right: [
      { hertz: 1047, at: 0, seconds: 0.35, shape: 'sine', volume: 0.1 },
      { hertz: 2093, at: 0, seconds: 0.2, shape: 'sine', volume: 0.03 },
      { hertz: 1568, at: 0.09, seconds: 0.45, shape: 'sine', volume: 0.1 },
    ],
    wrong: [
      { hertz: 311, at: 0, seconds: 0.4, shape: 'sine', volume: 0.13 },
      { hertz: 330, at: 0, seconds: 0.4, shape: 'sine', volume: 0.13 },
    ],
    end: [
      { hertz: 1047, at: 0.12, seconds: 0.5, shape: 'sine', volume: 0.1 },
      { hertz: 1319, at: 0.3, seconds: 0.5, shape: 'sine', volume: 0.1 },
      { hertz: 1568, at: 0.48, seconds: 0.5, shape: 'sine', volume: 0.1 },
      { hertz: 2093, at: 0.66, seconds: 0.9, shape: 'sine', volume: 0.08 },
    ],
  },
  alarmClock: {
    key: [{ hertz: 2000, at: 0, seconds: 0.035, shape: 'square', volume: 0.05 }],
    count: [{ hertz: 1000, at: 0, seconds: 0.1, shape: 'square', volume: 0.045 }],
    go: [{ hertz: 2000, at: 0, seconds: 0.4, shape: 'square', volume: 0.045 }],
    right: [
      { hertz: 2000, at: 0, seconds: 0.06, shape: 'square', volume: 0.035 },
      { hertz: 2000, at: 0.1, seconds: 0.06, shape: 'square', volume: 0.035 },
    ],
    wrong: [{ hertz: 440, at: 0, seconds: 0.3, shape: 'square', volume: 0.05 }],
    end: [
      { hertz: 2000, at: 0.12, seconds: 0.07, shape: 'square', volume: 0.035 },
      { hertz: 2000, at: 0.24, seconds: 0.07, shape: 'square', volume: 0.035 },
      { hertz: 2000, at: 0.36, seconds: 0.07, shape: 'square', volume: 0.035 },
      { hertz: 2000, at: 0.48, seconds: 0.07, shape: 'square', volume: 0.035 },
    ],
  },
  arcade: {
    key: [{ hertz: 880, at: 0, seconds: 0.05, shape: 'square', volume: 0.06 }],
    count: [{ hertz: 440, at: 0, seconds: 0.12, shape: 'square', volume: 0.055 }],
    go: [{ hertz: 880, at: 0, seconds: 0.4, shape: 'square', volume: 0.055 }],
    right: [
      { hertz: 988, at: 0, seconds: 0.07, shape: 'square', volume: 0.045 },
      { hertz: 1319, at: 0.07, seconds: 0.2, shape: 'square', volume: 0.045 },
    ],
    wrong: [
      { hertz: 220, at: 0, seconds: 0.08, shape: 'square', volume: 0.05 },
      { hertz: 165, at: 0.08, seconds: 0.08, shape: 'square', volume: 0.05 },
      { hertz: 110, at: 0.16, seconds: 0.16, shape: 'square', volume: 0.06 },
    ],
    end: [
      { hertz: 523, at: 0.12, seconds: 0.08, shape: 'square', volume: 0.045 },
      { hertz: 659, at: 0.2, seconds: 0.08, shape: 'square', volume: 0.045 },
      { hertz: 784, at: 0.28, seconds: 0.08, shape: 'square', volume: 0.045 },
      { hertz: 1047, at: 0.36, seconds: 0.08, shape: 'square', volume: 0.045 },
      { hertz: 784, at: 0.44, seconds: 0.08, shape: 'square', volume: 0.045 },
      { hertz: 1047, at: 0.52, seconds: 0.3, shape: 'square', volume: 0.045 },
    ],
  },
  /* Two saws slightly out of tune, as in the 80s. */
  synth: {
    key: [{ hertz: 330, at: 0, seconds: 0.07, shape: 'sawtooth', volume: 0.09 }],
    count: [{ hertz: 220, at: 0, seconds: 0.18, shape: 'sawtooth', volume: 0.08 }],
    go: [{ hertz: 440, at: 0, seconds: 0.5, shape: 'sawtooth', volume: 0.08 }],
    right: [
      { hertz: 440, at: 0, seconds: 0.18, shape: 'sawtooth', volume: 0.04 },
      { hertz: 443, at: 0, seconds: 0.18, shape: 'sawtooth', volume: 0.04 },
      { hertz: 659, at: 0.09, seconds: 0.25, shape: 'sawtooth', volume: 0.04 },
      { hertz: 663, at: 0.09, seconds: 0.25, shape: 'sawtooth', volume: 0.04 },
    ],
    wrong: [
      { hertz: 110, at: 0, seconds: 0.3, shape: 'sawtooth', volume: 0.06 },
      { hertz: 116, at: 0, seconds: 0.3, shape: 'sawtooth', volume: 0.06 },
    ],
    end: [
      { hertz: 220, at: 0.12, seconds: 0.9, shape: 'sawtooth', volume: 0.03 },
      { hertz: 330, at: 0.24, seconds: 0.78, shape: 'sawtooth', volume: 0.03 },
      { hertz: 440, at: 0.36, seconds: 0.66, shape: 'sawtooth', volume: 0.03 },
      { hertz: 554, at: 0.48, seconds: 0.54, shape: 'sawtooth', volume: 0.03 },
      { hertz: 557, at: 0.48, seconds: 0.54, shape: 'sawtooth', volume: 0.03 },
    ],
  },
  /* Croaks: a low buzz that shakes fast. */
  frog: {
    key: [{ hertz: 190, at: 0, seconds: 0.08, shape: 'sawtooth', volume: 0.12, to: 240 }],
    count: [{ hertz: 150, at: 0, seconds: 0.16, shape: 'sawtooth', volume: 0.1, to: 200, wobble: { hertz: 28, depth: 50 } }],
    go: [{ hertz: 190, at: 0, seconds: 0.45, shape: 'sawtooth', volume: 0.1, to: 300, wobble: { hertz: 28, depth: 70 } }],
    right: [
      { hertz: 170, at: 0, seconds: 0.14, shape: 'sawtooth', volume: 0.08, to: 230, wobble: { hertz: 28, depth: 60 } },
      { hertz: 210, at: 0.18, seconds: 0.2, shape: 'sawtooth', volume: 0.08, to: 300, wobble: { hertz: 28, depth: 70 } },
    ],
    wrong: [{ hertz: 150, at: 0, seconds: 0.45, shape: 'sawtooth', volume: 0.09, to: 85, wobble: { hertz: 20, depth: 45 } }],
    end: [
      { hertz: 170, at: 0.12, seconds: 0.14, shape: 'sawtooth', volume: 0.08, to: 230, wobble: { hertz: 28, depth: 60 } },
      { hertz: 170, at: 0.36, seconds: 0.14, shape: 'sawtooth', volume: 0.08, to: 230, wobble: { hertz: 28, depth: 60 } },
      { hertz: 210, at: 0.6, seconds: 0.45, shape: 'sawtooth', volume: 0.08, to: 330, wobble: { hertz: 24, depth: 80 } },
    ],
  },
  /* Squeezed and let go. */
  duck: {
    key: [{ hertz: 1100, at: 0, seconds: 0.07, shape: 'triangle', volume: 0.16, to: 1700 }],
    count: [{ hertz: 800, at: 0, seconds: 0.12, shape: 'triangle', volume: 0.15, to: 1300 }],
    go: [{ hertz: 1000, at: 0, seconds: 0.4, shape: 'triangle', volume: 0.15, to: 2200 }],
    right: [
      { hertz: 900, at: 0, seconds: 0.08, shape: 'triangle', volume: 0.13, to: 1900 },
      { hertz: 1900, at: 0.08, seconds: 0.07, shape: 'triangle', volume: 0.13, to: 1000 },
      { hertz: 1000, at: 0.18, seconds: 0.09, shape: 'triangle', volume: 0.13, to: 2300 },
    ],
    wrong: [{ hertz: 1300, at: 0, seconds: 0.4, shape: 'triangle', volume: 0.13, to: 350, wobble: { hertz: 14, depth: 70 } }],
    end: [
      { hertz: 900, at: 0.12, seconds: 0.1, shape: 'triangle', volume: 0.13, to: 1900 },
      { hertz: 900, at: 0.28, seconds: 0.1, shape: 'triangle', volume: 0.13, to: 1900 },
      { hertz: 900, at: 0.44, seconds: 0.1, shape: 'triangle', volume: 0.13, to: 1900 },
      { hertz: 1200, at: 0.6, seconds: 0.35, shape: 'triangle', volume: 0.13, to: 2600, wobble: { hertz: 18, depth: 150 } },
    ],
  },
  /* A harp and, at the end of a game, a fanfare that is far too long on purpose. */
  fantasy: {
    key: [{ hertz: 587, at: 0, seconds: 0.1, shape: 'triangle', volume: 0.2 }],
    count: [{ hertz: 784, at: 0, seconds: 0.2, shape: 'triangle', volume: 0.17 }],
    go: [{ hertz: 1175, at: 0, seconds: 0.55, shape: 'triangle', volume: 0.17 }],
    right: [
      { hertz: 587, at: 0, seconds: 0.2, shape: 'triangle', volume: 0.1 },
      { hertz: 880, at: 0.07, seconds: 0.2, shape: 'triangle', volume: 0.1 },
      { hertz: 1175, at: 0.14, seconds: 0.35, shape: 'triangle', volume: 0.1 },
    ],
    wrong: [
      { hertz: 294, at: 0, seconds: 0.2, shape: 'triangle', volume: 0.13 },
      { hertz: 208, at: 0.12, seconds: 0.35, shape: 'triangle', volume: 0.13 },
    ],
    end: [
      // A harp runs up.
      { hertz: 262, at: 0.12, seconds: 0.4, shape: 'triangle', volume: 0.05 },
      { hertz: 330, at: 0.19, seconds: 0.4, shape: 'triangle', volume: 0.05 },
      { hertz: 392, at: 0.26, seconds: 0.4, shape: 'triangle', volume: 0.05 },
      { hertz: 523, at: 0.33, seconds: 0.4, shape: 'triangle', volume: 0.05 },
      { hertz: 659, at: 0.4, seconds: 0.4, shape: 'triangle', volume: 0.05 },
      { hertz: 784, at: 0.47, seconds: 0.4, shape: 'triangle', volume: 0.05 },
      // Horns call.
      { hertz: 392, at: 0.7, seconds: 0.12, shape: 'sawtooth', volume: 0.035 },
      { hertz: 392, at: 0.85, seconds: 0.12, shape: 'sawtooth', volume: 0.035 },
      { hertz: 523, at: 1, seconds: 0.4, shape: 'sawtooth', volume: 0.035 },
      { hertz: 392, at: 1.4, seconds: 0.18, shape: 'sawtooth', volume: 0.035 },
      { hertz: 523, at: 1.6, seconds: 0.3, shape: 'sawtooth', volume: 0.035 },
      { hertz: 622, at: 1.95, seconds: 0.5, shape: 'sawtooth', volume: 0.035 },
      { hertz: 523, at: 2.45, seconds: 0.25, shape: 'sawtooth', volume: 0.035 },
      { hertz: 587, at: 2.75, seconds: 0.35, shape: 'sawtooth', volume: 0.035 },
      { hertz: 698, at: 3.1, seconds: 0.45, shape: 'sawtooth', volume: 0.035 },
      { hertz: 784, at: 3.6, seconds: 2.4, shape: 'sawtooth', volume: 0.035 },
      // The chords below them.
      { hertz: 131, at: 1, seconds: 0.9, shape: 'triangle', volume: 0.05 },
      { hertz: 330, at: 1, seconds: 0.9, shape: 'triangle', volume: 0.05 },
      { hertz: 104, at: 1.95, seconds: 0.8, shape: 'triangle', volume: 0.05 },
      { hertz: 415, at: 1.95, seconds: 0.8, shape: 'triangle', volume: 0.05 },
      { hertz: 117, at: 2.75, seconds: 0.85, shape: 'triangle', volume: 0.05 },
      { hertz: 466, at: 2.75, seconds: 0.85, shape: 'triangle', volume: 0.05 },
      { hertz: 131, at: 3.6, seconds: 2.6, shape: 'triangle', volume: 0.05 },
      { hertz: 330, at: 3.6, seconds: 2.6, shape: 'triangle', volume: 0.05 },
      { hertz: 523, at: 3.6, seconds: 2.6, shape: 'triangle', volume: 0.05 },
      // Fairy dust.
      { hertz: 1047, at: 4, seconds: 0.5, shape: 'sine', volume: 0.04 },
      { hertz: 1319, at: 4.16, seconds: 0.5, shape: 'sine', volume: 0.04 },
      { hertz: 1568, at: 4.32, seconds: 0.5, shape: 'sine', volume: 0.04 },
      { hertz: 2093, at: 4.48, seconds: 0.5, shape: 'sine', volume: 0.04 },
      { hertz: 1568, at: 4.64, seconds: 0.5, shape: 'sine', volume: 0.04 },
      { hertz: 2093, at: 4.8, seconds: 0.5, shape: 'sine', volume: 0.04 },
      { hertz: 2637, at: 4.96, seconds: 0.5, shape: 'sine', volume: 0.04 },
      { hertz: 2093, at: 5.3, seconds: 1.4, shape: 'sine', volume: 0.05 },
    ],
  },
  /* It rings three times, then beeps like an answering machine. A wrong answer is a busy line. */
  touchtone: {
    // For the preview. In a game, each key has its own, for as long as it's held.
    key: phoneKey('5', 0, 0.3),
    count: phoneTones([440, 480], 0, 0.28),
    go: [{ hertz: 1000, at: 0, seconds: 0.6, shape: 'sine', volume: 0.13, steady: true }],
    right: [
      { hertz: 1209, at: 0, seconds: 0.08, shape: 'sine', volume: 0.11, steady: true },
      { hertz: 1633, at: 0.08, seconds: 0.14, shape: 'sine', volume: 0.11, steady: true },
    ],
    wrong: [...phoneTones([480, 620], 0, 0.16), ...phoneTones([480, 620], 0.26, 0.16)],
    // "Mary Had a Little Lamb", as people played it on their phones.
    end: (['3', '2', '1', '2', '3', '3', '3'] as const).flatMap((key, i) => phoneKey(key, 0.12 + i * 0.18, 0.15)),
  },
  /* A slide whistle, and a spring at the end. */
  cartoon: {
    key: [{ hertz: 300, at: 0, seconds: 0.08, shape: 'sine', volume: 0.24, to: 650 }],
    count: [{ hertz: 1000, at: 0, seconds: 0.14, shape: 'sine', volume: 0.2, to: 550 }],
    go: [{ hertz: 550, at: 0, seconds: 0.45, shape: 'sine', volume: 0.2, to: 1600 }],
    right: [{ hertz: 400, at: 0, seconds: 0.28, shape: 'sine', volume: 0.14, to: 1700 }],
    wrong: [{ hertz: 1200, at: 0, seconds: 0.5, shape: 'sine', volume: 0.14, to: 130 }],
    end: [
      { hertz: 350, at: 0.12, seconds: 0.3, shape: 'sine', volume: 0.14, to: 1500 },
      { hertz: 1500, at: 0.42, seconds: 0.3, shape: 'sine', volume: 0.14, to: 350 },
      { hertz: 180, at: 0.76, seconds: 0.6, shape: 'triangle', volume: 0.16, to: 420, wobble: { hertz: 13, depth: 110 } },
    ],
  },
  /* A wavering hum that lands or takes off. */
  ufo: {
    key: [{ hertz: 1400, at: 0, seconds: 0.08, shape: 'sine', volume: 0.14, to: 700 }],
    count: [{ hertz: 600, at: 0, seconds: 0.2, shape: 'sine', volume: 0.14, to: 900, wobble: { hertz: 16, depth: 80 } }],
    go: [{ hertz: 700, at: 0, seconds: 0.55, shape: 'sine', volume: 0.14, to: 1500, wobble: { hertz: 16, depth: 120 } }],
    right: [{ hertz: 500, at: 0, seconds: 0.35, shape: 'sine', volume: 0.12, to: 1300, wobble: { hertz: 16, depth: 140 } }],
    wrong: [{ hertz: 700, at: 0, seconds: 0.55, shape: 'sine', volume: 0.13, to: 160, wobble: { hertz: 9, depth: 110 } }],
    end: [
      { hertz: 300, at: 0.12, seconds: 0.7, shape: 'sine', volume: 0.12, to: 800, wobble: { hertz: 7, depth: 120 } },
      { hertz: 800, at: 0.82, seconds: 0.6, shape: 'sine', volume: 0.12, to: 2600, wobble: { hertz: 20, depth: 300 } },
    ],
  },
}

export const SOUND_KEY = 'sound'
/** A sound that can't start within this many milliseconds isn't played at all. */
const LATEST_MS = 500

let context: AudioContext | undefined

function currentSound(): SoundChoice {
  const saved = replacementFor(readSetting(SOUND_KEY))
  return isSoundChoice(saved) ? saved : 'on'
}

export function chooseSound(choice: SoundChoice): void {
  saveSetting(SOUND_KEY, choice)
  if (choice === 'off') {
    // Some sounds are long, so this also ends the one that's playing.
    void context?.close().catch(() => {})
    context = undefined
  }
}

export const isSoundOn = () => currentSound() !== 'off'

export const useSound = () => useSyncExternalStore(onSettingChange, currentSound)

/** Plays a sound in the player's style, unless they turned sound off. */
export function playSound(sound: Exclude<Sound, 'key'>): void {
  const choice = currentSound()
  if (choice !== 'off') playTones(SOUNDS[choice][sound])
}

/** Plays the sound for a key. It's the same for each one, except on a phone. */
export function playKey(key: EntryKey): void {
  const choice = currentSound()
  if (choice !== 'off') playTones(choice === 'touchtone' ? phoneKey(key) : SOUNDS[choice].key)
}

/**
 * Plays the sound for a key that is being pressed, and returns a function to call once it's let go.
 * Only a phone's tones last that long. Other sounds end by themselves.
 */
export function holdKey(key: EntryKey): () => void {
  if (currentSound() !== 'touchtone') {
    playKey(key)
    return () => {}
  }
  let isReleased = false
  let release = () => {}
  withAudio((context) => {
    const releases = phoneKey(key).map((tone) => holdTone(context, tone))
    release = () => releases.forEach((end) => end())
    // Sound can start late, such as the first time. Then it's still heard, but only as a tap.
    if (isReleased) release()
  })
  return () => {
    isReleased = true
    release()
  }
}

/** Plays a style's sound for a key, even while sound is off, because the player asked for it. */
export function playDemo(style: SoundStyle): void {
  playTones(SOUNDS[style].key)
}

/**
 * Gets sound ready during a click, such as on Play. The first time takes a tenth of a second, which
 * would hold up the first digit of a game. Browsers also only allow sound after a press.
 */
export function prepareSound(): void {
  if (isSoundOn()) playTones([])
}

function playTones(tones: readonly Tone[]): void {
  withAudio((context) => tones.forEach((tone) => playTone(context, tone)))
}

/** Calls this once sound can play, unless that takes too long. The game never depends on it working. */
function withAudio(start: (context: AudioContext) => void): void {
  if (typeof AudioContext === 'undefined') return
  try {
    context ??= new AudioContext()
    const current = context
    if (current.state === 'running') return start(current)
    // It's suspended before the first press, and phones interrupt it for a call, for example. Its clock
    // stands still until then, so without a limit, a countdown's sounds would all play at once later.
    const asked = performance.now()
    void current
      .resume()
      .then(() => {
        if (current === context && performance.now() - asked < LATEST_MS) start(current)
      })
      .catch(() => {})
  } catch {
    // No audio device, for example.
  }
}

const FADE_SECONDS = 0.005
/** Ends a held tone even if the browser never says that the key was let go. */
const LONGEST_HOLD_SECONDS = 10

function playTone(context: AudioContext, { hertz, at, seconds, shape, volume, steady, to, wobble }: Tone): void {
  const start = context.currentTime + at
  const oscillator = new OscillatorNode(context, { type: shape, frequency: hertz })
  const gain = new GainNode(context, { gain: 0 })
  if (to !== undefined) {
    oscillator.frequency.setValueAtTime(hertz, start)
    oscillator.frequency.exponentialRampToValueAtTime(to, start + seconds)
  }
  if (wobble) {
    const shake = new OscillatorNode(context, { frequency: wobble.hertz })
    shake.connect(new GainNode(context, { gain: wobble.depth })).connect(oscillator.frequency)
    shake.start(start)
    shake.stop(start + seconds)
  }
  // Fading in and out avoids clicks.
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + FADE_SECONDS)
  if (steady) gain.gain.setValueAtTime(volume, start + seconds - FADE_SECONDS)
  gain.gain.linearRampToValueAtTime(0, start + seconds)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + seconds)
}

/** Starts a tone that goes on until the function it returns is called, but for at least as long as the tone says. */
function holdTone(context: AudioContext, { hertz, seconds, shape, volume }: Tone): () => void {
  const start = context.currentTime
  const oscillator = new OscillatorNode(context, { type: shape, frequency: hertz })
  const gain = new GainNode(context, { gain: 0 })
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + FADE_SECONDS)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + LONGEST_HOLD_SECONDS)
  return () => {
    const end = Math.max(context.currentTime + FADE_SECONDS, start + seconds)
    if (end >= start + LONGEST_HOLD_SECONDS) return
    gain.gain.setValueAtTime(volume, end - FADE_SECONDS)
    gain.gain.linearRampToValueAtTime(0, end)
    oscillator.stop(end)
  }
}
