import { parseDeckId } from '../decks/ids'
import { startGame, type Game, type Mark } from '../game/game'
import { MODES } from '../game/modes'

/*
 * What the site and the server both need to know about a race. Its clock counts milliseconds from
 * the shared start, so 0 is the moment everyone may begin.
 */

/** A racer's game without its deck, which is the same for everyone. */
export type Progress = Pick<
  Game,
  | 'timeLimit'
  | 'round'
  | 'score'
  | 'streak'
  | 'wrongAnswers'
  | 'marks'
  | 'roundStartedAt'
  | 'missed'
  | 'finishedAt'
  | 'quit'
>

/** One line of the leaderboard. */
export interface Standing {
  /** The member's ID. They may have left the lobby since. */
  id: string
  name: string
  score: number
  marks: readonly Mark[]
  finishedAt?: number
  /** Whether they stopped before the end. */
  quit?: boolean
}

export interface PublicRace {
  /** Counts the races in this lobby. */
  number: number
  deckId: string
  /** The race's clock when this was sent. Below zero during the countdown. */
  elapsed: number
  standings: Standing[]
  isOver: boolean
}

/** A racer's game, from the start or continued. Everyone gets the numbers in the same order. */
export function raceGame(deckId: string, progress?: Progress): Game {
  const game = parseDeckId(deckId)
  if (!game) throw new Error('Invalid deck')
  return { ...startGame(game.deck, MODES[game.modeId].limits, 0), ...progress }
}

export function progressOf(game: Game): Progress {
  const { timeLimit, round, score, streak, wrongAnswers, marks, roundStartedAt, missed, finishedAt, quit } = game
  return { timeLimit, round, score, streak, wrongAnswers, marks, roundStartedAt, missed, finishedAt, quit }
}

/** How many answers were judged, right or wrong. */
export function answerCount({ round, wrongAnswers }: Progress): number {
  return round + wrongAnswers
}

export interface Ranked extends Standing {
  /** The same for a tie. */
  rank: number
}

/** The highest score leads, and of equal ones whoever finished first. Anyone who quit comes last. */
export function ranked(standings: readonly Standing[]): Ranked[] {
  const compare = (a: Standing, b: Standing) =>
    Number(a.quit ?? false) - Number(b.quit ?? false) ||
    b.score - a.score ||
    // Two who are both still playing are level.
    (a.finishedAt === b.finishedAt ? 0 : (a.finishedAt ?? Infinity) - (b.finishedAt ?? Infinity))
  const sorted = [...standings].sort(compare)
  return sorted.map((standing) => ({
    ...standing,
    rank: sorted.findIndex((other) => compare(other, standing) === 0) + 1,
  }))
}
