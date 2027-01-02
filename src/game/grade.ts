import { challengeAt, type Challenge } from '../decks/deck'
import type { DeckInMode } from '../decks/ids'
import { playedChallenges, pointsFor, type Game } from './game'
import { MODES } from './modes'

/** Each grade with the least share of the highest possible score it takes, as a percentage. */
const LIMITS = [
  ['S+', 90],
  ['S', 85],
  ['A+', 75],
  ['A', 65],
  ['B+', 57],
  ['B', 50],
  ['C+', 45],
  ['C', 40],
  ['D', 35],
  ['F', 0],
] as const

export type Grade = (typeof LIMITS)[number][0]

/** From the best to the worst. */
export const GRADES: readonly Grade[] = LIMITS.map(([grade]) => grade)

/** In a shorter deck there's hardly a streak to lose, so even missed answers would get a good grade. */
const FEWEST_NUMBERS = 5

/** The score for answering every number at once and right the first time. */
export function highestScore(challenges: readonly Challenge[]): number {
  return challenges.reduce((sum, { value }, streak) => sum + pointsFor(String(value).length, 0, streak, false), 0)
}

/**
 * How much of its deck's highest score a finished game got, in percent and unrounded. Games with a
 * clock have no highest score, so they get none.
 */
export function percentOf(game: Game): number | undefined {
  if (game.finishedAt === undefined || game.quit || game.timeLimit !== undefined) return undefined
  return percent(game.score, playedChallenges(game))
}

/** What was saved about a finished game. */
interface SavedGame extends DeckInMode {
  score: number
  marks: readonly unknown[]
  quit?: boolean
}

/** The same for a saved game. */
export function savedPercent({ deck, modeId, score, marks, quit }: SavedGame): number | undefined {
  if (quit || 'timeLimit' in MODES[modeId].limits) return undefined
  return percent(score, Array.from({ length: marks.length }, (_, i) => challengeAt(deck, i)!))
}

/** Work the grade out again instead of saving it, so a change to the limits regrades old games. */
export function gradeFor(percent: number | undefined): Grade | undefined {
  return percent === undefined ? undefined : LIMITS.find(([, least]) => percent >= least)?.[0]
}

/** How good a finished game was for its deck. */
export const gradeOf = (game: Game): Grade | undefined => gradeFor(percentOf(game))

function percent(score: number, challenges: readonly Challenge[]): number | undefined {
  return challenges.length < FEWEST_NUMBERS ? undefined : (score * 100) / highestScore(challenges)
}
