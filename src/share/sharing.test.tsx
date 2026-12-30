// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { challengeAt, generateDeck, type Deck } from '../decks/deck'
import { MODES } from '../game/modes'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { deckId, formatDeckId } from '../decks/ids'
import { deckLink } from './links'
import { scorePicture } from './scorePicture'

// There's no canvas to draw on in tests.
vi.mock('./scorePicture', () => ({ scorePicture: vi.fn(async () => undefined) }))

const writeText = vi.fn<(text: string) => Promise<void>>()
const DECK = generateDeck({ ...MODES.practice.settings, rulesetId: 'englishStandard' }, 5)
const PICKED: Deck = { kind: 'picked', challenges: [{ value: 654_321, rulesetId: 'englishStandard' }] }
const TIMED = generateDeck({ ...MODES.timeAttack.settings, rulesetId: 'englishStandard' }, 5)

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
  window.history.replaceState(null, '', link.replace(/^https?:\/\/[^/]+/, ''))
  render(<App />)
}
const click = (name: string) => act(async () => void fireEvent.click(screen.getByRole('button', { name })))
const type = (value: number) => {
  for (const key of [...String(value), 'Enter']) fireEvent.keyDown(document.body, { key })
}
const playAll = (deck: Deck) => {
  for (let i = 0; i < 10; i++) type(challengeAt(deck, i)!.value)
}
/** A replay is shuffled, so this reads each number from the screen. */
const playReplay = (deck: Deck) => {
  for (let i = 0; i < 10; i++) {
    const words = document.querySelector('.prompt')!.textContent
    const challenges = Array.from({ length: 10 }, (_, j) => challengeAt(deck, j)!)
    type(challenges.find(({ value, rulesetId }) => numberToWords(value, RULESETS[rulesetId]) === words)!.value)
  }
}
const language = () =>
  screen.getByRole('button', { name: /^Number language/ }).getAttribute('aria-label')
/** The last copied text, which ends with the link. */
const copied = () => writeText.mock.calls.at(-1)![0]
const copiedLink = () => copied().split('\n').at(-1)!

test('a shared game can be played, compared and passed on', async () => {
  open(deckLink('https://example.com', DECK, 'practice', 1))
  screen.getByText('Score to beat')
  expect(language()).toContain('English (Standard)')
  await click('Play')
  playAll(DECK)
  screen.getByText('You beat 1!')

  await click('Share this game')
  screen.getByText(/^Copied/, { selector: '[role=status]' })
  expect(copied()).toMatch(/^Num Decode · Practice\n\d+ points · Grade S\+\n🟩🟩🟩🟩🟩 🟩🟩🟩🟩🟩\nCan you beat me on the same numbers\?\nhttp/)
  // The link challenges the next player with the score from the message.
  const [score] = /\d+(?= points)/.exec(copied())!
  expect(new URL(copiedLink()).searchParams.get('beat')).toBe(score)
  localStorage.clear()
  open(copiedLink())
  screen.getByText('Score to beat')
})

test.each([true, false])('on a phone, sharing attaches a picture where apps take one: %s', async (takesFiles) => {
  const share = vi.fn(async (_: ShareData) => {})
  const file = new File(['x'], 'numdecode.png', { type: 'image/png' })
  vi.mocked(scorePicture).mockResolvedValueOnce(file)
  vi.stubGlobal('navigator', Object.create(navigator, { share: { value: share }, canShare: { value: () => takesFiles } }))
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
  open(deckLink('https://example.com', DECK, 'practice', 0))
  await click('Play')
  playAll(DECK)
  await click('Share this game')
  const [data] = share.mock.calls[0]!
  expect(data.files).toEqual(takesFiles ? [file] : undefined)
  // The picture shows the pattern, so the text only does without one.
  expect(data.text!.includes('🟩')).toBe(!takesFiles)
  expect(data.text).toMatch(/^Num Decode · Practice\n\d+ points/)
  // The link is in the text, because many apps leave out a separate one.
  expect(data.text).toContain(`/d/${deckId(DECK, 'practice')}?beat=`)
})

test('a hand-picked deck can be played and shared on', async () => {
  open(deckLink('https://example.com', PICKED, 'practice', 0))
  await click('Play')
  screen.getByText(numberToWords(654_321, RULESETS.englishStandard))
  type(654_321)
  await click('Share this game')
  expect(new URL(copiedLink()).pathname).toBe(`/d/${deckId(PICKED, 'practice')}`)
})

test('leaving a shared game clears the link and restores the saved ruleset', async () => {
  open(deckLink('https://example.com', DECK, 'practice', 5))
  await click('Back to home')
  screen.getByRole('button', { name: 'Time Attack' })
  expect(window.location.pathname + window.location.search).toBe('/')
  expect(language()).toBe('Number language: English')
})

test('a broken link says so and still offers a game', async () => {
  open('https://example.com/d/nope')
  screen.getByText('That link doesn’t work')
  await click('Play a new game')
  screen.getByRole('heading', { name: 'Practice' })
  expect(window.location.pathname).toBe('/practice')
})

test('shows the link when copying is refused', async () => {
  writeText.mockRejectedValue(new Error('denied'))
  open(deckLink('https://example.com', DECK, 'practice', 5))
  await click('Play')
  playAll(DECK)
  await click('Share this game')
  expect(screen.getByLabelText<HTMLInputElement>('Copy this link yourself:').value).toContain(`/d/${deckId(DECK, 'practice')}`)
})

test('a deck played before shows its recorded score, and replays never change it', async () => {
  const link = deckLink('https://example.com', DECK, 'practice', 5)
  open(link)
  await click('Play')
  type(1)
  playAll(DECK)
  screen.getByText('1 retried')
  const score = screen.getByText(/^Your score \d+$/).textContent!.replace('Your score ', '')

  open(link)
  screen.getByRole('button', { name: 'Play again for fun' })
  screen.getByText(`Your score ${score}`)
  await click('Play again for fun')
  playReplay(DECK)
  screen.getByText('Replay finished')
  // Sharing passes on the score that counts.
  await click('Share this game')
  expect(new URL(copiedLink()).searchParams.get('beat')).toBe(score)
  expect(copied()).toContain('❌🟩🟩🟩🟩 🟩🟩🟩🟩🟩')

  // The same seed in the other mode gives another deck, so it's not played yet.
  open(deckLink('https://example.com', TIMED, 'timeAttack', 5))
  screen.getByText('You’ve been challenged')
})

test('tapping the deck ID copies just the ID', async () => {
  const id = formatDeckId(deckId(DECK, 'practice'))
  open(deckLink('https://example.com', DECK, 'practice', 5))
  screen.getByText(`Deck ${id}`)
  await click('Play')
  await click(`Deck ID ${id}. Copy it`)
  screen.getByText('Deck ID copied', { selector: '[role=status]' })
  expect(copied()).toBe(id)
  writeText.mockRejectedValue(new Error('denied'))
  await click(`Deck ID ${id}. Copy it`)
  expect(screen.getByLabelText<HTMLInputElement>('Copy this deck ID yourself:').value).toBe(id)
})

test('a hand-picked deck has an ID to copy, but too long to show', async () => {
  open(deckLink('https://example.com', PICKED, 'practice', 0))
  await click('Play')
  await click('Copy deck ID')
  expect(copied()).toMatch(/^p[0-9a-z]+$/)
  expect(screen.queryByText(copied())).toBeNull()
})
