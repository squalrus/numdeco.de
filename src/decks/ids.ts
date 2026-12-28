import type { RulesetId } from '../numbers/numberToWords'
import { isValidChallenge, isValidDeck, mix32, type Challenge, type Deck } from './deck'

/*
 * An ID holds everything needed to recreate a challenge or deck, so sharing needs no server.
 *
 * Format: one letter for the kind, then base-32 characters holding the packed fields and a
 * checksum that catches typos. The fields are scrambled so the answer isn't in plain sight.
 * That only stops accidental spoilers: anyone with this code can decode an ID.
 *
 * Shared links depend on this format. Never change what an existing kind letter, ruleset
 * code or field width means; add a new kind letter instead.
 */
const RULESET_CODES: Record<RulesetId, number> = {
  englishStandard: 0,
  englishGermanRules: 1,
  german: 2,
}

type Kind = 'c' | 'g' | 'p' // challenge, generated deck, picked deck
type Field = readonly [value: number, bits: number]

const BITS = { ruleset: 4, value: 40, version: 4, digits: 4, growEvery: 5, seed: 32, count: 7 }
const CHECKSUM_BITS = 10
/** No i, l, o or u, which are easy to misread. */
const ALPHABET = '0123456789abcdefghjkmnpqrstvwxyz'

export function challengeId(challenge: Challenge): string {
  if (!isValidChallenge(challenge)) throw new RangeError('Invalid challenge')
  return encode('c', challengeFields(challenge))
}

export function deckId(deck: Deck): string {
  if (!isValidDeck(deck)) throw new RangeError('Invalid deck')
  if (deck.kind === 'picked') {
    return encode('p', [
      ...deck.challenges.flatMap(challengeFields),
      [deck.challenges.length, BITS.count],
    ])
  }
  return encode('g', [
    [deck.seed, BITS.seed],
    [deck.growEvery, BITS.growEvery],
    [deck.maxDigits, BITS.digits],
    [deck.minDigits, BITS.digits],
    [RULESET_CODES[deck.rulesetId], BITS.ruleset],
    [deck.version, BITS.version],
  ])
}

/** Reads a challenge ID. Returns undefined if it is mistyped or not a challenge ID. */
export function parseChallengeId(id: string): Challenge | undefined {
  const text = normalize(id)
  const take = decode('c', text)
  const challenge = take && takeChallenge(take)
  return challenge && isValidChallenge(challenge) && challengeId(challenge) === text
    ? challenge
    : undefined
}

/** Reads a deck ID. Returns undefined if it is mistyped, not a deck ID, or from a newer version. */
export function parseDeckId(id: string): Deck | undefined {
  const text = normalize(id)
  const deck = text.startsWith('p') ? parsePicked(text) : parseGenerated(text)
  return deck && isValidDeck(deck) && deckId(deck) === text ? deck : undefined
}

function parseGenerated(text: string): Deck | undefined {
  const take = decode('g', text)
  if (!take || take(BITS.version) !== 1) return undefined
  const rulesetId = rulesetFrom(take(BITS.ruleset))
  const minDigits = take(BITS.digits)
  const maxDigits = take(BITS.digits)
  const growEvery = take(BITS.growEvery)
  const seed = take(BITS.seed)
  return (
    rulesetId && { kind: 'generated', version: 1, seed, rulesetId, minDigits, maxDigits, growEvery }
  )
}

function parsePicked(text: string): Deck | undefined {
  const take = decode('p', text)
  if (!take) return undefined
  const challenges: Challenge[] = []
  for (let left = take(BITS.count); left > 0; left--) {
    const challenge = takeChallenge(take)
    if (!challenge) return undefined
    // Fields come out last to first.
    challenges.unshift(challenge)
  }
  return { kind: 'picked', challenges }
}

function challengeFields({ value, rulesetId }: Challenge): Field[] {
  return [
    [value, BITS.value],
    [RULESET_CODES[rulesetId], BITS.ruleset],
  ]
}

function takeChallenge(take: (bits: number) => number): Challenge | undefined {
  const rulesetId = rulesetFrom(take(BITS.ruleset))
  const value = take(BITS.value)
  return rulesetId && { value, rulesetId }
}

function rulesetFrom(code: number): RulesetId | undefined {
  return (Object.keys(RULESET_CODES) as RulesetId[]).find((id) => RULESET_CODES[id] === code)
}

function encode(kind: Kind, fields: readonly Field[]): string {
  let payload = 0n
  let bits = CHECKSUM_BITS
  for (const [value, width] of fields) {
    payload = (payload << BigInt(width)) | BigInt(value)
    bits += width
  }
  const length = Math.ceil(bits / 5)
  const checksum = checksumOf(kind, payload)
  let packed = ((payload ^ maskFor(checksum, length)) << BigInt(CHECKSUM_BITS)) | BigInt(checksum)

  let text = ''
  for (let i = 0; i < length; i++) {
    text = ALPHABET[Number(packed & 31n)]! + text
    packed >>= 5n
  }
  return kind + text
}

/** Returns a function that takes fields off the end, or undefined if the ID is not intact. */
function decode(kind: Kind, text: string): ((bits: number) => number) | undefined {
  const body = text.slice(1)
  // Longer than any valid ID, so don't spend time on it.
  if (text[0] !== kind || body.length > 1000) return undefined

  let packed = 0n
  for (const char of body) {
    const digit = ALPHABET.indexOf(char)
    if (digit === -1) return undefined
    packed = (packed << 5n) | BigInt(digit)
  }
  const checksum = Number(BigInt.asUintN(CHECKSUM_BITS, packed))
  let payload = (packed >> BigInt(CHECKSUM_BITS)) ^ maskFor(checksum, body.length)
  if (checksumOf(kind, payload) !== checksum) return undefined

  return (bits) => {
    const value = Number(BigInt.asUintN(bits, payload))
    payload >>= BigInt(bits)
    return value
  }
}

function checksumOf(kind: Kind, payload: bigint): number {
  let hash = mix32(kind.charCodeAt(0))
  for (let rest = payload; rest > 0n; rest >>= 32n) {
    hash = mix32(hash ^ Number(BigInt.asUintN(32, rest)))
  }
  return hash >>> (32 - CHECKSUM_BITS)
}

/** Bits that scramble the payload, repeatable from the checksum alone. */
function maskFor(checksum: number, length: number): bigint {
  const bits = Math.max(0, length * 5 - CHECKSUM_BITS)
  let mask = 0n
  for (let i = 0; i * 32 < bits; i++) {
    mask = (mask << 32n) | BigInt(mix32(mix32(checksum) + i))
  }
  return BigInt.asUintN(bits, mask)
}

/** Forgives capitals, spaces around the ID, and letters that look like digits. */
function normalize(id: string): string {
  return id.trim().toLowerCase().replace(/[il]/g, '1').replace(/o/g, '0')
}
