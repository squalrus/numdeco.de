import type { Challenge, Deck } from '../decks/deck'
import { challengeId, deckId, parseChallengeId, parseDeckId } from '../decks/ids'
import { MODES, type ModeId } from '../game/modes'

/** A game someone was invited to by link. */
export interface Invitation {
  deck: Deck
  modeId: ModeId
  /** The sender's score. Anyone can edit a link, so treat it as friendly, not proven. */
  scoreToBeat?: number
}

// Shared links use these names and the mode IDs, so changing either breaks old links.
const DECK = 'deck'
const CHALLENGE = 'challenge'
const MODE = 'mode'
const BEAT = 'beat'

export function deckLink(site: string, deck: Deck, modeId: ModeId, score: number): string {
  const params = new URLSearchParams({ [DECK]: deckId(deck), [MODE]: modeId })
  if (score > 0) params.set(BEAT, String(score))
  return `${site}/?${params}`
}

export function challengeLink(site: string, challenge: Challenge): string {
  return `${site}/?${new URLSearchParams({ [CHALLENGE]: challengeId(challenge) })}`
}

/** Reads the page's query string. Returns undefined without a shared link, or 'broken' for a bad one. */
export function readLink(search: string): Invitation | 'broken' | undefined {
  const params = new URLSearchParams(search)

  const challengeText = params.get(CHALLENGE)
  if (challengeText !== null) {
    const challenge = parseChallengeId(challengeText)
    return challenge
      ? { deck: { kind: 'picked', challenges: [challenge] }, modeId: 'practice' }
      : 'broken'
  }

  const deckText = params.get(DECK)
  if (deckText === null) return undefined
  const deck = parseDeckId(deckText)
  const modeId = params.get(MODE) ?? 'practice'
  if (!deck || !Object.hasOwn(MODES, modeId)) return 'broken'

  const beat = params.get(BEAT) ?? ''
  return {
    deck,
    modeId: modeId as ModeId,
    scoreToBeat: /^[1-9]\d{0,6}$/.test(beat) ? Number(beat) : undefined,
  }
}
