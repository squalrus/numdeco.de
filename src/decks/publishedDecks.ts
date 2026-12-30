import { liveServer } from '../live/server'
import type { Language } from '../numbers/numberToWords'
import { readSetting, saveSetting } from '../settings/storage'
import type { DayRequest, DeckCounts, DeckEvent, Period, PopularDay, PopularDeck, PopularType } from './publishing'

/*
 * The listed decks this browser knows of: from a link that says so, from the popular decks, or
 * because the player published them or liked a generated one. Only these are ever sent to our server.
 */

interface KnownDeck {
  id: string
  /** What this browser has told the server about it, so it does so only once. */
  told: DeckEvent[]
  /** Only for the player's own. It's needed to take the deck down. */
  key?: string
  /** Set until the server has confirmed it. The key is kept, in case only the answer got lost. */
  pending?: boolean
}

const PUBLISHED_KEY = 'publishedDecks'
/** Raise this when the saved shape changes. */
const FORMAT = 1
const MAX_OTHERS = 200

export const isListed = (id: string): boolean => listed(id) !== undefined
/** Whether the player published it in this browser. */
export const isOwnPublished = (id: string): boolean => listed(id)?.key !== undefined
export const hasTold = (id: string, event: DeckEvent): boolean => listed(id)?.told.includes(event) ?? false

/** Notes that a deck is listed, so it can be counted. */
export function rememberListed(id: string): void {
  // Never replaces the player's own, even an unconfirmed one: its key would be lost.
  if (!find(id)) save({ id, told: [] })
}

/** The last request, so counts asked for after it include it. */
let sending: Promise<unknown> = Promise.resolve()

/**
 * Tells the server something happened to a listed deck, once. Does nothing for others, or the
 * player's own. Returns false if it was a like and the server had too many from here, so it can be given again.
 */
export async function tellDeck(id: string, event: DeckEvent): Promise<boolean> {
  const deck = listed(id)
  if (!deck || deck.key !== undefined) return true
  const undone = event === 'unsaved' ? 'saved' : event === 'unliked' ? 'liked' : undefined
  if (undone ? !deck.told.includes(undone) : deck.told.includes(event)) return true
  save({ ...deck, told: undone ? deck.told.filter((told) => told !== undone) : [...deck.told, event] })
  const answered = change({ action: event, id }).then((status) => {
    if (status === 404) forget(id)
    if (status !== 429 || event !== 'liked') return true
    const refused = find(id)
    if (refused) save({ ...refused, told: refused.told.filter((told) => told !== 'liked') })
    return false
  })
  sending = answered
  return answered
}

export type PublishProblem = 'taken' | 'tooMany' | 'failed'

export async function publishDeck(id: string): Promise<PublishProblem | undefined> {
  const key = find(id)?.key ?? randomKey()
  save({ id, told: [], key, pending: true })
  const status = await change({ action: 'publish', id, key })
  if (status === 204) {
    save({ id, told: [], key })
    return undefined
  }
  if (status === 409) forget(id)
  return status === 409 ? 'taken' : status === 429 ? 'tooMany' : 'failed'
}

/** Takes down the player's own deck, which deletes its counts. Returns whether it worked. */
export async function takeDownDeck(id: string): Promise<boolean> {
  const key = find(id)?.key
  if (key === undefined) return true
  if ((await change({ action: 'takeDown', id, key })) !== 204) return false
  forget(id)
  return true
}

/** Returns 'gone' if the deck isn't listed any more, or undefined if the server can't be reached. */
export async function deckCounts(id: string): Promise<DeckCounts | 'gone' | undefined> {
  // A result shows its counts just before the game is counted, so wait for that to start.
  await Promise.resolve()
  await sending
  const response = await request(`/${id}`)
  if (response?.status === 404) {
    forget(id)
    return 'gone'
  }
  return response?.ok ? ((await response.json()) as DeckCounts) : undefined
}

/** Returns undefined if the server can't be reached. */
export async function popularDecks(
  language: Language,
  type: PopularType,
  period: Period,
): Promise<(PopularDeck | PopularDay)[] | undefined> {
  await sending
  const response = await request(`?language=${language}&type=${type}&period=${period}`)
  return response?.ok ? ((await response.json()) as (PopularDeck | PopularDay)[]) : undefined
}

/** The server reads the rest from the deck's ID. */
type SentRequest = { action: DeckEvent; id: string } | { action: 'publish' | 'takeDown'; id: string; key: string }

export async function change(body: SentRequest | DayRequest): Promise<number | undefined> {
  // Still arrives when the page is closing.
  return (await request('', { method: 'POST', body: JSON.stringify(body), keepalive: true }))?.status
}

/** Asks our server about decks. Returns undefined if it can't be reached. */
export async function request(path: string, init?: RequestInit): Promise<Response | undefined> {
  try {
    return await fetch(`${liveServer()}/decks${path}`, { credentials: 'omit', ...init })
  } catch {
    return undefined
  }
}

function randomKey(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

const find = (id: string) => readKnown().find((deck) => deck.id === id)

function listed(id: string): KnownDeck | undefined {
  const deck = find(id)
  return deck?.pending ? undefined : deck
}

const forget = (id: string) => write(readKnown().filter((deck) => deck.id !== id))

function save(changed: KnownDeck): void {
  write([...readKnown().filter(({ id }) => id !== changed.id), changed])
}

function write(decks: readonly KnownDeck[]): void {
  // Drops the oldest, but never a key: without it, the player couldn't take the deck down.
  const others = decks.filter(({ key }) => key === undefined).slice(-MAX_OTHERS)
  const kept = decks.filter((deck) => deck.key !== undefined || others.includes(deck))
  saveSetting(PUBLISHED_KEY, JSON.stringify({ format: FORMAT, decks: kept }))
}

function readKnown(): KnownDeck[] {
  try {
    const saved = JSON.parse(readSetting(PUBLISHED_KEY) ?? 'null') as { format?: unknown; decks?: unknown } | null
    return saved?.format === FORMAT && Array.isArray(saved.decks) ? saved.decks.filter(isKnown) : []
  } catch {
    return []
  }
}

function isKnown(value: unknown): value is KnownDeck {
  if (typeof value !== 'object' || value === null) return false
  const { id, told, key } = value as Record<string, unknown>
  return typeof id === 'string' && Array.isArray(told) && (key === undefined || typeof key === 'string')
}
