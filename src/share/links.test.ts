import { expect, test } from 'vitest'
import { generateDeck, type Challenge } from '../decks/deck'
import { MODES } from '../game/modes'
import { challengeLink, deckLink, readLink } from './links'

const SITE = 'https://example.com'
const DECK = generateDeck({ ...MODES.timeAttack.settings, rulesetId: 'german' }, 5)
const CHALLENGE: Challenge = { value: 654_321, rulesetId: 'german' }
const search = (link: string) => new URL(link).search

// If this fails, links people have already shared will break.
test('old links keep working', () => {
  expect(readLink('?challenge=c9mzmfd1wc83')).toMatchObject({ deck: { challenges: [CHALLENGE] } })
  expect(readLink('?deck=gwy8xssng13e92&mode=practice&beat=1119')).toMatchObject({
    deck: { seed: 20_261_228 },
    modeId: 'practice',
    scoreToBeat: 1_119,
  })
  expect(readLink('?deck=gwy8xssng13e92&mode=timeAttack')).toMatchObject({ modeId: 'timeAttack' })
})

test('a deck link brings back the deck, mode and score', () => {
  expect(readLink(search(deckLink(SITE, DECK, 'timeAttack', 950)))).toEqual({
    deck: DECK,
    modeId: 'timeAttack',
    scoreToBeat: 950,
  })
  expect(deckLink(SITE, DECK, 'practice', 0)).not.toContain('beat')
})

test('a challenge link brings back one number and does not show it', () => {
  const link = challengeLink(SITE, CHALLENGE)
  expect(link).not.toContain('654321')
  expect(readLink(search(link))).toMatchObject({
    deck: { kind: 'picked', challenges: [CHALLENGE] },
    modeId: 'practice',
  })
})

test.each(['', '?', '?utm_source=chat'])('%j is not a shared link', (text) => {
  expect(readLink(text)).toBeUndefined()
})

test.each([
  '?deck=',
  '?deck=gwy8xssng13e93',
  '?deck=gwy8xssng13e92&mode=toString',
  '?challenge=nope',
  '?challenge=gwy8xssng13e92',
])('%s is broken', (text) => {
  expect(readLink(text)).toBe('broken')
})

test.each(['-5', '0', '1e9', '99999999', 'abc', '<b>'])('ignores a score of %s', (beat) => {
  const link = readLink(`?deck=gwy8xssng13e92&beat=${encodeURIComponent(beat)}`)
  expect(link).toMatchObject({ modeId: 'practice', scoreToBeat: undefined })
})
