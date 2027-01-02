// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { dailyDeck, dayOf } from '../daily/daily'
import { challengeAt, generateDeck } from '../decks/deck'
import { deckId, parseDeckId } from '../decks/ids'
import { MODES } from '../game/modes'
import { pastDuels, pastGames } from '../results/history'
import { recentPlays } from '../results/plays'
import { readTotals } from '../results/totals'
import { breakMs, type PublicDuel } from './duel'
import { playSound } from '../sound/sounds'
import { CLOSED, type ClientMessage, type PublicLobby, type PublicMember, type ServerMessage } from './protocol'
import { progressOf, raceGame, type PublicRace, type Standing } from './race'

vi.mock('../sound/sounds', async (importActual) => ({ ...(await importActual<typeof import('../sound/sounds')>()), playSound: vi.fn(), playKey: vi.fn() }))

const RECONNECT_MS = 20

// Reconnects in a moment instead of after three seconds, so tests don't have to wait for it.
vi.mock('partysocket/ws', async (importActual) => {
  const { default: Actual } = await importActual<typeof import('partysocket/ws')>()
  return {
    default: class extends Actual {
      constructor(...[url, protocols, options]: ConstructorParameters<typeof Actual>) {
        super(url, protocols, { ...options, minReconnectionDelay: RECONNECT_MS })
      }
    },
  }
})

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
  FakeSocket.all = []
  vi.stubGlobal('WebSocket', FakeSocket)
})

afterEach(() => {
  cleanup()
  vi.mocked(playSound).mockClear()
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
  played: false,
  ...more,
})
const HOST = member('h', 'Host')
const ANNA = member('a', 'Anna')

/** Waits for a new connection, since the library opens it a moment later. */
async function socket(count = 1): Promise<FakeSocket> {
  await waitFor(() => expect(FakeSocket.all).toHaveLength(count))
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
  expect(connection.url).toBe('ws://localhost:8787/lobbies/k7pq?v=3')
  expect(connection.messages()).toEqual([{ type: 'join', name: 'Anna', role: 'player' }])
  screen.getByRole('heading', { name: 'Players (2)' })
  screen.getByText('K7PQ')
  screen.getByText('Waiting for Host to start')
  // Only the host can choose or remove.
  expect(screen.queryByRole('button', { name: /^Remove/ })).toBeNull()
  expect(screen.queryByRole('group', { name: 'Choose a game' })).toBeNull()
  expect(localStorage.getItem('playerName')).toBe('Anna')
})

test('on a phone, inviting friends shares the link to the lobby in the text', async () => {
  const share = vi.fn(async (_: ShareData) => {})
  vi.stubGlobal('navigator', Object.create(navigator, { share: { value: share } }))
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
  await enter('a')
  await act(async () => click('Invite friends'))
  expect(share.mock.calls[0]![0].text).toContain(`${window.location.origin}/lobby/k7pq`)
})

test('creating a lobby moves to its address and joins with the host’s key', async () => {
  const fetch = vi.fn((_url: string, _init: RequestInit) =>
    Promise.resolve(Response.json({ code: 'k7pq', key: 'host-key' }, { status: 201 })),
  )
  vi.stubGlobal('fetch', fetch)
  open('/')
  fireEvent.click(screen.getByRole('link', { name: 'Play with friends' }))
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

test('the code field takes only four characters', () => {
  open('/lobby')
  type('Have a code?', 'K7PQX')
  expect(screen.getByLabelText<HTMLInputElement>('Have a code?').value).toBe('K7PQ')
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
  // The chosen one is marked, once the server has confirmed it.
  const chosen = () => screen.queryAllByRole('button', { pressed: true }).map((button) => button.textContent)
  expect(chosen()).toEqual([])
  const daily = deckId(dailyDeck(dayOf(new Date()), 'englishGermanRules'), 'practice')
  act(() => connection.receive({ type: 'lobby', lobby: { code: 'k7pq', hostId: 'h', deckId: daily, members: [HOST, ANNA] } }))
  expect(chosen()).toEqual([expect.stringContaining('Daily deck')])
  screen.getByRole('heading', { name: /^Daily deck · / })
  click('Remove Anna')
  expect(connection.messages().at(-1)).toEqual({ type: 'remove', id: 'a' })
})

test('a player can watch instead, and a spectator play instead', async () => {
  const connection = await enter('a')
  click('Watch instead')
  expect(connection.messages().at(-1)).toEqual({ type: 'role', role: 'spectator' })
  act(() =>
    connection.receive({ type: 'lobby', lobby: { code: 'k7pq', hostId: 'h', members: [HOST, { ...ANNA, role: 'spectator' }] } }),
  )
  click('Play instead')
  expect(connection.messages().at(-1)).toEqual({ type: 'role', role: 'player' })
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
})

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
  // Long enough for a new connection, if it made one.
  await act(() => new Promise((resolve) => setTimeout(resolve, RECONNECT_MS * 5)))
  expect(FakeSocket.all).toHaveLength(1)
})

test('leaving goes back to the start', async () => {
  const connection = await enter('a')
  click('Leave lobby')
  expect(connection.messages().at(-1)).toEqual({ type: 'leave' })
  act(() => connection.end(CLOSED.left))
  await waitFor(() => screen.getByRole('heading', { name: 'Read German-style numbers, type the digits' }))
  expect(sessionStorage.getItem('lobby')).toBeNull()
})

test('from any other screen, the navigation leads back to the lobby or leaves it', async () => {
  await enter('a')
  const link = (name: string) => screen.getByRole('link', { name })
  // On its own screen, a lobby needs no way back.
  expect(screen.queryByRole('link', { name: /^Lobby/ })).toBeNull()
  fireEvent.click(link('Stats'))
  expect(link('Play with friends, in lobby K7PQ').getAttribute('href')).toBe('/lobby/k7pq')
  fireEvent.click(link('Lobby K7PQ'))
  expect(window.location.pathname).toBe('/lobby/k7pq')
  const again = await socket(2)
  act(() => again.open())
  expect(again.messages()).toEqual([{ type: 'join', name: 'Anna', role: 'player', key: 'secret' }])

  fireEvent.click(link('Daily'))
  click('Leave')
  const question = screen.getByRole('alertdialog', { name: 'Leave lobby K7PQ?' })
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Stay' }))
  click('Stay')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Leave' }))
  expect(FakeSocket.all).toHaveLength(2)
  expect(question.isConnected).toBe(false)

  click('Leave')
  fireEvent.click(screen.getAllByRole('button', { name: 'Leave' }).at(-1)!)
  // It's gone here at once, and the server hears of it.
  link('Play with friends')
  expect(window.location.pathname).toBe('/daily')
  expect(sessionStorage.getItem('lobby')).toBeNull()
  const last = await socket(3)
  act(() => last.open())
  act(() => last.receive({ type: 'welcome', id: 'a', key: 'secret' }))
  expect(last.messages().at(-1)).toEqual({ type: 'leave' })
  act(() => last.end(CLOSED.left))
  expect(sessionStorage.getItem('lobby')).toBeNull()
})

const DECK_ID = deckId(generateDeck({ ...MODES.practice.settings, rulesetId: 'englishGermanRules' }, 5), 'practice')
const DECK = parseDeckId(DECK_ID)!
const answerTo = (round: number) => String(challengeAt(DECK.deck, round)!.value)
const standing = (id: string, name: string, more: Partial<Standing> = {}): Standing => ({
  id,
  name,
  score: 0,
  marks: [],
  ...more,
})
const race = (more: Partial<PublicRace> = {}): ServerMessage => ({
  type: 'race',
  race: {
    number: 1,
    deckId: DECK_ID,
    elapsed: 10,
    standings: [standing('h', 'Host'), standing('a', 'Anna')],
    isOver: false,
    ...more,
  },
})
const START = progressOf(raceGame(DECK_ID))
const typeDigits = (digits: string) => {
  for (const key of [...digits, 'Enter']) fireEvent.keyDown(document.body, { key })
}
const answers = (connection: FakeSocket) =>
  connection.messages().flatMap((message) => (message.type === 'answer' ? [[message.count, message.digits]] : []))

async function enterRace(): Promise<FakeSocket> {
  const connection = await enter('a', { deckId: DECK_ID })
  act(() => {
    connection.receive(race())
    connection.receive({ type: 'yourGame', number: 1, progress: START })
  })
  return connection
}

test('a race counts down, then shows the first number and the leaders', async () => {
  const connection = await enter('a', { deckId: DECK_ID })
  act(() => {
    connection.receive(race({ elapsed: -1_200 }))
    connection.receive({ type: 'yourGame', number: 1, progress: START })
  })
  screen.getByRole('heading', { name: 'Get ready' })
  expect(screen.queryByLabelText('Your answer')).toBeNull()
  await screen.findByLabelText('Your answer', {}, { timeout: 3_000 })
  act(() => connection.receive({ type: 'standing', number: 1, standing: standing('h', 'Host', { score: 70, marks: ['fast'] }) }))
  expect(screen.getByRole('list', { name: 'Leaderboard' }).textContent).toBe('1 Host 702 Anna 0')
})

test('answers are judged at once, and lost ones are sent again', async () => {
  const connection = await enterRace()
  typeDigits(answerTo(0))
  screen.getByText('2 / 10')
  typeDigits('1')
  screen.getByText('Try again')
  expect(answers(connection)).toEqual([[0, answerTo(0)], [1, '1']])

  act(() => connection.end(1006))
  typeDigits(answerTo(1))
  screen.getByText('3 / 10')
  const next = await socket(2)
  act(() => next.open())
  // The server only got the first answer.
  act(() => {
    next.receive({ type: 'welcome', id: 'a', key: 'secret' })
    next.receive({ type: 'lobby', lobby: { code: 'k7pq', hostId: 'h', deckId: DECK_ID, members: [HOST, ANNA] } })
    next.receive(race({ elapsed: 3_000 }))
    next.receive({ type: 'yourGame', number: 1, progress: { ...START, round: 1, marks: ['fast'] } })
  })
  screen.getByText('3 / 10')
  expect(answers(next)).toEqual([[1, '1'], [2, answerTo(1)]])
})

test('a finished race is saved once, and shows everyone’s result', async () => {
  const connection = await enterRace()
  for (let round = 0; round < 10; round++) typeDigits(answerTo(round))
  screen.getByRole('heading', { name: 'You’re done' })
  expect(pastGames()).toHaveLength(1)
  expect(pastGames()[0]).toMatchObject({ replay: false, quit: false })
  // The deck is now one Anna has played.
  expect(connection.messages()).toContainEqual({ type: 'played', deckId: DECK_ID })
  act(() =>
    connection.receive(
      race({
        isOver: true,
        standings: [
          standing('h', 'Host', { score: 500, finishedAt: 9_000, quit: true }),
          standing('a', 'Anna', { score: 400, finishedAt: 8_000 }),
        ],
      }),
    ),
  )
  screen.getByRole('heading', { name: 'You win!' })
  expect(pastGames()).toHaveLength(1)
  click('Back to the lobby')
  screen.getByRole('heading', { name: 'Players (2)' })
})

test.each([
  { name: 'a daily deck finished first in a race counts as played, once', played: false, answers: 10, counted: 1 },
  { name: 'one played before doesn’t count again in a race', played: true, answers: 10, counted: 0 },
  { name: 'a race that is quit after an answer counts as played', played: false, answers: 1, counted: 1 },
  { name: 'a race that is cancelled before one doesn’t', played: false, answers: 0, counted: 0 },
])('$name', async ({ played, answers, counted }) => {
  const day = '2026-12-05'
  const deck = dailyDeck(day, 'englishGermanRules')
  const id = deckId(deck, 'practice')
  if (played) localStorage.setItem('dailyScores', JSON.stringify({ [day]: 100 }))
  const sent: { action: string; day: string }[] = []
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (!url.endsWith('/decks')) throw new Error('No network in tests')
    sent.push(JSON.parse(init!.body as string))
    return new Response(null, { status: 204 })
  })
  const connection = await enter('a', { deckId: id })
  act(() => {
    connection.receive(race({ deckId: id }))
    connection.receive({ type: 'yourGame', number: 1, progress: progressOf(raceGame(id)) })
  })
  for (let round = 0; round < answers; round++) typeDigits(String(challengeAt(deck, round)!.value))
  if (answers < 10) click('Quit')
  expect(pastGames()).toHaveLength(answers > 0 ? 1 : 0)
  await act(async () => {})
  expect(sent.map(({ action, day }) => [action, day])).toEqual(Array(counted).fill(['completed', day]))
})

test('quitting a race saves it as quit and keeps you in the lobby', async () => {
  const connection = await enterRace()
  typeDigits(answerTo(0))
  click('Quit')
  expect(connection.messages()).toContainEqual({ type: 'quit' })
  expect(pastGames()[0]).toMatchObject({ quit: true })
  screen.getByText('Waiting for everyone to finish.')
})

/** Every game event the usage counter gets while something is played on the live site. */
async function countedGames(play: () => Promise<void>) {
  const { happyDOM } = window as unknown as { happyDOM: { setURL: (url: string) => void } }
  const home = window.location.href
  const counted: string[] = []
  vi.stubGlobal('fetch', (url: string, init?: RequestInit) => {
    if (url.endsWith('/usage')) counted.push((JSON.parse(init!.body as string) as { event: string }).event)
    return Promise.reject(new Error('No network in tests'))
  })
  happyDOM.setURL('https://numdeco.de/')
  try {
    await play()
  } finally {
    cleanup()
    happyDOM.setURL(home)
  }
  return counted.filter((event) => event.startsWith('game'))
}

test.each(['Quit', 'leave', 'ended by the host'])('a race stopped before the first answer is only cancelled: %s', async (way) => {
  const counted = await countedGames(async () => {
    const connection = await enterRace()
    if (way === 'Quit') click('Quit')
    if (way === 'leave') cleanup()
    if (way === 'ended by the host') {
      const standings = [standing('h', 'Host', { quit: true, finishedAt: 900 }), standing('a', 'Anna', { quit: true, finishedAt: 900 })]
      act(() => connection.receive(race({ isOver: true, standings })))
    }
  })
  expect(counted).toEqual(['gameStarted', 'gameCancelled'])
  expect(pastGames()).toEqual([])
  expect(localStorage.getItem('results')).toBeNull()
})

test.each([
  { name: 'quit before the first answer', event: 'gameCancelled', saved: 0, play: () => click('Quit'), own: { quit: true } },
  { name: 'quit after a wrong answer', event: 'gameQuit', saved: 1, play: () => click('Quit'), own: { quit: true, hasPlayed: true } },
  { name: 'left before the first answer', event: 'gameCancelled', saved: 0, play: () => cleanup() },
  { name: 'left right after an answer', event: 'gameQuit', saved: 1, play: () => (typeDigits('54'), cleanup()) },
])('a duel $name counts as $event', async ({ event, saved, play, own }) => {
  const counted = await countedGames(async () => {
    const connection = await enter('a', { duel: DUEL })
    act(() => connection.receive(duel()))
    act(() => connection.receive(duel({ value: 321, elapsed: 0 })))
    play()
    if (own) act(() => connection.receive(duel({ value: 321, standings: points(0, 0, own) })))
  })
  expect(counted).toEqual(['gameStarted', event])
  expect(pastDuels()).toHaveLength(saved)
})

test('the usage counter counts a race once when it starts and once when it ends', async () => {
  const { happyDOM } = window as unknown as { happyDOM: { setURL: (url: string) => void } }
  const home = window.location.href
  const counted: { event: string }[] = []
  vi.stubGlobal('fetch', (url: string, init?: RequestInit) => {
    if (url.endsWith('/usage')) counted.push(JSON.parse(init!.body as string))
    return Promise.reject(new Error('No network in tests'))
  })
  happyDOM.setURL('https://numdeco.de/')
  try {
    await enterRace()
    typeDigits(answerTo(0))
    click('Quit')
    const kind = { game: 'practice', ruleset: 'englishGermanRules', play: 'race' }
    expect(counted.filter(({ event }) => event.startsWith('game'))).toEqual([
      { event: 'gameStarted', ...kind },
      { event: 'gameQuit', ...kind },
    ])
  } finally {
    cleanup()
    happyDOM.setURL(home)
  }
})

test('leaving the page in the middle of a race counts as quitting', async () => {
  await enterRace()
  typeDigits(answerTo(0))
  cleanup()
  expect(pastGames()).toHaveLength(1)
  expect(pastGames()[0]).toMatchObject({ quit: true })
})

test('someone who joins during a race watches it, but not one that is over', async () => {
  const connection = await enter('a', { deckId: DECK_ID })
  act(() => connection.receive(race({ isOver: true, standings: [standing('h', 'Host', { finishedAt: 5 })] })))
  screen.getByRole('heading', { name: 'Players (2)' })
  act(() => connection.receive(race({ number: 2, standings: [standing('h', 'Host')] })))
  screen.getByRole('heading', { name: 'Game in progress' })
  screen.getByText('You can play in the next game.')
})

test('the host starts races, each with new numbers', async () => {
  const connection = await enter('h', { deckId: DECK_ID })
  click('Start')
  expect(connection.messages().at(-1)).toEqual({ type: 'start' })
  act(() => connection.receive(race()))
  click('End the game for everyone')
  expect(connection.messages().at(-1)).toEqual({ type: 'end' })
  act(() => connection.receive(race({ isOver: true })))
  const picked = connection.messages().at(-1)!
  if (picked.type !== 'deck') throw new Error('No new deck')
  expect(picked.deckId).not.toBe(DECK_ID)
  expect(parseDeckId(picked.deckId)?.modeId).toBe(DECK.modeId)
  click('Play again')
  expect(connection.messages().at(-1)).toEqual({ type: 'start' })
})

test('a daily deck stays the same for the next race', async () => {
  const daily = deckId(dailyDeck('2026-12-28', 'german'), 'practice')
  const connection = await enter('h', { deckId: daily })
  act(() => connection.receive(race({ deckId: daily })))
  act(() => connection.receive(race({ deckId: daily, isOver: true })))
  expect(connection.messages().some(({ type }) => type === 'deck')).toBe(false)
})

const DUEL = { target: 3, rulesetId: 'englishGermanRules' as const }
const duel = (more: Partial<PublicDuel> = {}): ServerMessage => ({
  type: 'duel',
  duel: {
    ...DUEL,
    number: 1,
    round: 0,
    elapsed: -4_000,
    standings: points(0, 0),
    isOver: false,
    ...more,
  },
})
const points = (host: number, anna: number, more = {}) => [
  { id: 'h', name: 'Host', points: host, marks: [] },
  { id: 'a', name: 'Anna', points: anna, marks: [], ...more },
]
const guesses = (connection: FakeSocket) => connection.messages().filter(({ type }) => type === 'guess')

test('the host chooses a duel and its points, and needs someone to play against', async () => {
  const connection = await enter('h', { deckId: DECK_ID })
  const receive = (lobby: Partial<PublicLobby>) =>
    act(() => connection.receive({ type: 'lobby', lobby: { code: 'k7pq', hostId: 'h', deckId: DECK_ID, members: [HOST, ANNA], ...lobby } }))
  click('Duel')
  expect(connection.messages().at(-1)).toEqual({ type: 'duel', target: 4, rulesetId: 'englishGermanRules' })
  receive({ duel: DUEL })
  expect(screen.getByRole('button', { name: '3' }).getAttribute('aria-pressed')).toBe('true')
  click('10')
  expect(connection.messages().at(-1)).toEqual({ type: 'duel', target: 10, rulesetId: 'englishGermanRules' })
  receive({ duel: DUEL, members: [HOST, { ...ANNA, away: true }] })
  screen.getByText('A duel needs at least two players.')
  click('Start')
  expect(connection.messages().at(-1)!.type).toBe('duel')
  receive({ duel: DUEL })
  click('Start')
  expect(connection.messages().at(-1)).toEqual({ type: 'start' })
})

test('a duel: a number, everyone’s answers from the bottom up, and a win, saved once', async () => {
  const connection = await enter('a', { duel: DUEL })
  const receive = (more: Partial<PublicDuel>) => act(() => connection.receive(duel(more)))
  const rows = () => screen.getAllByRole('listitem', { hidden: true }).map((row) => row.textContent!.replace(/\s+/g, ' ').trim())
  receive({})
  screen.getByRole('heading', { name: 'Get ready' })
  receive({ value: 321, elapsed: 0 })
  expect(connection.messages().at(-1)).toEqual({ type: 'seen', number: 1, round: 0 })
  // Clearing is allowed, but the first answer is final, and nothing says yet that it was wrong.
  for (const key of ['3', 'Escape']) fireEvent.keyDown(document.body, { key })
  typeDigits('54')
  typeDigits('321')
  expect(guesses(connection)).toMatchObject([{ number: 1, round: 0, digits: '54' }])
  expect(screen.queryByLabelText('Your answer')).toBeNull()
  screen.getByText('Waiting for the other answers.')
  receive({ value: 321, elapsed: 900, standings: points(0, 0, { hasAnswered: true }) })
  expect(guesses(connection)).toHaveLength(1)

  const last: PublicDuel['last'] = {
    value: 321,
    answers: [{ id: 'h', mark: 'fast', ms: 2_340 }, { id: 'a', mark: 'retried', ms: 900 }],
  }
  const standings = [
    { id: 'h', name: 'Host', points: 1, marks: ['fast' as const] },
    { id: 'a', name: 'Anna', points: 0, marks: ['retried' as const] },
  ]
  receive({ round: 1, last, standings, elapsed: -breakMs(2) })
  screen.getByText('Who got it?')
  expect(rows()).toEqual(['?', '?'])
  await waitFor(() => expect(rows()).toEqual(['?', 'Anna Wrong · 0.9 s0']), { timeout: 2_000 })
  screen.getByText('Who got it?')
  await waitFor(() => expect(rows()[0]).toBe('Host 2.3 s1'), { timeout: 3_000 })
  screen.getByText('Host gets the point')
  screen.getByText(/^Next number in/)

  // The deciding number is revealed too, before the result.
  const final = {
    round: 5,
    last: { value: 9, answers: [{ id: 'a', mark: 'fast' as const, ms: 900 }, { id: 'h', mark: 'retried' as const }] },
    standings: points(1, 3, { marks: ['retried', 'fast'] }),
    isDecided: true,
    winnerId: 'a',
  }
  receive({ ...final, elapsed: -1_000 })
  screen.getByText('Your point!')
  screen.getByText('No answer')
  expect(screen.queryByText(/^Next number in/)).toBeNull()
  expect(screen.queryByRole('heading', { name: 'You win!' })).toBeNull()
  receive({ ...final, isOver: true })
  receive({ ...final, isOver: true })
  screen.getByRole('heading', { name: 'You win!' })
  expect(pastDuels()).toMatchObject([{ points: 3, best: 1, target: 3, players: 2, won: true, quit: false }])
  expect(recentPlays(dayOf(new Date())).at(-1)!.counts).toEqual([0, 0, 0, 0, 0, 1])
  // One right answer, and the time of both numbers seen here.
  expect(readTotals()).toEqual({ counts: [0, 0, 0, 0, 0, 1], numbers: 1, ms: 1_800 })
  click('Back to the lobby')
  screen.getByRole('heading', { name: 'Players (2)' })
})

const starts = () => vi.mocked(playSound).mock.calls.filter(([sound]) => sound === 'go').length

test('the first number of a duel has a sound, but not the next ones, nor one seen after a reload', async () => {
  const connection = await enter('a', { duel: DUEL })
  const receive = (more: Partial<PublicDuel>) => act(() => connection.receive(duel(more)))
  receive({})
  expect(starts()).toBe(0)
  receive({ value: 321, elapsed: 0 })
  expect(starts()).toBe(1)
  const last = { value: 321, answers: [{ id: 'h', mark: 'fast' as const, ms: 900 }] }
  receive({ round: 1, last, elapsed: -1_000 })
  receive({ round: 1, last, value: 9, elapsed: 0 })
  expect(starts()).toBe(1)
  receive({ number: 2, value: 5, elapsed: 100 })
  expect(starts()).toBe(1)
})

test('a duel that ends during its countdown doesn’t sound like it starts', async () => {
  const connection = await enter('a', { duel: DUEL })
  act(() => connection.receive(duel()))
  act(() => connection.receive(duel({ isOver: true })))
  expect(starts()).toBe(0)
})

test('a race sounds its start once the countdown is over, but not one that ended before', async () => {
  const connection = await enter('a', { deckId: DECK_ID })
  act(() => connection.receive(race({ elapsed: -300 })))
  expect(starts()).toBe(0)
  await waitFor(() => expect(starts()).toBe(1))
  act(() => connection.receive(race({ number: 2, elapsed: -5_000 })))
  act(() => connection.receive(race({ number: 2, elapsed: -5_000, isOver: true })))
  expect(starts()).toBe(1)
})

test('leaving during the last reveal keeps the win', async () => {
  const connection = await enter('a', { duel: DUEL })
  act(() => connection.receive(duel({ value: 321, elapsed: 0 })))
  const last = { value: 321, answers: [{ id: 'a', mark: 'fast' as const, ms: 900 }, { id: 'h', mark: 'retried' as const }] }
  act(() => connection.receive(duel({ round: 1, last, standings: points(0, 3), isDecided: true, winnerId: 'a' })))
  click('Quit')
  screen.getByRole('heading', { name: 'Players (2)' })
  cleanup()
  expect(connection.messages().some(({ type }) => type === 'quit')).toBe(false)
  expect(pastDuels()).toMatchObject([{ won: true, quit: false }])
})

test('after losing the connection in a duel, it sends the answer again', async () => {
  const connection = await enter('a', { duel: DUEL })
  act(() => connection.receive(duel({ value: 321, elapsed: 0 })))
  act(() => connection.end(1006))
  typeDigits('321')
  const next = await socket(2)
  act(() => next.open())
  act(() => {
    next.receive({ type: 'welcome', id: 'a', key: 'secret' })
    next.receive(duel({ value: 321, elapsed: 2_000 }))
  })
  expect(guesses(next)).toHaveLength(1)
})

test('quitting or leaving a duel after an answer is saved as quit, and one without a winner is not saved', async () => {
  const connection = await enter('a', { duel: DUEL })
  act(() => connection.receive(duel({ value: 321, elapsed: 0 })))
  click('Quit')
  expect(connection.messages().at(-1)).toEqual({ type: 'quit' })
  act(() => connection.receive(duel({ value: 321, standings: points(0, 0, { quit: true, hasPlayed: true }) })))
  expect(pastDuels()).toMatchObject([{ won: false, quit: true }])

  act(() => connection.receive(duel({ number: 2 })))
  act(() => connection.receive(duel({ number: 2, isOver: true })))
  screen.getByRole('heading', { name: 'Duel over' })
  expect(pastDuels()).toHaveLength(1)

  act(() => connection.receive(duel({ number: 3, standings: points(0, 0, { hasPlayed: true }) })))
  cleanup()
  expect(connection.messages().at(-1)).toEqual({ type: 'quit' })
  expect(pastDuels()).toHaveLength(2)
})

test('someone who arrives during a duel watches it, but not one that is over', async () => {
  const connection = await enter('a', { duel: DUEL })
  const standings = [{ id: 'h', name: 'Host', points: 2, marks: [] }, { id: 'b', name: 'Ben', points: 1, marks: [] }]
  act(() => connection.receive(duel({ isOver: true, standings })))
  screen.getByRole('heading', { name: 'Players (2)' })
  act(() => connection.receive(duel({ number: 2, value: 321, elapsed: 100, standings })))
  screen.getByText('You can play in the next duel.')
  expect(connection.messages().some(({ type }) => type === 'seen')).toBe(false)
})
