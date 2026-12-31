import { countsSent, request, sendCount } from '../decks/publishedDecks'
import type { DayCounts } from '../decks/publishing'
import { readSetting, saveSetting } from '../settings/storage'
import { isDay, type Day } from './daily'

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

/** Counts a finished first try. */
export function tellDayFinished(day: Day): void {
  void sendCount({ action: 'completed', day })
}

/** How many liked it, or undefined if the server can't be reached. */
export async function dayLikes(day: Day): Promise<number | undefined> {
  await countsSent()
  const response = await request(`?day=${day}`)
  return response?.ok ? ((await response.json()) as DayCounts).likes : undefined
}

function likedDays(): Day[] {
  try {
    const saved: unknown = JSON.parse(readSetting(LIKED_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((day): day is Day => typeof day === 'string' && isDay(day)) : []
  } catch {
    return []
  }
}
