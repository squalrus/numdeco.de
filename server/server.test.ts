import { evictDurableObject, runDurableObjectAlarm, runInDurableObject } from 'cloudflare:test'
import { env, exports } from 'cloudflare:workers'
import { expect, test, vi } from 'vitest'
import { challengeAt } from '../src/decks/deck'
import { parseDeckId } from '../src/decks/ids'
import {
  CLOSED,
  PROTOCOL_VERSION,
  type ClientMessage,
  type CreatedLobby,
  type PublicLobby,
  type Role,
  type ServerMessage,
} from '../src/live/protocol'

const SITE = 'https://live.example'
let visitors = 0

/** Each call is a new visitor, unless told otherwise, so tests don't share a request limit. */
function request(path: string, init: RequestInit = {}, visitor = `visitor-${visitors++}`, version = PROTOCOL_VERSION) {
  const headers = { ...(init.headers as Record<string, string>), 'CF-Connecting-IP': visitor }
  return exports.default.fetch(new Request(`${SITE}${path}?v=${version}`, { ...init, headers }))
}

function post(body: unknown, visitor?: string, version?: number) {
  return request('/lobbies', { method: 'POST', body: JSON.stringify(body) }, visitor, version)
}

async function createLobby(role: Role = 'player'): Promise<CreatedLobby> {
  const response = await post({ name: 'Host', role })
  expect(response.status).toBe(201)
  return response.json()
}

/** A browser's side of a connection. */
class Client {
  key = ''
  id = ''
  lobby: PublicLobby | undefined
  messages: ServerMessage[] = []
  closed: number | undefined

  constructor(readonly socket: WebSocket) {
    socket.addEventListener('message', ({ data }) => {
      const message = JSON.parse(data as string) as ServerMessage
      this.messages.push(message)
      if (message.type === 'welcome') Object.assign(this, { id: message.id, key: message.key })
      if (message.type === 'lobby') this.lobby = message.lobby
    })
    socket.addEventListener('close', ({ code }) => {
      this.closed = code
    })
    socket.accept()
  }

  send(message: ClientMessage) {
    this.socket.send(JSON.stringify(message))
  }

  names() {
    return this.lobby?.members.map(({ name, away }) => (away ? `${name} (away)` : name))
  }
}

async function connect(code: string, version?: number): Promise<Client> {
  const response = await request(`/lobbies/${code}`, { headers: { Upgrade: 'websocket' } }, undefined, version)
  expect(response.status).toBe(101)
  return new Client(response.webSocket!)
}

async function joinLobby(code: string, name: string, key?: string, role: Role = 'player'): Promise<Client> {
  const client = await connect(code)
  client.send({ type: 'join', name, role, key })
  await vi.waitFor(() => expect(client.lobby).toBeDefined())
  return client
}

const lobbyObject = (code: string) => env.LOBBIES.getByName(code)

test('friends join with the code, and everyone sees who is there', async () => {
  const { code, key } = await createLobby()
  const host = await joinLobby(code, 'Host', key)
  const anna = await joinLobby(code.toUpperCase(), 'Anna')
  const tv = await joinLobby(code, 'TV', undefined, 'spectator')
  await vi.waitFor(() => {
    for (const client of [host, anna, tv]) expect(client.names()).toEqual(['Host', 'Anna', 'TV'])
  })
  expect(host.id).toBe(host.lobby!.hostId)
  expect(tv.lobby!.members[2]!.role).toBe('spectator')
  expect(JSON.stringify(anna.messages)).not.toContain(key)
})

test('someone who loses the connection gets their place back', async () => {
  const { code, key } = await createLobby()
  const host = await joinLobby(code, 'Host', key)
  const anna = await joinLobby(code, 'Anna')
  anna.socket.close()
  await vi.waitFor(() => expect(host.names()).toEqual(['Host', 'Anna (away)']))
  const again = await joinLobby(code, 'Anna', anna.key)
  expect(again.id).toBe(anna.id)
  await vi.waitFor(() => expect(host.names()).toEqual(['Host', 'Anna']))
})

test('connecting twice closes the first connection without marking the member away', async () => {
  const { code, key } = await createLobby()
  const first = await joinLobby(code, 'Host', key)
  const second = await joinLobby(code, 'Host', key)
  await vi.waitFor(() => expect(first.closed).toBe(CLOSED.replaced))
  const anna = await joinLobby(code, 'Anna')
  expect(anna.names()).toEqual(['Host', 'Anna'])
  expect(second.closed).toBeUndefined()
})

test('a lobby keeps working after it has slept', async () => {
  const { code, key } = await createLobby()
  const host = await joinLobby(code, 'Host', key)
  const anna = await joinLobby(code, 'Anna')
  await evictDurableObject(lobbyObject(code), { webSockets: 'hibernate' })
  anna.send({ type: 'role', role: 'spectator' })
  await vi.waitFor(() => expect(host.lobby!.members[1]!.role).toBe('spectator'))
  expect(host.names()).toEqual(['Host', 'Anna'])
})

test('members can return after the server restarts', async () => {
  const { code, key } = await createLobby()
  await joinLobby(code, 'Host', key)
  const anna = await joinLobby(code, 'Anna')
  await evictDurableObject(lobbyObject(code), { webSockets: 'close' })
  const host = await joinLobby(code, 'Host', key)
  expect(host.names()).toEqual(['Host', 'Anna (away)'])
  expect((await joinLobby(code, 'Anna', anna.key)).id).toBe(anna.id)
})

test('only the host picks the deck and removes people', async () => {
  const { code, key } = await createLobby('spectator')
  const host = await joinLobby(code, 'Host', key)
  const anna = await joinLobby(code, 'Anna')
  const ben = await joinLobby(code, 'Ben')
  anna.send({ type: 'remove', id: ben.id })
  anna.send({ type: 'deck', deckId: 'wrb1-w7v9' })
  anna.send({ type: 'role', role: 'spectator' })
  await vi.waitFor(() => expect(host.lobby!.members[1]!.role).toBe('spectator'))
  expect(host.lobby!.deckId).toBeUndefined()
  expect(host.names()).toEqual(['Host', 'Anna', 'Ben'])

  host.send({ type: 'deck', deckId: 'wrb1-w7v9' })
  host.send({ type: 'remove', id: ben.id })
  await vi.waitFor(() => expect(anna.names()).toEqual(['Host', 'Anna']))
  expect(anna.lobby!.deckId).toBe('wrb1-w7v9')
  await vi.waitFor(() => expect(ben.closed).toBe(CLOSED.removed))
})

test('when the host leaves, someone else takes over; after the last one, the lobby is gone', async () => {
  const { code, key } = await createLobby()
  const host = await joinLobby(code, 'Host', key)
  const anna = await joinLobby(code, 'Anna')
  host.send({ type: 'leave' })
  await vi.waitFor(() => expect(anna.lobby!.hostId).toBe(anna.id))
  expect(host.closed).toBe(CLOSED.left)
  anna.send({ type: 'leave' })
  await vi.waitFor(() => expect(anna.closed).toBe(CLOSED.left))
  const late = await connect(code)
  await vi.waitFor(() => expect(late.closed).toBe(CLOSED.notFound))
  const stored = await runInDurableObject(lobbyObject(code), async (_, state) => ({
    values: [...state.storage.kv.list()],
    alarm: await state.storage.getAlarm(),
  }))
  expect(stored).toEqual({ values: [], alarm: null })
})

test('a lobby nobody returns to ends by itself', async () => {
  const { code } = await createLobby()
  await runInDurableObject(lobbyObject(code), (_, state) => {
    const lobby = state.storage.kv.get<{ createdAt: number }>('lobby')!
    state.storage.kv.put('lobby', { ...lobby, createdAt: 0 })
  })
  await evictDurableObject(lobbyObject(code), { webSockets: 'close' })
  expect(await runDurableObjectAlarm(lobbyObject(code))).toBe(true)
  const late = await connect(code)
  await vi.waitFor(() => expect(late.closed).toBe(CLOSED.notFound))
})

test('says why a connection is refused', async () => {
  const { code } = await createLobby()
  const outdated = await connect(code, PROTOCOL_VERSION + 1)
  const mistyped = await connect('nope!')
  const rude = await connect(code)
  rude.send({ type: 'leave' })
  await vi.waitFor(() => {
    expect(outdated.closed).toBe(CLOSED.outdated)
    expect(mistyped.closed).toBe(CLOSED.notFound)
    expect(rude.closed).toBe(CLOSED.badMessage)
  })
})

test('answers bad requests with an error', async () => {
  expect((await post({ name: '', role: 'player' })).status).toBe(400)
  expect((await post({ name: 'x'.repeat(2_000), role: 'player' })).status).toBe(400)
  expect((await post({ name: 'Anna', role: 'player' }, undefined, PROTOCOL_VERSION + 1)).status).toBe(409)
  expect((await request('/lobbies')).status).toBe(405)
  expect((await request('/lobbies/k7pq')).status).toBe(426)
  expect((await request('/other')).status).toBe(404)
  const preflight = await request('/lobbies', { method: 'OPTIONS' })
  expect(preflight.headers.get('Access-Control-Allow-Origin')).toBe('*')
})

test('limits how many lobbies one visitor can create', async () => {
  const statuses: number[] = []
  // Twice the limit and one more, in case a new minute starts halfway.
  for (let i = 0; i < 21; i++) statuses.push((await post({ name: 'Anna', role: 'player' }, 'busy')).status)
  expect(statuses.at(0)).toBe(201)
  expect(statuses).toContain(429)
})

test('a duel: numbers come one at a time, and once everyone has answered, the fastest gets the point', async () => {
  const { code, key } = await createLobby()
  const host = await joinLobby(code, 'Host', key)
  const anna = await joinLobby(code, 'Anna')
  const tv = await joinLobby(code, 'TV', undefined, 'spectator')
  const newest = (client: Client) =>
    client.messages.filter((message): message is ServerMessage & { type: 'duel' } => message.type === 'duel').at(-1)?.duel
  anna.send({ type: 'duel', target: 3, rulesetId: 'german' })
  host.send({ type: 'duel', target: 4, rulesetId: 'german' })
  await vi.waitFor(() => expect(anna.lobby!.duel).toEqual({ target: 4, rulesetId: 'german' }))
  host.send({ type: 'start' })
  await vi.waitFor(() => expect(newest(tv)).toMatchObject({ round: 0, isOver: false }))
  expect(newest(tv)!.value).toBeUndefined()

  // Skips the countdown.
  await runInDurableObject(lobbyObject(code), (_, state) => {
    const lobby = state.storage.kv.get<{ duel: object }>('lobby')!
    state.storage.kv.put('lobby', { ...lobby, duel: { ...lobby.duel, nextAt: Date.now() } })
  })
  await evictDurableObject(lobbyObject(code), { webSockets: 'hibernate' })
  await runDurableObjectAlarm(lobbyObject(code))
  await vi.waitFor(() => expect(newest(anna)?.value).toBeDefined())
  const { value } = newest(anna)!
  for (const client of [host, anna]) client.send({ type: 'seen', number: 1, round: 0 })
  anna.send({ type: 'guess', number: 1, round: 0, digits: String(value), ms: 1 })
  await vi.waitFor(() => expect(newest(tv)!.standings.map(({ hasAnswered }) => hasAnswered)).toEqual([undefined, true]))
  expect(newest(tv)!.last).toBeUndefined()
  host.send({ type: 'guess', number: 1, round: 0, digits: '0', ms: 1 })
  await vi.waitFor(() =>
    expect(newest(tv)?.last).toMatchObject({ value, answers: [{ id: anna.id, mark: 'fast' }, { id: host.id, mark: 'retried' }] }),
  )
  expect(newest(tv)!.standings.map(({ points }) => points)).toEqual([0, 1])

  host.send({ type: 'leave' })
  await vi.waitFor(() => expect(newest(tv)).toMatchObject({ isOver: true, winnerId: anna.id }))
})

test('a race: everyone gets the same start, scores and result', async () => {
  const { code, key } = await createLobby()
  const host = await joinLobby(code, 'Host', key)
  const anna = await joinLobby(code, 'Anna')
  const tv = await joinLobby(code, 'TV', undefined, 'spectator')
  host.send({ type: 'deck', deckId: 'wrb1-w7v9' })
  anna.send({ type: 'start' })
  host.send({ type: 'start' })
  const last = <Type extends ServerMessage['type']>(client: Client, type: Type) =>
    client.messages.filter((message): message is ServerMessage & { type: Type } => message.type === type).at(-1)
  await vi.waitFor(() => expect(last(tv, 'race')).toBeDefined())
  const { race } = last(tv, 'race')!
  expect(race).toMatchObject({ number: 1, deckId: 'wrb1-w7v9', isOver: false })
  expect(race.elapsed).toBeLessThan(0)
  expect(race.standings.map(({ name }) => name)).toEqual(['Host', 'Anna'])
  await vi.waitFor(() => expect(last(anna, 'yourGame')?.progress.round).toBe(0))
  expect(last(tv, 'yourGame')).toBeUndefined()

  // Skips the countdown.
  await runInDurableObject(lobbyObject(code), (_, state) => {
    const lobby = state.storage.kv.get<{ race: { startsAt: number } }>('lobby')!
    state.storage.kv.put('lobby', { ...lobby, race: { ...lobby.race, startsAt: Date.now() - 5_000 } })
  })
  await evictDurableObject(lobbyObject(code), { webSockets: 'hibernate' })
  const { deck } = parseDeckId('wrb1-w7v9')!
  anna.send({ type: 'answer', number: 1, count: 0, digits: '1', at: 1_000 })
  anna.send({ type: 'answer', number: 1, count: 1, digits: String(challengeAt(deck, 0)!.value), at: 2_000 })
  await vi.waitFor(() => expect(last(tv, 'standing')?.standing).toMatchObject({ name: 'Anna', marks: ['retried'] }))

  const again = await joinLobby(code, 'Anna', anna.key)
  await vi.waitFor(() => expect(last(again, 'yourGame')?.progress).toMatchObject({ round: 1, wrongAnswers: 1 }))
  again.send({ type: 'quit' })
  host.send({ type: 'end' })
  await vi.waitFor(() => expect(last(tv, 'race')?.race.isOver).toBe(true))
  expect(last(tv, 'race')!.race.standings).toMatchObject([{ score: 0, quit: true }, { quit: true, marks: ['retried'] }])
})
