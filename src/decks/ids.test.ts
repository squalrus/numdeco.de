import { expect, test } from 'vitest'
import { MAX_NUMBER, RULESETS, type RulesetId } from '../numbers/numberToWords'
import { generateDeck, MAX_PICKED, MAX_SEED, type Challenge, type Deck } from './deck'
import { challengeId, deckId, parseChallengeId, parseDeckId } from './ids'

const rulesetIds = Object.keys(RULESETS) as RulesetId[]
const CHALLENGE: Challenge = { value: 654_321, rulesetId: 'german' }
const GENERATED = generateDeck(
  { rulesetId: 'german', minDigits: 4, maxDigits: 9, growEvery: 0 },
  20_261_228,
)
const PICKED: Deck = {
  kind: 'picked',
  challenges: [
    { value: 21, rulesetId: 'german' },
    { value: 654_321, rulesetId: 'englishStandard' },
  ],
}

// If this fails, links people have already shared will break.
test('IDs never change', () => {
  expect(challengeId(CHALLENGE)).toBe('c9mzmfd1wc83')
  expect(deckId(GENERATED)).toBe('gwy8xssng13e92')
  expect(deckId(PICKED)).toBe('pe47bbvymved6bkqkhszh8')
})

test('challenges survive a round trip', () => {
  for (const rulesetId of rulesetIds) {
    for (const value of [0, 1, 21, 999_999, 1_000_000, 2 ** 32, MAX_NUMBER]) {
      const challenge = { value, rulesetId }
      expect(parseChallengeId(challengeId(challenge))).toEqual(challenge)
    }
  }
})

test('decks survive a round trip', () => {
  const decks: Deck[] = [GENERATED, PICKED]
  for (const rulesetId of rulesetIds) {
    decks.push(
      generateDeck({ rulesetId, minDigits: 1, maxDigits: 12, growEvery: 31 }, MAX_SEED),
      generateDeck({ rulesetId, minDigits: 1, maxDigits: 1, growEvery: 0 }, 0),
      {
        kind: 'picked',
        challenges: Array.from({ length: MAX_PICKED }, (_, i) => ({ value: i * 7_919, rulesetId })),
      },
    )
  }
  for (const deck of decks) expect(parseDeckId(deckId(deck))).toEqual(deck)
})

test('accepts capitals, outer spaces and look-alike letters', () => {
  expect(parseChallengeId(' C9MZMFDLWC83 ')).toEqual(CHALLENGE)
})

test('rejects almost every single-character typo', () => {
  const id = deckId(GENERATED)
  let tried = 0
  let accepted = 0
  for (let i = 1; i < id.length; i++) {
    for (const char of '0123456789abcdefghjkmnpqrstvwxyz') {
      if (char === id[i]) continue
      tried++
      if (parseDeckId(id.slice(0, i) + char + id.slice(i + 1))) accepted++
    }
  }
  // A 10-bit checksum misses about 1 in 1,000.
  expect(tried).toBe(403)
  expect(accepted).toBeLessThanOrEqual(2)
})

test.each(['', 'g', 'c', 'p', 'hello', 'c9mz mfd1wc83', 'g'.repeat(5_000), 'p0', 'c0000000000'])(
  'rejects %j',
  (id) => {
    expect(parseChallengeId(id)).toBeUndefined()
    expect(parseDeckId(id)).toBeUndefined()
  },
)

test('keeps challenge and deck IDs apart', () => {
  expect(parseDeckId(challengeId(CHALLENGE))).toBeUndefined()
  expect(parseChallengeId(deckId(GENERATED))).toBeUndefined()
})

test('refuses to make IDs for invalid input', () => {
  expect(() => challengeId({ ...CHALLENGE, value: MAX_NUMBER + 1 })).toThrow(RangeError)
  expect(() => deckId({ kind: 'picked', challenges: [] })).toThrow(RangeError)
  expect(() =>
    deckId({ kind: 'picked', challenges: Array(MAX_PICKED + 1).fill(CHALLENGE) }),
  ).toThrow(RangeError)
})
