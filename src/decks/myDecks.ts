import { readSetting, saveSetting } from '../settings/storage'
import type { Invitation } from '../share/links'
import { isValidDeck, type Challenge } from './deck'
import { deckId, parseDeckId, type DeckInMode } from './ids'

/** A deck the player built or saved. Its name stays in this browser: a deck ID has no room for one. */
export interface MyDeck extends DeckInMode {
  /** Stays the same when the deck changes, unlike its ID. */
  key: number
  name: string
  /** Whether the player built it, and so can change it. Otherwise it's any deck they saved. */
  built: boolean
}

const MY_DECKS_KEY = 'myDecks'
/** Raise this when the saved shape changes. */
const FORMAT = 1
export const MAX_NAME = 40

/** The last part is only there for a deck the player built. */
type Saved = [key: number, name: string, id: string, built?: 1]

/** Every deck the player built or saved, oldest first. */
export function myDecks(): MyDeck[] {
  return readSaved().flatMap((saved) => {
    if (!isSaved(saved)) return []
    const [key, name, id, built] = saved
    const game = parseDeckId(id)
    return game ? [{ ...game, key, name, built: built === 1 }] : []
  })
}

/** Adds a deck, or replaces the one with the same key. A deck with no numbers left is deleted. */
export function saveMyDeck(changed: MyDeck): void {
  const decks = myDecks()
  const index = decks.findIndex(({ key }) => key === changed.key)
  decks.splice(index === -1 ? decks.length : index, 1, changed)
  const saved = decks
    .filter(({ deck }) => isValidDeck(deck))
    .map(({ key, name, deck, modeId, built }): Saved => {
      const id = deckId(deck, modeId)
      return built ? [key, name, id, 1] : [key, name, id]
    })
  saveSetting(MY_DECKS_KEY, JSON.stringify({ format: FORMAT, decks: saved }))
}

export function deleteMyDeck(mine: MyDeck): void {
  saveMyDeck({ ...mine, deck: { kind: 'picked', challenges: [] } })
}

/**
 * The player's own deck behind a deck's address: the one with this key, or else one they built.
 * One they only saved, or with a score to beat, came from a friend, so it's theirs to play first.
 */
export function findMyDeck({ deck, modeId, scoreToBeat }: Invitation, key?: number): MyDeck | undefined {
  const id = deckId(deck, modeId)
  const same = myDecks().filter((mine) => deckId(mine.deck, mine.modeId) === id)
  return same.find((mine) => mine.key === key) ?? (scoreToBeat === undefined ? same.find(({ built }) => built) : undefined)
}

/** Whether the player built the deck with this ID in this browser. */
export const hasBuilt = (id: string): boolean =>
  myDecks().some(({ deck, modeId, built }) => built && deckId(deck, modeId) === id)

/** The numbers of a deck the player built. Empty for one they only saved. */
export function builtChallenges({ deck, built }: MyDeck): readonly Challenge[] {
  return built && deck.kind === 'picked' ? deck.challenges : []
}

/** A key no deck in the list has. */
export function newKey(decks: readonly MyDeck[]): number {
  return Math.max(0, ...decks.map(({ key }) => key)) + 1
}

export function isSameChallenge(a: Challenge, b: Challenge): boolean {
  return a.value === b.value && a.rulesetId === b.rulesetId
}

function readSaved(): unknown[] {
  try {
    const saved: unknown = JSON.parse(readSetting(MY_DECKS_KEY) ?? 'null')
    if (typeof saved !== 'object' || saved === null) return []
    const { format, decks } = saved as { format?: unknown; decks?: unknown }
    return format === FORMAT && Array.isArray(decks) ? decks : []
  } catch {
    return []
  }
}

function isSaved(value: unknown): value is Saved {
  return (
    Array.isArray(value) &&
    (value.length === 3 || (value.length === 4 && value[3] === 1)) &&
    Number.isSafeInteger(value[0]) &&
    typeof value[1] === 'string' &&
    typeof value[2] === 'string'
  )
}
