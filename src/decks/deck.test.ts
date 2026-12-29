import { expect, test, vi } from 'vitest'
import { challengeAt, generateDeck, MAX_SEED, type Deck, type DeckSettings } from './deck'

const SETTINGS: DeckSettings = { rulesetId: 'german', minDigits: 4, maxDigits: 9, growEvery: 0 }
const values = (deck: Deck, count: number) =>
  Array.from({ length: count }, (_, i) => challengeAt(deck, i)!.value)
const lengths = (deck: Deck, count: number) => values(deck, count).map((v) => String(v).length)

// If this fails, every deck already shared has changed. Add a new deck version instead.
test('version 1 decks never change', () => {
  expect(values(generateDeck(SETTINGS, 20_261_228), 6)).toEqual([
    7_777, 89_925, 645_624_367, 50_235_973, 265_809, 7_356_449,
  ])
})

// The same goes for these.
test('version 2 decks never change', () => {
  const deck = generateDeck({ ...SETTINGS, growEvery: 1, version: 2 }, 20_261_228)
  expect(values(deck, 8)).toEqual([
    7_015, 8_385, 6_290_751, 57_707_552, 2_903_800, 708_030_030, 60_000_409, 3_720_055,
  ])
})

test('version 2 mixes lengths and adds zeros as it grows', () => {
  const settings = { ...SETTINGS, maxDigits: 12, growEvery: 3, version: 2 } as const
  const decks = Array.from({ length: 300 }, (_, seed) => generateDeck(settings, seed))
  const at = (index: number) => decks.map((deck) => String(challengeAt(deck, index)!.value))
  const lengthsAt = (index: number) => [...new Set(at(index).map((v) => v.length))].sort((a, b) => a - b)
  expect(lengthsAt(0)).toEqual([4, 5])
  expect(lengthsAt(9)).toEqual([5, 6, 7, 8])
  expect(lengthsAt(60)).toEqual([10, 11, 12])

  const zeros = (index: number) => {
    const digits = at(index).map((v) => v.slice(1)).join('')
    return digits.replace(/[^0]/g, '').length / digits.length
  }
  expect(zeros(0)).toBeCloseTo(0.1, 1)
  expect(zeros(60)).toBeCloseTo(0.4, 1)
})

test('gives the same challenges in any order', () => {
  const deck = generateDeck(SETTINGS, 1)
  const later = challengeAt(deck, 50)
  values(deck, 50)
  expect(challengeAt(deck, 50)).toEqual(later)
})

test('neighbouring seeds share no early numbers', () => {
  const all = [0, 1, 2, 3].flatMap((seed) =>
    values(generateDeck({ ...SETTINGS, minDigits: 9 }, seed), 50),
  )
  expect(new Set(all).size).toBe(200)
})

test('random lengths use the whole range evenly', () => {
  const counts = new Map<number, number>()
  for (const n of lengths(generateDeck(SETTINGS, 7), 6_000)) counts.set(n, (counts.get(n) ?? 0) + 1)
  expect([...counts.keys()].sort()).toEqual([4, 5, 6, 7, 8, 9])
  for (const count of counts.values()) {
    expect(count).toBeGreaterThan(850)
    expect(count).toBeLessThan(1_150)
  }
})

test('growing decks gain a digit in steps, then stay at the maximum', () => {
  const deck = generateDeck({ ...SETTINGS, maxDigits: 6, growEvery: 2 }, 7)
  expect(lengths(deck, 8)).toEqual([4, 4, 5, 5, 6, 6, 6, 6])
})

test('covers every one-digit number and reaches 12 digits', () => {
  const small = generateDeck({ ...SETTINGS, minDigits: 1, maxDigits: 1 }, 3)
  expect(new Set(values(small, 300)).size).toBe(10)
  const large = generateDeck({ ...SETTINGS, minDigits: 12, maxDigits: 12 }, 3)
  expect(new Set(lengths(large, 300))).toEqual(new Set([12]))
})

test('a new deck gets its own seed', () => {
  expect(generateDeck(SETTINGS).seed).not.toBe(generateDeck(SETTINGS).seed)
})

test('random seeds skip the dates that daily decks use', () => {
  const seedFrom = (random: number) => {
    const spy = vi.spyOn(crypto, 'getRandomValues').mockImplementation((array) => {
      ;(array as Uint32Array)[0] = random
      return array
    })
    const { seed } = generateDeck(SETTINGS)
    spy.mockRestore()
    return seed
  }
  expect(seedFrom(19_999_999)).toBe(19_999_999)
  expect(seedFrom(20_000_000)).toBe(21_000_000)
  expect(seedFrom(MAX_SEED - 1_000_000)).toBe(MAX_SEED)
  expect(seedFrom(MAX_SEED + 1 - 1_000_000)).toBe(0)
})

test('a picked deck ends after its last challenge', () => {
  const challenge = { value: 21, rulesetId: 'german' } as const
  const deck: Deck = { kind: 'picked', challenges: [challenge] }
  expect(challengeAt(deck, 0)).toEqual(challenge)
  expect(challengeAt(deck, 1)).toBeUndefined()
})

test.each([
  { minDigits: 0 },
  { maxDigits: 13 },
  { minDigits: 6, maxDigits: 5 },
  { growEvery: 32 },
  { growEvery: 1.5 },
])('rejects settings %o', (change) => {
  expect(() => generateDeck({ ...SETTINGS, ...change }, 1)).toThrow(RangeError)
})

test('rejects bad seeds and positions', () => {
  expect(() => generateDeck(SETTINGS, MAX_SEED + 1)).toThrow(RangeError)
  expect(() => challengeAt(generateDeck(SETTINGS, 1), -1)).toThrow(RangeError)
})
