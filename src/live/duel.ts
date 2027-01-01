import type { Mark } from '../game/game'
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
/** How long everyone has for each number. */
export const ANSWER_LIMIT_MS = 20_000

export interface DuelSettings {
  /** The points that win. */
  target: number
  rulesetId: RulesetId
}

export interface DuelStanding {
  /** The member's ID. They may have left the lobby since. */
  id: string
  name: string
  /** One for each number they were the fastest to get right. */
  points: number
  /** How each number went: the fastest right answer, a slower one, or a wrong or missing one ('retried'). */
  marks: readonly Mark[]
  /** Whether they have answered the current number. Whether they were right stays secret until the reveal. */
  hasAnswered?: boolean
  /** Whether they have answered any number, right or wrong. */
  hasPlayed?: boolean
  /** Whether they stopped before the end, or left. */
  quit?: boolean
}

/** How one player did on a number. */
export interface NumberAnswer {
  id: string
  mark: Mark
  /** How long the answer took. Missing if there was none. */
  ms?: number
}

/** How a number went. */
export interface NumberResult {
  value: number
  /** The best first. It got the point if its mark is 'fast'. */
  answers: readonly NumberAnswer[]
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
  /** Whether the last number has been played. The duel is over once everyone has seen how it went. */
  isDecided?: boolean
  isOver: boolean
  /** Known once the duel is decided. Missing if it ended without a winner. */
  winnerId?: string
}

export function isDuelSettings(target: unknown, rulesetId: unknown): boolean {
  return (
    (TARGETS as readonly unknown[]).includes(target) &&
    typeof rulesetId === 'string' &&
    Object.hasOwn(RULESETS, rulesetId)
  )
}

/** From the end of a number to the next one, including the reveal. */
const BREAK_MS = 10_000
/** How long the last number's finished result stays before the duel's own result. */
const RESULT_MS = 2_500
/** With many players, each one is revealed faster, so nobody waits long for the next number. */
const MAX_STEP_MS = 700
const MAX_REVEAL_MS = 4_000

/** Between two players in the reveal. The best one takes two steps, for suspense. */
function stepMs(count: number): number {
  return Math.min(MAX_STEP_MS, MAX_REVEAL_MS / (count + 1))
}

/**
 * The time after a number: always the same before another one, so everyone can get ready. After
 * the last one, only the reveal of this many answers and a moment to look at them.
 */
export function breakMs(count: number, isLast = false): number {
  return isLast ? Math.round(stepMs(count) * (count + 1)) + RESULT_MS : BREAK_MS
}

/** How many answers are revealed this long after a number has ended, the worst first. */
export function revealedCount(count: number, elapsed: number): number {
  const steps = Math.max(0, Math.floor(elapsed / stepMs(count)))
  return steps > count ? count : Math.min(steps, Math.max(0, count - 1))
}

/** Whether someone is still playing for points. */
export function isDueling(duel: PublicDuel, id: string | undefined): boolean {
  return !duel.isOver && !duel.isDecided && duel.standings.some((standing) => standing.id === id && !standing.quit)
}

/** Whether the server has someone's answer to the current number. */
export function hasAnswered(duel: PublicDuel, id: string | undefined): boolean {
  return duel.standings.some((standing) => standing.id === id && standing.hasAnswered)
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
