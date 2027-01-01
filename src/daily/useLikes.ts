import { useEffect, useState } from 'react'
import type { DeckInMode } from '../decks/ids'
import { dayOfDeck } from './daily'
import type { DayCounts } from './dayCounts'
import { dayCounts, hasLikedDay, setLikedDay } from './dayLikes'

export interface Likes {
  /** How many like it. Unknown until the server has answered, if it can't be reached, or if it isn't a daily deck. */
  likes?: number
  /** How many finished it on their first try. Unknown like the likes. */
  finished?: number
  liked: boolean
  /** Only for a daily deck. */
  canLike: boolean
  toggle: () => void
}

/** A daily deck's likes, to show and change. Our server hears only its day, and nothing about any other deck. */
export function useLikes({ deck, modeId }: DeckInMode): Likes {
  const day = modeId === 'practice' ? dayOfDeck(deck) : undefined
  const [liked, setLiked] = useState(() => day !== undefined && hasLikedDay(day))
  const [counts, setCounts] = useState<DayCounts>()

  useEffect(() => {
    if (day === undefined) return
    let isCurrent = true
    void dayCounts(day).then((found) => {
      if (isCurrent) setCounts(found)
    })
    return () => {
      isCurrent = false
    }
  }, [day])

  function toggle() {
    if (day === undefined) return
    setLiked(!liked)
    setCounts((counts) => counts && { ...counts, likes: Math.max(0, counts.likes + (liked ? -1 : 1)) })
    setLikedDay(day, !liked)
  }

  return { likes: counts?.likes, finished: counts?.completed, liked, canLike: day !== undefined, toggle }
}
