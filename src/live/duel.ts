import { RULESETS, type RulesetId } from '../numbers/numberToWords'

/*
 * What the site and the server both need to know about a duel. Only the server knows its numbers,
 * and it sends each one when its round starts, so nobody can look ahead.
 */

/** How many points can win a duel. With two players, 4 is a best of 7 and 6 a best of 11. */
export const TARGETS = [3, 4, 6, 10] as const
export const DEFAULT_TARGET = 4
/** A duel needs someone to play against. */
export const MIN_DUELISTS = 2

export interface DuelSettings {
  /** The points that win. */
  target: number
  rulesetId: RulesetId
}

export interface DuelStanding {
  /** The member's ID. They may have left the lobby since. */
  id: string
  name: string
  points: number
  /** Whether a wrong answer has put them out for the current number. */
  isOut?: boolean
  /** Whether they stopped before the end, or left. */
  quit?: boolean
}

/** How a number went. */
export interface NumberResult {
  value: number
  /** Missing if nobody got the point. */
  winnerId?: string
  /** How long the right answer took. Missing if the winner was only the last one left. */
  ms?: number
}

export interface PublicDuel extends DuelSettings {
  /** Counts the games in this lobby, together with its races. */
  number: number
  /** The current number's position, or the next one's between numbers. Counted from 0. */
  round: number
  /** Milliseconds since the current number was shown. Below zero until the next one is. */
  elapsed: number
  /** The number to answer. Missing between numbers. */
  value?: number
  last?: NumberResult
  standings: DuelStanding[]
  isOver: boolean
  /** Missing if the duel ended without a winner. */
  winnerId?: string
}

export function isDuelSettings(target: unknown, rulesetId: unknown): boolean {
  return (
    (TARGETS as readonly unknown[]).includes(target) &&
    typeof rulesetId === 'string' &&
    Object.hasOwn(RULESETS, rulesetId)
  )
}

/** How long everyone has for a number of this length. */
export function answerLimitMs(value: number): number {
  return 5_000 + 3_000 * String(value).length
}

/** Whether someone is still playing for points. */
export function isDueling(duel: PublicDuel, id: string | undefined): boolean {
  return !duel.isOver && duel.standings.some((standing) => standing.id === id && !standing.quit)
}

export interface RankedDuelist extends DuelStanding {
  /** The same for a tie. */
  rank: number
}

/** The winner leads, then whoever has the most points. Anyone who quit comes last. */
export function rankedDuelists({ standings, winnerId }: Pick<PublicDuel, 'standings' | 'winnerId'>): RankedDuelist[] {
  const compare = (a: DuelStanding, b: DuelStanding) =>
    Number(b.id === winnerId) - Number(a.id === winnerId) ||
    Number(a.quit ?? false) - Number(b.quit ?? false) ||
    b.points - a.points
  const sorted = [...standings].sort(compare)
  return sorted.map((standing) => ({
    ...standing,
    rank: sorted.findIndex((other) => compare(other, standing) === 0) + 1,
  }))
}
