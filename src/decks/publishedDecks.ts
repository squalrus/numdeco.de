import { liveServer } from '../live/server'
import type { Language } from '../numbers/numberToWords'
import { readSetting, removeSetting, saveSetting } from '../settings/storage'
import { listableDeck, type DeckCounts, type DeckEvent, type Period, type PopularDay, type PopularDeck, type PopularType } from './publishing'
import { addUnsent, readUnsent, removeUnsent, type CountRequest } from './unsent'

/*
 * The listed decks this browser knows of: from a link that says so, from the popular decks, or
 * because the player liked them. Only these are ever sent to our server.
 */

interface KnownDeck {
  id: string
  /** What this browser has told the server about it, so it does so only once. */
  told: DeckEvent[]
}

const PUBLISHED_KEY = 'publishedDecks'
/** Raise this when the saved shape changes. */
const FORMAT = 1
const MAX_KNOWN = 200

export const isListed = (id: string): boolean => find(id) !== undefined
export const hasTold = (id: string, event: DeckEvent): boolean => find(id)?.told.includes(event) ?? false

/** Notes that a deck is listed, so it can be counted. */
export function rememberListed(id: string): void {
  if (!find(id)) save({ id, told: [] })
}

/**
 * Deletes what older versions saved about hand-picked decks: the ones the player built, the ones
 * that were published, and messages about those. Until 1.1.3, players could build and publish decks.
 */
export function forgetPickedDecks(): void {
  removeSetting('myDecks')
  const known = readKnown()
  const kept = known.filter(({ id }) => listableDeck(id))
  if (kept.length < known.length) write(kept)
  for (const unsent of readUnsent()) {
    if ('id' in unsent.body && !listableDeck(String(unsent.body.id))) removeUnsent(unsent)
  }
}

/** Set while messages are on their way, so counts asked for meanwhile include them. */
let sending: Promise<void> | undefined

/** Tells the server to change a count. It's kept and sent again later if that doesn't work now. */
export function sendCount(body: CountRequest): Promise<void> {
  addUnsent(body)
  return sendUnsent()
}

/** Sends what the server hasn't confirmed yet, one after another. Stops at the first that can't be counted now. */
export function sendUnsent(): Promise<void> {
  if (!sending && readUnsent().length > 0) sending = deliver()
  return sending ?? Promise.resolve()
}

async function deliver(): Promise<void> {
  for (let next = readUnsent()[0]; next; next = readUnsent()[0]) {
    const { body, once } = next
    const status = await change({ ...body, once })
    // A refused like isn't kept, because the player is told and can give it again.
    const isRefusedLike = status === 429 && 'id' in body && body.action === 'liked'
    if (status === undefined || status >= 500 || (status === 429 && !isRefusedLike)) break
    removeUnsent(next)
    if (!('id' in body)) continue
    if (status === 404) forget(body.id)
    const refused = isRefusedLike && find(body.id)
    if (refused) save({ ...refused, told: refused.told.filter((told) => told !== 'liked') })
  }
  sending = undefined
}

/** Waits for what is being sent. A result asks for its counts just before the game is counted, so that gets to start first. */
export async function countsSent(): Promise<void> {
  await Promise.resolve()
  await sending
}

/**
 * Tells the server something happened to a listed deck, once. Does nothing for others. Returns
 * false if it was a like and the server had too many from here, so it can be given again.
 */
export async function tellDeck(id: string, event: DeckEvent): Promise<boolean> {
  const deck = find(id)
  if (!deck) return true
  const undone = event === 'unliked' ? 'liked' : undefined
  if (undone ? !deck.told.includes(undone) : deck.told.includes(event)) return true
  save({ ...deck, told: undone ? deck.told.filter((told) => told !== undone) : [...deck.told, event] })
  await sendCount({ action: event, id })
  return event !== 'liked' || (find(id)?.told.includes('liked') ?? true)
}

/** Returns 'gone' if the deck isn't listed any more, or undefined if the server can't be reached. */
export async function deckCounts(id: string): Promise<DeckCounts | 'gone' | undefined> {
  await countsSent()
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
  await countsSent()
  const response = await request(`?language=${language}&type=${type}&period=${period}`)
  return response?.ok ? ((await response.json()) as (PopularDeck | PopularDay)[]) : undefined
}

async function change(body: CountRequest & { once: string }): Promise<number | undefined> {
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

const find = (id: string) => readKnown().find((deck) => deck.id === id)

const forget = (id: string) => write(readKnown().filter((deck) => deck.id !== id))

function save(changed: KnownDeck): void {
  write([...readKnown().filter(({ id }) => id !== changed.id), changed])
}

function write(decks: readonly KnownDeck[]): void {
  // Drops the oldest.
  saveSetting(PUBLISHED_KEY, JSON.stringify({ format: FORMAT, decks: decks.slice(-MAX_KNOWN) }))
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
  const { id, told } = value as Record<string, unknown>
  return typeof id === 'string' && Array.isArray(told)
}
