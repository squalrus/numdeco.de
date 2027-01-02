// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { dailyDeck, lastDays, saveDailyScore } from '../daily/daily'
import { challengeAt, type Deck } from '../decks/deck'
import { highestScore } from '../game/grade'
import type { Mark } from '../game/game'
import { startGame } from '../game/game'
import { addToHistory, pastGames, type PastDuel, type PastGame } from './history'
import { DAILY_TOP, dailyDays, gradeStats, markShares, recentDuels, recentProgress, statsByLength } from './progress'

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
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 30, 12))
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

test('counts each length of number on its own', () => {
  const games = [past(picked(512, 47, 21), ['slow', 'retried', 'fast']), past(picked(33), ['retried'], { replay: true })]
  expect(statsByLength(games)).toEqual([
    { digits: 2, numbers: 2, firstTime: 50 },
    { digits: 3, numbers: 1, firstTime: 100 },
  ])
})

test('adds up the first tries of each day, and of all 30', () => {
  const on = (month: number, date: number, hour: number) => ({ at: new Date(2026, month - 1, date, hour).getTime() })
  const { days, overall } = recentProgress(
    [
      past(picked(1, 2), ['fast', 'retried'], on(12, 30, 0)),
      past(picked(1), ['fast'], { ...on(12, 29, 23), ms: 4_000 }),
      past(picked(1), ['retried'], { ...on(12, 29, 23), replay: true }),
      // A day too early.
      past(picked(1), ['retried'], on(11, 30, 23)),
    ],
    TODAY,
  )
  expect(days).toHaveLength(30)
  expect(days[0]).toEqual({ day: '2026-12-01', firstTime: undefined, msPerNumber: undefined })
  expect(days.slice(-2)).toEqual([
    { day: '2026-12-29', firstTime: 100, msPerNumber: 4_000 },
    { day: TODAY, firstTime: 50, msPerNumber: 1_000 },
  ])
  expect(overall).toMatchObject({ numbers: 3, firstTime: 67, ms: 6_000 })
  expect(recentProgress([], TODAY).overall).toBeUndefined()
})

test('every daily deck fits in its graph, even when played perfectly', () => {
  const highest = lastDays('2028-12-31', 761).map((day) => {
    const deck = dailyDeck(day, 'german')
    return highestScore(Array.from({ length: 10 }, (_, i) => challengeAt(deck, i)!))
  })
  expect(Math.max(...highest)).toBeLessThanOrEqual(DAILY_TOP)
  // The most digits each of the ten numbers can have.
  const longest = [4, 4, 5, 5, 6, 6, 7, 7, 7, 7].map((digits) => ({ value: 10 ** (digits - 1), rulesetId: 'german' as const }))
  expect(highestScore(longest)).toBe(1_746)
})

test('Stats draws the daily decks’ scores as a line with a gap for each missed day', () => {
  for (const [day, score] of [['2026-11-30', 999], ['2026-12-26', 300], ['2026-12-27', 500], ['2026-12-29', 400]] as const) saveDailyScore(day, score)
  window.history.replaceState(null, '', '/stats')
  render(<App />)
  const graph = screen.getByRole('slider', { name: 'Daily deck scores' })
  screen.getByText('500 points')
  expect(graph.querySelector('.graph-line.top')!.textContent).toBe('1800')
  expect(graph.querySelectorAll('.graph-dot')).toHaveLength(3)
  expect([...graph.querySelectorAll('polyline')].map((line) => line.getAttribute('points')!.split(' ').length)).toEqual([2, 1])
  expect(graph.getAttribute('aria-valuetext')).toBe('Wed 30 Dec: No score')
  fireEvent.keyDown(graph, { key: 'ArrowLeft' })
  expect(graph.getAttribute('aria-valuetext')).toBe('Tue 29 Dec: 400 points')
})

test('counts the most daily decks in a row, and the share of all of them', () => {
  expect(dailyDays(TODAY)).toEqual({ longest: 0, share: 0 })
  expect(dailyDays('2026-12-01')).toEqual({ longest: 0, share: 0 })
  // The first is from before there were daily decks.
  for (const day of ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-20', '2026-12-21', '2026-12-22']) saveDailyScore(day, 1)
  expect(dailyDays('2026-12-01')).toEqual({ longest: 1, share: 100 })
  // Today can still be played, so it isn't missed.
  expect(dailyDays('2026-12-03')).toEqual({ longest: 2, share: 100 })
  expect(dailyDays('2026-12-04')).toEqual({ longest: 2, share: 66 })
  expect(dailyDays(TODAY)).toEqual({ longest: 3, share: 17 })
  // Catching up on a past day joins two rows, also across the new year.
  for (const day of ['2026-12-31', '2027-01-02']) saveDailyScore(day, 1)
  expect(dailyDays('2027-01-02').longest).toBe(3)
  for (const day of ['2027-01-01', '2026-12-30']) saveDailyScore(day, 1)
  expect(dailyDays('2027-01-02').longest).toBe(4)
})

test('counts the duels won and lost each day, without those that were quit', () => {
  const duel = (date: number, won: boolean, quit = false): PastDuel => ({
    at: new Date(2026, 11, date, 12).getTime(), points: 1, best: 2, target: 3, players: 2, rulesetId: 'german', marks: [], won, quit,
  })
  const days = recentDuels([duel(30, true), duel(30, true), duel(30, false), duel(30, false, true), duel(29, false)], TODAY)
  expect(days).toHaveLength(30)
  expect(days.slice(-3)).toEqual([
    { day: '2026-12-28', won: 0, lost: 0 },
    { day: '2026-12-29', won: 0, lost: 1 },
    { day: TODAY, won: 2, lost: 1 },
  ])
})

test('shares of fast, slow and retried numbers add up to 100%', () => {
  const shares = (games: PastGame[]) => markShares(games).shares.map(({ percent }) => percent)
  expect(markShares([])).toMatchObject({ numbers: 0 })
  expect(shares([])).toEqual([0, 0, 0])
  const games = [past(picked(1, 2, 3), ['fast', 'slow', 'retried']), past(picked(1), ['fast'], { replay: true })]
  expect(markShares(games).numbers).toBe(3)
  expect(shares(games)).toEqual([34, 33, 33])
  expect(shares([past(picked(1, 2), ['fast', 'fast'])])).toEqual([100, 0, 0])
})

test('grades first tries of generated decks, and averages them', () => {
  const daily = dailyDeck(TODAY, 'german')
  const highest = highestScore(Array.from({ length: 10 }, (_, i) => challengeAt(daily, i)!))
  const marks = Array<Mark>(10).fill('fast')
  const scored = (share: number, more: Partial<PastGame> = {}) => past(daily, marks, { score: highest * share, ...more })
  expect(gradeStats([])).toBeUndefined()
  expect(gradeStats([scored(1, { replay: true }), scored(1, { quit: true }), scored(1, { modeId: 'endless' }), past(picked(1, 2, 3, 4, 5), marks.slice(5))])).toBeUndefined()
  const stats = gradeStats([scored(0.95), scored(0.95), scored(0.3)])!
  // 73% on average.
  expect(stats).toMatchObject({ overall: 'A', games: 3 })
  expect(stats.grades).toHaveLength(10)
  expect(stats.grades.filter(({ games }) => games > 0)).toEqual([{ grade: 'S+', games: 2, share: 67 }, { grade: 'F', games: 1, share: 33 }])
})

test('Stats shows the overall grade and the share of each', () => {
  const deck = dailyDeck(TODAY, 'german')
  const score = highestScore(Array.from({ length: 10 }, (_, i) => challengeAt(deck, i)!))
  addToHistory({ ...startGame(deck, {}, 0), score, marks: Array<Mark>(10).fill('fast'), round: 10, finishedAt: 6_800 }, 'practice', false)
  window.history.replaceState(null, '', '/stats')
  render(<App />)
  expect(screen.getByText('Overall grade').parentElement!.querySelector('dd .visually-hidden')!.textContent).toBe('S+')
  const grades = within(screen.getByRole('heading', { name: 'Your grades' }).parentElement!)
  grades.getByText('1 game with a grade')
  expect(grades.getAllByRole('listitem').map((item) => item.textContent).slice(0, 2)).toEqual(['S+ 100%', 'S 0%'])
})

test('Stats shows progress and lengths, in German too', () => {
  const save = (deck: Deck, marks: Mark[]) =>
    addToHistory({ ...startGame(deck, {}, 0), marks, round: marks.length, finishedAt: 6_800 }, 'practice', false)
  save(picked(47, 512), ['retried', 'fast'])
  expect(pastGames()).toHaveLength(1)
  saveDailyScore(TODAY, 1)
  window.history.replaceState(null, '', '/stats')
  render(<App />)
  screen.getByText('1 day')
  expect(screen.getByText('Days played').nextElementSibling!.textContent).toContain('3%')
  const spoken = (name: string) => screen.getByRole('slider', { name }).getAttribute('aria-valuetext')
  fireEvent.click(screen.getByRole('button', { name: 'Right first time' }))
  expect(spoken('Day by day, Right first time')).toBe('Wed 30 Dec: 50%')
  fireEvent.click(screen.getByRole('button', { name: 'Time per number' }))
  expect(spoken('Day by day, Time per number')).toBe('Wed 30 Dec: 3.4 s')
  const speeds = within(screen.getByRole('heading', { name: 'Fast, slow or retried' }).parentElement!)
  expect(speeds.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Fast 50%', 'Slow 0%', 'Retried 50%'])
  const lengths = within(screen.getByRole('heading', { name: 'Right first time by length' }).parentElement!)
  lengths.getByText('2 digits')
  lengths.getByText('3 digits')

  cleanup()
  window.history.replaceState(null, '', '/de/stats')
  render(<App />)
  screen.getByRole('heading', { name: 'Statistik' })
  fireEvent.click(screen.getByRole('button', { name: 'Zeit pro Zahl' }))
  expect(spoken('Tag für Tag, Zeit pro Zahl')).toMatch(/: 3,4 s$/)
})
