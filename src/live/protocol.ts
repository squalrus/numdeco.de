import { ALPHABET, normalize, parseDeckId } from '../decks/ids'
import { isDuelSettings, type DuelSettings, type PublicDuel } from './duel'
import type { Progress, PublicRace, Standing } from './race'

/*
 * What the site and the lobby server send each other. Both use this file, but they're deployed
 * separately, so for a moment one can be newer than the other. Raise the version whenever an older
 * site or server would misunderstand a message.
 */
export const PROTOCOL_VERSION = 3

export const CODE_LENGTH = 4
export const MAX_NAME_LENGTH = 20
/** The rules have no limit. These only protect the server, and can be raised. */
export const MAX_MEMBERS: Record<Role, number> = { player: 50, spectator: 10 }
/** Longer than the ID of any deck, with room for the rest of the message. */
export const MAX_MESSAGE_LENGTH = 2_000

/** The server answers PING by itself, without waking a sleeping lobby. */
export const PING = 'ping'
export const PONG = 'pong'

/** Spectators watch the leaderboard, for example on a big screen at a party. */
export type Role = 'player' | 'spectator'

/** Someone in a lobby, as everyone there sees them. */
export interface PublicMember {
  id: string
  name: string
  role: Role
  /** Whether the connection is lost. They keep their place for a while. */
  away: boolean
  /** Whether they have played the chosen deck before, so they may know its numbers. */
  played: boolean
}

export interface PublicLobby {
  code: string
  hostId: string
  /** The deck and game mode the host chose for a race. */
  deckId?: string
  /** Set if the host chose a duel, which has no deck. */
  duel?: DuelSettings
  /** In the order they joined. */
  members: PublicMember[]
}

export interface Introduction {
  name: string
  role: Role
}

/** The answer to creating a lobby. The key is secret: whoever has it can take the host's place. */
export interface CreatedLobby {
  code: string
  key: string
}

export type ClientMessage =
  /** Must come first. The key from an earlier welcome gives a returning member their place back. */
  | ({ type: 'join'; key?: string } & Introduction)
  | { type: 'role'; role: Role }
  | { type: 'leave' }
  /** Says that this member already has a result for a deck. */
  | { type: 'played'; deckId: string }
  /**
   * An answer in a race. The count is how many this player gave before it, so the server can tell
   * when one is missing or came twice. The time is on the race's clock.
   */
  | { type: 'answer'; number: number; count: number; digits: string; at: number }
  /** Says that a duel's number has arrived. */
  | { type: 'seen'; number: number; round: number }
  /** A player's only answer to a duel's number, with the milliseconds since this player saw the number. */
  | { type: 'guess'; number: number; round: number; digits: string; ms: number }
  /** Stops this player's own game. */
  | { type: 'quit' }
  /** The rest is only for the host. */
  | { type: 'deck'; deckId: string }
  /** Chooses a duel instead of a deck. */
  | ({ type: 'duel' } & DuelSettings)
  | { type: 'remove'; id: string }
  | { type: 'start' }
  /** Stops the race or duel for everyone still playing. */
  | { type: 'end' }

export type ServerMessage =
  /** Only for the member who joined. */
  | { type: 'welcome'; id: string; key: string }
  | { type: 'lobby'; lobby: PublicLobby }
  /** A race that starts, ends, or was already there when this member connected. */
  | { type: 'race'; race: PublicRace }
  /** Follows a race for someone taking part, so they can start or carry on where they were. */
  | { type: 'yourGame'; number: number; progress: Progress }
  /** One racer's new place in the current race. */
  | { type: 'standing'; number: number; standing: Standing }
  /** A duel after anything in it changed, or the last one when this member connected. */
  | { type: 'duel'; duel: PublicDuel }
  /** Too many people already have the role that was asked for. */
  | { type: 'roleFull'; role: Role }

/** Why the server closed a connection. After any of these, reconnecting by itself is no use. */
export const CLOSED = {
  left: 4000,
  /** The site and the server have different versions. Loading the page again may help. */
  outdated: 4001,
  notFound: 4002,
  full: 4003,
  /** The host removed this member. */
  removed: 4004,
  /** The same member connected again, for example in another tab. */
  replaced: 4005,
  /** The lobby has ended. */
  ended: 4006,
  badMessage: 4007,
} as const

/** Reads a lobby code as typed, in capitals or not. Returns undefined if it can't be one. */
export function parseLobbyCode(text: string): string | undefined {
  const code = normalize(text)
  const isCode = code.length === CODE_LENGTH && [...code].every((char) => ALPHABET.includes(char))
  return isCode ? code : undefined
}

/** Tidies a display name. Returns undefined if nothing is left or it's too long. */
export function parseName(name: unknown): string | undefined {
  if (typeof name !== 'string') return undefined
  // Control and invisible formatting characters could fake or garble other names on the leaderboard.
  const tidy = name.normalize('NFC').replace(/\s+/g, ' ').replace(/[\p{Cc}\p{Cf}]/gu, '').trim()
  return tidy !== '' && [...tidy].length <= MAX_NAME_LENGTH ? tidy : undefined
}

export function parseIntroduction(value: unknown): Introduction | undefined {
  const { name: rawName, role } = asRecord(value)
  const name = parseName(rawName)
  return name !== undefined && isRole(role) ? { name, role } : undefined
}

/** Reads a message from a player's browser. Returns undefined for anything unexpected. */
export function parseClientMessage(text: string): ClientMessage | undefined {
  if (text.length > MAX_MESSAGE_LENGTH) return undefined
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return undefined
  }
  const message = asRecord(value)
  switch (message.type) {
    case 'join': {
      const introduction = parseIntroduction(message)
      const { key } = message
      if (!introduction || (key !== undefined && typeof key !== 'string')) return undefined
      return { type: 'join', ...introduction, key }
    }
    case 'role':
      return isRole(message.role) ? { type: 'role', role: message.role } : undefined
    case 'leave':
    case 'quit':
    case 'start':
    case 'end':
      return { type: message.type }
    case 'deck':
    case 'played': {
      const { type, deckId } = message
      return typeof deckId === 'string' && parseDeckId(deckId) ? { type, deckId } : undefined
    }
    case 'answer': {
      const { number, count, digits, at } = message
      if (typeof number !== 'number' || typeof count !== 'number' || typeof at !== 'number') return undefined
      return isDigits(digits) ? { type: 'answer', number, count, digits, at } : undefined
    }
    case 'duel': {
      const { target, rulesetId } = message
      return isDuelSettings(target, rulesetId) ? ({ type: 'duel', target, rulesetId } as ClientMessage) : undefined
    }
    case 'seen': {
      const { number, round } = message
      return typeof number === 'number' && typeof round === 'number' ? { type: 'seen', number, round } : undefined
    }
    case 'guess': {
      const { number, round, digits, ms } = message
      if (typeof number !== 'number' || typeof round !== 'number' || typeof ms !== 'number' || ms < 0) return undefined
      return isDigits(digits) ? { type: 'guess', number, round, digits, ms } : undefined
    }
    case 'remove':
      return typeof message.id === 'string' ? { type: 'remove', id: message.id } : undefined
    default:
      return undefined
  }
}

function isRole(value: unknown): value is Role {
  return value === 'player' || value === 'spectator'
}

function isDigits(value: unknown): value is string {
  return typeof value === 'string' && /^\d{1,20}$/.test(value)
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}
}
