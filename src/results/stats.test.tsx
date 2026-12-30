// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { App } from '../App'
import { challengeAt, generateDeck, type Deck } from '../decks/deck'
import { deckId } from '../decks/ids'
import { startGame, submitAnswer, type Game } from '../game/game'
import { MODES } from '../game/modes'
import type { RulesetId } from '../numbers/numberToWords'
import { dailyDeck, saveDailyScore } from '../daily/daily'
import { addToHistory } from './history'
import { recordResult } from './results'
import { addToStats, allStats, statsFor } from './stats'

const deckOf = (seed: number, rulesetId: RulesetId = 'german') =>
  generateDeck({ ...MODES.practice.settings, rulesetId }, seed)

function finish(deck: Deck, ms: number, mistakes = 0): Game {
  let game = startGame(deck, { rounds: 1 }, 0)
  for (let i = 0; i < mistakes; i++) game = submitAnswer(game, '1', 0)
  return submitAnswer(game, String(challengeAt(deck, 0)!.value), ms)
}

beforeEach(() => localStorage.setItem('introSeen', '1'))

afterEach(() => {
  cleanup()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

test('keeps the best of each, apart for each mode and ruleset', () => {
  const quick = finish(deckOf(1), 1_000, 1)
  const clean = finish(deckOf(2), 3_000)
  addToStats(quick, 'practice', false)
  addToStats(clean, 'practice', false)
  expect(statsFor('practice', 'german')).toEqual({
    decks: 2,
    score: clean.score,
    accuracy: 100,
    ms: 1_000,
    numbers: 1,
  })
  expect(statsFor('timeAttack', 'german')).toBeUndefined()
  expect(statsFor('practice', 'englishGermanRules')).toBeUndefined()
})

test('ignores replays, hand-picked decks and unfinished games', () => {
  const picked: Deck = { kind: 'picked', challenges: [{ value: 21, rulesetId: 'german' }] }
  addToStats(finish(deckOf(1), 1_000), 'practice', true)
  addToStats(finish(picked, 1_000), 'practice', false)
  addToStats(startGame(deckOf(1), { rounds: 1 }, 0), 'practice', false)
  expect(allStats()).toEqual([])
})

test('forgets bests from before Practice and Time Attack got harder, but keeps Endless', () => {
  const old = [3, 900, 100, 9_000, 10]
  const stats = { 'practice:german': old, 'timeAttack:german': old, 'endless:german': old }
  localStorage.setItem('stats', JSON.stringify({ format: 1, stats }))
  expect(allStats().map(({ type }) => type)).toEqual(['endless'])
  addToStats(finish(deckOf(1), 1_000), 'practice', false)
  expect(statsFor('practice', 'german')).toMatchObject({ decks: 1, ms: 1_000 })
  expect(statsFor('endless', 'german')).toMatchObject({ decks: 3, score: 900 })
})

test.each(['nonsense', 'null', '{"format":4,"stats":{}}', '{"format":2,"stats":{"practice:german":[1]}}'])(
  'survives saved stats of %s',
  (saved) => {
    localStorage.setItem('stats', saved)
    expect(allStats()).toEqual([])
  },
)

/** Plays a whole deck of ten numbers, always this slow. */
function finishAll(deck: Deck, ms: number, mistakes = 0): Game {
  let game = startGame(deck, { rounds: 10 }, 0)
  for (let i = 0; i < 10; i++) {
    if (i < mistakes) game = submitAnswer(game, '1', i * ms)
    game = submitAnswer(game, String(challengeAt(deck, i)!.value), (i + 1) * ms)
  }
  return game
}

test('a daily deck counts as Daily, on its day or later, and not as Practice', () => {
  const daily = finishAll(dailyDeck('2026-12-01', 'german'), 1_000)
  addToStats(daily, 'practice', false)
  expect(statsFor('practice', 'german')).toBeUndefined()
  expect(statsFor('daily', 'german')).toMatchObject({ decks: 1, score: daily.score })
  expect(statsFor('daily', 'german')!.percent).toBeGreaterThan(75)
})

test('takes earlier daily decks out of Practice’s bests, once', () => {
  const daily = finishAll(dailyDeck('2026-12-01', 'german'), 500)
  const practice = finishAll(deckOf(1), 2_000, 1)
  for (const game of [daily, practice]) {
    // The history alone is enough, even without the daily scores.
    addToHistory(game, 'practice', false)
  }
  // Both games as version 2 saved them, plus one that isn't in the history any more.
  const best = [3, daily.score, 100, 5_000, 10]
  localStorage.setItem('stats', JSON.stringify({ format: 2, stats: { 'practice:german': best } }))
  const check = () => {
    expect(statsFor('daily', 'german')).toMatchObject({ decks: 1, score: daily.score, ms: 5_000, accuracy: 100 })
    expect(statsFor('practice', 'german')).toMatchObject({ decks: 2, score: practice.score, ms: 20_000, accuracy: 91 })
  }
  check()

  // The next game saves the new form, and doesn't count anything twice.
  addToStats(finishAll(dailyDeck('2026-12-02', 'german'), 3_000, 2), 'practice', false)
  expect(statsFor('daily', 'german')).toMatchObject({ decks: 2, score: daily.score })
  localStorage.removeItem('history')
  expect(statsFor('daily', 'german')).toMatchObject({ decks: 2, score: daily.score })
  expect(statsFor('practice', 'german')).toMatchObject({ decks: 2, score: practice.score })
})

test('leaves out earlier daily decks that were quit, or whose details are gone', () => {
  saveDailyScore('2026-12-01', 900)
  recordResult({ ...finishAll(dailyDeck('2026-12-02', 'german'), 500), quit: true }, 'practice')
  const best = [4, 700, 90, 5_000, 10]
  localStorage.setItem('stats', JSON.stringify({ format: 2, stats: { 'practice:german': best } }))
  expect(allStats()).toMatchObject([{ type: 'practice', decks: 4, score: 700 }])
})

test('the result compares with the best so far, and History shows it', () => {
  const play = (seed: number, mistakes: number) => {
    const deck = deckOf(seed, 'englishGermanRules')
    cleanup()
    window.history.replaceState(null, '', `/d/${deckId(deck, 'practice')}`)
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    const type = (value: number) => {
      for (const key of [...String(value), 'Enter']) fireEvent.keyDown(document.body, { key })
    }
    for (let i = 0; i < 10; i++) {
      for (let j = 0; j < mistakes; j++) type(1)
      type(challengeAt(deck, i)!.value)
    }
  }
  play(1, 1)
  expect(screen.queryByText(/personal best/i)).toBeNull()
  play(2, 0)
  screen.getByText(/^New personal best! Before: \d+$/)
  play(3, 1)
  screen.getByText(/^Personal best: \d+$/)

  fireEvent.click(screen.getByRole('button', { name: 'Change mode' }))
  fireEvent.click(screen.getByRole('link', { name: 'History' }))
  screen.getByRole('heading', { name: 'Personal bests' })
  screen.getByText(/^3 decks · .* s · 100%$/)
  // The best game was the one without mistakes. It opens, and only one row is open at a time.
  const best = screen.getByRole('button', { name: /^Practice English .* 3 decks/ })
  fireEvent.click(best)
  screen.getByText(/^Played .* · 100%$/)
  expect(screen.getByRole('list', { name: 'How each number went' }).textContent).toBe('10 fast')
  fireEvent.click(screen.getAllByRole('button', { name: /^Practice/ }).at(-1)!)
  expect(best.getAttribute('aria-expanded')).toBe('false')

  // Without its game, the best still shows, with nothing to open.
  localStorage.removeItem('history')
  cleanup()
  render(<App />)
  screen.getByText(/^3 decks/)
  expect(screen.queryByRole('button', { name: /^Practice/ })).toBeNull()
})
