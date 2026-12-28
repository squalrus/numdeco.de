import type { Challenge, Deck } from '../decks/deck'
import { challengeId, deckId, parseDeckId, type DeckInMode } from '../decks/ids'
import type { ModeId } from '../game/modes'

/** A game someone was invited to by link. */
export interface Invitation extends DeckInMode {
  /** The sender's score. Anyone can edit a link, so treat it as friendly, not proven. */
  scoreToBeat?: number
}

// Shared links use this path and name, so changing either breaks old links.
const PATH = '/d/'
const BEAT = 'beat'

export function deckLink(site: string, deck: Deck, modeId: ModeId, score: number): string {
  const link = `${site}${PATH}${deckId(deck, modeId)}`
  return score > 0 ? `${link}?${BEAT}=${score}` : link
}

export function challengeLink(site: string, challenge: Challenge): string {
  return `${site}${PATH}${challengeId(challenge)}`
}

/** Reads the page's address. Returns undefined if it isn't a shared link, or 'broken' for a bad one. */
export function readLink(path: string, search: string): Invitation | 'broken' | undefined {
  if (!path.startsWith(PATH)) return undefined
  const game = parseDeckId(path.slice(PATH.length).replace(/\/$/, ''))
  if (!game) return 'broken'
  const beat = new URLSearchParams(search).get(BEAT) ?? ''
  return { ...game, scoreToBeat: /^[1-9]\d{0,6}$/.test(beat) ? Number(beat) : undefined }
}

/** Reads what a player typed or pasted: a deck ID, a link, or a whole message with a link in it. */
export function readPasted(text: string): Invitation | undefined {
  const link = /(\/d\/[^\s/?#]+)\/?(\?[^\s#]*)?/.exec(text)
  if (!link) return parseDeckId(text)
  const invitation = readLink(link[1]!, link[2] ?? '')
  return invitation === 'broken' ? undefined : invitation
}
