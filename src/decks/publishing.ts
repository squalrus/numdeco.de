import { dayOf, isDay, type Day } from '../daily/daily'
import { RULESETS, type Language } from '../numbers/numberToWords'
import { deckId, parseDeckId } from './ids'

/*
 * What the site and the server say to each other about published decks, and about likes for daily
 * decks. Both use this file. It has no room for anything about a player. Update the privacy page before adding anything.
 */

/** A published deck's totals, which everyone can see. */
export type DeckCounts = {
  /** First tries only, like completed. */
  started: number
  completed: number
  saves: number
  likes: number
}

export type PopularDeck = DeckCounts & { id: string }

/** What can change a count. The last two take back an earlier one. */
const DECK_EVENTS = ['started', 'completed', 'saved', 'liked', 'unsaved', 'unliked'] as const
export type DeckEvent = (typeof DECK_EVENTS)[number]

/** A daily deck's public total. Its day is enough: the numbers are the same in every ruleset. */
export type DayCounts = { likes: number }

export type DayRequest = { action: 'liked' | 'unliked'; day: Day }

/** Reads a request to like a daily deck, or take a like back. */
export function parseDayRequest(value: unknown, now: Date): DayRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { action, day } = value as Record<string, unknown>
  if ((action !== 'liked' && action !== 'unliked') || !isOpenDay(day, now)) return undefined
  return { action, day }
}

const DAY_MS = 86_400_000

/** Whether it's a day whose deck someone could have played, wherever they are. */
export function isOpenDay(day: unknown, now: Date): day is Day {
  return typeof day === 'string' && isDay(day) && day >= FIRST_DAY && day <= dayOf(new Date(now.getTime() + DAY_MS))
}

/** Keeps made-up days out. Past days can be played from long before the site existed. */
const FIRST_DAY = '2020-01-01'

export type DeckRequest =
  /** The key is random, and only its browser knows it. It's needed to take the deck down. */
  | { action: 'publish'; id: string; language: Language; key: string }
  | { action: 'takeDown'; id: string; key: string }
  | { action: DeckEvent; id: string }

/** More than the longest deck ID and a key need. */
export const MAX_DECK_REQUEST = 2_000

/** Reads a request to change a published deck. Leaves out anything that doesn't belong to it. */
export function parseDeckRequest(value: unknown): DeckRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { action, id: sentId, key } = value as Record<string, unknown>
  const deck = typeof sentId === 'string' ? publishableDeck(sentId) : undefined
  if (!deck) return undefined
  const { id, language } = deck
  if (action === 'publish' || action === 'takeDown') {
    if (typeof key !== 'string' || !/^[0-9a-f]{32}$/.test(key)) return undefined
    return action === 'publish' ? { action, id, language, key } : { action, id, key }
  }
  const event = DECK_EVENTS.find((event) => event === action)
  return event && { action: event, id }
}

/** The ID as we store it, and its language, if it's a hand-picked deck's. Only those can be published. */
export function publishableDeck(id: string): { id: string; language: Language } | undefined {
  const game = parseDeckId(id)
  if (game?.deck.kind !== 'picked') return undefined
  const { rulesetId } = game.deck.challenges[0]!
  return { id: deckId(game.deck, game.modeId), language: RULESETS[rulesetId].language }
}
