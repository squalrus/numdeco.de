import { expect, test } from 'vitest'
import { challengeAt, generateDeck, type Deck } from '../decks/deck'
import { currentChallenge, quitGame, startGame, submitAnswer, type Game } from './game'
import { gradeFor, gradeOf, highestScore, percentOf, savedPercent } from './grade'
import { MODES } from './modes'

const PRACTICE = generateDeck({ ...MODES.practice.settings, rulesetId: 'german' }, 5)
const picked = (...values: number[]): Deck => ({
  kind: 'picked',
  challenges: values.map((value) => ({ value, rulesetId: 'german' })),
})

/** Plays to the end, always this slow, with a wrong answer first in the rounds given. */
function play(deck: Deck, msPerDigit: number, missedRounds: number[] = [], shuffle?: number): Game {
  let game = startGame(deck, MODES.practice.limits, 0, shuffle)
  let now = 0
  for (let next = currentChallenge(game); next; next = currentChallenge(game)) {
    const digits = String(next.value)
    if (missedRounds.includes(game.round)) game = submitAnswer(game, '', now)
    now += msPerDigit * digits.length
    game = submitAnswer(game, digits, now)
  }
  return game
}
const ALL = Array.from({ length: 10 }, (_, i) => i)

test('the highest score is for instant answers without a mistake, also in a replay', () => {
  const challenges = ALL.map((i) => challengeAt(PRACTICE, i)!)
  expect(play(PRACTICE, 0).score).toBe(highestScore(challenges))
  expect(play(PRACTICE, 0, [], 7).score).toBe(highestScore(challenges))
})

test.each([
  [0, 'S+'],
  [300, 'S+'],
  [500, 'S'],
  [900, 'A+'],
  [1_300, 'A'],
  [1_600, 'B+'],
  [2_000, 'B'],
  [60_000, 'B'],
])('without mistakes, %i ms per digit gets %s', (ms, grade) => {
  expect(gradeOf(play(PRACTICE, ms))).toBe(grade)
})

test('missing every number gets an F, and one miss halfway still leaves a perfect game an A', () => {
  expect(gradeOf(play(PRACTICE, 0, ALL))).toBe('F')
  expect(gradeOf(play(PRACTICE, 0, [5]))).toBe('A')
})

test('a saved game gets the same grade as when it was played, also a replay', () => {
  for (const shuffle of [undefined, 7]) {
    const game = play(PRACTICE, 700, [3], shuffle)
    const saved = { deck: PRACTICE, modeId: 'practice', score: game.score, marks: game.marks } as const
    expect(savedPercent(saved)).toBe(percentOf(game))
    expect(gradeFor(savedPercent(saved))).toBe(gradeOf(game))
    expect(savedPercent({ ...saved, quit: true })).toBeUndefined()
    expect(savedPercent({ ...saved, modeId: 'timeAttack' })).toBeUndefined()
  }
})

test('a score exactly at a limit reaches it', () => {
  expect(gradeFor(75)).toBe('A+')
  expect(gradeFor(74.99)).toBe('A')
})

test('hand-picked decks need five numbers', () => {
  expect(gradeOf(play(picked(21, 345, 6_789, 12), 0))).toBeUndefined()
  expect(gradeOf(play(picked(21, 345, 6_789, 12, 0), 0))).toBe('S+')
})

test('games that are quit, unfinished or timed get no grade', () => {
  let game = startGame(PRACTICE, MODES.practice.limits, 0)
  let timed = startGame(PRACTICE, MODES.timeAttack.limits, 0)
  for (let i = 0; i < 6; i++) {
    const digits = String(challengeAt(PRACTICE, i)!.value)
    game = submitAnswer(game, digits, 0)
    timed = submitAnswer(timed, digits, 0)
  }
  expect(gradeOf(game)).toBeUndefined()
  expect(gradeOf(quitGame(game, 1))).toBeUndefined()
  expect(gradeOf({ ...timed, finishedAt: 90_000 })).toBeUndefined()
})
