import { expect, test } from 'vitest'
import { MODE_IDS, MODES, type ModeId } from '../game/modes'
import { MAX_NUMBER, RULESETS, type RulesetId } from '../numbers/numberToWords'
import { generateDeck, MAX_PICKED, MAX_SEED, type Challenge, type Deck } from './deck'
import { deckId, formatDeckId, parseDeckId } from './ids'

const rulesetIds = Object.keys(RULESETS) as RulesetId[]
const deckOf = (modeId: ModeId, rulesetId: RulesetId, seed: number) =>
  generateDeck({ ...MODES[modeId].settings, rulesetId }, seed)
const CHALLENGE: Challenge = { value: 654_321, rulesetId: 'german' }
const GENERATED = deckOf('practice', 'german', 20_261_228)
const ID = deckId(GENERATED, 'practice')
const PICKED: Deck = {
  kind: 'picked',
  challenges: [
    { value: 21, rulesetId: 'german' },
    { value: 654_321, rulesetId: 'englishStandard' },
  ],
}

// If this fails, links people have already shared will break.
test('IDs never change', () => {
  expect(deckId(PICKED, 'timeAttack')).toMatchInlineSnapshot(`"pn5w6gz88cjy44"`)
  // Decks usually have one ruleset, which is stored only once.
  const typical = [345, 70_804, 654_321, 7_440_390].map((value): Challenge => ({ value, rulesetId: 'german' }))
  expect(deckId({ kind: 'picked', challenges: typical }, 'practice')).toMatchInlineSnapshot(`"pn0kq3c6e41byewbfj0r45bc"`)
  const ids = MODE_IDS.flatMap((modeId) =>
    rulesetIds.map((rulesetId) => {
      const { minDigits, maxDigits, growEvery } = MODES[modeId].settings
      const id = deckId(deckOf(modeId, rulesetId, 20_261_228), modeId)
      return `${id} ${modeId} ${rulesetId} ${minDigits}-${maxDigits}-${growEvery}`
    }),
  )
  expect(ids).toMatchInlineSnapshot(`
    [
      "yk7x2hmy practice englishStandard 3-7-2",
      "wrb1w7v9 practice englishGermanRules 3-7-2",
      "vgcdk2yv practice german 3-7-2",
      "4p0kz3ep timeAttack englishStandard 3-7-3",
      "n98ha5xd timeAttack englishGermanRules 3-7-3",
      "h1qp7aj6 timeAttack german 3-7-3",
      "4070wc0w endless englishStandard 4-12-3",
      "b8pgbg7c endless englishGermanRules 4-12-3",
      "4cqdtf61 endless german 4-12-3",
    ]
  `)
})

test('decks survive a round trip with their mode, and generated ones have 8 characters', () => {
  for (const modeId of MODE_IDS) {
    for (const rulesetId of rulesetIds) {
      for (const seed of [0, 1, 20_261_228, MAX_SEED]) {
        const deck = deckOf(modeId, rulesetId, seed)
        const id = deckId(deck, modeId)
        expect(id).toHaveLength(8)
        expect(parseDeckId(id)).toEqual({ deck, modeId })
      }
      const challenges = Array.from({ length: MAX_PICKED }, (_, i) => ({ value: i * 7_919, rulesetId }))
      for (const deck of [PICKED, { kind: 'picked', challenges }] satisfies Deck[]) {
        expect(parseDeckId(deckId(deck, modeId))).toEqual({ deck, modeId })
      }
    }
  }
})

test('hand-picked numbers of every size survive a round trip', () => {
  const edges = Array.from({ length: 12 }, (_, i) => [10 ** i, 10 ** (i + 1) - 1]).flat()
  for (const value of [...edges, 0, 21, 999_999, 1_000_000, 2 ** 32, MAX_NUMBER]) {
    const deck: Deck = { kind: 'picked', challenges: [{ value, rulesetId: 'german' }] }
    expect(parseDeckId(deckId(deck, 'practice'))).toEqual({ deck, modeId: 'practice' })
  }
})

test('a hand-picked ID stays short, even when full of the longest numbers', () => {
  const lengthOf = (values: number[]) =>
    deckId({ kind: 'picked', challenges: values.map((value) => ({ value, rulesetId: 'german' })) }, 'practice').length
  expect(lengthOf([701, 838, 62_907, 57_817, 2_903, 70_804, 60_010, 3_730, 7_440_390, 700_080])).toBeLessThan(50)
  expect(lengthOf(Array(MAX_PICKED).fill(MAX_NUMBER))).toBeLessThan(1_000)
})

test('IDs of single challenges no longer work', () => {
  expect(parseDeckId('c9mzmfd1wc83')).toBeUndefined()
})

test('accepts capitals, spaces, hyphens and look-alike letters', () => {
  const sloppy = ` ${formatDeckId(ID).toUpperCase().replaceAll('0', 'O').replaceAll('1', 'l')} `
  expect(sloppy).toContain('-')
  expect(parseDeckId(sloppy)?.deck).toEqual(GENERATED)
})

test('only generated decks get a hyphen', () => {
  expect(formatDeckId(ID)).toBe(`${ID.slice(0, 4)}-${ID.slice(4)}`)
  const picked = deckId(PICKED, 'practice')
  expect(formatDeckId(picked)).toBe(picked)
})

test('rejects almost every single-character typo', () => {
  let tried = 0
  let accepted = 0
  for (let seed = 0; seed < 500; seed++) {
    const id = deckId(deckOf('practice', 'german', seed), 'practice')
    for (let i = 0; i < id.length; i++) {
      for (const char of '0123456789abcdefghjkmnpqrstvwxyz') {
        if (char === id[i]) continue
        tried++
        if (parseDeckId(id.slice(0, i) + char + id.slice(i + 1))) accepted++
      }
    }
  }
  // Fewer than 1 in 1,000 go unnoticed.
  expect(tried).toBe(124_000)
  expect(accepted).toBeLessThan(124)
})

test.each(['', 'g', 'c', 'p', 'hello', '00000000', 'g'.repeat(5_000), 'p0', 'c0000000000'])(
  'rejects %j',
  (id) => {
    expect(parseDeckId(id)).toBeUndefined()
  },
)

test('refuses to make IDs for invalid input', () => {
  const tooLarge = { ...CHALLENGE, value: MAX_NUMBER + 1 }
  expect(() => deckId({ kind: 'picked', challenges: [tooLarge] }, 'practice')).toThrow(RangeError)
  expect(() => deckId({ kind: 'picked', challenges: [] }, 'practice')).toThrow(RangeError)
  expect(() =>
    deckId({ kind: 'picked', challenges: Array(MAX_PICKED + 1).fill(CHALLENGE) }, 'practice'),
  ).toThrow(RangeError)
  // An ID has no room for settings other than the mode's own.
  expect(() => deckId(GENERATED, 'timeAttack')).toThrow(RangeError)
})
