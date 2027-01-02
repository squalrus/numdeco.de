// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import type { RulesetId } from '../numbers/numberToWords'
import { deckLink } from '../share/links'
import { challengeAt, generateDeck, type PickedDeck } from '../decks/deck'
import { deckId } from '../decks/ids'
import { startGame } from '../game/game'
import { MODES } from '../game/modes'
import { addToHistory } from '../results/history'
import { dailyDeck } from './daily'
import { parseDayRequest, type DayCounts } from './dayCounts'
import { forgetOtherDecks } from './sending'

const picked = (values: number[], rulesetId: RulesetId = 'englishGermanRules'): PickedDeck => ({
  kind: 'picked',
  challenges: values.map((value) => ({ value, rulesetId })),
})
const DECK = picked([5, 42])
const PICKED_ID = deckId(DECK, 'practice')
const GENERATED = generateDeck({ ...MODES.practice.settings, rulesetId: 'englishGermanRules' }, 7)
const ID = deckId(GENERATED, 'practice')

/** Everything sent about daily decks: the changes, and the addresses asked for. */
let sent: { action: string; day: string }[] = []
let asked: string[] = []
/** The random code of each message in sent. */
let codes: unknown[] = []
/** The status for the next requests. Undefined means no connection. */
let status: number | undefined
/** Everyone's counts of each day. */
let counts: DayCounts

beforeEach(() => {
  sent = []
  asked = []
  codes = []
  status = 200
  counts = { completed: 41, likes: 7 }
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const path = /\/decks(.*)$/.exec(url)?.[1]
    if (path === undefined || status === undefined) throw new Error('No network in tests')
    if (init?.method === 'POST') {
      const body = JSON.parse(init.body as string)
      // The server has to understand whatever the site sends.
      expect(parseDayRequest(body, new Date())).toMatchObject(body)
      const { once, ...rest } = body
      codes.push(once)
      sent.push(rest)
      return new Response(null, { status: status === 200 ? 204 : status })
    }
    asked.push(path)
    if (path.startsWith('?day=')) return Response.json(counts, { status })
    if (path.startsWith('?month=')) return Response.json([{ day: '2026-12-05', completed: 12_345, likes: 2 }, { day: '2026-12-06', completed: 3, likes: 0 }], { status })
    throw new Error(`The server has no ${path}`)
  })
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve))))
const open = async (address: string) => {
  cleanup()
  window.history.replaceState(null, '', address)
  render(<App />)
  await settle()
}
const click = async (name: string | RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }))
  await settle()
}
const type = async (value: number) => {
  for (const key of [...String(value), 'Enter']) fireEvent.keyDown(document.body, { key })
  await settle()
}
const actions = () => sent.map(({ action }) => action)
const playNumbers = async () => {
  for (let i = 0; i < 10; i++) await type(challengeAt(GENERATED, i)!.value)
}

test('the home screen shows today’s likes, but only the deck’s page can change them', async () => {
  await open('/')
  screen.getByText('7 likes')
  screen.getByText('Played 41')
  expect(screen.queryByRole('button', { name: 'Like this deck' })).toBeNull()
  await click(/^Play today/)
  screen.getByText('7 likes')
  // Not before it's played.
  expect(screen.queryByRole('button', { name: 'Like this deck' })).toBeNull()
})

test.each(['', '?published=1'])('a hand-picked deck never reaches the server, even if its link ends in %j', async (search) => {
  await open(`/d/${PICKED_ID}${search}`)
  await click('Play')
  await type(5)
  await type(42)
  screen.getByText('2 fast')
  expect(screen.queryByRole('button', { name: 'Like this deck' })).toBeNull()
  expect(sent).toEqual([])
  expect(asked).toEqual([])
})

test.each(['', '?published=1'])('a generated deck can’t be liked and never reaches the server, even if its link ends in %j', async (search) => {
  await open(`/d/${ID}${search}`)
  await click('Play')
  await playNumbers()
  screen.getByText('10 fast')
  expect(screen.queryByRole('button', { name: 'Like this deck' })).toBeNull()
  expect([sent, asked]).toEqual([[], []])
  // Older links said whether a deck was listed. New ones don't.
  expect(deckLink('', GENERATED, 'practice', 0)).toBe(`/d/${ID}`)
})

test('a daily deck can be liked once it’s played, and the server only hears its day', async () => {
  const day = '2026-12-28'
  const deck = dailyDeck(day, 'englishGermanRules')
  await open(deckLink('', deck, 'practice', 0))
  expect(screen.queryByRole('button', { name: 'Like this deck' })).toBeNull()
  await click('Play')
  for (let i = 0; i < 10; i++) await type(challengeAt(deck, i)!.value)
  // Once for the deck's page, and once for the result.
  expect(asked).toEqual([`?day=${day}`, `?day=${day}`])
  screen.getByText('7 likes')
  screen.getByText('Played 41, including you')
  await click('Like this deck')
  screen.getByText('8 likes, including yours')
  expect(sent).toEqual([
    { action: 'completed', day },
    { action: 'liked', day },
  ])

  // It's remembered, so this browser only counts once, but can take it back.
  await open(deckLink('', deck, 'practice', 0))
  const button = screen.getByRole('button', { name: 'Like this deck' })
  expect(button.getAttribute('aria-pressed')).toBe('true')
  await click('Like this deck')
  expect(sent.at(-1)).toEqual({ action: 'unliked', day })
  expect(screen.queryByText(/including yours/)).toBeNull()

  // A replay doesn't count as finished again.
  await click('Play again for fun')
  for (let i = 0; i < 10; i++) await type(challengeAt(deck, i)!.value)
  expect(actions()).toEqual(['completed', 'liked', 'unliked'])
})

const DAY = '2026-12-28'
const DAILY = dailyDeck(DAY, 'englishGermanRules')
const finishDaily = async () => {
  await open(deckLink('', DAILY, 'practice', 0))
  await click('Play')
  for (let i = 0; i < 10; i++) await type(challengeAt(DAILY, i)!.value)
}

test.each(['quitting', 'leaving the page'])('%s after an answer counts a daily deck as played, once, but not before one', async (how) => {
  const leave = async () => {
    if (how === 'quitting') return click('Quit')
    act(() => void window.dispatchEvent(new Event('pagehide')))
    await settle()
  }
  await open(deckLink('', DAILY, 'practice', 0))
  await click('Play')
  await leave()
  expect(sent).toEqual([])
  await click('Play')
  await type(1)
  await leave()
  expect(sent).toEqual([{ action: 'completed', day: DAY }])
  // Finishing it later is only a replay.
  await click('Play again for fun')
  for (let i = 0; i < 10; i++) await type(challengeAt(DAILY, i)!.value)
  screen.getByText('Replay finished')
  expect(sent).toHaveLength(1)
})

test.each([500, 429])('a finished game and a like the server answers with %s are sent again, in order and with the same codes', async (problem) => {
  status = problem
  await finishDaily()
  await click('Like this deck')
  // The like waits for the finished game, which is tried again first.
  expect(actions()).toEqual(['completed', 'completed'])
  expect(codes[1]).toBe(codes[0])
  status = 200
  await open('/')
  expect(actions().slice(2)).toEqual(['completed', 'liked'])
  expect(codes[2]).toBe(codes[0])
  expect(codes[3]).not.toBe(codes[0])
  await open('/')
  expect(sent).toHaveLength(4)
})

test('a game finished offline is sent once the connection is back', async () => {
  status = undefined
  await finishDaily()
  expect(sent).toEqual([])
  status = 200
  window.dispatchEvent(new Event('online'))
  await settle()
  expect(sent).toEqual([{ action: 'completed', day: DAY }])
  window.dispatchEvent(new Event('online'))
  await settle()
  expect(sent).toHaveLength(1)
})

test('gives up on a message once the server may have forgotten its code', async () => {
  const message = (once: string, days: number) => ({ once: once.repeat(32), at: Date.now() - days * 86_400_000, body: { action: 'completed', day: DAY } })
  localStorage.setItem('unsent', JSON.stringify([message('a', 31), message('b', 29), 'nonsense']))
  await open('/')
  expect(codes).toEqual(['b'.repeat(32)])
})

test('a daily deck’s ID never reaches the server, even if its link says it’s listed', async () => {
  const id = deckId(dailyDeck('2026-12-28', 'englishGermanRules'), 'practice')
  await open(`/d/${id}?published=1`)
  await click('Play')
  await click('Quit')
  expect(sent).toEqual([])
  expect(new Set(asked)).toEqual(new Set(['?day=2026-12-28']))
})

test('a deck nobody has played or liked shows zeros', async () => {
  counts = { completed: 0, likes: 0 }
  await open('/')
  screen.getByText('Played 0')
  screen.getByText('0 likes')
  // Without an answer, there's nothing to show.
  status = undefined
  await open('/')
  expect(screen.queryByText('0 likes')).toBeNull()
})

test('large counts have separators, as each language writes them', async () => {
  counts = { completed: 12_000, likes: 3_001 }
  await open('/')
  screen.getByText('3,001 likes')
  screen.getByText('Played 12,000')
  await open('/de/')
  screen.getByText('Gefällt: 3.001')
  screen.getByText('Gespielt: 12.000')
})

test('deletes what older versions saved about decks that weren’t daily ones, and nothing else', () => {
  const message = (body: object, i: number) => ({ once: String(i).repeat(32), at: Date.now(), body })
  const daily = message({ action: 'completed', day: DAY }, 3)
  localStorage.setItem('myDecks', JSON.stringify({ format: 1, decks: [[1, 'Mine', PICKED_ID, 1]] }))
  localStorage.setItem('publishedDecks', JSON.stringify({ format: 1, decks: [{ id: ID, told: ['liked'] }] }))
  localStorage.setItem('unsent', JSON.stringify([message({ action: 'liked', id: PICKED_ID }, 1), message({ action: 'liked', id: ID }, 2), daily]))
  const kept = { likedDays: JSON.stringify([DAY]), theme: 'dark' }
  for (const [key, value] of Object.entries(kept)) localStorage.setItem(key, value)
  for (let i = 0; i < 2; i++) forgetOtherDecks()
  expect({ ...localStorage }).toEqual({ ...kept, unsent: JSON.stringify([daily]) })
})

test('has nothing to delete for a new player', () => {
  forgetOtherDecks()
  expect(localStorage).toHaveLength(0)
})

test('the Daily page shows how many played and liked each day, with one request for a month', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2027, 0, 8))
  await open('/daily')
  expect(asked.filter((path) => path.startsWith('?month='))).toEqual(['?month=2027-01', '?month=2026-12'])
  // Older days of a month that's already there need no other request.
  await click('Show older days')
  expect(asked.filter((path) => path.startsWith('?month='))).toHaveLength(2)
  expect(screen.getByRole('button', { name: 'Sat 5 Dec, missed, Played 12,345, 2 likes' }).textContent).toContain('12,345')
  screen.getByRole('button', { name: 'Sun 6 Dec, missed, Played 3, 0 likes' })
  screen.getByRole('button', { name: 'Mon 7 Dec, missed, Played 0, 0 likes' })
  // A day the player played and liked says so, and fills in both icons.
  localStorage.setItem('dailyScores', JSON.stringify({ '2026-12-05': 700 }))
  localStorage.setItem('likedDays', JSON.stringify(['2026-12-05']))
  await open('/daily')
  await click('Show older days')
  const own = screen.getByRole('button', { name: 'Sat 5 Dec, 700 points, Played 12,345, including you, 2 likes, including yours' })
  expect(own.querySelectorAll('.own .icon [fill="currentColor"]')).toHaveLength(2)
  expect(screen.getByRole('button', { name: 'Sun 6 Dec, missed, Played 3, 0 likes' }).querySelector('.own')).toBeNull()
  // Without an answer, the page still works.
  status = undefined
  await open('/daily')
  screen.getByRole('button', { name: 'Thu 7 Jan, missed' })
  vi.useRealTimers()
})

test('Stats shows the counts of the daily decks among the games, and asks for nothing without any', async () => {
  const months = () => asked.filter((path) => path.startsWith('?month='))
  await open('/stats')
  expect(months()).toEqual([])
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 8))
  const save = (day: string, quit: boolean) =>
    addToHistory({ ...startGame(dailyDeck(day, 'german'), { rounds: 1 }, 0), score: 700, marks: ['fast'], finishedAt: 1_000, quit }, 'practice', false)
  save('2026-12-05', false)
  save('2026-12-06', true)
  localStorage.setItem('likedDays', JSON.stringify(['2026-12-05']))
  await open('/stats')
  expect(months()).toEqual(['?month=2026-12'])
  const tile = screen.getByRole('button', { name: /^Daily deck · 5 Dec, 700 points, .*Played 12,345, including you, 2 likes, including yours$/ })
  expect(tile.textContent).toContain('12,345')
  screen.getByRole('button', { name: /^Daily deck · 6 Dec, .*Played 3, including you, 0 likes, Quit$/ })
  // Without an answer, the tile shows its own facts.
  status = undefined
  await open('/stats')
  expect(screen.getByRole('button', { name: /^Daily deck · 5 Dec, / }).textContent).toContain('1.0 s · 0%')
  vi.useRealTimers()
})

test('the last days on the home screen show the same counts, also across two months', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 8))
  localStorage.setItem('dailyScores', JSON.stringify({ '2026-12-05': 700 }))
  localStorage.setItem('likedDays', JSON.stringify(['2026-12-05']))
  await finishDaily()
  await open('/')
  screen.getByRole('button', { name: 'Sat 5 Dec, 700 points, Played 12,345, including you, 2 likes, including yours' })
  screen.getByRole('button', { name: 'Sun 6 Dec, missed, Played 3, 0 likes' })
  asked = []
  vi.setSystemTime(new Date(2027, 0, 2))
  await open('/')
  expect(asked.filter((path) => path.startsWith('?month='))).toEqual(['?month=2027-01', '?month=2026-12'])
  vi.useRealTimers()
})

test('a button above the days opens the meaning of every symbol', async () => {
  await open('/daily')
  expect(screen.queryByText('Retried')).toBeNull()
  await click('What the symbols mean')
  const legend = screen.getByRole('dialog', { name: 'What the symbols mean' })
  expect(legend.querySelectorAll('li')).toHaveLength(9)
  screen.getByText('Retried')
  await click('Close')
  expect(screen.queryByRole('dialog')).toBeNull()
})
