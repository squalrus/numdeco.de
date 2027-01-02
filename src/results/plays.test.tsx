// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { dailyDeck } from '../daily/daily'
import { challengeAt, generateDeck, type Deck } from '../decks/deck'
import { startGame, submitAnswer, type Game } from '../game/game'
import { MODES, type ModeId } from '../game/modes'
import { RULESETS } from '../numbers/numberToWords'
import { addDuelToHistory, addToHistory, pastDuels, pastGames } from './history'
import { topOf } from './DayGraph'
import { bestDayOf, bestScores, overviewOf } from './overview'
import { addPlay, countPlay, recentPlays, totalOf } from './plays'

const TODAY = '2026-12-28'
const PICKED: Deck = { kind: 'picked', challenges: [{ value: 21, rulesetId: 'german' }] }
const deckFor = (modeId: ModeId) => generateDeck({ ...MODES[modeId].settings, rulesetId: 'german' }, 5)

function finish(deck: Deck): Game {
  return submitAnswer(startGame(deck, { rounds: 1 }, 0), String(challengeAt(deck, 0)!.value), 1_000)
}
const at = (month: number, date: number) => vi.setSystemTime(new Date(2026, month - 1, date, 12))
const today = () => recentPlays(TODAY).at(-1)!.counts
/** The tiles at the top of Stats, without those of the daily decks in a row. */
const cards = () =>
  [...document.querySelector('.stat-cards')!.children].map(
    (card) => `${card.querySelector('dt')!.textContent} ${card.querySelector('dd .visually-hidden')!.textContent}`,
  )

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  at(12, 28)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

test('counts finished games by day and type', () => {
  at(12, 27)
  addPlay(finish(deckFor('practice')), 'practice')
  at(12, 28)
  addPlay(finish(dailyDeck(TODAY, 'german')), 'practice')
  addPlay(finish(deckFor('timeAttack')), 'timeAttack')
  addPlay(finish(deckFor('endless')), 'endless')
  addPlay(finish(PICKED), 'practice')
  addPlay(finish(PICKED), 'practice')
  addPlay(startGame(PICKED, { rounds: 1 }, 0), 'practice')
  const days = recentPlays(TODAY)
  expect(days).toHaveLength(30)
  expect(days[0]!.day).toBe('2026-11-29')
  expect(days.at(-2)).toEqual({ day: '2026-12-27', counts: [0, 1, 0, 0, 0, 0] })
  expect(days.at(-1)).toEqual({ day: TODAY, counts: [1, 0, 1, 1, 2, 0] })
})

test('starts from the games already in the history, and counts more than it holds', () => {
  addToHistory(finish(PICKED), 'practice', false)
  expect(totalOf(today())).toBe(1)
  for (let i = 0; i < 205; i++) {
    addPlay(finish(PICKED), 'practice')
    addToHistory(finish(PICKED), 'practice', true)
  }
  expect(totalOf(today())).toBe(206)
})

test('keeps counts saved before there were duels', () => {
  localStorage.setItem('plays', `{"format":1,"days":{"${TODAY}":[1,2,0,0,0]}}`)
  countPlay('duel')
  expect(today()).toEqual([1, 2, 0, 0, 0, 1])
})

test('a duel saved before duels had patterns still counts', () => {
  const duel = ['duel', Date.now(), 4, 2, 4, 2, 1, 0, 'german']
  localStorage.setItem('history', JSON.stringify({ format: 1, games: [duel] }))
  expect(pastDuels()).toMatchObject([{ points: 4, best: 2, won: true, marks: [] }])
})

test('Stats lists duels among the other games, and leaves them out of its numbers', () => {
  addToHistory(finish(deckFor('practice')), 'practice', false)
  const standings = [{ id: 'a', name: 'Anna', points: 2, marks: ['fast' as const, 'slow' as const, 'retried' as const, 'fast' as const] }, { id: 'b', name: 'Ben', points: 4, marks: [] }]
  const duel = { number: 1, round: 6, elapsed: 0, target: 4, rulesetId: 'german' as const, standings, isOver: true, winnerId: 'b' }
  addDuelToHistory(duel, 'a')
  expect(pastGames()).toHaveLength(1)
  expect(pastDuels()).toHaveLength(1)
  expect(localStorage.getItem('history')).not.toContain('Ben')
  expect(today()).toEqual([0, 1, 0, 0, 0, 1])
  window.history.replaceState(null, '', '/stats')
  render(<App />)
  expect(cards()).toEqual(['All your games 2', 'Practice 1', 'Duel 1', 'Numbers solved 4', 'Time played 1 min'])
  expect(screen.getByRole('slider', { name: 'Duels won and lost' }).getAttribute('aria-valuetext')).toBe('Mon 28 Dec: 1 duel, Won 0, Lost 1')
  const tile = screen.getByRole('img', { name: 'Duel, 2 : 4 points, 2 fast, 1 slow, 1 retried, Lost · 2 players' })
  expect([...tile.querySelectorAll('.played-squares svg')].map((mark) => mark.getAttribute('class'))).toEqual(['fast', 'slow', 'retried', 'fast'])
  // Each tile has its type's colour in the corner.
  expect([...document.querySelectorAll('.past-games .type-corner')].map(({ classList }) => classList[1]).sort()).toEqual(['duel', 'practice'])
})

test('personal bests say their ruleset only if there are several', () => {
  const best = [1, 800, 100, 60_000, 10, 70]
  const bests = (stats: object) => {
    cleanup()
    localStorage.setItem('stats', JSON.stringify({ format: 3, stats }))
    window.history.replaceState(null, '', '/stats')
    render(<App />)
    return [...document.querySelectorAll('.bests .played-foot')].map((facts) => facts.textContent)
  }
  expect(bests({ 'practice:german': best })).toEqual(['1 deck · 60.0 s · 100%'])
  expect(bests({ 'practice:german': best, 'practice:englishGermanRules': best }).sort()).toEqual(
    [RULESETS.german.name, RULESETS.englishGermanRules.name].map((name) => `${name} · 1 deck · 60.0 s · 100%`).sort(),
  )
})

test('forgets days more than 30 days ago', () => {
  at(11, 28)
  addPlay(finish(PICKED), 'practice')
  at(12, 28)
  addPlay(finish(PICKED), 'practice')
  expect(Object.keys((JSON.parse(localStorage.getItem('plays')!) as { days: object }).days)).toEqual([TODAY])
})

test.each(['nonsense', 'null', '{"format":2,"days":{}}', `{"format":1,"days":{"${TODAY}":[1,"x"]}}`])(
  'survives saved counts of %s',
  (saved) => {
    localStorage.setItem('plays', saved)
    expect(totalOf(today())).toBe(0)
  },
)

test('the top of the graph is a round number with a whole half', () => {
  expect([1, 2, 3, 5, 7, 11, 41, 100, 101].map(topOf)).toEqual([2, 2, 4, 6, 10, 20, 60, 100, 200])
})

test('adds up the history, and finds the best first try of each day', () => {
  expect(overviewOf([])).toBeUndefined()
  const daily = dailyDeck(TODAY, 'german')
  const save = (deck: Deck, score: number, replay = false, quit = false) =>
    addToHistory({ ...finish(deck), score, quit, marks: ['fast', 'retried'] }, 'practice', replay)
  save(deckFor('practice'), 300)
  save(deckFor('practice'), 500)
  save(deckFor('practice'), 900, true)
  save(deckFor('practice'), 800, false, true)
  save(daily, 700)
  save(PICKED, 999)
  const games = pastGames()
  expect(overviewOf(games)).toEqual({ games: 6, numbers: 12, firstTime: 50, ms: 6_000 })
  expect(bestScores(games, 'practice', TODAY).slice(-2)).toEqual([{ day: '2026-12-27', score: undefined }, { day: TODAY, score: 500 }])
  expect(bestScores(games, 'daily', TODAY).at(-1)!.score).toBe(700)
  expect([bestDayOf([{ score: 3 }, { score: 3 }, {}]), bestDayOf([{ score: 0 }]), bestDayOf([{}])]).toEqual([1, 0, -1])
})

test('Stats shows cards, and the best scores of one type of game at a time', () => {
  addToHistory({ ...finish(deckFor('practice')), score: 612 }, 'practice', false)
  at(12, 27)
  addToHistory({ ...finish(deckFor('endless')), score: 4_120 }, 'endless', false)
  at(12, 28)
  window.history.replaceState(null, '', '/stats')
  render(<App />)
  expect(cards()).toEqual(['All your games 2', 'Practice 1', 'Endless 1', 'Numbers solved 2', 'Time played 1 min'])
  screen.getByText('The last 200 games are stored in this browser.')
  fireEvent.click(screen.getByRole('button', { name: 'Best score' }))
  screen.getByText('612 points')
  expect(screen.getByRole('slider', { name: 'Day by day, Best score, Practice' }).getAttribute('aria-valuetext')).toBe('Mon 28 Dec: 612 points')
  fireEvent.click(screen.getByRole('button', { name: 'Endless' }))
  screen.getByText('4120 points')
  expect(screen.getByRole('slider', { name: 'Day by day, Best score, Endless' }).getAttribute('aria-valuetext')).toBe('Mon 28 Dec: No score')
})

test('Stats shows the graph, and the arrow keys read out each day', () => {
  window.history.replaceState(null, '', '/stats')
  render(<App />)
  expect(screen.queryByRole('slider')).toBeNull()
  cleanup()

  at(12, 27)
  addPlay(finish(deckFor('practice')), 'practice')
  at(12, 28)
  addPlay(finish(PICKED), 'practice')
  addPlay(finish(PICKED), 'practice')
  render(<App />)
  screen.getByRole('heading', { name: 'Day by day' })
  screen.getByText('3 games')
  const graph = screen.getByRole('slider', { name: 'Day by day, Games' })
  const spoken = () => graph.getAttribute('aria-valuetext')
  expect(spoken()).toBe('Mon 28 Dec: 2 games, Hand-picked deck 2')
  fireEvent.keyDown(graph, { key: 'ArrowLeft' })
  expect(spoken()).toBe('Sun 27 Dec: 1 game, Practice 1')
  screen.getByText('1 game')
  fireEvent.keyDown(graph, { key: 'Home' })
  expect(spoken()).toBe('Sun 29 Nov: 0 games')
  fireEvent.keyDown(graph, { key: 'Escape' })
  screen.getByText('3 games')
})
