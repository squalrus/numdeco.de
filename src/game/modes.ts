import type { DeckSettings } from '../decks/deck'
import type { GameLimits } from './game'

interface Mode {
  name: string
  limits: GameLimits
  settings: Omit<DeckSettings, 'rulesetId'>
}

/**
 * In every mode, numbers get longer as the game goes on. Deck IDs depend on the settings, so
 * read the note in decks/ids.ts before changing any.
 */
export const MODES = {
  practice: {
    name: 'Practice',
    limits: { rounds: 10 },
    settings: { minDigits: 3, maxDigits: 7, growEvery: 2, version: 1 },
  },
  timeAttack: {
    name: 'Time Attack',
    limits: { timeLimit: 90_000 },
    settings: { minDigits: 3, maxDigits: 7, growEvery: 3, version: 1 },
  },
  endless: {
    name: 'Endless',
    limits: { timeLimit: 30_000, timeChanges: { perDigit: 1_000, wrong: -5_000 } },
    settings: { minDigits: 4, maxDigits: 12, growEvery: 3, version: 2 },
  },
} as const satisfies Record<string, Mode>

export type ModeId = keyof typeof MODES
export const MODE_IDS = Object.keys(MODES) as ModeId[]
