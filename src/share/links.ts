import { challengeAt, type Deck } from '../decks/deck'
import { deckId, parseDeckId, type DeckInMode } from '../decks/ids'
import { isListed } from '../decks/publishedDecks'
import { listableDeck } from '../decks/publishing'
import type { ModeId } from '../game/modes'
import { RULESETS, type Language } from '../numbers/numberToWords'
import { addressIn, readAddress } from '../pages/address'

/** A game someone was invited to by link. */
export interface Invitation extends DeckInMode {
  /** The sender's score. Anyone can edit a link, so treat it as friendly, not proven. */
  scoreToBeat?: number
  /** Whether the link says the deck is listed, so it may be counted. */
  isListed?: boolean
}

// Shared links use this path and name, so changing either breaks old links.
const PATH = '/d/'
const BEAT = 'beat'
/** From when only published decks were listed. */
const LISTED = 'published'

/** The language of a deck's numbers. The page around them uses it too. */
export function deckLanguage(deck: Deck): Language {
  return RULESETS[challengeAt(deck, 0)?.rulesetId ?? 'englishGermanRules'].language
}

/** The link to a deck, under the address of its language. It says so if the deck is listed. */
export function deckLink(site: string, deck: Deck, modeId: ModeId, score: number): string {
  const id = deckId(deck, modeId)
  const link = site + addressIn(deckLanguage(deck), PATH + id)
  const details = [...(score > 0 ? [`${BEAT}=${score}`] : []), ...(isListed(id) ? [`${LISTED}=1`] : [])]
  return details.length > 0 ? `${link}?${details.join('&')}` : link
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
  const details = new URLSearchParams(search)
  const beat = details.get(BEAT) ?? ''
  return {
    ...game,
    scoreToBeat: /^[1-9]\d{0,6}$/.test(beat) ? Number(beat) : undefined,
    // Never a daily deck, whatever the link says: our server only hears its day.
    isListed: (details.has(LISTED) && listableDeck(id) !== undefined) || undefined,
  }
}

/** Reads what a player typed or pasted: a deck ID, a link, or a whole message with a link in it. */
export function readPasted(text: string): Invitation | undefined {
  const link = /(\/d\/[^\s/?#]+)\/?(\?[^\s#]*)?/.exec(text)
  if (!link) return parseDeckId(text)
  const invitation = readLink(link[1]!, link[2] ?? '')
  return invitation === 'broken' ? undefined : invitation
}
