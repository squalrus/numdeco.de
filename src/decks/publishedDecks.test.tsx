// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import type { RulesetId } from '../numbers/numberToWords'
import { deckLink } from '../share/links'
import type { PickedDeck } from './deck'
import { deckId } from './ids'
import { dailyDeck } from '../daily/daily'
import { challengeAt, generateDeck } from './deck'
import { MODES } from '../game/modes'
import { forgetPickedDecks } from './publishedDecks'
import { parseDayRequest, parseDeckRequest, type DeckCounts } from './publishing'

const picked = (values: number[], rulesetId: RulesetId = 'englishGermanRules'): PickedDeck => ({
  kind: 'picked',
  challenges: values.map((value) => ({ value, rulesetId })),
})
const DECK = picked([5, 42])
const PICKED_ID = deckId(DECK, 'practice')
const GENERATED = generateDeck({ ...MODES.practice.settings, rulesetId: 'englishGermanRules' }, 7)
const ID = deckId(GENERATED, 'practice')
const COUNTS: DeckCounts = { started: 4, completed: 3, likes: 1 }

/** Everything sent about decks: the changes, and the addresses asked for. */
let sent: { action: string; id: string }[] = []
let asked: string[] = []
/** The random code of each message in sent. */
let codes: unknown[] = []
/** The status for the next requests. Undefined means no connection. */
let status: number | undefined
/** What the list of popular decks holds. */
let popular: unknown[]

beforeEach(() => {
  sent = []
  asked = []
  codes = []
  status = 200
  popular = [{ id: ID, ...COUNTS }]
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const path = /\/decks(.*)$/.exec(url)?.[1]
    if (path === undefined || status === undefined) throw new Error('No network in tests')
    if (init?.method === 'POST') {
      const body = JSON.parse(init.body as string)
      // The server has to understand whatever the site sends.
      expect(parseDeckRequest(body) ?? parseDayRequest(body, new Date())).toMatchObject(body)
      const { once, ...rest } = body
      codes.push(once)
      sent.push(rest)
      return new Response(null, { status: status === 200 ? 204 : status })
    }
    asked.push(path)
    if (path.startsWith('?day=')) return Response.json({ completed: 41, likes: 7 }, { status })
    if (path.startsWith('?month=')) return Response.json([{ day: '2026-12-05', completed: 12_345, likes: 2 }, { day: '2026-12-06', completed: 3, likes: 0 }], { status })
    return Response.json(path.startsWith('?') ? popular : COUNTS, { status })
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
  screen.getByText('Finished 41')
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

test('a listed deck is counted once, from the popular decks to a like', async () => {
  await open('/popular-decks')
  expect(asked.at(-1)).toBe('?language=en&type=all&period=all')
  await click(/^Practice \w{4}-\w{4} 1 like Finished 3$/)
  expect(window.location.search).toBe('?published=1')
  await click('Play')
  await playNumbers()
  expect(actions()).toEqual(['started', 'completed'])
  screen.getByText('1 like')
  await click('Like this deck')
  screen.getByText('2 likes')
  await click('Like this deck')
  expect(actions()).toEqual(['started', 'completed', 'liked', 'unliked'])
  expect(new Set(sent.map(({ id }) => id))).toEqual(new Set([ID]))

  // A replay, or opening it again, adds nothing.
  sent = []
  await open(deckLink('', GENERATED, 'practice', 0))
  await click('Play again for fun')
  await type(1)
  await click('Quit')
  expect(sent).toEqual([])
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
  await click('Like this deck')
  screen.getByText('8 likes')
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

test('starting twice without an answer counts once, and quitting isn’t finishing', async () => {
  await open(`/d/${ID}?published=1`)
  for (let i = 0; i < 2; i++) {
    await click('Play')
    await click('Quit')
  }
  expect(actions()).toEqual(['started'])
})

test('forgets a deck that is no longer listed', async () => {
  status = 404
  await open(`/d/${ID}?published=1`)
  expect(asked).toEqual([`/${ID}`])
  await click('Play')
  expect(sent).toEqual([])
})

test('says when the popular decks can’t be loaded, and tries again', async () => {
  status = undefined
  await open('/popular-decks')
  screen.getByText(/^Couldn’t load the popular decks/)
  status = 200
  await click('Try again')
  screen.getByRole('button', { name: /^Practice \w{4}-\w{4}/ })
})

const playGenerated = async () => {
  await open(deckLink('', GENERATED, 'practice', 0))
  await click('Play')
  await playNumbers()
}

test('a generated deck reaches the server only once it’s liked, which lists it', async () => {
  await playGenerated()
  expect([sent, asked]).toEqual([[], []])
  await click('Like this deck')
  expect(sent).toEqual([{ action: 'liked', id: ID }])
  expect(asked).toEqual([`/${ID}`])
  screen.getByText('1 like')
  // Friends' browsers then know it's listed.
  expect(deckLink('', GENERATED, 'practice', 0)).toBe(`/d/${ID}?published=1`)
  await click('Like this deck')
  expect(actions()).toEqual(['liked', 'unliked'])
  expect(screen.queryByText('1 like')).toBeNull()
})

test('a like the server refuses can be given again', async () => {
  await playGenerated()
  status = 429
  await click('Like this deck')
  screen.getByText('That was a lot at once. Wait a minute and try again.')
  expect(screen.getByRole('button', { name: 'Like this deck' }).getAttribute('aria-pressed')).toBe('false')
  status = 200
  await click('Like this deck')
  expect(actions()).toEqual(['liked', 'liked'])
  expect(screen.queryByText(/^That was a lot/)).toBeNull()
})

test('a daily deck’s ID never reaches the server, even if its link says it’s listed', async () => {
  const id = deckId(dailyDeck('2026-12-28', 'englishGermanRules'), 'practice')
  await open(`/d/${id}?published=1`)
  await click('Play')
  await click('Quit')
  expect(sent).toEqual([])
  expect(new Set(asked)).toEqual(new Set(['?day=2026-12-28']))
})

test('narrows the popular decks down, and opens generated and daily ones', async () => {
  popular = [
    { id: ID, ...COUNTS, recent: 2 },
    { day: '2026-12-05', likes: 9, recent: 1 },
    { day: '2099-01-01', likes: 9, recent: 1 },
  ]
  await open('/popular-decks')
  await click('Practice')
  await click('This week')
  await click('This week')
  expect(asked).toEqual(['all&period=all', 'practice&period=all', 'practice&period=week'].map((rest) => `?language=en&type=${rest}`))
  screen.getByRole('button', { name: /^Practice .* 2 likes$/ })
  // One from a time zone that's ahead isn't open here yet.
  expect(screen.getAllByRole('listitem').filter((item) => item.textContent?.includes('Daily deck'))).toHaveLength(1)
  await click(/^Daily deck \w{4}-\w{4} · 5 Dec 1 like$/)
  expect(window.location.pathname).toBe(`/d/${deckId(dailyDeck('2026-12-05', 'englishGermanRules'), 'practice')}`)
  await open('/popular-decks')
  await click(/^Practice .* 2 likes$/)
  expect(window.location.pathname + window.location.search).toBe(`/d/${ID}?published=1`)
})

test('mixes all types into one top ten, each marked with its type, and shows more of one type', async () => {
  const day = (date: number) => ({ day: `2026-12-${String(date).padStart(2, '0')}`, completed: 6, likes: 2 })
  // An older server may still list hand-picked decks.
  popular = [{ id: PICKED_ID, ...COUNTS }, { id: 'from-later', ...COUNTS }, { id: ID, ...COUNTS }, ...Array.from({ length: 10 }, (_, i) => day(i + 1))]
  await open('/popular-decks')
  const items = () => [...document.querySelectorAll('.popular-list li')]
  expect(items()).toHaveLength(10)
  expect(items().slice(0, 3).map((item) => item.querySelector('.type-corner')!.classList[1])).toEqual(['practice', 'daily', 'daily'])
  screen.getByRole('button', { name: /^Practice \w{4}-\w{4} 1 like Finished 3$/ })
  screen.getByRole('button', { name: /^Daily deck \w{4}-\w{4} · 1 Dec 2 likes Finished 6$/ })
  popular = Array.from({ length: 12 }, (_, i) => day(i + 1))
  await click('Daily deck')
  expect(items()).toHaveLength(12)
})

test('daily decks take at most three of the ten places, unless there are too few others', async () => {
  const days = Array.from({ length: 9 }, (_, i) => ({ day: `2026-12-0${i + 1}`, completed: 9, likes: 0 }))
  const others = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      id: deckId(generateDeck({ ...MODES.practice.settings, rulesetId: 'englishGermanRules' }, 100 + i), 'practice'),
      ...COUNTS,
    }))
  const types = () => [...document.querySelectorAll('.popular-list .type-corner')].map(({ classList }) => classList[1])
  popular = [...days, ...others(8)]
  await open('/popular-decks')
  expect(types()).toEqual([...Array(3).fill('daily'), ...Array(7).fill('practice')])
  popular = [...days, ...others(4)]
  await open('/popular-decks')
  expect(types()).toEqual([...Array(6).fill('daily'), ...Array(4).fill('practice')])
})

test('cards are as wide as their decks are popular, down to one least width from 15th place', async () => {
  const days = (likes: number[]) => likes.map((likes, i) => ({ day: `2026-12-${String(i + 1).padStart(2, '0')}`, completed: 0, likes }))
  const expansions = () =>
    [...document.querySelectorAll<HTMLElement>('.popular-list li')].map((item) => Number(item.style.getPropertyValue('--expansion')))
  popular = days([110, 60, 35, ...Array.from({ length: 12 }, () => 10), 9, 1])
  await open('/popular-decks')
  // Measured from 15th place, even though only ten show.
  expect(expansions()).toEqual([1, 0.5, 0.25, 0, 0, 0, 0, 0, 0, 0])
  await click('Daily deck')
  expect(expansions()).toHaveLength(17)
  expect(expansions().slice(14)).toEqual([0, 0, 0])
  // Without a 15th place, from zero.
  popular = days([8, 8, 2])
  await click('Practice')
  expect(expansions()).toEqual([1, 1, 0.25])
})

test('large counts have separators, as each language writes them', async () => {
  popular = [{ id: ID, started: 20_000, completed: 12_000, likes: 3_001 }]
  await open('/popular-decks')
  screen.getByRole('button', { name: /3,001 likes Finished 12,000$/ })
  await open('/de/popular-decks')
  screen.getByRole('button', { name: /Gefällt: 3\.001 Geschafft: 12\.000$/ })
})

test('deletes what older versions saved about hand-picked decks, and nothing else', () => {
  const read = (key: string) => JSON.parse(localStorage.getItem(key)!)
  const message = (body: object, i: number) => ({ once: String(i).repeat(32), at: Date.now(), body })
  const others = [message({ action: 'liked', id: ID }, 2), message({ action: 'completed', day: DAY }, 3)]
  localStorage.setItem('myDecks', JSON.stringify({ format: 1, decks: [[1, 'Mine', PICKED_ID, 1]] }))
  const known = { id: ID, told: ['liked'] }
  localStorage.setItem('publishedDecks', JSON.stringify({ format: 1, decks: [{ id: PICKED_ID, told: [], key: 'a'.repeat(32) }, known] }))
  localStorage.setItem('unsent', JSON.stringify([message({ action: 'liked', id: PICKED_ID }, 1), ...others]))
  localStorage.setItem('theme', 'dark')
  for (let i = 0; i < 2; i++) forgetPickedDecks()
  expect(localStorage.getItem('myDecks')).toBeNull()
  expect(read('publishedDecks').decks).toEqual([known])
  expect(read('unsent')).toEqual(others)
  expect(localStorage.getItem('theme')).toBe('dark')
})

test('has nothing to delete for a new player', () => {
  forgetPickedDecks()
  expect(localStorage).toHaveLength(0)
})

test('the calendar shows how many finished and liked each day, with one request for a month', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2027, 0, 8))
  await open('/daily')
  await click('Previous month')
  expect(asked.filter((path) => path.startsWith('?month='))).toEqual(['?month=2027-01', '?month=2026-12'])
  expect(screen.getByRole('button', { name: '5, missed, Finished 12,345, 2 likes' }).textContent).toContain('12k')
  screen.getByRole('button', { name: '6, missed, Finished 3' })
  screen.getByRole('button', { name: '7, missed, Finished 0' })
  // Without an answer, the calendar still works.
  status = undefined
  await open('/daily')
  screen.getByRole('button', { name: '7, missed' })
  vi.useRealTimers()
})
