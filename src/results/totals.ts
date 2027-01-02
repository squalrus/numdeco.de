import { dayOf } from '../daily/daily'
import type { Game, Mark } from '../game/game'
import type { ModeId } from '../game/modes'
import { readSetting, saveSetting } from '../settings/storage'
import { pastDuels, pastGames } from './history'
import { PLAY_TYPES, recentPlays, typeOf, type Counts, type PlayType } from './plays'

/** Everything played in this browser, also games that no longer fit in the history. */
export interface Totals {
  /** How many games of each type, in the order of PLAY_TYPES. */
  counts: Counts
  /** Numbers solved and time played. In a duel, that's the right answers and the time they all took. */
  numbers: number
  ms: number
}

const TOTALS_KEY = 'totals'
/** Raise this when the saved shape changes. */
const FORMAT = 1
/** How many types there were when totals were first saved. */
const TYPES_AT_FIRST = 6

/**
 * Adds a finished game. Call this before counting the game for its day or adding it to the history,
 * because the first totals start from those.
 */
export function addToTotals(game: Game, modeId: ModeId): void {
  if (game.finishedAt === undefined) return
  add(typeOf({ deck: game.deck, modeId }), game.marks.length, Math.round(game.finishedAt - game.startedAt))
}

/** Adds a duel. As above, call it before saving the duel anywhere else. */
export function addDuelToTotals(marks: readonly Mark[], ms: number): void {
  add('duel', rightIn(marks), Math.round(ms))
}

export function readTotals(): Totals {
  try {
    const saved: unknown = JSON.parse(readSetting(TOTALS_KEY) ?? 'null')
    if (isSaved(saved)) {
      const { counts, numbers, ms } = saved
      // Totals saved before a type was added have no count for it.
      return { counts: PLAY_TYPES.map((_, i) => counts[i] ?? 0), numbers, ms }
    }
  } catch {
    // Started again below.
  }
  return firstTotals()
}

function add(type: PlayType, numbers: number, ms: number): void {
  const old = readTotals()
  const counts = old.counts.map((count, i) => (PLAY_TYPES[i] === type ? count + 1 : count))
  saveSetting(TOTALS_KEY, JSON.stringify({ format: FORMAT, counts, numbers: old.numbers + numbers, ms: old.ms + ms }))
}

/** In a duel, a wrong or missing answer is final, so that number wasn't solved. */
const rightIn = (marks: readonly Mark[]) => marks.filter((mark) => mark !== 'retried').length

/**
 * What's known about the games from before there were totals. The last 30 days may have more than the
 * history holds. How long a duel took was never saved.
 */
function firstTotals(): Totals {
  const games = pastGames()
  const duels = pastDuels()
  const types: PlayType[] = [...games.map(typeOf), ...duels.map(() => 'duel' as const)]
  const days = recentPlays(dayOf(new Date()))
  return {
    counts: PLAY_TYPES.map((type, i) =>
      Math.max(
        types.filter((other) => other === type).length,
        days.reduce((sum, { counts }) => sum + counts[i]!, 0),
      ),
    ),
    numbers: games.reduce((sum, { marks }) => sum + marks.length, 0) + duels.reduce((sum, { marks }) => sum + rightIn(marks), 0),
    ms: games.reduce((sum, { ms }) => sum + ms, 0),
  }
}

function isSaved(value: unknown): value is Totals {
  if (typeof value !== 'object' || value === null) return false
  const { format, counts, numbers, ms } = value as Record<string, unknown>
  const isCount = (count: unknown) => Number.isInteger(count) && (count as number) >= 0
  return (
    format === FORMAT &&
    Array.isArray(counts) &&
    counts.length >= TYPES_AT_FIRST &&
    counts.length <= PLAY_TYPES.length &&
    [...counts, numbers, ms].every(isCount)
  )
}
