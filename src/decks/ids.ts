import { MODES, type ModeId } from '../game/modes'
import type { RulesetId } from '../numbers/numberToWords'
import { generateDeck, isValidDeck, MAX_DIGITS, mix32, type Challenge, type Deck } from './deck'

/*
 * An ID holds everything needed to play the same game, including its mode and ruleset, so
 * sharing needs no server.
 *
 * Format: base-32 characters holding the packed fields and a checksum that catches typos. The
 * fields are scrambled so the answer isn't in plain sight. That only stops accidental spoilers:
 * anyone with this code can decode an ID.
 *
 * A generated deck's ID always has 8 characters. A hand-picked deck's is longer and starts with
 * "p". Each of its numbers takes only the bits its length needs, about 5 characters for 5 digits.
 * Its ruleset is stored once, unless the numbers have different ones. IDs starting with "c" were single challenges until 0.12.0, so don't use that letter again.
 *
 * Shared links depend on this format. Never change what an existing code or field width means;
 * add a new code instead.
 */
const RULESET_CODES: Record<RulesetId, number> = {
  englishStandard: 0,
  englishGermanRules: 1,
  german: 2,
}
const MODE_CODES: Record<ModeId, number> = { practice: 0, timeAttack: 1, endless: 2 }

/**
 * What a generated deck is for. Its position here is its code, so only add to the end, up to 32.
 * A code also stands for the mode's deck settings and for how numbers are made from a seed: once
 * links have been shared, keep the old ones for these codes and add new codes.
 */
const GENERATED: readonly (readonly [ModeId, RulesetId])[] = [
  ['practice', 'englishStandard'],
  ['practice', 'englishGermanRules'],
  ['practice', 'german'],
  ['timeAttack', 'englishStandard'],
  ['timeAttack', 'englishGermanRules'],
  ['timeAttack', 'german'],
  ['endless', 'englishStandard'],
  ['endless', 'englishGermanRules'],
  ['endless', 'german'],
]

type Kind = 'g' | 'p' // generated deck, picked deck
type Field = readonly [value: number, bits: number]

const BITS = { ruleset: 4, digits: 4, mixed: 1, mode: 4, count: 7, generated: 5, seed: 25 }
const CHECKSUM_BITS = 10
const GENERATED_LENGTH = 8
/** No i, l, o or u, which are easy to misread. */
export const ALPHABET = '0123456789abcdefghjkmnpqrstvwxyz'

/** A deck and the mode to play it in. */
export interface DeckInMode {
  deck: Deck
  modeId: ModeId
}

export function deckId(deck: Deck, modeId: ModeId): string {
  if (!isValidDeck(deck)) throw new RangeError('Invalid deck')
  if (deck.kind === 'picked') {
    const { rulesetId } = deck.challenges[0]!
    const isMixed = deck.challenges.some((challenge) => challenge.rulesetId !== rulesetId)
    return (
      'p' +
      encode('p', [
        ...deck.challenges.flatMap((challenge) => challengeFields(challenge, isMixed)),
        ...(isMixed ? [] : [rulesetField(rulesetId)]),
        [isMixed ? 1 : 0, BITS.mixed],
        [MODE_CODES[modeId], BITS.mode],
        [deck.challenges.length, BITS.count],
      ])
    )
  }
  const code = GENERATED.findIndex(([mode, ruleset]) => mode === modeId && ruleset === deck.rulesetId)
  const { minDigits, maxDigits, growEvery } = MODES[modeId].settings
  if (
    code === -1 ||
    deck.minDigits !== minDigits ||
    deck.maxDigits !== maxDigits ||
    deck.growEvery !== growEvery
  ) {
    throw new RangeError(`Not a ${modeId} deck`)
  }
  return encode('g', [
    [deck.seed, BITS.seed],
    [code, BITS.generated],
  ])
}

/** Splits a generated deck's ID in two, which is easier to read. Other IDs stay as they are. */
export function formatDeckId(id: string): string {
  return id.length === GENERATED_LENGTH ? `${id.slice(0, 4)}-${id.slice(4)}` : id
}

/** Reads a deck's ID. Returns undefined if it's mistyped or from a newer version. */
export function parseDeckId(id: string): DeckInMode | undefined {
  const text = normalize(id)
  if (text.length === GENERATED_LENGTH) return parseGenerated(text)
  return text.startsWith('p') ? parsePicked(text) : undefined
}

function parseGenerated(text: string): DeckInMode | undefined {
  const take = decode('g', text)
  const game = take && GENERATED[take(BITS.generated)]
  if (!game) return undefined
  const [modeId, rulesetId] = game
  const seed = take(BITS.seed)
  return { deck: generateDeck({ ...MODES[modeId].settings, rulesetId }, seed), modeId }
}

function parsePicked(text: string): DeckInMode | undefined {
  const take = decode('p', text.slice(1))
  if (!take) return undefined
  const count = take(BITS.count)
  const modeId = keyWith(MODE_CODES, take(BITS.mode))
  if (!modeId) return undefined
  const isMixed = take(BITS.mixed) === 1
  const shared = isMixed ? undefined : takeRuleset(take)
  const challenges: Challenge[] = []
  for (let left = count; left > 0; left--) {
    const rulesetId = isMixed ? takeRuleset(take) : shared
    const digits = take(BITS.digits) + 1
    if (!rulesetId || digits > MAX_DIGITS) return undefined
    // Fields come out last to first.
    challenges.unshift({ value: take(valueBits(digits)), rulesetId })
  }
  const deck: Deck = { kind: 'picked', challenges }
  return isValidDeck(deck) && deckId(deck, modeId) === text ? { deck, modeId } : undefined
}

function challengeFields({ value, rulesetId }: Challenge, isMixed: boolean): Field[] {
  const digits = String(value).length
  return [
    [value, valueBits(digits)],
    [digits - 1, BITS.digits],
    ...(isMixed ? [rulesetField(rulesetId)] : []),
  ]
}

/** Enough for any number with this many digits. */
function valueBits(digits: number): number {
  return (10 ** digits - 1).toString(2).length
}

function rulesetField(rulesetId: RulesetId): Field {
  return [RULESET_CODES[rulesetId], BITS.ruleset]
}

function takeRuleset(take: (bits: number) => number): RulesetId | undefined {
  return keyWith(RULESET_CODES, take(BITS.ruleset))
}

function keyWith<Key extends string>(codes: Record<Key, number>, code: number): Key | undefined {
  return (Object.keys(codes) as Key[]).find((key) => codes[key] === code)
}

function encode(kind: Kind, fields: readonly Field[]): string {
  let payload = 0n
  let bits = CHECKSUM_BITS
  for (const [value, width] of fields) {
    payload = (payload << BigInt(width)) | BigInt(value)
    bits += width
  }
  // With its "p", even the shortest hand-picked ID is then longer than a generated one, which tells them apart.
  const length = Math.max(GENERATED_LENGTH, Math.ceil(bits / 5))
  const checksum = checksumOf(kind, payload)
  let packed = ((payload ^ maskFor(checksum, length)) << BigInt(CHECKSUM_BITS)) | BigInt(checksum)

  let text = ''
  for (let i = 0; i < length; i++) {
    text = ALPHABET[Number(packed & 31n)]! + text
    packed >>= 5n
  }
  return text
}

/** Returns a function that takes fields off the end, or undefined if the ID is not intact. */
function decode(kind: Kind, body: string): ((bits: number) => number) | undefined {
  // Longer than any valid ID, so don't spend time on it.
  if (body.length > 1000) return undefined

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

/** Forgives capitals, spaces, hyphens, and letters that look like digits. */
export function normalize(id: string): string {
  return id.toLowerCase().replace(/[\s-]/g, '').replace(/[il]/g, '1').replace(/o/g, '0')
}
