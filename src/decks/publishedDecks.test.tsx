// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import type { RulesetId } from '../numbers/numberToWords'
import { deckLink } from '../share/links'
import type { PickedDeck } from './deck'
import { deckId } from './ids'
import { myDecks, saveMyDeck } from './myDecks'
import { dailyDeck } from '../daily/daily'
import { challengeAt, generateDeck } from './deck'
import { MODES } from '../game/modes'
import { parseDayRequest, parseDeckRequest, type DeckCounts } from './publishing'

const picked = (values: number[], rulesetId: RulesetId = 'englishGermanRules'): PickedDeck => ({
  kind: 'picked',
  challenges: values.map((value) => ({ value, rulesetId })),
})
const DECK = picked([5, 42])
const ID = deckId(DECK, 'practice')
const COUNTS: DeckCounts = { started: 4, completed: 3, saves: 2, likes: 1 }

/** Everything sent about decks: the changes, and the addresses asked for. */
let sent: { action: string; id: string }[] = []
let asked: string[] = []
/** The status for the next requests. Undefined means no connection. */
let status: number | undefined
/** What the list of popular decks holds. */
let popular: unknown[]

beforeEach(() => {
  localStorage.setItem('introSeen', '1')
  sent = []
  asked = []
  status = 200
  popular = [{ id: ID, ...COUNTS }]
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const path = /\/decks(.*)$/.exec(url)?.[1]
    if (path === undefined || status === undefined) throw new Error('No network in tests')
    if (init?.method === 'POST') {
      const body = JSON.parse(init.body as string)
      // The server has to understand whatever the site sends.
      expect(parseDeckRequest(body) ?? parseDayRequest(body, new Date())).toMatchObject(body)
      sent.push(body)
      return new Response(null, { status: status === 200 ? 204 : status })
    }
    asked.push(path)
    if (path.startsWith('?day=')) return Response.json({ likes: 7 }, { status })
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
const openOwn = async () => {
  saveMyDeck({ key: 1, name: 'Mine', deck: DECK, modeId: 'practice', built: true })
  await open('/my-decks')
  await click(/^Mine/)
}

test('a deck that isn’t published never reaches the server', async () => {
  await open(deckLink('', DECK, 'practice', 0))
  await click('Save deck')
  await click('Play')
  await type(5)
  await type(42)
  screen.getByText('2 fast')
  expect(screen.queryByRole('button', { name: 'Like this deck' })).toBeNull()
  expect(sent).toEqual([])
  expect(asked).toEqual([])
})

test('a published deck is counted once, from the popular decks to a like', async () => {
  await open('/play-deck')
  fireEvent.click(screen.getByRole('link', { name: 'Popular' }))
  await act(async () => {})
  expect(window.location.pathname).toBe('/popular-decks')
  expect(asked).toEqual(['?language=en&type=all&period=all'])
  await click('2 numbers 1 to 2 digits Finished 3 Liked 1')
  expect(window.location.search).toBe('?published=1')
  await click('Play')
  await type(5)
  await type(42)
  expect(actions()).toEqual(['started', 'completed'])
  screen.getByText('Started 4 · Finished 3 · Saved 2 · Liked 1')
  await click('Like this deck')
  screen.getByText('Started 4 · Finished 3 · Saved 2 · Liked 2')
  await click('Like this deck')
  await click('Save deck')
  expect(actions()).toEqual(['started', 'completed', 'liked', 'unliked', 'saved'])
  expect(new Set(sent.map(({ id }) => id))).toEqual(new Set([ID]))

  // A replay, or opening it again, adds nothing. Removing the deck takes its save back.
  sent = []
  await open(deckLink('', DECK, 'practice', 0))
  await click('Play again for fun')
  await type(1)
  await click('Quit')
  expect(sent).toEqual([])
  await open('/my-decks')
  await click(/^Hand-picked deck/)
  await click('Remove from My decks')
  await click('Really? Press again')
  expect(actions()).toEqual(['unsaved'])
})

test('a daily deck can be liked once it’s played, and the server only hears its day', async () => {
  const day = '2026-12-28'
  const deck = dailyDeck(day, 'englishGermanRules')
  await open(deckLink('', deck, 'practice', 0))
  expect(screen.queryByRole('button', { name: 'Like this deck' })).toBeNull()
  await click('Play')
  for (let i = 0; i < 10; i++) await type(challengeAt(deck, i)!.value)
  expect(asked).toEqual([`?day=${day}`])
  screen.getByText('7 likes')
  await click('Like this deck')
  screen.getByText('8 likes')
  expect(sent).toEqual([{ action: 'liked', day }])

  // It's remembered, so this browser only counts once, but can take it back.
  await open(deckLink('', deck, 'practice', 0))
  const button = screen.getByRole('button', { name: 'Like this deck' })
  expect(button.getAttribute('aria-pressed')).toBe('true')
  await click('Like this deck')
  expect(sent.at(-1)).toEqual({ action: 'unliked', day })
})

test('starting twice without an answer counts once, and quitting isn’t finishing', async () => {
  await open(`/d/${ID}?published=1`)
  for (let i = 0; i < 2; i++) {
    await click('Play')
    await click('Quit')
  }
  expect(actions()).toEqual(['started'])
})

test('a published deck can’t change until its maker takes it down, and their own tries don’t count', async () => {
  await openOwn()
  await click('Publish this deck')
  expect(actions()).toEqual(['publish'])
  expect(window.location.search).toBe('?published=1')
  screen.getByText('Started 4 · Finished 3 · Saved 2 · Liked 1')
  expect(screen.queryByRole('button', { name: 'Remove 5' })).toBeNull()
  expect(screen.queryByLabelText('Add a number')).toBeNull()
  expect(screen.queryByRole('button', { name: 'Like this deck' })).toBeNull()
  await click('Play')
  await click('Quit')
  expect(actions()).toEqual(['publish'])

  await click('Take it down')
  await click('Really? Press again')
  expect(actions()).toEqual(['publish', 'takeDown'])
  expect(sent[1]).toEqual({ ...sent[0], action: 'takeDown' })
  expect(window.location.search).toBe('')
  screen.getByRole('button', { name: 'Remove 5' })
})

test('a published deck is only deleted once it’s taken down', async () => {
  await openOwn()
  await click('Publish this deck')
  status = undefined
  await click('Delete deck')
  await click('Really? Press again')
  screen.getByText('Couldn’t reach the server. Check your connection and try again.')
  expect(myDecks()).toHaveLength(1)
  status = 200
  await click('Delete deck')
  await click('Really? Press again')
  expect(myDecks()).toHaveLength(0)
  expect(actions()).toEqual(['publish', 'takeDown'])
})

test('trying to publish again uses the same key, in case only the answer got lost', async () => {
  await openOwn()
  status = 500
  await click('Publish this deck')
  screen.getByText('Couldn’t reach the server. Check your connection and try again.')
  // Its link may already say it's published, which must not lose the key.
  await open(`/d/${ID}?published=1`)
  status = 200
  await click('Publish this deck')
  expect(sent).toHaveLength(2)
  expect(sent[1]).toEqual(sent[0])
})

test('says when someone else published the same numbers', async () => {
  await openOwn()
  status = 409
  await click('Publish this deck')
  screen.getByText('Someone has already published a deck with exactly these numbers.')
  screen.getByRole('button', { name: 'Remove 5' })
})

test('forgets a deck that was taken down', async () => {
  status = 404
  await open(`/d/${ID}?published=1`)
  expect(asked).toEqual([`/${ID}`])
  await click('Save deck')
  expect(sent).toEqual([])
})

test('says when the popular decks can’t be loaded, and tries again', async () => {
  status = undefined
  await open('/popular-decks')
  screen.getByText(/^Couldn’t load the popular decks/)
  status = 200
  await click('Try again')
  screen.getByRole('button', { name: /^2 numbers/ })
})

const GENERATED = generateDeck({ ...MODES.practice.settings, rulesetId: 'englishGermanRules' }, 7)
const GENERATED_ID = deckId(GENERATED, 'practice')
const playGenerated = async () => {
  await open(deckLink('', GENERATED, 'practice', 0))
  await click('Play')
  for (let i = 0; i < 10; i++) await type(challengeAt(GENERATED, i)!.value)
}

test('a generated deck reaches the server only once it’s liked, which lists it', async () => {
  await playGenerated()
  expect([sent, asked]).toEqual([[], []])
  await click('Like this deck')
  expect(sent).toEqual([{ action: 'liked', id: GENERATED_ID }])
  expect(asked).toEqual([`/${GENERATED_ID}`])
  screen.getByText('Started 4 · Finished 3 · Saved 2 · Liked 1')
  // Friends' browsers then know it's listed.
  expect(deckLink('', GENERATED, 'practice', 0)).toBe(`/d/${GENERATED_ID}?published=1`)
  await click('Like this deck')
  expect(actions()).toEqual(['liked', 'unliked'])
  expect(screen.queryByText(/^Started/)).toBeNull()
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
  expect([sent, asked]).toEqual([[], []])
})

test('narrows the popular decks down, and opens generated and daily ones', async () => {
  popular = [
    { id: GENERATED_ID, ...COUNTS, recent: 2 },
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
  expect(screen.getAllByRole('listitem').filter((item) => item.textContent?.startsWith('Daily deck'))).toHaveLength(1)
  await click(/^Daily deck · .* 1 like$/)
  expect(window.location.pathname).toBe(`/d/${deckId(dailyDeck('2026-12-05', 'englishGermanRules'), 'practice')}`)
  await open('/popular-decks')
  await click(/^Practice .* 2 likes$/)
  expect(window.location.pathname + window.location.search).toBe(`/d/${GENERATED_ID}?published=1`)
})

test('a result offers to publish a deck the player built', async () => {
  await openOwn()
  await click('Play')
  await type(5)
  await type(42)
  expect(screen.queryByRole('button', { name: 'Like this deck' })).toBeNull()
  await click('Publish this deck')
  expect(actions()).toEqual(['publish'])
  screen.getByRole('button', { name: 'Take it down' })
})
