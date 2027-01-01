import { dayOf, dayOfDeck, isDay, type Day } from '../daily/daily'
import type { ModeId } from '../game/modes'
import { RULESETS, type Language } from '../numbers/numberToWords'
import { deckId, parseDeckId } from './ids'

/*
 * What the site and the server say to each other about listed decks, and about daily decks'
 * likes and finished first tries. Both use this file. It has no room for anything about a player. Update the privacy page before adding anything.
 *
 * A generated deck is listed while someone likes it. Its ID is only a random seed. A hand-picked
 * one's holds numbers someone typed, which could be private, so it's never listed or sent here.
 */

/** A listed deck's totals, which everyone can see. */
export type DeckCounts = {
  /** First tries only, like completed. */
  started: number
  completed: number
  likes: number
}

/** How many finished first tries a like is worth, because it says more about a deck. */
export const LIKE_WEIGHT = 3

/** Likes given in the period asked for. Left out when that's all time. */
type Recent = { recent?: number }
export type PopularDeck = DeckCounts & Recent & { id: string }
/** A daily deck among the popular ones. */
export type PopularDay = DayCounts & Recent & { day: Day }

/** What the popular decks can be narrowed down to, in the order the page shows them. */
export const POPULAR_TYPES = ['all', 'daily', 'practice', 'timeAttack', 'endless'] as const
export type PopularType = (typeof POPULAR_TYPES)[number]
/** Days are in UTC. A week is the last seven days, including today. */
export const PERIODS = ['today', 'week', 'all'] as const
export type Period = (typeof PERIODS)[number]

/** What can change a count. The last one takes back a like. */
const DECK_EVENTS = ['started', 'completed', 'liked', 'unliked'] as const
export type DeckEvent = (typeof DECK_EVENTS)[number]

/** A daily deck's public totals. Its day is enough: the numbers are the same in every ruleset. */
export type DayCounts = Pick<DeckCounts, 'completed' | 'likes'>
/** One day of a month. Days nobody has finished or liked are left out. */
export type CountedDay = DayCounts & { day: Day }

/**
 * A random code, new for each message, so one that is sent again counts once. It says nothing about
 * who sent it. Older sites send none.
 */
type Once = { once?: string }

export type DayRequest = { action: 'completed' | 'liked' | 'unliked'; day: Day } & Once

/** Reads a request to count a finished daily deck, like one, or take a like back. */
export function parseDayRequest(value: unknown, now: Date): DayRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { action, day, once } = value as Record<string, unknown>
  if ((action !== 'completed' && action !== 'liked' && action !== 'unliked') || !isOpenDay(day, now)) return undefined
  if (!isOnce(once)) return undefined
  return { action, day, once }
}

const isRandomKey = (value: unknown): value is string => typeof value === 'string' && /^[0-9a-f]{32}$/.test(value)
const isOnce = (value: unknown): value is string | undefined => value === undefined || isRandomKey(value)

const DAY_MS = 86_400_000

/** Whether it's a day whose deck someone could have played, wherever they are. */
export function isOpenDay(day: unknown, now: Date): day is Day {
  return typeof day === 'string' && isDay(day) && day >= FIRST_DAY && day <= dayOf(new Date(now.getTime() + DAY_MS))
}

/** Whether it's a month with such a day, written like "2026-12". */
export function isOpenMonth(month: string, now: Date): boolean {
  return isOpenDay(`${month}-01`, now)
}

/** Keeps made-up days out. Past days can be played from long before the site existed. */
const FIRST_DAY = '2020-01-01'

export type DeckRequest = { action: DeckEvent } & ListableDeck & Once

/** Reads a request to change a listed deck, or list one with a like. Leaves out anything that doesn't belong to it. */
export function parseDeckRequest(value: unknown): DeckRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { action, id, once } = value as Record<string, unknown>
  const deck = typeof id === 'string' ? listableDeck(id) : undefined
  if (!deck) return undefined
  const event = DECK_EVENTS.find((event) => event === action)
  return event && isOnce(once) ? { action: event, ...deck, once } : undefined
}

/** The ID as we store it, with what the list needs to know about the deck. */
export type ListableDeck = { id: string; language: Language; type: ModeId }

/** Undefined for a broken ID, a hand-picked deck, and a daily deck, which only ever goes by its day. */
export function listableDeck(id: string): ListableDeck | undefined {
  const game = parseDeckId(id)
  if (!game) return undefined
  const { deck, modeId } = game
  if (deck.kind === 'picked') return undefined
  if (modeId === 'practice' && dayOfDeck(deck) !== undefined) return undefined
  return {
    id: deckId(deck, modeId),
    language: RULESETS[deck.rulesetId].language,
    type: modeId,
  }
}
