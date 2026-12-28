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
  localStorage.setItem('introSeen', '1')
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
const language = () =>
  screen.getByRole('button', { name: /^Number language/ }).getAttribute('aria-label')
/** The last copied text, which ends with the link. */
const copied = () => writeText.mock.calls.at(-1)![0]
const copiedLink = () => copied().split('\n').at(-1)!

test('a shared game can be played, compared and passed on', async () => {
  open(deckLink('https://example.com', DECK, 'practice', 1))
  screen.getByText('Score to beat')
  expect(language()).toContain('Deutsch')
  await click('Play')
  playAll(DECK)
  screen.getByText('You beat 1!')

  await click('Share this game')
  screen.getByText(/^Copied/, { selector: '[role=status]' })
  expect(copied()).toMatch(/^Num Decode · Practice\n\d+ points\n■■■■■ ■■■■■\nhttp/)
  localStorage.clear()
  open(copiedLink())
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
  expect(new URL(copiedLink()).search).toBe(new URL(link).search)
})

test('leaving a shared game clears the link and restores the saved language', async () => {
  open(deckLink('https://example.com', DECK, 'practice', 5))
  await click('Other games')
  screen.getByRole('button', { name: 'Time Attack' })
  expect(window.location.search).toBe('')
  expect(language()).toContain('English · German rules')
})

test('a broken link says so and still offers a game', async () => {
  open('https://example.com/?deck=nope')
  screen.getByText('That link doesn’t work')
  await click('Play a new game')
  screen.getByText('1 / 10')
  expect(window.location.search).toBe('')
})

test('shows the link when copying is refused', async () => {
  writeText.mockRejectedValue(new Error('denied'))
  open(deckLink('https://example.com', DECK, 'practice', 5))
  await click('Play')
  playAll(DECK)
  await click('Share this game')
  expect(screen.getByLabelText<HTMLInputElement>('Copy this link yourself:').value).toContain('?deck=g')
})

test('a deck played before shows its recorded score, and replays never change it', async () => {
  const link = deckLink('https://example.com', DECK, 'practice', 5)
  open(link)
  await click('Play')
  type(1)
  playAll(DECK)
  screen.getByText('1 retried')
  const score = screen.getByText(/^Score \d+$/).textContent!.replace('Score ', '')

  open(link)
  screen.getByText('You’ve played this deck')
  screen.getByText(score, { selector: '.visually-hidden' })
  await click('Play again for fun')
  playAll(DECK)
  screen.getByText('Replay finished')
  // Sharing passes on the score that counts.
  await click('Share this game')
  expect(new URL(copiedLink()).searchParams.get('beat')).toBe(score)
  expect(copied()).toContain('□■■■■ ■■■■■')

  // The same deck in the other mode has other rounds, so it's not played yet.
  open(deckLink('https://example.com', DECK, 'timeAttack', 5))
  screen.getByText('You’ve been challenged')
})

test('tapping the seed copies the deck link, without a score', async () => {
  open(deckLink('https://example.com', DECK, 'practice', 5))
  await click('Seed 5. Copy a link to this deck')
  screen.getByText('Link copied', { selector: '[role=status]' })
  expect(new URL(copiedLink()).searchParams.has('beat')).toBe(false)
  writeText.mockRejectedValue(new Error('denied'))
  await click('Seed 5. Copy a link to this deck')
  screen.getByLabelText('Copy this link yourself:')
})

test('hand-picked decks have no seed', () => {
  open(challengeLink('https://example.com', { value: 654_321, rulesetId: 'german' }))
  expect(screen.queryByText(/^Seed/)).toBeNull()
})
