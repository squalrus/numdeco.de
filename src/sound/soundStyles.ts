/** Every choice of sound with its price in coins, in the order they're offered. Their tones are in sounds.ts. */
export const SOUND_PRICES = {
  off: 0,
  /** The sounds everyone has. */
  on: 0,
  marimba: 5,
  touchtone: 10,
  bells: 15,
  frog: 20,
  alarmClock: 25,
  duck: 30,
  arcade: 35,
  synth: 40,
  cartoon: 45,
  ufo: 50,
  fantasy: 60,
} as const

export type SoundChoice = keyof typeof SOUND_PRICES
export type SoundStyle = Exclude<SoundChoice, 'off'>

export const SOUND_CHOICES = Object.keys(SOUND_PRICES) as SoundChoice[]
export const SOUND_STYLES = SOUND_CHOICES.filter((id) => id !== 'off')
export const SOUNDS_FOR_SALE = SOUND_STYLES.filter((id) => SOUND_PRICES[id] > 0)

/** Whoever bought Toot, which is gone, has Fantasy instead. */
export const replacementFor = (saved: unknown): unknown => (saved === 'toot' ? 'fantasy' : saved)

export const isSoundChoice = (value: unknown): value is SoundChoice => SOUND_CHOICES.some((id) => id === value)
