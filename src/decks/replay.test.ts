import { expect, test } from 'vitest'
import { MODES, MODE_IDS } from '../game/modes'
import { currentChallenge, startGame, submitAnswer } from '../game/game'
import { challengeAt, generateDeck, type Deck } from './deck'
import { replayPosition } from './replay'

const SHUFFLES = Array.from({ length: 50 }, (_, i) => i * 7_919)
const replayed = (deck: Deck, count: number, shuffle: number) =>
  Array.from({ length: count }, (_, i) => challengeAt(deck, replayPosition(deck, i, shuffle))!.value)
const sorted = (values: number[]) => [...values].sort((a, b) => a - b)
const lengths = (values: number[]) => values.map((value) => String(value).length)

test.each(MODE_IDS)('a %s replay has the same numbers, with lengths in the same order', (modeId) => {
  const deck = generateDeck({ ...MODES[modeId].settings, rulesetId: 'german' }, 5)
  const original = Array.from({ length: 30 }, (_, i) => challengeAt(deck, i)!.value)
  const orders = SHUFFLES.map((shuffle) => replayed(deck, 30, shuffle))
  for (const order of orders) {
    // Practice stops after ten.
    expect(sorted(order.slice(0, 10))).toEqual(sorted(original.slice(0, 10)))
    expect(sorted(order)).toEqual(sorted(original))
    expect(lengths(order)).toEqual(lengths(original))
  }
  expect(new Set(orders.map(String)).size).toBeGreaterThan(25)
})

test('a hand-picked deck is shuffled as a whole, and played to its end', () => {
  const values = Array.from({ length: 25 }, (_, i) => 100 + i)
  const deck: Deck = { kind: 'picked', challenges: values.map((value) => ({ value, rulesetId: 'german' })) }
  const order = replayed(deck, 25, 1)
  expect(order).not.toEqual(values)
  expect(sorted(order)).toEqual(values)

  let game = startGame(deck, MODES.practice.limits, 0, 1)
  for (const value of order) {
    expect(currentChallenge(game)?.value).toBe(value)
    game = submitAnswer(game, String(value), 1)
  }
  expect(game.finishedAt).toBe(1)
})
