import { expect, test } from 'vitest'
import { MAX_MEMBERS, MAX_NAME_LENGTH, type Role } from '../src/live/protocol'
import {
  AWAY_MS,
  changeRole,
  createLobby,
  EMPTY_MS,
  join,
  markAway,
  MAX_AGE_MS,
  nextChangeAt,
  publicLobby,
  removeMember,
  settle,
  type Lobby,
} from './lobby'

const START = 1_000_000

function add(lobby: Lobby, name: string, role: Role = 'player'): Lobby {
  const joined = join(lobby, { name, role })
  if (joined === 'full') throw new Error('full')
  return joined.lobby
}

/** A lobby whose host has connected, and others in the order given. */
function lobbyOf(...names: string[]): Lobby {
  const created = createLobby('k7pq', { name: 'Host', role: 'player' }, START)
  const joined = join(created, { name: 'Host', role: 'player' }, created.members[0]!.key)
  if (joined === 'full') throw new Error('full')
  return names.reduce((lobby, name) => add(lobby, name), joined.lobby)
}

const names = (lobby: Lobby | undefined) => lobby?.members.map(({ name }) => name)
const idOf = (lobby: Lobby, name: string) => lobby.members.find((member) => member.name === name)!.id
const hostName = (lobby: Lobby | undefined) => lobby?.members.find(({ id }) => id === lobby.hostId)?.name

test('a key gives a returning member their place back, even in a full lobby', () => {
  let lobby = lobbyOf(...Array.from({ length: MAX_MEMBERS.player - 1 }, (_, i) => `P${i}`))
  expect(join(lobby, { name: 'Late', role: 'player' })).toBe('full')
  expect(names(add(lobby, 'TV', 'spectator'))).toContain('TV')

  const id = idOf(lobby, 'P3')
  lobby = markAway(lobby, id, START)
  const joined = join(lobby, { name: 'Other', role: 'spectator' }, lobby.members.find((m) => m.id === id)!.key)
  expect(joined).toMatchObject({ member: { id, name: 'P3', role: 'player', awaySince: undefined } })
})

test('an unknown key makes a new member', () => {
  const joined = join(lobbyOf(), { name: 'Anna', role: 'player' }, 'made-up')
  expect(joined).toMatchObject({ member: { name: 'Anna' } })
  if (joined !== 'full') expect(joined.member.key).not.toBe('made-up')
})

test('names are unique, whatever their capitals and length', () => {
  const long = 'a'.repeat(MAX_NAME_LENGTH)
  expect(names(lobbyOf('Anna', 'anna', 'Anna', long, long))).toEqual([
    'Host',
    'Anna',
    'anna 2',
    'Anna 3',
    long,
    `${'a'.repeat(MAX_NAME_LENGTH - 2)} 2`,
  ])
})

test('someone away keeps their place for a while', () => {
  const full = lobbyOf('Anna', 'Ben')
  const lobby = markAway(full, idOf(full, 'Anna'), START)
  expect(nextChangeAt(lobby)).toBe(START + AWAY_MS)
  expect(settle(lobby, START + AWAY_MS - 1)).toBe(lobby)
  expect(names(settle(lobby, START + AWAY_MS))).toEqual(['Host', 'Ben'])
})

test('a host who leaves or stays away hands over to a connected player', () => {
  const before = add(lobbyOf('Anna', 'Ben'), 'TV', 'spectator')
  const lobby = markAway(before, idOf(before, 'Anna'), START)
  expect(hostName(removeMember(lobby, lobby.hostId))).toBe('Ben')
  expect(hostName(settle(markAway(lobby, lobby.hostId, START), START + AWAY_MS))).toBe('Ben')
})

test('a spectator takes over when no player is connected', () => {
  const lobby = add(lobbyOf(), 'TV', 'spectator')
  expect(hostName(removeMember(lobby, lobby.hostId))).toBe('TV')
})

test('an empty lobby waits, then ends', () => {
  const created = createLobby('k7pq', { name: 'Host', role: 'spectator' }, START)
  expect(nextChangeAt(created)).toBe(START + EMPTY_MS)
  expect(settle(created, START + EMPTY_MS - 1)).toBe(created)
  expect(settle(created, START + EMPTY_MS)).toBeUndefined()
  const alone = lobbyOf()
  expect(removeMember(alone, alone.hostId)).toBeUndefined()
})

test('every lobby ends after a day', () => {
  const lobby = lobbyOf('Anna')
  expect(nextChangeAt(lobby)).toBe(START + MAX_AGE_MS)
  expect(settle(lobby, START + MAX_AGE_MS)).toBeUndefined()
})

test('changing role respects the limits', () => {
  let lobby = lobbyOf('Anna')
  for (let i = 0; i < MAX_MEMBERS.spectator; i++) lobby = add(lobby, `S${i}`, 'spectator')
  expect(changeRole(lobby, lobby.hostId, 'spectator')).toBe('full')
  const changed = changeRole(lobby, idOf(lobby, 'S0'), 'player')
  expect(changed).toMatchObject({ members: expect.arrayContaining([expect.objectContaining({ name: 'S0', role: 'player' })]) })
})

test('keys stay secret', () => {
  expect(JSON.stringify(publicLobby(lobbyOf('Anna')))).not.toContain('key')
})
