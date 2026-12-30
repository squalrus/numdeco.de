// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { dailyDeck } from '../daily/daily'
import { challengeAt, generateDeck, type Deck } from '../decks/deck'
import { startGame, submitAnswer, type Game } from '../game/game'
import { MODES } from '../game/modes'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { addToHistory, pastGames } from './history'
import { recordResult } from './results'

const DAILY = dailyDeck('2026-12-28', 'englishGermanRules')
const deckOf = (seed: number) =>
  generateDeck({ ...MODES.practice.settings, rulesetId: 'german' }, seed)

function finish(deck: Deck): Game {
  const game = startGame(deck, { rounds: 1 }, 0)
  return submitAnswer(game, String(challengeAt(deck, 0)!.value), 1_000)
}

beforeEach(() => {
  localStorage.setItem('introSeen', '1')
  vi.useFakeTimers({ toFake: ['Date', 'performance'] })
  vi.setSystemTime(new Date(2026, 11, 28, 12))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
/** Reads each number from the screen, because a replay is shuffled. */
const playDaily = () => {
  const values = Array.from({ length: 10 }, (_, i) => challengeAt(DAILY, i)!.value)
  for (let i = 0; i < 10; i++) {
    const words = document.querySelector('.prompt')!.textContent
    const value = values.find((value) => numberToWords(value, RULESETS.englishGermanRules) === words)
    for (const key of [...String(value), 'Enter']) {
      fireEvent.keyDown(document.body, { key })
    }
  }
}
const openStats = () => {
  cleanup()
  window.history.replaceState(null, '', '/')
  render(<App />)
  fireEvent.click(screen.getByRole('link', { name: 'Stats' }))
}

test('keeps every finished game with its deck, newest first', () => {
  addToHistory(finish(deckOf(1)), 'practice', false)
  addToHistory(finish(deckOf(1)), 'practice', true)
  addToHistory({ ...finish(deckOf(2)), finishedAt: undefined }, 'practice', false)
  const game = { deck: deckOf(1), modeId: 'practice', ms: 1_000, accuracy: 100, marks: ['fast'] }
  expect(pastGames()).toMatchObject([
    { ...game, replay: true },
    { ...game, replay: false },
  ])
})

test('drops the oldest game when full', () => {
  for (let seed = 0; seed <= 200; seed++) addToHistory(finish(deckOf(seed)), 'practice', false)
  const games = pastGames()
  expect(games).toHaveLength(200)
  expect(games.at(-1)!.deck).toEqual(deckOf(1))
})

test.each(['nonsense', 'null', '{"format":2,"games":[]}', '{"format":1,"games":{}}'])(
  'survives a saved history of %s',
  (saved) => {
    localStorage.setItem('history', saved)
    expect(pastGames()).toEqual([])
    addToHistory(finish(deckOf(1)), 'practice', false)
    expect(pastGames()).toHaveLength(1)
  },
)

test('skips games it cannot read', () => {
  addToHistory(finish(deckOf(1)), 'practice', false)
  const saved = JSON.parse(localStorage.getItem('history')!) as { format: 1; games: unknown[][] }
  const good = saved.games[0]!
  saved.games = [[], ['nope', ...good.slice(1)], [...good.slice(0, 5), 'xyz', 0], good]
  localStorage.setItem('history', JSON.stringify(saved))
  expect(pastGames()).toHaveLength(1)
})

test('an empty history offers a game', () => {
  openStats()
  screen.getByText('No results yet')
  click('Play Practice')
  click('Play')
  screen.getByText('1 / 10')
})

test('a finished game and its replay are listed once each, with details and a way to play again', () => {
  render(<App />)
  click(/^(Play today.*|Daily deck .*)$/)
  click('Play')
  playDaily()
  act(() => vi.advanceTimersByTime(1_000))
  click('Play again')
  playDaily()

  // Each number shows how it went.
  const added = [...document.querySelectorAll('.add-numbers li')].map((item) => item.textContent)
  expect(added).toHaveLength(10)
  for (const text of added) expect(text).toMatch(/^fast\d/)

  openStats()
  screen.getByRole('heading', { name: 'Today' })
  expect(screen.getAllByRole('button', { name: /^Daily deck · 28 Dec/ })).toHaveLength(2)
  click(/^Daily deck · 28 Dec.* Replay/)
  expect(screen.getByRole('list', { name: 'How each number went' }).textContent).toBe('10 fast')
  // Only the first try counts, so only that one can be shared.
  expect(screen.queryByRole('button', { name: 'Share my score' })).toBeNull()
  click(/^Daily deck · 28 Dec(?!.*Replay)/)
  screen.getByRole('button', { name: 'Share my score' })
  screen.getByRole('button', { name: /^Deck ID/ })
  click('Save deck')
  screen.getByLabelText('Saved in My decks as')
  click('Play again for fun')
  screen.getByText('1 / 10')
})

test('groups games by day, with the year when it is not this one', () => {
  const save = (seed: number) => {
    recordResult(finish(deckOf(seed)), 'practice')
    addToHistory(finish(deckOf(seed)), 'practice', false)
  }
  save(1)
  vi.setSystemTime(new Date(2027, 0, 2, 12))
  save(2)
  vi.setSystemTime(new Date(2027, 0, 3, 12))
  openStats()
  const days = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
  expect(days).toEqual(['January 2', 'December 28, 2026'])
  // The numbers come first, and the games last.
  expect(screen.getAllByRole('heading', { level: 2 }).at(-1)!.textContent).toBe('Games')
})
