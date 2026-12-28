// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from './App'
import { challengeAt, generateDeck } from './decks/deck'
import { PRACTICE_ROUNDS, PRACTICE_SETTINGS } from './game/practice'
import { numberToWords, RULESETS, type RulesetId } from './numbers/numberToWords'

const SEED = 5

beforeEach(() => {
  vi.spyOn(crypto, 'getRandomValues').mockImplementation((array) => {
    ;(array as Uint32Array)[0] = SEED
    return array
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

const select = () => screen.getByRole<HTMLSelectElement>('combobox', { name: 'Number language' })
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const answers = (rulesetId: RulesetId) => {
  const deck = generateDeck({ ...PRACTICE_SETTINGS, rulesetId }, SEED)
  return Array.from({ length: PRACTICE_ROUNDS }, (_, i) => challengeAt(deck, i)!.value)
}
const words = (value: number, id: RulesetId) => numberToWords(value, RULESETS[id])
const answer = (digits: string | number) => {
  for (const key of [...String(digits), 'Enter']) {
    fireEvent.keyDown(document.activeElement ?? document.body, { key })
  }
}

test('plays a whole game in English, then another', () => {
  render(<App />)
  click('Start')
  for (const value of answers('englishStandard')) {
    screen.getByText(words(value, 'englishStandard'))
    answer(value)
  }
  screen.getByText(/100% correct/)
  click('Play again')
  screen.getByText('1 / 10')
})

test('a wrong answer keeps the same number', () => {
  render(<App />)
  click('Start')
  const first = answers('englishStandard')[0]!
  answer(1)
  screen.getByText('Try again')
  screen.getByText(words(first, 'englishStandard'))
  answer(first)
  screen.getByText('+30')
  screen.getByText('2 / 10')
})

test('holding Enter does not skip the result', () => {
  render(<App />)
  click('Start')
  answers('englishStandard').forEach(answer)
  const button = screen.getByRole('button', { name: 'Play again' })
  expect(document.activeElement).toBe(button)
  expect(fireEvent.keyDown(button, { key: 'Enter', repeat: true })).toBe(false)
  expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(true)
})

test('quitting and changing language both go back to the start', () => {
  render(<App />)
  click('Start')
  click('Quit')
  click('Start')
  fireEvent.change(select(), { target: { value: 'german' } })
  click('Start')
  expect(screen.getByText(words(answers('german')[0]!, 'german')).lang).toBe('de')
})

test('remembers the language', () => {
  render(<App />)
  expect(select().value).toBe('englishStandard')
  fireEvent.change(select(), { target: { value: 'german' } })
  cleanup()
  render(<App />)
  expect(select().value).toBe('german')
})

test('falls back to English when the saved language is unknown', () => {
  localStorage.setItem('ruleset', 'toString')
  render(<App />)
  expect(select().value).toBe('englishStandard')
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
  click('Start')
  select().focus()
  answer(answers('englishStandard')[0]!)
  screen.getByText('2 / 10')
})
