import { expect, test } from 'vitest'
import { generateDeck } from '../decks/deck'
import { deckId, formatDeckId } from '../decks/ids'
import { MODES } from '../game/modes'
import { deckLink, readLink, readPasted } from './links'
import { TEXTS } from '../text/text'
import { shareText } from './shareText'

const SITE = 'https://example.com'
const DECK = generateDeck({ ...MODES.timeAttack.settings, rulesetId: 'german' }, 5)
const ID = deckId(DECK, 'timeAttack')
const GAME = { deck: DECK, modeId: 'timeAttack' }
const read = (link: string) => {
  const { pathname, search } = new URL(link)
  return readLink(pathname, search)
}

test('a deck link is short and brings back the deck, mode and score', () => {
  const link = deckLink(SITE, DECK, 'timeAttack', 950)
  expect(link).toBe(`${SITE}/de/d/${ID}?beat=950`)
  expect(read(link)).toEqual({ ...GAME, scoreToBeat: 950 })
  expect(deckLink(SITE, DECK, 'timeAttack', 0)).toBe(`${SITE}/de/d/${ID}`)
  const english = generateDeck({ ...MODES.practice.settings, rulesetId: 'englishStandard' }, 5)
  expect(deckLink(SITE, english, 'practice', 0)).toBe(`${SITE}/d/${deckId(english, 'practice')}`)
})

test('allows a slash at the end and unrelated parameters', () => {
  expect(readLink(`/d/${ID}/`, '?utm_source=chat')).toMatchObject(GAME)
})

test.each(['/', '/about', '/d', '/deck/abc'])('%j is not a shared link', (path) => {
  expect(readLink(path, '?beat=5')).toBeUndefined()
})

test.each(['/d/', '/d/nope', `/d/${ID}x`, `/d/${ID}/more`, '/d/%'])('%s is broken', (path) => {
  expect(readLink(path, '')).toBe('broken')
})

test.each(['-5', '0', '1e9', '99999999', 'abc', '<b>'])('ignores a score of %s', (beat) => {
  const link = readLink(`/d/${ID}`, `?beat=${encodeURIComponent(beat)}`)
  expect(link).toEqual({ ...GAME, scoreToBeat: undefined })
})

test('a message leaves the pattern to its picture, unless the game is too long for that', () => {
  const text = (count: number, hasPicture: boolean) =>
    shareText(TEXTS.en, DECK, 'timeAttack', 950, { marks: Array.from({ length: count }, () => 'fast' as const) }, hasPicture)
  expect(text(40, false)).toContain('🟩')
  expect(text(40, true)).not.toContain('🟩')
  expect(text(41, true)).toContain('🟩')
})

test('reads a pasted ID, link or whole message', () => {
  const link = deckLink(SITE, DECK, 'timeAttack', 950)
  const message = `${shareText(TEXTS.en, DECK, 'timeAttack', 950)}\n${link}`
  expect(readPasted(formatDeckId(ID))).toEqual(GAME)
  expect(readPasted(link)).toEqual({ ...GAME, scoreToBeat: 950 })
  expect(readPasted(message)).toEqual({ ...GAME, scoreToBeat: 950 })
  // A text field drops line breaks.
  expect(readPasted(message.replaceAll('\n', ''))).toEqual({ ...GAME, scoreToBeat: 950 })
  expect(readPasted(`${SITE}/d/nope`)).toBeUndefined()
  expect(readPasted(SITE)).toBeUndefined()
})
