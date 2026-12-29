import {
  MAX_MEMBERS,
  MAX_NAME_LENGTH,
  type Introduction,
  type PublicLobby,
  type Role,
} from '../src/live/protocol'
import type { DuelSettings } from '../src/live/duel'
import { nextDuelChangeAt, type Duel } from './duel'
import { nextRaceChangeAt, type Race } from './race'

/*
 * The rules of a lobby, without connections or storage: see LobbyObject.ts for those. Times are in
 * milliseconds, all from the server's clock.
 */

export interface Member extends Introduction {
  id: string
  /** Proves who a returning member is. Never send it to anyone else. */
  key: string
  /** Since when the connection has been lost, or undefined while connected. */
  awaySince?: number
  /** The last chosen deck they said they have played before. */
  playedDeckId?: string
}

export interface Lobby {
  code: string
  createdAt: number
  hostId: string
  deckId?: string
  /** In the order they joined. Never empty. */
  members: readonly Member[]
  /** Set while the host has chosen a duel instead of a deck. */
  duelSettings?: DuelSettings
  /** The current game, or the last one. Never both. */
  race?: Race
  duel?: Duel
}

const MINUTE = 60_000
/** Long enough to send a friend the code from another app, which can drop a phone's connection. */
export const AWAY_MS = 2 * MINUTE
/** How long a lobby waits for someone to come back once nobody is connected. */
export const EMPTY_MS = 30 * MINUTE
/** Every lobby ends after this, so no name is stored for longer. */
export const MAX_AGE_MS = 24 * 60 * MINUTE

/** The host has a place from the start, and then has to connect like everyone else. */
export function createLobby(code: string, host: Introduction, now: number): Lobby {
  const member: Member = { ...host, ...newIdentity(), awaySince: now }
  return { code, createdAt: now, hostId: member.id, members: [member] }
}

/** Adds someone, or gives them their place back if they have its key. */
export function join(
  lobby: Lobby,
  { name, role }: Introduction,
  key?: string,
): { lobby: Lobby; member: Member } | 'full' {
  const returning = lobby.members.find((member) => member.key === key)
  if (returning) {
    const member = { ...returning, awaySince: undefined }
    return { lobby: replaceMember(lobby, member), member }
  }
  if (isFull(lobby, role)) return 'full'
  const member: Member = { name: uniqueName(lobby, name), role, ...newIdentity() }
  return { lobby: { ...lobby, members: [...lobby.members, member] }, member }
}

export function markAway(lobby: Lobby, id: string, now: number): Lobby {
  const member = findMember(lobby, id)
  return member && member.awaySince === undefined
    ? replaceMember(lobby, { ...member, awaySince: now })
    : lobby
}

export function markPlayed(lobby: Lobby, id: string, deckId: string): Lobby {
  const member = findMember(lobby, id)
  return member && member.playedDeckId !== deckId ? replaceMember(lobby, { ...member, playedDeckId: deckId }) : lobby
}

export function changeRole(lobby: Lobby, id: string, role: Role): Lobby | 'full' {
  const member = findMember(lobby, id)
  if (!member || member.role === role) return lobby
  return isFull(lobby, role) ? 'full' : replaceMember(lobby, { ...member, role })
}

/** Takes someone out for good. Returns undefined if nobody is left. */
export function removeMember(lobby: Lobby, id: string): Lobby | undefined {
  return withMembers(lobby, lobby.members.filter((member) => member.id !== id))
}

/** Applies whatever time has changed by now. Returns undefined once the lobby has ended. */
export function settle(lobby: Lobby, now: number): Lobby | undefined {
  if (now >= endsAt(lobby)) return undefined
  // With nobody connected, everyone keeps their place until the lobby ends.
  if (!lobby.members.some(isConnected)) return lobby
  const staying = lobby.members.filter(
    ({ awaySince }) => awaySince === undefined || now < awaySince + AWAY_MS,
  )
  return staying.length === lobby.members.length ? lobby : withMembers(lobby, staying)
}

/** When settle or the current game next has something to do. */
export function nextChangeAt(lobby: Lobby): number {
  const next = Math.min(endsAt(lobby), nextRaceChangeAt(lobby.race), nextDuelChangeAt(lobby))
  if (!lobby.members.some(isConnected)) return next
  return Math.min(
    next,
    ...lobby.members.map(({ awaySince }) => (awaySince === undefined ? Infinity : awaySince + AWAY_MS)),
  )
}

/** What everyone in the lobby may see. */
export function publicLobby({ code, hostId, deckId, duelSettings, members }: Lobby): PublicLobby {
  return {
    code,
    hostId,
    deckId,
    duel: duelSettings,
    members: members.map(({ id, name, role, awaySince, playedDeckId }) => ({
      id,
      name,
      role,
      away: awaySince !== undefined,
      played: deckId !== undefined && playedDeckId === deckId,
    })),
  }
}

function endsAt({ createdAt, members }: Lobby): number {
  const oldest = createdAt + MAX_AGE_MS
  if (members.some(isConnected)) return oldest
  return Math.min(oldest, Math.max(...members.map(({ awaySince = 0 }) => awaySince)) + EMPTY_MS)
}

/** If the host is gone, the member who has been here longest takes over: a connected player if possible. */
function withMembers(lobby: Lobby, members: readonly Member[]): Lobby | undefined {
  const next =
    members.find(({ id }) => id === lobby.hostId) ??
    members.find((member) => isConnected(member) && member.role === 'player') ??
    members.find(isConnected) ??
    members[0]
  return next && { ...lobby, members, hostId: next.id }
}

function isConnected({ awaySince }: Member): boolean {
  return awaySince === undefined
}

function isFull({ members }: Lobby, role: Role): boolean {
  return members.filter((member) => member.role === role).length >= MAX_MEMBERS[role]
}

function findMember({ members }: Lobby, id: string): Member | undefined {
  return members.find((member) => member.id === id)
}

function replaceMember(lobby: Lobby, changed: Member): Lobby {
  return {
    ...lobby,
    members: lobby.members.map((member) => (member.id === changed.id ? changed : member)),
  }
}

/** Two people called Anna become "Anna" and "Anna 2", so the leaderboard isn't confusing. */
function uniqueName({ members }: Lobby, name: string): string {
  const taken = new Set(members.map((member) => member.name.toLowerCase()))
  let unique = name
  for (let number = 2; taken.has(unique.toLowerCase()); number++) {
    const ending = ` ${number}`
    unique = [...name].slice(0, MAX_NAME_LENGTH - ending.length).join('').trimEnd() + ending
  }
  return unique
}

function newIdentity(): { id: string; key: string } {
  return { id: crypto.randomUUID(), key: crypto.randomUUID() }
}
