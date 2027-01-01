import { liveServer } from '../live/server'
import { removeSetting } from '../settings/storage'
import type { DayRequest } from './dayCounts'
import { addUnsent, readUnsent, removeUnsent, type Unsent } from './unsent'

/* Messages to our server about daily decks. They only ever say the day. */

/** Set while messages are on their way, so counts asked for meanwhile include them. */
let sending: Promise<void> | undefined

/** Tells the server to change a count. It's kept and sent again later if that doesn't work now. */
export function sendCount(body: DayRequest): Promise<void> {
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
    const status = await send(next)
    if (status === undefined || status >= 500 || status === 429) break
    removeUnsent(next)
  }
  sending = undefined
}

async function send({ body, once }: Unsent): Promise<number | undefined> {
  // Still arrives when the page is closing.
  return (await request('', { method: 'POST', body: JSON.stringify({ ...body, once }), keepalive: true }))?.status
}

/** Waits for what is being sent. A result asks for its counts just before the game is counted, so that gets to start first. */
export async function countsSent(): Promise<void> {
  await Promise.resolve()
  await sending
}

/** Asks our server about daily decks. Returns undefined if it can't be reached. */
export async function request(path: string, init?: RequestInit): Promise<Response | undefined> {
  try {
    return await fetch(`${liveServer()}/decks${path}`, { credentials: 'omit', ...init })
  } catch {
    return undefined
  }
}

/**
 * Deletes what older versions saved about decks that weren't daily ones: those the player built,
 * until 1.1.3, those they published or liked, until 1.2.0, and messages about them.
 */
export function forgetOtherDecks(): void {
  removeSetting('myDecks')
  removeSetting('publishedDecks')
  for (const unsent of readUnsent()) if (!('day' in unsent.body)) removeUnsent(unsent)
}
