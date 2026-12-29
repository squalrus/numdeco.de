import { MAX_NUMBER, type RulesetId } from '../numbers/numberToWords'

export interface Challenge {
  value: number
  rulesetId: RulesetId
}

export interface DeckSettings {
  rulesetId: RulesetId
  /** Fewest and most digits a number can have, from 1 to 12. */
  minDigits: number
  maxDigits: number
  /**
   * 0 picks a random length for every challenge. Otherwise numbers start at
   * minDigits and gain a digit after this many challenges, up to maxDigits.
   */
  growEvery: number
  /** How numbers are made from the seed: see challengeAt. 1 unless given. */
  version?: DeckVersion
}

/**
 * Version 1 grows in even steps. Version 2 mixes lengths around the current step, and adds more
 * zeros as the deck goes on.
 */
export type DeckVersion = 1 | 2

/** Built from a seed. It never runs out, so the game mode decides how many rounds to play. */
export interface GeneratedDeck extends DeckSettings {
  kind: 'generated'
  /** Raise this when challengeAt changes, and keep the old behaviour for older decks. */
  version: DeckVersion
  /** A whole number up to MAX_SEED. Daily decks use their date, such as 20261228. */
  seed: number
}

/** Chosen by a player, so it has no seed. */
export interface PickedDeck {
  kind: 'picked'
  challenges: readonly Challenge[]
}

export type Deck = GeneratedDeck | PickedDeck

export const MAX_DIGITS = String(MAX_NUMBER).length
export const MAX_GROW_EVERY = 31
export const MAX_PICKED = 100
/** Fits in the 25 bits a deck ID has for it. */
export const MAX_SEED = 2 ** 25 - 1
/** Seeds that are dates from 2000 to 2099. Only daily decks use them. */
const FIRST_DATE_SEED = 20_000_000
const DATE_SEEDS = 1_000_000

/** Creates a generated deck, with a random seed unless one is given. */
export function generateDeck(settings: DeckSettings, seed = randomSeed()): GeneratedDeck {
  const { rulesetId, minDigits, maxDigits, growEvery, version = 1 } = settings
  const deck: GeneratedDeck = {
    kind: 'generated',
    version,
    seed,
    rulesetId,
    minDigits,
    maxDigits,
    growEvery,
  }
  if (!isValidDeck(deck)) throw new RangeError(`Invalid deck: ${JSON.stringify(deck)}`)
  return deck
}

/** The challenge at a position, counted from 0, or undefined past the end of a picked deck. */
export function challengeAt(deck: Deck, index: number): Challenge | undefined {
  if (!Number.isSafeInteger(index) || index < 0) throw new RangeError(`Invalid position: ${index}`)
  if (deck.kind === 'picked') return deck.challenges[index]

  const { seed, minDigits, maxDigits, growEvery, rulesetId } = deck
  if (deck.version === 2) return { value: mixedValue(deck, index), rulesetId }
  const digits =
    growEvery === 0
      ? minDigits + Math.floor(random(seed, index, 0) * (maxDigits - minDigits + 1))
      : Math.min(maxDigits, minDigits + Math.floor(index / growEvery))
  const lowest = digits === 1 ? 0 : 10 ** (digits - 1)
  const value = lowest + Math.floor(random(seed, index, 1) * (10 ** digits - lowest))
  return { value, rulesetId }
}

const LEAST_ZEROS = 0.1
const MOST_ZEROS = 0.4

/**
 * A number from two digits shorter to one digit longer than the current step. Zeros make a
 * number harder, because its words skip them, so their share grows along with the length.
 */
function mixedValue({ seed, minDigits, maxDigits, growEvery }: GeneratedDeck, index: number): number {
  const step = Math.min(maxDigits, minDigits + Math.floor(index / Math.max(1, growEvery)))
  const mixed = step - 2 + Math.floor(random(seed, index, 0) * 4)
  const digits = Math.min(maxDigits, Math.max(minDigits, mixed))
  const progress = maxDigits === minDigits ? 0 : (step - minDigits) / (maxDigits - minDigits)
  const zeros = LEAST_ZEROS + (MOST_ZEROS - LEAST_ZEROS) * progress

  // The first digit is never a zero.
  let value = 1 + Math.floor(random(seed, index, 1) * 9)
  for (let i = 1; i < digits; i++) {
    const draw = random(seed, index, i + 1)
    const digit = draw < zeros ? 0 : Math.min(9, 1 + Math.floor(((draw - zeros) / (1 - zeros)) * 9))
    value = value * 10 + digit
  }
  return value
}

export function isValidChallenge({ value }: Challenge): boolean {
  return isWithin(value, 0, MAX_NUMBER)
}

export function isValidDeck(deck: Deck): boolean {
  if (deck.kind === 'picked') {
    return isWithin(deck.challenges.length, 1, MAX_PICKED) && deck.challenges.every(isValidChallenge)
  }
  return (
    isWithin(deck.seed, 0, MAX_SEED) &&
    isWithin(deck.minDigits, 1, MAX_DIGITS) &&
    isWithin(deck.maxDigits, deck.minDigits, MAX_DIGITS) &&
    isWithin(deck.growEvery, 0, MAX_GROW_EVERY)
  )
}

function isWithin(value: number, min: number, max: number): boolean {
  return Number.isInteger(value) && value >= min && value <= max
}

/** Skips the dates, so an ordinary deck is never mistaken for a daily one. */
function randomSeed(): number {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]! % (MAX_SEED + 1 - DATE_SEEDS)
  return seed < FIRST_DATE_SEED ? seed : seed + DATE_SEEDS
}

/** A repeatable number from 0 up to but not including 1, with 53 random bits. */
function random(seed: number, index: number, draw: number): number {
  const base = mix32(mix32(seed) + index)
  const high = mix32(base + draw * 2) >>> 5
  const low = mix32(base + draw * 2 + 1) >>> 6
  return (high * 2 ** 26 + low) / 2 ** 53
}

/** Scrambles a 32-bit number. Uses integer steps only, so every browser gives the same result. */
export function mix32(value: number): number {
  let x = (value + 0x9e3779b9) | 0
  x = Math.imul(x ^ (x >>> 16), 0x21f0aaad)
  x = Math.imul(x ^ (x >>> 15), 0x735a2d97)
  return (x ^ (x >>> 15)) >>> 0
}
