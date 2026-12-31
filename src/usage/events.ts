import { RULESETS, type Language, type RulesetId } from '../numbers/numberToWords'
import { LANGUAGES, PAGES } from '../pages/address'

/*
 * Everything the usage counter can count. The site and the server both use this file. Each event
 * is one of a fixed list, so nothing about a player, a deck or a score can end up in the totals.
 * Update the privacy page before adding anything.
 */

/** Only visits here count, not previews or local copies. */
export const LIVE_HOST = 'numdeco.de'

const VISITED = [...PAGES, 'newDeck', 'deck', 'lobbyRoom', 'brokenLink', 'notFound'] as const
/** A game stopped before its player's first answer is cancelled, and quit after that. */
const GAME_EVENTS = ['gameStarted', 'gameFinished', 'gameQuit', 'gameCancelled'] as const
const GAMES = ['daily', 'practice', 'timeAttack', 'endless', 'picked', 'duel'] as const
const PLAYS = ['first', 'replay', 'race', 'duel'] as const
const ACTIONS = [
  'introOpened',
  'introFinished',
  'deckShared',
  'lobbyShared',
  'deckIdCopied',
  'lobbyCreated',
] as const

/** 'deck' is a link someone followed. Opening one's own deck isn't a visit. */
export type VisitedPage = (typeof VISITED)[number]
export type GameEvent = (typeof GAME_EVENTS)[number]
/** A game alone is a first try or a replay. In a race, either is just a race. A duel is only ever a duel. */
export type Play = (typeof PLAYS)[number]
export type Action = (typeof ACTIONS)[number]

export type UsageEvent =
  | { event: 'visit'; page: VisitedPage; language: Language }
  | { event: GameEvent; game: (typeof GAMES)[number]; ruleset: RulesetId; play: Play }
  | { event: Action }

/** Reads an event from a request. Leaves out anything that doesn't belong to it. */
export function parseUsage(value: unknown): UsageEvent | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { event, page, language, game, ruleset, play } = value as Record<string, unknown>
  if (event === 'visit') {
    return isOneOf(VISITED, page) && isOneOf(LANGUAGES, language) ? { event, page, language } : undefined
  }
  if (isOneOf(GAME_EVENTS, event)) {
    return isOneOf(GAMES, game) && isOneOf(RULESET_IDS, ruleset) && isOneOf(PLAYS, play)
      ? { event, game, ruleset, play }
      : undefined
  }
  return isOneOf(ACTIONS, event) ? { event } : undefined
}

const RULESET_IDS = Object.keys(RULESETS) as RulesetId[]

function isOneOf<T>(values: readonly T[], value: unknown): value is T {
  return (values as readonly unknown[]).includes(value)
}
