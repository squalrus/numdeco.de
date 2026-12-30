// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { saveDailyScore } from '../daily/daily'
import type { Deck } from '../decks/deck'
import type { Mark } from '../game/game'
import { startGame } from '../game/game'
import { addToHistory, pastGames, type PastGame } from './history'
import { dailyRuns, missedNumbers, recentWeeks, statsByLength } from './progress'

/** A Wednesday. */
const TODAY = '2026-12-30'

const picked = (...values: number[]): Deck => ({
  kind: 'picked',
  challenges: values.map((value) => ({ value, rulesetId: 'german' })),
})
const past = (deck: Deck, marks: Mark[], more: Partial<PastGame> = {}): PastGame => ({
  deck,
  modeId: 'practice',
  at: new Date(2026, 11, 30, 12).getTime(),
  ms: marks.length * 1_000,
  accuracy: 100,
  marks,
  score: 0,
  replay: false,
  ...more,
})

beforeEach(() => {
  localStorage.setItem('introSeen', '1')
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 30, 12))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

test('missed numbers: most often first, then the newest, without replays', () => {
  const games = [
    past(picked(47, 512), ['retried', 'retried']),
    past(picked(99), ['retried'], { replay: true }),
    past(picked(47, 21, 33), ['retried', 'fast', 'retried']),
  ]
  expect(missedNumbers(games, 5).map(({ value, times }) => [value, times])).toEqual([[47, 2], [512, 1], [33, 1]])
  expect(missedNumbers(games, 1)).toHaveLength(1)
})

test('counts each length of number on its own', () => {
  const games = [past(picked(512, 47, 21), ['slow', 'retried', 'fast']), past(picked(33), ['retried'], { replay: true })]
  expect(statsByLength(games)).toEqual([
    { digits: 2, numbers: 2, firstTime: 50 },
    { digits: 3, numbers: 1, firstTime: 100 },
  ])
})

test('weeks start on Monday, and end with this one', () => {
  const on = (month: number, date: number, hour: number) => ({ at: new Date(2026, month - 1, date, hour).getTime() })
  const weeks = recentWeeks(
    [
      past(picked(1, 2), ['fast', 'retried'], on(12, 28, 0)),
      past(picked(1), ['fast'], { ...on(12, 27, 23), ms: 3_000 }),
      past(picked(1), ['retried'], { ...on(12, 27, 23), replay: true }),
      past(picked(1), ['fast'], on(1, 1, 12)),
    ],
    TODAY,
  )
  expect(weeks).toHaveLength(12)
  expect(weeks[0]).toEqual({ day: '2026-10-12', firstTime: undefined, msPerNumber: undefined })
  expect(weeks.slice(-2)).toEqual([
    { day: '2026-12-21', firstTime: 100, msPerNumber: 3_000 },
    { day: '2026-12-28', firstTime: 50, msPerNumber: 1_000 },
  ])
  // On a Sunday and a Monday too.
  expect(recentWeeks([], '2027-01-03').at(-1)!.day).toBe('2026-12-28')
  expect(recentWeeks([], '2027-01-04').at(-1)!.day).toBe('2027-01-04')
})

test('daily decks in a row last until a day is over without a score', () => {
  expect(dailyRuns(TODAY)).toEqual({ current: 0, longest: 0 })
  for (const day of ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-28', '2026-12-29']) saveDailyScore(day, 1)
  expect(dailyRuns(TODAY)).toEqual({ current: 2, longest: 3 })
  expect(dailyRuns('2026-12-31')).toEqual({ current: 0, longest: 3 })
  saveDailyScore(TODAY, 1)
  expect(dailyRuns(TODAY)).toEqual({ current: 3, longest: 3 })
  // Into the new year.
  saveDailyScore('2026-12-31', 1)
  saveDailyScore('2027-01-01', 1)
  expect(dailyRuns('2027-01-01')).toEqual({ current: 5, longest: 5 })
})

test('Stats shows progress, lengths and missed numbers, in German too', () => {
  const save = (deck: Deck, marks: Mark[]) =>
    addToHistory({ ...startGame(deck, {}, 0), marks, round: marks.length, finishedAt: 6_800 }, 'practice', false)
  save(picked(47, 512), ['retried', 'fast'])
  expect(pastGames()).toHaveLength(1)
  saveDailyScore(TODAY, 1)
  window.history.replaceState(null, '', '/stats')
  render(<App />)
  expect(screen.getAllByText('1 day')).toHaveLength(2)
  const spoken = (name: string) => screen.getByRole('slider', { name }).getAttribute('aria-valuetext')
  expect(spoken('Progress by week, Right first time')).toBe('This week: 50%')
  fireEvent.click(screen.getByRole('button', { name: 'Time per number' }))
  expect(spoken('Progress by week, Time per number')).toBe('This week: 3.4 s')
  const missed = within(screen.getByRole('heading', { name: 'Numbers missed most' }).parentElement!)
  missed.getByText('47')
  missed.getByText('siebenundvierzig')
  missed.getByText('Missed once')

  cleanup()
  window.history.replaceState(null, '', '/de/stats')
  render(<App />)
  screen.getByRole('heading', { name: 'Statistik' })
  fireEvent.click(screen.getByRole('button', { name: 'Zeit pro Zahl' }))
  expect(spoken('Fortschritt pro Woche, Zeit pro Zahl')).toBe('Diese Woche: 3,4 s')
})
