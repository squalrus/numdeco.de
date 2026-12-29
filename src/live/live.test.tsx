// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { dailyDeck, dayOf } from '../daily/daily'
import { deckId, parseDeckId } from '../decks/ids'
import { CLOSED, type ClientMessage, type PublicLobby, type PublicMember, type ServerMessage } from './protocol'

/** Stands in for the browser's WebSocket, so a test can play the server. */
class FakeSocket extends EventTarget {
  static CONNECTING = 0
  static OPEN = 1
  static CLOSING = 2
  static CLOSED = 3
  static all: FakeSocket[] = []
  readyState = 0
  sent: string[] = []
  constructor(readonly url: string) {
    super()
    FakeSocket.all.push(this)
  }
  send(data: string) {
    this.sent.push(data)
  }
  close(code = 1000) {
    this.end(code)
  }
  end(code: number) {
    if (this.readyState === FakeSocket.CLOSED) return
    this.readyState = FakeSocket.CLOSED
    this.dispatchEvent(new CloseEvent('close', { code }))
  }
  open() {
    this.readyState = FakeSocket.OPEN
    this.dispatchEvent(new Event('open'))
  }
  messages() {
    return this.sent.filter((text) => text !== 'ping').map((text) => JSON.parse(text) as ClientMessage)
  }
  receive(message: ServerMessage) {
    this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(message) }))
  }
}

beforeEach(() => {
  localStorage.setItem('introSeen', '1')
  FakeSocket.all = []
  vi.stubGlobal('WebSocket', FakeSocket)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  localStorage.clear()
  sessionStorage.clear()
  window.history.replaceState(null, '', '/')
})

const open = (address: string) => {
  cleanup()
  window.history.pushState(null, '', address)
  render(<App />)
}
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const member = (id: string, name: string, more: Partial<PublicMember> = {}): PublicMember => ({
  id,
  name,
  role: 'player',
  away: false,
  ...more,
})
const HOST = member('h', 'Host')
const ANNA = member('a', 'Anna')

/** Waits for a new connection, since the library opens it a moment later. */
async function socket(count = 1): Promise<FakeSocket> {
  await waitFor(() => expect(FakeSocket.all).toHaveLength(count), { timeout: 8_000 })
  return FakeSocket.all[count - 1]!
}

async function enter(id: string, lobby: Partial<PublicLobby> = {}): Promise<FakeSocket> {
  open('/lobby/K7PQ')
  type('Your name', 'Anna')
  click('Join')
  const connection = await socket()
  act(() => connection.open())
  act(() => {
    connection.receive({ type: 'welcome', id, key: 'secret' })
    connection.receive({ type: 'lobby', lobby: { code: 'k7pq', hostId: 'h', members: [HOST, ANNA], ...lobby } })
  })
  return connection
}

test('an invited friend gives a name and sees who is there', async () => {
  const connection = await enter('a')
  expect(connection.url).toBe('ws://localhost:8787/lobbies/k7pq?v=1')
  expect(connection.messages()).toEqual([{ type: 'join', name: 'Anna', role: 'player' }])
  screen.getByRole('heading', { name: 'Players (2)' })
  screen.getByText('K7PQ')
  screen.getByText('Host starts the race')
  // Only the host can choose or remove.
  expect(screen.queryByRole('button', { name: /^Remove/ })).toBeNull()
  expect(screen.queryByRole('group', { name: 'Choose a deck' })).toBeNull()
  expect(localStorage.getItem('playerName')).toBe('Anna')
})

test('creating a lobby moves to its address and joins with the host’s key', async () => {
  const fetch = vi.fn((_url: string, _init: RequestInit) =>
    Promise.resolve(Response.json({ code: 'k7pq', key: 'host-key' }, { status: 201 })),
  )
  vi.stubGlobal('fetch', fetch)
  open('/')
  click('Play with friends')
  type('Your name', 'TV')
  fireEvent.click(screen.getByRole('checkbox', { name: /^Only watch/ }))
  click('Create a lobby')
  const connection = await socket()
  expect(window.location.pathname).toBe('/lobby/k7pq')
  act(() => connection.open())
  expect(connection.messages()).toEqual([{ type: 'join', name: 'TV', role: 'spectator', key: 'host-key' }])
  const create = fetch.mock.calls.find(([url]) => String(url).includes('/lobbies'))!
  expect(JSON.parse(create[1].body as string)).toEqual({ name: 'TV', role: 'spectator' })
})

test('explains what is missing or wrong', async () => {
  open('/lobby')
  click('Create a lobby')
  screen.getByText(/^Enter a name/)
  type('Your name', 'Anna')
  type('Have a code?', 'abc')
  click('Join')
  screen.getByText(/^A lobby code has 4 characters/)
  // Tests have no network.
  click('Create a lobby')
  await screen.findByText(/^Couldn’t reach the game server/)
})

test('a pasted invitation link works as a code', () => {
  open('/lobby')
  type('Your name', 'Anna')
  type('Have a code?', 'https://numdeco.de/lobby/k7pq')
  click('Join')
  expect(window.location.pathname).toBe('/lobby/k7pq')
})

test('the host starts with a new deck, and can choose another or remove someone', async () => {
  const connection = await enter('h')
  const picked = () => {
    const message = connection.messages().at(-1)!
    return message.type === 'deck' ? parseDeckId(message.deckId) : undefined
  }
  expect(picked()?.modeId).toBe('practice')
  click('Endless')
  expect(picked()?.modeId).toBe('endless')
  click('Daily deck')
  expect(picked()?.deck).toEqual(dailyDeck(dayOf(new Date()), 'englishGermanRules'))
  type('Deck ID or link', deckId(dailyDeck('2099-01-01', 'german'), 'practice'))
  click('Use')
  screen.getByText(/^This daily deck opens on/)
  click('Remove Anna')
  expect(connection.messages().at(-1)).toEqual({ type: 'remove', id: 'a' })
})

test('after losing the connection, it takes the same place again', async () => {
  const connection = await enter('a')
  act(() => connection.end(1006))
  screen.getByText('Connection lost. Reconnecting…')
  screen.getByText('K7PQ')
  const next = await socket(2)
  act(() => next.open())
  expect(next.messages()).toEqual([{ type: 'join', name: 'Anna', role: 'player', key: 'secret' }])
  act(() => next.receive({ type: 'lobby', lobby: { code: 'k7pq', hostId: 'h', members: [HOST, ANNA] } }))
  expect(screen.queryByText('Connection lost. Reconnecting…')).toBeNull()
}, 15_000)

test('a reload takes the same place again', async () => {
  await enter('a')
  open('/lobby/k7pq')
  const next = await socket(2)
  act(() => next.open())
  expect(next.messages()).toEqual([{ type: 'join', name: 'Anna', role: 'player', key: 'secret' }])
})

test.each([
  [CLOSED.notFound, 'No lobby has this code', false],
  [CLOSED.removed, 'You’re no longer in this lobby', false],
  [CLOSED.replaced, 'Open somewhere else', true],
  [CLOSED.outdated, 'There’s a new version', true],
])('when the server ends it with %i, it says why and stops connecting', async (code, title, keepsPlace) => {
  const connection = await enter('a')
  act(() => connection.end(code))
  screen.getByRole('heading', { name: title })
  expect(sessionStorage.getItem('lobby') !== null).toBe(keepsPlace)
  expect(FakeSocket.all).toHaveLength(1)
})

test('leaving goes back to the start', async () => {
  const connection = await enter('a')
  click('Leave lobby')
  expect(connection.messages().at(-1)).toEqual({ type: 'leave' })
  act(() => connection.end(CLOSED.left))
  await waitFor(() => screen.getByRole('heading', { name: 'Num Decode' }))
  expect(sessionStorage.getItem('lobby')).toBeNull()
})
