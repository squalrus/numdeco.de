// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from './App'
import { challengeAt, generateDeck } from './decks/deck'
import { MODES, type ModeId } from './game/modes'
import { numberToWords, RULESETS, type RulesetId } from './numbers/numberToWords'

const SEED = 5

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['performance', 'setInterval', 'clearInterval'] })
  vi.spyOn(crypto, 'getRandomValues').mockImplementation((array) => {
    ;(array as Uint32Array)[0] = SEED
    return array
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

const select = () => screen.getByRole<HTMLSelectElement>('combobox', { name: 'Number language' })
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const answers = (rulesetId: RulesetId, mode: ModeId = 'practice') => {
  const deck = generateDeck({ ...MODES[mode].settings, rulesetId }, SEED)
  return Array.from({ length: 10 }, (_, i) => challengeAt(deck, i)!.value)
}
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const words = (value: number, id: RulesetId) => numberToWords(value, RULESETS[id])
const answer = (digits: string | number) => {
  for (const key of [...String(digits), 'Enter']) {
    fireEvent.keyDown(document.activeElement ?? document.body, { key })
  }
}

test('plays a whole game in English, then another', () => {
  render(<App />)
  click('Practice')
  for (const value of answers('englishGermanRules')) {
    screen.getByText(words(value, 'englishGermanRules'))
    answer(value)
  }
  screen.getByText(/100% correct/)
  wait(1_000)
  click('Play again')
  screen.getByText('1 / 10')
})

test('a wrong answer keeps the same number', () => {
  render(<App />)
  click('Practice')
  const first = answers('englishGermanRules')[0]!
  answer(1)
  screen.getByText('Try again')
  screen.getByText(words(first, 'englishGermanRules'))
  answer(first)
  screen.getByText('+30')
  screen.getByText('2 / 10')
})

test('holding Enter does not skip the result', () => {
  render(<App />)
  click('Practice')
  for (const value of answers('englishGermanRules')) answer(value)
  const button = screen.getByRole('button', { name: 'Play again' })
  expect(document.activeElement).toBe(button)
  expect(fireEvent.keyDown(button, { key: 'Enter', repeat: true })).toBe(false)
  expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(true)
})

test('quitting and changing language both go back to the start', () => {
  render(<App />)
  click('Practice')
  click('Quit')
  click('Practice')
  fireEvent.change(select(), { target: { value: 'german' } })
  click('Practice')
  expect(screen.getByText(words(answers('german')[0]!, 'german')).closest('p')?.lang).toBe('de')
})

test('remembers the language', () => {
  render(<App />)
  expect(select().value).toBe('englishGermanRules')
  fireEvent.change(select(), { target: { value: 'german' } })
  cleanup()
  render(<App />)
  expect(select().value).toBe('german')
})

test('falls back to English when the saved language is unknown', () => {
  localStorage.setItem('ruleset', 'toString')
  render(<App />)
  expect(select().value).toBe('englishGermanRules')
})

test('switches theme and remembers it', () => {
  localStorage.setItem('theme', 'light')
  render(<App />)
  click('Switch to dark mode')
  expect(document.documentElement.dataset.theme).toBe('dark')
  cleanup()
  render(<App />)
  screen.getByRole('button', { name: 'Switch to light mode' })
})

test('typing with the dropdown focused still goes to the answer', () => {
  render(<App />)
  click('Practice')
  select().focus()
  answer(answers('englishGermanRules')[0]!)
  screen.getByText('2 / 10')
})

test('Time Attack counts down and stops when time is up', () => {
  render(<App />)
  click('Time Attack')
  expect(screen.getByRole('timer').textContent).toBe('90 s')
  for (const value of answers('englishGermanRules', 'timeAttack').slice(0, 3)) answer(value)
  wait(30_000)
  expect(screen.getByRole('timer').textContent).toBe('60 s')
  wait(60_000)
  screen.getByText('3 numbers · 100% correct')
})

test('an Enter pressed just as time runs out does not skip the result', () => {
  render(<App />)
  click('Time Attack')
  wait(90_000)
  click('Play again')
  screen.getByText(/0 numbers/)
  wait(1_000)
  click('Play again')
  expect(screen.getByRole('timer').textContent).toBe('90 s')
})

test('changing mode returns to the start with the last mode ready', () => {
  render(<App />)
  click('Time Attack')
  wait(90_000)
  click('Change mode')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Time Attack' }))
})

test('shows the streak and speed bonus until a wrong answer', () => {
  const { container } = render(<App />)
  click('Practice')
  const [first, second] = answers('englishGermanRules')
  answer(first!)
  answer(second!)
  screen.getByText('×1.2')
  expect(container.querySelector('.speed-bonus > div')).not.toBeNull()
  answer(1)
  expect(screen.queryByText(/×/)).toBeNull()
  expect(container.querySelector('.speed-bonus > div')).toBeNull()
})
