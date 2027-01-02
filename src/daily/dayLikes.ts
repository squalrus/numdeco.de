import { readSetting, saveSetting } from '../settings/storage'
import { isDay, type Day } from './daily'
import type { CountedDay, DayCounts } from './dayCounts'
import { countsSent, request, sendCount } from './sending'

/* Public totals for daily decks. Our server only hears the day, never a deck's ID. */

const LIKED_KEY = 'likedDays'

export const hasLikedDay = (day: Day): boolean => likedDays().includes(day)

/** Likes a day's deck or takes that back, and remembers it, so this browser counts once. */
export function setLikedDay(day: Day, liked: boolean): void {
  if (hasLikedDay(day) === liked) return
  const others = likedDays().filter((other) => other !== day)
  saveSetting(LIKED_KEY, JSON.stringify(liked ? [...others, day] : others))
  void sendCount({ action: liked ? 'liked' : 'unliked', day })
}

/** Counts a first try, finished or quit. */
export function tellDayPlayed(day: Day): void {
  void sendCount({ action: 'completed', day })
}

/** How many played and liked it, or undefined if the server can't be reached. */
export async function dayCounts(day: Day): Promise<DayCounts | undefined> {
  await countsSent()
  const response = await request(`?day=${day}`)
  return response?.ok ? ((await response.json()) as DayCounts) : undefined
}

/** The same for each day of a month, such as "2026-12". A day that isn't in it has none. */
export async function monthCounts(month: string): Promise<Map<Day, DayCounts> | undefined> {
  await countsSent()
  const response = await request(`?month=${month}`)
  if (!response?.ok) return undefined
  return new Map(((await response.json()) as CountedDay[]).map(({ day, ...counts }) => [day, counts]))
}

/** Every day whose deck the player likes. */
export function likedDays(): Day[] {
  try {
    const saved: unknown = JSON.parse(readSetting(LIKED_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((day): day is Day => typeof day === 'string' && isDay(day)) : []
  } catch {
    return []
  }
}
