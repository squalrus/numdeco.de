import { dayOf, dayOfDeck, daysPlayed, lastDays, type Day } from '../daily/daily'
import type { DeckInMode } from '../decks/ids'
import type { Game } from '../game/game'
import type { ModeId } from '../game/modes'
import { readSetting, saveSetting } from '../settings/storage'
import { pastDuels, pastGames } from './history'

/** The kinds of game that are counted, in the order they're saved and stacked in the graph. Only add to the end. */
export const PLAY_TYPES = ['daily', 'practice', 'timeAttack', 'endless', 'picked', 'duel'] as const
export type PlayType = (typeof PLAY_TYPES)[number]
/** How many games of each type, in the order of PLAY_TYPES. */
export type Counts = readonly number[]

export interface DayPlays {
  day: Day
  counts: Counts
}

export const DAYS_COUNTED = 30

const PLAYS_KEY = 'plays'
/** Raise this when the saved shape changes. */
const FORMAT = 1
/** Before duels. */
const TYPES_AT_FIRST = 5
const NONE: Counts = PLAY_TYPES.map(() => 0)

/**
 * Counts a finished game. The history holds too few games to count from, for someone who plays a
 * lot. Call this before adding the game to the history, which the first count starts from.
 */
export function addPlay(game: Game, modeId: ModeId): void {
  if (game.finishedAt !== undefined) countPlay(typeOf({ deck: game.deck, modeId }))
}

/** Counts a game by its type. As above, call it before adding the game to the history. */
export function countPlay(type: PlayType): void {
  const today = dayOf(new Date())
  const days = readPlays()
  addTo(days, today, type)
  const kept = lastDays(today, DAYS_COUNTED).flatMap((day) => (days[day] ? [[day, days[day]]] : []))
  saveSetting(PLAYS_KEY, JSON.stringify({ format: FORMAT, days: Object.fromEntries(kept) }))
}

/** The games of each of the last 30 days, ending with today. Days without any are there too. */
export function recentPlays(today: Day): DayPlays[] {
  const days = readPlays()
  return lastDays(today, DAYS_COUNTED).map((day) => ({ day, counts: days[day] ?? NONE }))
}

/** Whether anyone has played in this browser, even if only for one answer. */
export function hasPlayed(): boolean {
  return pastGames().length > 0 || pastDuels().length > 0 || daysPlayed().length > 0
}

export const totalOf = (counts: Counts) => counts.reduce((sum, count) => sum + count, 0)

export function typeOf({ deck, modeId }: DeckInMode): Exclude<PlayType, 'duel'> {
  if (deck.kind === 'picked') return 'picked'
  return modeId === 'practice' && dayOfDeck(deck) !== undefined ? 'daily' : modeId
}

function addTo(days: Record<Day, Counts>, day: Day, type: PlayType) {
  days[day] = (days[day] ?? NONE).map((count, i) => (PLAY_TYPES[i] === type ? count + 1 : count))
}

function readPlays(): Record<Day, Counts> {
  try {
    const saved = JSON.parse(readSetting(PLAYS_KEY) ?? 'null') as { format?: unknown; days?: unknown } | null
    if (saved?.format === FORMAT && typeof saved.days === 'object' && saved.days !== null) {
      return Object.fromEntries(
        Object.entries(saved.days).flatMap(([day, counts]: [string, unknown]) =>
          // Days saved before a type was added have no count for it.
          isCounts(counts) ? [[day, NONE.map((none, i) => counts[i] ?? none)]] : [],
        ),
      )
    }
  } catch {
    // Counted again from the history below.
  }
  const days: Record<Day, Counts> = {}
  for (const game of pastGames()) addTo(days, dayOf(new Date(game.at)), typeOf(game))
  for (const duel of pastDuels()) addTo(days, dayOf(new Date(duel.at)), 'duel')
  return days
}

function isCounts(value: unknown): value is Counts {
  return (
    Array.isArray(value) &&
    value.length >= TYPES_AT_FIRST &&
    value.length <= PLAY_TYPES.length &&
    value.every((count) => Number.isInteger(count) && count >= 0)
  )
}
