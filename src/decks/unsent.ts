import { readSetting, saveSetting } from '../settings/storage'
import type { DayRequest, DeckEvent } from './publishing'

/*
 * What the public counts still have to hear about: finished games and likes the server hasn't
 * confirmed yet. They're saved, so a lost connection or a closed page doesn't lose them.
 */

export type CountRequest = { action: DeckEvent; id: string } | DayRequest
/** The code is random and new for each message, so the server can tell when the same one arrives again. */
export type Unsent = { once: string; at: number; body: CountRequest }

const UNSENT_KEY = 'unsent'
const MAX_UNSENT = 200
/** Must not be longer than the server remembers codes, or a message could count twice. */
const GIVE_UP_MS = 30 * 86_400_000

/** Holds them until the page closes if the browser blocks storage. */
let unsaved: string | undefined

export function addUnsent(body: CountRequest): void {
  write([...readUnsent(), { once: randomKey(), at: Date.now(), body }].slice(-MAX_UNSENT))
}

export function removeUnsent({ once }: Unsent): void {
  write(readUnsent().filter((other) => other.once !== once))
}

/** The oldest first, because a like has to arrive before it's taken back. */
export function readUnsent(): Unsent[] {
  try {
    const saved: unknown = JSON.parse(unsaved ?? readSetting(UNSENT_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter(isUnsent).filter(({ at }) => at > Date.now() - GIVE_UP_MS) : []
  } catch {
    return []
  }
}

export function randomKey(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function write(unsent: readonly Unsent[]): void {
  const value = JSON.stringify(unsent)
  saveSetting(UNSENT_KEY, value)
  unsaved = readSetting(UNSENT_KEY) === value ? undefined : value
}

function isUnsent(value: unknown): value is Unsent {
  if (typeof value !== 'object' || value === null) return false
  const { once, at, body } = value as Record<string, unknown>
  return typeof once === 'string' && typeof at === 'number' && typeof body === 'object' && body !== null
}
