// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { dailyDeck } from '../daily/daily'
import { MODES } from '../game/modes'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { deckLink } from '../share/links'
import { challengeAt, generateDeck } from './deck'
import { deckId, formatDeckId } from './ids'

const DECK = generateDeck({ ...MODES.timeAttack.settings, rulesetId: 'german' }, 4815)
const ID = formatDeckId(deckId(DECK, 'timeAttack'))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 28, 12))
  localStorage.setItem('introSeen', '1')
  render(<App />)
  fireEvent.click(screen.getByRole('link', { name: 'Decks' }))
  fireEvent.click(screen.getByRole('link', { name: 'Play' }))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const enter = (text: string) =>
  fireEvent.change(screen.getByLabelText('Deck ID or link'), { target: { value: text } })
const play = () => fireEvent.click(screen.getByRole('button', { name: 'Play' }))
const isReady = () =>
  screen.getByRole('button', { name: 'Play' }).getAttribute('aria-disabled') === 'false'

test.each([
  ['an ID', ID],
  ['a link', deckLink('https://example.com', DECK, 'timeAttack', 5)],
])('%s brings its own mode, and a German deck moves to the German address', (_, text) => {
  enter(text)
  screen.getByText(/^Time Attack · 90 seconds/)
  play()
  fireEvent.click(screen.getByRole('button', { name: 'Spielen' }))
  screen.getByText(numberToWords(challengeAt(DECK, 0)!.value, RULESETS.german))
  expect(window.location.pathname).toMatch(/^\/de\/d\//)
  screen.getByRole('button', { name: `Deck-ID ${ID}. Kopieren` })
  screen.getByRole('timer')
  fireEvent.click(screen.getByRole('button', { name: 'Beenden' }))
  screen.getByRole('button', { name: 'Sprache der Zahlen: Deutsch' })
})

test('only complains once the ID is complete or submitted', () => {
  enter('abc')
  expect(screen.queryByText(/^No deck has this ID/)).toBeNull()
  expect(isReady()).toBe(false)
  play()
  screen.getByText(/^No deck has this ID/)
  enter('abcd')
  expect(screen.queryByText(/^No deck has this ID/)).toBeNull()
  enter('0000-0000')
  screen.getByText(/^No deck has this ID/)
  play()
  expect(window.location.pathname).toBe('/play-deck')
})

test('a future daily deck stays closed', () => {
  const daily = (day: string) => deckId(dailyDeck(day, 'german'), 'practice')
  enter(daily('2026-12-30'))
  screen.getByText('This daily deck opens on December 30')
  expect(isReady()).toBe(false)
  play()
  expect(window.location.pathname).toBe('/play-deck')

  enter(daily('2027-12-30'))
  screen.getByText('This daily deck opens on December 30, 2027')

  enter(daily('2026-12-28'))
  expect(isReady()).toBe(true)
})
