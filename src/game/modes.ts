import type { DeckSettings } from '../decks/deck'
import type { GameLimits } from './game'

interface Mode {
  name: string
  limits: GameLimits
  settings: Omit<DeckSettings, 'rulesetId'>
}

/** In every mode, numbers get longer as the game goes on. */
export const MODES = {
  practice: {
    name: 'Practice',
    limits: { rounds: 10 },
    settings: { minDigits: 3, maxDigits: 7, growEvery: 2 },
  },
  timeAttack: {
    name: 'Time Attack',
    limits: { timeLimit: 90_000 },
    settings: { minDigits: 3, maxDigits: 7, growEvery: 3 },
  },
} as const satisfies Record<string, Mode>

export type ModeId = keyof typeof MODES
export const MODE_IDS = Object.keys(MODES) as ModeId[]
