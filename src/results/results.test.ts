// @vitest-environment happy-dom
import { beforeEach, expect, test } from 'vitest'
import { dailyDeck, dailyScore, saveDailyScore } from '../daily/daily'
import { challengeAt, generateDeck } from '../decks/deck'
import { startGame, submitAnswer, type Game, type Mark } from '../game/game'
import { inRows, patternText } from './pattern'
import { recordedResult, recordResult } from './results'

const deckOf = (seed: number, rulesetId: 'german' | 'englishStandard' = 'german') =>
  generateDeck({ rulesetId, minDigits: 3, maxDigits: 7, growEvery: 2 }, seed)

/** Plays one round of each kind: fast, slow and retried. */
function finish(deck = deckOf(1)): Game {
  let game = startGame(deck, { rounds: 3 }, 0)
  const right = (i: number) => String(challengeAt(deck, i)!.value)
  game = submitAnswer(game, right(0), 1_000)
  game = submitAnswer(game, right(1), 21_000)
  game = submitAnswer(game, '1', 22_000)
  return submitAnswer(game, right(2), 23_000)
}

beforeEach(() => localStorage.clear())

test('records how each number went, for the first game only', () => {
  const game = finish()
  recordResult(game, 'practice')
  recordResult({ ...game, score: 9_999 }, 'practice')
  expect(recordedResult(deckOf(1), 'practice')).toEqual({
    score: game.score,
    details: { at: expect.any(Number), ms: 23_000, accuracy: 75, marks: ['fast', 'slow', 'retried'], quit: false },
  })
})

test('another ruleset is the same deck, but another mode or seed is not', () => {
  recordResult(finish(), 'practice')
  expect(recordedResult(deckOf(1, 'englishStandard'), 'practice')).toBeDefined()
  expect(recordedResult(deckOf(1), 'timeAttack')).toBeUndefined()
  expect(recordedResult(deckOf(2), 'practice')).toBeUndefined()
})

test('does not record an unfinished game', () => {
  recordResult({ ...finish(), finishedAt: undefined }, 'practice')
  expect(recordedResult(deckOf(1), 'practice')).toBeUndefined()
})

test('a daily score from before results were recorded still counts', () => {
  const deck = dailyDeck('2026-12-28', 'german')
  saveDailyScore('2026-12-28', 500)
  recordResult(finish(deck), 'practice')
  expect(recordedResult(deck, 'practice')).toEqual({ score: 500 })
})

test('drops the oldest result when full, but never a daily score', () => {
  const daily = dailyDeck('2026-12-28', 'german')
  recordResult(finish(daily), 'practice')
  for (let seed = 1; seed <= 200; seed++) recordResult(finish(deckOf(seed)), 'practice')
  expect(recordedResult(deckOf(200), 'practice')?.details).toBeDefined()
  expect(recordedResult(daily, 'practice')).toEqual({ score: dailyScore('2026-12-28') })
})

test.each(['nonsense', 'null', '{"format":2,"results":{}}', '{"format":1,"results":{"practice:1:3-7-2":[1]}}'])(
  'survives saved results of %s',
  (saved) => {
    localStorage.setItem('results', saved)
    expect(recordedResult(deckOf(1), 'practice')).toBeUndefined()
  },
)

test('groups marks by five, ten to a row', () => {
  const marks: Mark[] = Array.from({ length: 13 }, (_, i) => (i === 2 ? 'slow' : i === 12 ? 'retried' : 'fast'))
  expect(inRows(marks).map((row) => row.map((group) => group.length))).toEqual([[5, 5], [3]])
  expect(patternText(marks)).toBe('🟩🟩⬜🟩🟩 🟩🟩🟩🟩🟩\n🟩🟩❌')
})
