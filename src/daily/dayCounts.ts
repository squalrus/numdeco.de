import { dayOf, isDay, type Day } from './daily'

/*
 * What the site and the server say to each other about daily decks' first tries and likes.
 * Both use this file. It has no room for anything about a player, or for a deck's ID: a day is all
 * the server needs, and a hand-picked deck's ID holds numbers someone typed. Update the privacy page
 * before adding anything.
 */

/** A daily deck's totals, which everyone can see. Its numbers are the same in every ruleset, so they count together. */
export type DayCounts = {
  /** First tries only, finished or quit. Its name is from when only finished ones counted, until 1.2.1. */
  completed: number
  likes: number
}
/** One day of a month. Days nobody has played or liked are left out. */
export type CountedDay = DayCounts & { day: Day }

/** What can change a count. The last one takes back a like. */
const ACTIONS = ['completed', 'liked', 'unliked'] as const

export type DayRequest = {
  action: (typeof ACTIONS)[number]
  day: Day
  /**
   * A random code, new for each message, so one that is sent again counts once. It says nothing
   * about who sent it. Older sites send none.
   */
  once?: string
}

/** Reads a request to count a played daily deck, like one, or take a like back. Leaves out anything else. */
export function parseDayRequest(value: unknown, now: Date): DayRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { action: sent, day, once } = value as Record<string, unknown>
  const action = ACTIONS.find((action) => action === sent)
  return action && isOpenDay(day, now) && isOnce(once) ? { action, day, once } : undefined
}

const isOnce = (value: unknown): value is string | undefined =>
  value === undefined || (typeof value === 'string' && /^[0-9a-f]{32}$/.test(value))

const DAY_MS = 86_400_000

/** Whether it's a day whose deck someone could have played, wherever they are. */
export function isOpenDay(day: unknown, now: Date): day is Day {
  return typeof day === 'string' && isDay(day) && day >= FIRST_DAY && day <= dayOf(new Date(now.getTime() + DAY_MS))
}

/** Whether it's a month with such a day, written like "2026-12". */
export function isOpenMonth(month: string, now: Date): boolean {
  return isOpenDay(`${month}-01`, now)
}

/** Keeps made-up days out. Past days can be played from long before the site existed. */
const FIRST_DAY = '2020-01-01'
