// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { challengeAt, generateDeck } from '../decks/deck'
import { MODES } from '../game/modes'
import { numberToWords, RULESETS } from '../numbers/numberToWords'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 28, 12))
  localStorage.setItem('introSeen', '1')
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Play a seed' }))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  localStorage.clear()
})

const enter = (seed: string) =>
  fireEvent.change(screen.getByLabelText('Seed'), { target: { value: seed } })
const play = () => fireEvent.click(screen.getByRole('button', { name: 'Play' }))
const isReady = () =>
  screen.getByRole('button', { name: 'Play' }).getAttribute('aria-disabled') === 'false'

test('the same seed gives the same numbers in the chosen mode', () => {
  enter('4815')
  fireEvent.click(screen.getByLabelText(/^Time Attack/))
  play()
  const deck = generateDeck({ ...MODES.timeAttack.settings, rulesetId: 'englishGermanRules' }, 4815)
  screen.getByText(numberToWords(challengeAt(deck, 0)!.value, RULESETS.englishGermanRules))
  screen.getByRole('button', { name: /^Seed 4815\./ })
  screen.getByRole('timer')
})

test.each([
  ['2026-12-28', /digits only/],
  ['4294967296', /highest seed is 4294967295/],
])('refuses %s', (seed, message) => {
  enter(seed)
  screen.getByText(message)
  expect(isReady()).toBe(false)
  play()
  screen.getByRole('heading', { name: 'Play a seed' })
})

test('a future daily deck stays closed, but only in Practice', () => {
  enter('20261230')
  screen.getByText('This daily deck opens on December 30')
  expect(isReady()).toBe(false)
  play()
  screen.getByRole('heading', { name: 'Play a seed' })

  fireEvent.click(screen.getByLabelText(/^Time Attack/))
  expect(isReady()).toBe(true)

  enter('20271230')
  fireEvent.click(screen.getByLabelText(/^Practice/))
  screen.getByText('This daily deck opens on December 30, 2027')

  enter('20261228')
  expect(isReady()).toBe(true)
})
