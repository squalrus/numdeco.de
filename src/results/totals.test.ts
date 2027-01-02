// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { challengeAt, type Deck } from '../decks/deck'
import { startGame, submitAnswer, type Game } from '../game/game'
import { addToHistory, MAX_SAVED, pastGames } from './history'
import { addPlay, countPlay } from './plays'
import { addDuelToTotals, addToTotals, readTotals } from './totals'

const PICKED: Deck = { kind: 'picked', challenges: [{ value: 21, rulesetId: 'german' }] }
const game: Game = submitAnswer(startGame(PICKED, { rounds: 1 }, 0), String(challengeAt(PICKED, 0)!.value), 1_000)

/** In the same order as the app. */
function play() {
  addToTotals(game, 'practice')
  addPlay(game, 'practice')
  addToHistory(game, 'practice', true)
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 28, 12))
})

afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

test('keeps counting when the history is full', () => {
  for (let i = 0; i < MAX_SAVED + 5; i++) play()
  addDuelToTotals(['fast', 'retried', 'slow'], 5_000.4)
  expect(pastGames()).toHaveLength(MAX_SAVED)
  expect(readTotals()).toEqual({ counts: [0, 0, 0, 0, 205, 1], numbers: 207, ms: 210_000 })
})

test('starts from the games already saved, and counts the next one once', () => {
  addToHistory(game, 'practice', false)
  addToHistory(game, 'practice', true)
  expect(readTotals()).toEqual({ counts: [0, 0, 0, 0, 2, 0], numbers: 2, ms: 2_000 })
  play()
  expect(readTotals()).toEqual({ counts: [0, 0, 0, 0, 3, 0], numbers: 3, ms: 3_000 })
})

test('starts from the last 30 days if they had more games than the history holds', () => {
  addToHistory(game, 'practice', false)
  for (let i = 0; i < 4; i++) countPlay('endless')
  expect(readTotals().counts).toEqual([0, 0, 0, 4, 1, 0])
})

test('starts with the numbers solved in duels already saved', () => {
  const duel = ['duel', Date.now(), 2, 4, 4, 2, 0, 0, 'german', 'fsr']
  localStorage.setItem('history', JSON.stringify({ format: 1, games: [duel] }))
  expect(readTotals()).toEqual({ counts: [0, 0, 0, 0, 0, 1], numbers: 2, ms: 0 })
})

test('ignores a game that is not finished', () => {
  addToTotals(startGame(PICKED, { rounds: 1 }, 0), 'practice')
  expect(localStorage.getItem('totals')).toBeNull()
})

test.each(['nonsense', 'null', '{"format":2}', '{"format":1,"counts":[1,"x"],"numbers":1,"ms":1}', '{"format":1,"counts":[1,1,1,1,1,1],"numbers":-1,"ms":1}'])(
  'starts again from the history after saved totals of %s',
  (saved) => {
    addToHistory(game, 'practice', false)
    localStorage.setItem('totals', saved)
    expect(readTotals()).toEqual({ counts: [0, 0, 0, 0, 1, 0], numbers: 1, ms: 1_000 })
  },
)
