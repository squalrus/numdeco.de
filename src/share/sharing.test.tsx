// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { challengeAt, generateDeck, type Deck } from '../decks/deck'
import { MODES } from '../game/modes'
import { challengeLink, deckLink } from './links'

const writeText = vi.fn<(text: string) => Promise<void>>()
const DECK = generateDeck({ ...MODES.practice.settings, rulesetId: 'german' }, 5)

beforeEach(() => {
  writeText.mockReset().mockResolvedValue()
  vi.stubGlobal('navigator', Object.create(navigator, { clipboard: { value: { writeText } } }))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const open = (link: string) => {
  cleanup()
  window.history.replaceState(null, '', new URL(link).search)
  render(<App />)
}
const click = (name: string) => act(async () => void fireEvent.click(screen.getByRole('button', { name })))
const type = (value: number) => {
  for (const key of [...String(value), 'Enter']) fireEvent.keyDown(document.body, { key })
}
const playAll = (deck: Deck) => {
  for (let i = 0; i < 10; i++) type(challengeAt(deck, i)!.value)
}
const language = () => screen.getByRole<HTMLSelectElement>('combobox').value

test('a shared game can be played, compared and passed on', async () => {
  open(deckLink('https://example.com', DECK, 'practice', 1))
  screen.getByText('Score to beat')
  expect(language()).toBe('german')
  await click('Play')
  playAll(DECK)
  screen.getByText('You beat 1!')

  await click('Share this game')
  screen.getByText(/Link copied/)
  open(writeText.mock.calls[0]![0])
  await click('Play')
  playAll(DECK)
  screen.getByText(/You beat|You tied with|still to beat/)
})

test('a single shared number can be played and shared on', async () => {
  const link = challengeLink('https://example.com', { value: 654_321, rulesetId: 'german' })
  open(link)
  await click('Play')
  screen.getByText('sechshundertvierundfünfzigtausenddreihunderteinundzwanzig')
  type(654_321)
  await click('Share 654321')
  expect(new URL(writeText.mock.calls[0]![0]).search).toBe(new URL(link).search)
})

test('leaving a shared game clears the link and restores the saved language', async () => {
  open(deckLink('https://example.com', DECK, 'practice', 5))
  await click('Other games')
  screen.getByRole('button', { name: 'Time Attack' })
  expect(window.location.search).toBe('')
  expect(language()).toBe('englishGermanRules')
})

test('a broken link says so and still offers a game', async () => {
  open('https://example.com/?deck=nope')
  screen.getByRole('alert')
  await click('Practice')
  screen.getByText('1 / 10')
  expect(window.location.search).toBe('')
})

test('shows the link when copying is refused', async () => {
  writeText.mockRejectedValue(new Error('denied'))
  open(deckLink('https://example.com', DECK, 'practice', 5))
  await click('Play')
  playAll(DECK)
  await click('Share this game')
  expect(screen.getByLabelText<HTMLInputElement>('Link to copy').value).toContain('?deck=g')
})
