import { expect, test } from 'vitest'
import { challengeAt, generateDeck, type Deck } from '../decks/deck'
import {
  accuracy,
  currentChallenge,
  deadlineOf,
  endIfTimeUp,
  pointsFor,
  startGame,
  submitAnswer,
} from './game'

const DECK: Deck = {
  kind: 'picked',
  challenges: [21, 345, 6_789].map((value) => ({ value, rulesetId: 'german' })),
}

test('moves through the deck and finishes after the last round', () => {
  let game = startGame(DECK, { rounds: 10 }, 1_000)
  expect(game.rounds).toBe(3)
  for (const answer of ['21', '345']) game = submitAnswer(game, answer, 2_000)
  expect(currentChallenge(game)?.value).toBe(6_789)
  expect(game.finishedAt).toBeUndefined()

  game = submitAnswer(game, '6789', 5_000)
  expect(game).toMatchObject({ round: 3, streak: 3, finishedAt: 5_000 })
  expect(currentChallenge(game)).toBeUndefined()
  expect(submitAnswer(game, '1', 6_000)).toBe(game)
})

test('a wrong answer keeps the challenge and ends the streak', () => {
  let game = submitAnswer(startGame(DECK, { rounds: 3 }, 0), '21', 0)
  expect(game.streak).toBe(1)
  game = submitAnswer(game, '354', 100)
  expect(currentChallenge(game)?.value).toBe(345)
  expect(game).toMatchObject({ streak: 0, wrongAnswers: 1, lastAnswer: { correct: false } })

  game = submitAnswer(game, '345', 200)
  expect(game.lastAnswer).toEqual({ correct: true, points: 30 })
  expect(game.streak).toBe(0)
  expect(accuracy(game)).toBe(67)

  game = submitAnswer(game, '6789', 200)
  expect(game).toMatchObject({ streak: 1, lastAnswer: { points: 80 } })
})

test('extra zeros are wrong', () => {
  expect(submitAnswer(startGame(DECK, { rounds: 3 }, 0), '021', 0).round).toBe(0)
})

test('plays only the requested number of rounds', () => {
  const deck = generateDeck({ rulesetId: 'german', minDigits: 3, maxDigits: 7, growEvery: 2 }, 5)
  const first = String(challengeAt(deck, 0)!.value)
  expect(submitAnswer(startGame(deck, { rounds: 1 }, 0), first, 9).finishedAt).toBe(9)
})

test.each([
  ['instant', 5, 0, 0, false, 100],
  ['half the bonus time', 5, 5_000, 0, false, 75],
  ['slow', 5, 60_000, 0, false, 50],
  ['streak of 3', 5, 60_000, 3, false, 65],
  ['very long streak', 5, 0, 50, false, 200],
  ['after a mistake', 5, 0, 0, true, 50],
])('points: %s', (_, digits, ms, streak, missed, points) => {
  expect(pointsFor(digits, ms, streak, missed)).toBe(points)
})

test('a timed game ends at the deadline', () => {
  const game = submitAnswer(startGame(DECK, { timeLimit: 60_000 }, 1_000), '21', 2_000)
  expect(endIfTimeUp(game, 60_999)).toBe(game)
  expect(endIfTimeUp(game, 61_050)).toMatchObject({ finishedAt: 61_000, round: 1 })
})

test('an answer after the deadline does not count', () => {
  const game = submitAnswer(startGame(DECK, { timeLimit: 60_000 }, 0), '21', 60_000)
  expect(game).toMatchObject({ finishedAt: 60_000, round: 0, score: 0, wrongAnswers: 0 })
})

test('answers can add and take away time', () => {
  const limits = { timeLimit: 10_000, timeChanges: { perDigit: 1_000, wrong: -5_000 } }
  let game = submitAnswer(startGame(DECK, limits, 0), '21', 1_000)
  expect(deadlineOf(game)).toBe(12_000)
  expect(game.lastAnswer?.timeChange).toBe(2_000)
  game = submitAnswer(game, '1', 2_000)
  expect(deadlineOf(game)).toBe(7_000)
  expect(game.finishedAt).toBeUndefined()
  // This one takes more time than is left.
  game = submitAnswer(game, '1', 3_000)
  expect(game).toMatchObject({ finishedAt: 3_000, wrongAnswers: 2, round: 1 })
})

test('an untimed game never runs out of time', () => {
  const game = startGame(DECK, { rounds: 3 }, 0)
  expect(endIfTimeUp(game, 1e9)).toBe(game)
})
