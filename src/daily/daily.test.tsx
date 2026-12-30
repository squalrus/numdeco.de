// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { challengeAt, generateDeck, type Deck } from '../decks/deck'
import { MODES } from '../game/modes'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { deckLink } from '../share/links'
import { dailyDeck, dailyScore, dayOf, dayOfDeck, saveDailyScore } from './daily'

const TODAY = '2026-12-28'
const DECK = dailyDeck(TODAY, 'englishGermanRules')

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'performance'] })
  vi.setSystemTime(new Date(2026, 11, 28, 23, 59))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const openPage = (name: string) => fireEvent.click(screen.getByRole('link', { name }))
const answer = (value: number) => {
  for (const key of [...String(value), 'Enter']) fireEvent.keyDown(document.body, { key })
}
const playAll = (deck: Deck, wrongFirst = false) => {
  if (wrongFirst) answer(1)
  for (let i = 0; i < 10; i++) answer(challengeAt(deck, i)!.value)
}
/** A replay is shuffled, so this reads each number from the screen. */
const playReplay = (deck: Deck) => {
  for (let i = 0; i < 10; i++) {
    const words = document.querySelector('.prompt')!.textContent
    const challenges = Array.from({ length: 10 }, (_, j) => challengeAt(deck, j)!)
    answer(challenges.find(({ value, rulesetId }) => numberToWords(value, RULESETS[rulesetId]) === words)!.value)
  }
}
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const values = (deck: Deck) => Array.from({ length: 10 }, (_, i) => challengeAt(deck, i)!.value)

// If this fails, players on different versions would get different numbers on the same day.
test('a daily deck never changes', () => {
  expect(values(DECK)).toEqual([
    701, 838, 62_907, 57_817, 2_903, 70_804, 60_010, 3_730, 7_440_390, 700_080,
  ])
})

test('every ruleset gets the same numbers, and every day gets new ones', () => {
  expect(values(dailyDeck(TODAY, 'german'))).toEqual(values(DECK))
  expect(values(dailyDeck('2026-12-29', 'german'))).not.toEqual(values(DECK))
})

test('the day changes at local midnight', () => {
  expect(dayOf(new Date(2026, 11, 28, 23, 59, 59))).toBe(TODAY)
  expect(dayOf(new Date(2026, 11, 29))).toBe('2026-12-29')
  expect(dayOf(new Date(2027, 0, 5))).toBe('2027-01-05')
})

test('recognises daily decks only', () => {
  const settings = { rulesetId: 'german', minDigits: 3, maxDigits: 7, growEvery: 2 } as const
  expect(dayOfDeck(DECK)).toBe(TODAY)
  expect(dayOfDeck(generateDeck(settings, 5))).toBeUndefined()
  expect(dayOfDeck(generateDeck(settings, 20_260_230))).toBeUndefined()
  expect(dayOfDeck(generateDeck({ ...settings, growEvery: 3 }, 20_261_228))).toBeUndefined()
  expect(dayOfDeck({ kind: 'picked', challenges: [{ value: 1, rulesetId: 'german' }] })).toBeUndefined()
})

test.each(['nonsense', 'null', '[]', '{"2026-12-28":"lots"}'])('survives saved scores of %s', (saved) => {
  localStorage.setItem('dailyScores', saved)
  expect(dailyScore(TODAY)).toBeUndefined()
  saveDailyScore(TODAY, 7)
  expect(dailyScore(TODAY)).toBe(7)
})

test('the first try counts, and a replay does not change it', () => {
  render(<App />)
  click(/^Play today/)
  click('Play')
  // Nothing was answered, so this doesn't count yet.
  click('Quit')
  expect(dailyScore(TODAY)).toBeUndefined()

  click('Play')
  playAll(DECK, true)
  screen.getByText('Daily deck · 28 Dec')
  const first = dailyScore(TODAY)!
  expect(first).toBeGreaterThan(0)
  expect(screen.queryByText('Replay finished')).toBeNull()
  screen.getByText('1 retried')

  wait(1_000)
  click('Play again')
  playReplay(DECK)
  screen.getByText('Replay finished')
  screen.getByText(String(first), { selector: 'b' })
  expect(dailyScore(TODAY)).toBe(first)
  click('Change mode')
  screen.getByText('Your score')
  screen.getByText(`Your score ${first}`)
  // The facts and the squares are from the first try, but their key is only on the deck's page.
  expect(screen.getByText('Grade').nextElementSibling!.textContent).toMatch(/^[SABCDF]\+?$/)
  expect(document.querySelectorAll('.run-pattern svg')).toHaveLength(10)
  expect(document.querySelector('.run-legend')).toBeNull()
  click('See result')
  screen.getByRole('button', { name: 'Play again for fun' })
  // The deck's page has the same summary, with more below it.
  screen.getByText(`Your score ${first}`)
  expect(screen.getByText('Grade').nextElementSibling!.textContent).toMatch(/^[SABCDF]\+?$/)
  screen.getByText('1 retried')
  click('Play again for fun')
  screen.getByText('1 / 10')
})

test.each([
  ['quitting', () => click('Quit')],
  ['leaving the page', () => act(() => void window.dispatchEvent(new Event('pagehide')))],
])('%s after an answer uses up the first try', (_, leave) => {
  render(<App />)
  click(/^Play today/)
  click('Play')
  answer(values(DECK)[0]!)
  leave()
  const score = dailyScore(TODAY)!
  expect(score).toBeGreaterThan(0)

  screen.getByRole('button', { name: 'Play again for fun' })
  screen.getByText(/^Played .* · Quit$/)
  // One number instead of the time, which means little here.
  expect([...document.querySelectorAll('.deck-card dd')].map((fact) => fact.textContent)).toEqual(['1', '100%'])
  click('Play again for fun')
  playReplay(DECK)
  screen.getByText('Replay finished')
  expect(dailyScore(TODAY)).toBe(score)

  click('Change mode')
  openPage('Stats')
  expect(screen.getAllByText(/ · Quit$/)).toHaveLength(1)
  // Neither the quit game nor the replay is a personal best.
  expect(screen.queryByText('Personal bests')).toBeNull()
})

test('leaving the page after a finished game does not save it twice', () => {
  render(<App />)
  click(/^Play today/)
  click('Play')
  playAll(DECK)
  act(() => void window.dispatchEvent(new Event('pagehide')))
  click('Change mode')
  openPage('Stats')
  expect(screen.getAllByRole('button', { name: /^View Daily deck · / })).toHaveLength(1)
})

test('a page left open overnight offers the new day', () => {
  saveDailyScore(TODAY, 500)
  render(<App />)
  screen.getByRole('button', { name: 'See result' })
  screen.getByRole('button', { name: 'December 28, score 500' })
  wait(120_000)
  act(() => void window.dispatchEvent(new Event('focus')))
  screen.getByRole('button', { name: /^Play today/ })
  screen.getByRole('button', { name: 'December 28, score 500' })
  screen.getByRole('button', { name: 'December 29, not played yet' })
})

test('a game finished after midnight counts for the day it started', () => {
  render(<App />)
  click(/^Play today/)
  click('Play')
  wait(120_000)
  playAll(DECK)
  expect(dailyScore(TODAY)).toBeGreaterThan(0)
  expect(dailyScore('2026-12-29')).toBeUndefined()
})

test("a friend's daily link counts, but not in another mode", () => {
  const open = (link: string) => {
    cleanup()
    window.history.replaceState(null, '', link)
    render(<App />)
  }
  const timed = generateDeck({ ...MODES.timeAttack.settings, rulesetId: 'englishGermanRules' }, DECK.seed)
  open(deckLink('', timed, 'timeAttack', 5))
  screen.getByText(/^Time Attack · 90 seconds/)
  open(deckLink('', DECK, 'practice', 5))
  screen.getByRole('heading', { name: 'Daily deck · 28 Dec' })
  screen.getByText('You’ve been challenged')
  click('Play')
  playAll(DECK)
  expect(dailyScore(TODAY)).toBeGreaterThan(0)
})

test('the calendar plays missed days, shows finished ones and locks the future', () => {
  saveDailyScore('2026-12-05', 612)
  render(<App />)
  click('All past days')
  screen.getByRole('heading', { name: 'December 2026' })
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Next month' }).disabled).toBe(true)
  expect(screen.queryByRole('button', { name: /^29/ })).toBeNull()

  click('5, score 612')
  screen.getByRole('button', { name: 'Play again for fun' })
  // It leads back to where the deck was chosen.
  click('Back')
  click('4, missed')
  click('Play')
  playAll(dailyDeck('2026-12-04', 'englishGermanRules'))
  expect(dailyScore('2026-12-04')).toBeGreaterThan(0)
})

test('the home screen shows the last five days, and plays the ones you missed', () => {
  vi.setSystemTime(new Date(2027, 0, 2))
  saveDailyScore('2026-12-30', 702)
  render(<App />)
  const days = within(screen.getByRole('group', { name: 'Recent daily decks' })).getAllByRole('button')
  expect(days.map((day) => day.textContent)).toEqual(['Tue 29–', 'Wed 30702', 'Thu 31–', 'Fri 1–', 'Today•'])
  click('December 30, 2026, score 702')
  screen.getByRole('button', { name: 'Play again for fun' })
  click('Back to home')
  click('January 1, missed')
  click('Play')
  playAll(dailyDeck('2027-01-01', 'englishGermanRules'))
  expect(dailyScore('2027-01-01')).toBeGreaterThan(0)
})

test('the calendar shows how each number of a day went', () => {
  const deck = dailyDeck('2026-12-26', 'englishGermanRules')
  saveDailyScore('2026-12-05', 612)
  render(<App />)
  click('All past days')
  click('26, missed')
  click('Play')
  for (const key of ['1', 'Enter']) fireEvent.keyDown(document.body, { key })
  playAll(deck)
  cleanup()
  window.history.replaceState(null, '', '/past-days')
  render(<App />)
  const day = screen.getByRole('button', { name: /^26, score \d+, 9 fast, 1 retried$/ })
  expect([...day.querySelectorAll('i')].map(({ className }) => className)).toEqual(['retried', ...Array(9).fill('fast')])
  click('Back')
  // The home screen has the same tile.
  expect(screen.getByRole('button', { name: /^December 26, score \d+, 9 fast, 1 retried$/ }).querySelectorAll('i')).toHaveLength(10)
  click('All past days')
  // Without saved details, there's only the score.
  expect(screen.getByRole('button', { name: '5, score 612' }).querySelector('i')).toBeNull()
})

test('the calendar moves between months, starting with the first', () => {
  vi.setSystemTime(new Date(2027, 1, 3))
  saveDailyScore('2026-12-30', 702)
  render(<App />)
  click('All past days')
  screen.getByRole('heading', { name: 'February 2027' })
  click('Previous month')
  click('Previous month')
  screen.getByRole('heading', { name: 'December 2026' })
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Previous month' }).disabled).toBe(true)
})
