import { useEffect, useState } from 'react'
import { change, request } from '../decks/publishedDecks'
import type { DayCounts } from '../decks/publishing'
import { readSetting, saveSetting } from '../settings/storage'
import { isDay, type Day } from './daily'

/* Public totals for daily decks. Our server only hears the day, never a deck's ID. */

const LIKED_KEY = 'likedDays'

export const hasLikedDay = (day: Day): boolean => likedDays().includes(day)

/** The last request, so a total asked for after it includes it. */
let sending: Promise<unknown> = Promise.resolve()

/** Likes a day's deck or takes that back, and remembers it, so this browser counts once. */
export function setLikedDay(day: Day, liked: boolean): void {
  if (hasLikedDay(day) === liked) return
  const others = likedDays().filter((other) => other !== day)
  saveSetting(LIKED_KEY, JSON.stringify(liked ? [...others, day] : others))
  sending = change({ action: liked ? 'liked' : 'unliked', day })
}

/** Counts a finished first try. */
export function tellDayFinished(day: Day): void {
  sending = change({ action: 'completed', day })
}

/** How many liked it, or undefined if the server can't be reached. */
export async function dayLikes(day: Day): Promise<number | undefined> {
  await sending
  const response = await request(`?day=${day}`)
  return response?.ok ? ((await response.json()) as DayCounts).likes : undefined
}

/** A day's likes, to show and change. */
export function useDayLikes(day: Day) {
  const [liked, setLiked] = useState(() => hasLikedDay(day))
  /** Unknown until the server has answered, or if it can't be reached. */
  const [likes, setLikes] = useState<number>()

  useEffect(() => {
    let isCurrent = true
    void dayLikes(day).then((found) => {
      if (isCurrent) setLikes(found)
    })
    return () => {
      isCurrent = false
    }
  }, [day])

  function toggle() {
    setLikedDay(day, !liked)
    setLiked(!liked)
    setLikes(likes === undefined ? undefined : Math.max(0, likes + (liked ? -1 : 1)))
  }

  return { liked, likes, toggle }
}

function likedDays(): Day[] {
  try {
    const saved: unknown = JSON.parse(readSetting(LIKED_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((day): day is Day => typeof day === 'string' && isDay(day)) : []
  } catch {
    return []
  }
}
