// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { formatDay, shortDay } from '../daily/daily'
import { generateDeck } from '../decks/deck'
import { MODES } from '../game/modes'
import { SLIDES } from '../intro/slides'
import { prefersGerman } from '../settings/RulesetPicker'
import { deckLink } from '../share/links'
import { decimal, TEXTS } from './text'

beforeEach(() => localStorage.setItem('introSeen', '1'))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const browserPrefers = (...languages: string[]) =>
  vi.stubGlobal('navigator', Object.create(navigator, { languages: { value: languages } }))
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))

test.each([
  [['de'], true],
  [['de-AT', 'en'], true],
  [['fr', 'DE', 'en'], true],
  [['en-US', 'de'], false],
  [['fr'], false],
  [[], false],
])('a browser asking for %j prefers German: %s', (languages, expected) => {
  expect(prefersGerman(languages)).toBe(expected)
})

test('a first visit follows the browser, until the player chooses', () => {
  browserPrefers('de-DE', 'en')
  render(<App />)
  screen.getByRole('button', { name: 'Training' })
  expect(document.documentElement.lang).toBe('de')
  click(/^Sprache der Zahlen/)
  click(/^English \(German rules\)/)
  screen.getByRole('button', { name: 'Practice' })
  expect(document.documentElement.lang).toBe('en')
  cleanup()
  render(<App />)
  screen.getByRole('button', { name: 'Practice' })
})

test("a friend's German deck keeps English buttons, unless the player chooses German", () => {
  const deck = generateDeck({ ...MODES.practice.settings, rulesetId: 'german' }, 5)
  window.history.replaceState(null, '', deckLink('', deck, 'practice', 5))
  render(<App />)
  screen.getByText('You’ve been challenged')
  click(/^Number language: Deutsch/)
  click(/^Deutsch/)
  // The deck is German already, so it stays open.
  screen.getByText('Du wurdest herausgefordert')
})

test('How it works is hidden in German, and still new after switching to English', () => {
  localStorage.clear()
  localStorage.setItem('ruleset', 'german')
  render(<App />)
  expect(screen.queryByRole('region')).toBeNull()
  expect(screen.queryByRole('button', { name: 'So geht’s' })).toBeNull()
  click(/^Sprache der Zahlen/)
  click(/^English \(German rules\)/)
  screen.getByRole('region', { name: 'How it works' })

  cleanup()
  localStorage.setItem('ruleset', 'german')
  const deck = generateDeck({ ...MODES.practice.settings, rulesetId: 'german' }, 5)
  window.history.replaceState(null, '', deckLink('', deck, 'practice', 5))
  render(<App />)
  screen.getByText('Du wurdest herausgefordert')
  expect(screen.queryByRole('button', { name: /So geht’s/ })).toBeNull()
})

test('dates and decimals follow the language', () => {
  expect(shortDay(TEXTS.de, '2026-12-28', true)).toBe('Mo 28. Dez')
  expect(formatDay(TEXTS.de, '2026-12-28', '2027-01-01')).toBe('28. Dezember 2026')
  expect(decimal(TEXTS.de, 1234.56)).toBe('1234,6')
  expect(decimal(TEXTS.en, 1234.56)).toBe('1234.6')
})

test('every language has a text for every slide and weekday', () => {
  for (const text of Object.values(TEXTS)) {
    expect(text.intro.slides).toHaveLength(SLIDES.length)
    expect(text.calendar.weekdays).toHaveLength(7)
  }
})
