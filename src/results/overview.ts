import { dayOf, lastDays, type Day } from '../daily/daily'
import type { PastGame } from './history'
import { DAYS_COUNTED, typeOf, type PlayType } from './plays'

/** Hand-picked decks are left out, because their scores depend on how many numbers they have. */
export const SCORED_TYPES = ['daily', 'practice', 'timeAttack', 'endless'] as const satisfies PlayType[]
export type ScoredType = (typeof SCORED_TYPES)[number]

export interface Overview {
  games: number
  numbers: number
  /** The share of numbers solved without a mistake, in percent. */
  firstTime: number
  ms: number
}

/** Adds up every game in the history, or undefined if it has no solved numbers. */
export function overviewOf(games: readonly PastGame[]): Overview | undefined {
  const marks = games.flatMap(({ marks }) => marks)
  if (marks.length === 0) return undefined
  return {
    games: games.length,
    numbers: marks.length,
    firstTime: Math.round((marks.filter((mark) => mark !== 'retried').length / marks.length) * 100),
    ms: games.reduce((sum, { ms }) => sum + ms, 0),
  }
}

/**
 * The best score of each of the last 30 days for one type of game. Like personal bests, it leaves
 * out replays and games that were quit.
 */
export function bestScores(games: readonly PastGame[], type: ScoredType, today: Day): { day: Day; score?: number }[] {
  const best = new Map<Day, number>()
  for (const game of games) {
    if (game.replay || game.quit || typeOf(game) !== type) continue
    const day = dayOf(new Date(game.at))
    best.set(day, Math.max(best.get(day) ?? 0, game.score))
  }
  return lastDays(today, DAYS_COUNTED).map((day) => ({ day, score: best.get(day) }))
}

/** Where the best score is, or -1 without any. The newest, if several days tied. */
export function bestDayOf(days: readonly { score?: number }[]): number {
  const scores = days.map(({ score }) => score)
  return scores.lastIndexOf(Math.max(...scores.map((score) => score ?? -1)))
}
