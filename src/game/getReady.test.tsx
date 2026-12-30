// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { challengeAt, generateDeck } from '../decks/deck'
import { pastGames } from '../results/history'
import { deckLink } from '../share/links'
import { MODES } from './modes'

vi.unmock('./getReadyMs')

const DECK = generateDeck({ ...MODES.practice.settings, rulesetId: 'englishStandard' }, 5)

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'performance', 'setInterval', 'clearInterval'] })
  window.history.replaceState(null, '', deckLink('', DECK, 'practice', 0))
  render(<App />)
  click('Play')
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms))
const type = (value: number) => {
  for (const key of [...String(value), 'Enter']) fireEvent.keyDown(document.body, { key })
}
const seconds = () => screen.getByRole('timer').textContent

test('a countdown comes before every game, and isn’t part of its time', () => {
  screen.getByRole('heading', { name: 'Get ready' })
  expect(seconds()).toBe('3')
  // The first number stays hidden, and typing does nothing yet.
  expect(document.querySelector('.prompt')).toBeNull()
  type(challengeAt(DECK, 0)!.value)
  wait(2_100)
  expect(seconds()).toBe('1')
  wait(1_000)
  screen.getByText('1 / 10')
  wait(900)
  for (let i = 0; i < 10; i++) type(challengeAt(DECK, i)!.value)
  expect(pastGames()[0]!.ms).toBeGreaterThan(900)
  expect(pastGames()[0]!.ms).toBeLessThanOrEqual(1_000)

  // Also before a replay.
  wait(1_000)
  click('Play again')
  expect(seconds()).toBe('3')
})

test('quitting during the countdown doesn’t use up the first try', () => {
  wait(1_000)
  click('Quit')
  screen.getByRole('button', { name: 'Play' })
  expect(pastGames()).toHaveLength(0)
})
