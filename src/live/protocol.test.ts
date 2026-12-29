import { expect, test } from 'vitest'
import { generateDeck, MAX_PICKED } from '../decks/deck'
import { deckId } from '../decks/ids'
import { MODES } from '../game/modes'
import { MAX_NUMBER } from '../numbers/numberToWords'
import { MAX_MESSAGE_LENGTH, MAX_NAME_LENGTH, parseClientMessage, parseLobbyCode, parseName } from './protocol'

const parse = (message: unknown) => parseClientMessage(JSON.stringify(message))

test('reads lobby codes as people type them', () => {
  expect(parseLobbyCode(' K7-pq ')).toBe('k7pq')
  expect(parseLobbyCode('OIL2')).toBe('0112')
  expect(parseLobbyCode('abc')).toBeUndefined()
  expect(parseLobbyCode('abcde')).toBeUndefined()
  expect(parseLobbyCode('abcu')).toBeUndefined()
})

test('tidies names and refuses unusable ones', () => {
  expect(parseName('  Anna \n Lena ')).toBe('Anna Lena')
  expect(parseName('An\u202ena\u200b')).toBe('Anna')
  expect(parseName('😀'.repeat(MAX_NAME_LENGTH))).toBe('😀'.repeat(MAX_NAME_LENGTH))
  expect(parseName('a'.repeat(MAX_NAME_LENGTH + 1))).toBeUndefined()
  expect(parseName('\u200b ')).toBeUndefined()
  expect(parseName(7)).toBeUndefined()
})

test('reads valid messages and refuses everything else', () => {
  expect(parse({ type: 'join', name: ' Anna', role: 'player', extra: 1 })).toEqual({
    type: 'join',
    name: 'Anna',
    role: 'player',
    key: undefined,
  })
  expect(parse({ type: 'join', name: 'Anna', role: 'host' })).toBeUndefined()
  expect(parse({ type: 'join', name: 'Anna', role: 'player', key: 1 })).toBeUndefined()
  expect(parse({ type: 'deck', deckId: 'nonsense' })).toBeUndefined()
  const duel = { type: 'duel', target: 4, rulesetId: 'german' }
  expect(parse(duel)).toEqual(duel)
  expect(parse({ ...duel, target: 1 })).toBeUndefined()
  expect(parse({ ...duel, rulesetId: 'toString' })).toBeUndefined()
  const guess = { type: 'guess', number: 1, round: 0, digits: '21', ms: 900 }
  expect(parse(guess)).toEqual(guess)
  expect(parse({ ...guess, digits: 'x' })).toBeUndefined()
  expect(parse({ ...guess, ms: -1 })).toBeUndefined()
  expect(parse({ type: 'other' })).toBeUndefined()
  expect(parse(null)).toBeUndefined()
  expect(parseClientMessage('{')).toBeUndefined()
})

test('the largest deck fits in a message', () => {
  const challenges = Array.from({ length: MAX_PICKED }, (_, i) => ({
    value: MAX_NUMBER,
    rulesetId: i % 2 ? ('german' as const) : ('englishGermanRules' as const),
  }))
  const message = { type: 'deck', deckId: deckId({ kind: 'picked', challenges }, 'practice') }
  expect(JSON.stringify(message).length).toBeLessThan(MAX_MESSAGE_LENGTH)
  expect(parse(message)).toEqual(message)
  const deck = generateDeck({ ...MODES.endless.settings, rulesetId: 'german' })
  expect(parse({ type: 'deck', deckId: deckId(deck, 'endless') })).toBeDefined()
})
