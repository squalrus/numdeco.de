import type { Challenge } from '../decks/deck'
import { playedChallenges, pointsFor, type Game } from './game'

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

/** In a shorter deck there's hardly a streak to lose, so even missed answers would get a good grade. */
const FEWEST_NUMBERS = 5

/** The score for answering every number at once and right the first time. */
export function highestScore(challenges: readonly Challenge[]): number {
  return challenges.reduce((sum, { value }, streak) => sum + pointsFor(String(value).length, 0, streak, false), 0)
}

/**
 * How good a finished game was for its deck. Games with a clock have no highest score, so they
 * get none. Work it out again instead of saving it, so a change to the limits regrades old games.
 */
export function gradeOf(game: Game): Grade | undefined {
  if (game.finishedAt === undefined || game.quit || game.timeLimit !== undefined) return undefined
  if (game.round < FEWEST_NUMBERS) return undefined
  const highest = highestScore(playedChallenges(game))
  // Whole numbers, so a score exactly at a limit reaches it.
  return LIMITS.find(([, percent]) => game.score * 100 >= percent * highest)?.[0]
}
