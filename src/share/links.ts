import { challengeAt, type Deck } from '../decks/deck'
import { deckId, parseDeckId, type DeckInMode } from '../decks/ids'
import type { ModeId } from '../game/modes'
import { RULESETS, type Language } from '../numbers/numberToWords'
import { addressIn, readAddress } from '../pages/address'

/** A game someone was invited to by link. */
export interface Invitation extends DeckInMode {
  /** The sender's score. Anyone can edit a link, so treat it as friendly, not proven. */
  scoreToBeat?: number
}

// Shared links use this path and name, so changing either breaks old links.
const PATH = '/d/'
const BEAT = 'beat'

/** The language of a deck's numbers. The page around them uses it too. */
export function deckLanguage(deck: Deck): Language {
  return RULESETS[challengeAt(deck, 0)?.rulesetId ?? 'englishGermanRules'].language
}

/** The link to a deck, under the address of its language. Older ones can also say "published", which is ignored. */
export function deckLink(site: string, deck: Deck, modeId: ModeId, score: number): string {
  const id = deckId(deck, modeId)
  const link = site + addressIn(deckLanguage(deck), PATH + id)
  return score > 0 ? `${link}?${BEAT}=${score}` : link
}

/**
 * Reads the page's address, in any language. Returns undefined if it isn't a shared link, or
 * 'broken' for a bad one.
 */
export function readLink(address: string, search: string): Invitation | 'broken' | undefined {
  const { path } = readAddress(address)
  if (!path.startsWith(PATH)) return undefined
  const id = path.slice(PATH.length).replace(/\/$/, '')
  const game = parseDeckId(id)
  if (!game) return 'broken'
  const beat = new URLSearchParams(search).get(BEAT) ?? ''
  return {
    ...game,
    scoreToBeat: /^[1-9]\d{0,6}$/.test(beat) ? Number(beat) : undefined,
  }
}
