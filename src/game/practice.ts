import type { DeckSettings } from '../decks/deck'

/** Practice: ten numbers with no time limit, growing from 3 to 7 digits. */
export const PRACTICE_ROUNDS = 10
export const PRACTICE_SETTINGS = {
  minDigits: 3,
  maxDigits: 7,
  growEvery: 2,
} as const satisfies Omit<DeckSettings, 'rulesetId'>
