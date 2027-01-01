import { useEffect, useState } from 'react'
import { dayOfDeck } from '../daily/daily'
import { dayCounts, hasLikedDay, setLikedDay } from '../daily/dayLikes'
import { deckId, type DeckInMode } from './ids'
import type { DayCounts } from './publishing'
import { deckCounts, hasTold, isListed, rememberListed, tellDeck } from './publishedDecks'

export interface Likes {
  /** How many like it. Unknown until the server has answered, if it can't be reached, or if the deck isn't listed. */
  likes?: number
  /** How many finished a daily deck on their first try. Unknown for any other, and like the likes. */
  finished?: number
  liked: boolean
  /** False for a hand-picked deck, which our server must not hear about. */
  canLike: boolean
  /** The server had too many likes from here, so the last one didn't count. */
  isRefused: boolean
  toggle: () => void
}

/** A deck's likes, to show and change. Our server hears only the day of a daily deck, and the ID of a listed one. */
export function useLikes({ deck, modeId }: DeckInMode): Likes {
  const day = modeId === 'practice' ? dayOfDeck(deck) : undefined
  const id = deckId(deck, modeId)
  const [liked, setLiked] = useState(() => (day === undefined ? hasTold(id, 'liked') : hasLikedDay(day)))
  const [likes, setLikes] = useState<number>()
  const [finished, setFinished] = useState<number>()
  const [isRefused, setIsRefused] = useState(false)
  /** Raised to ask for the likes again. */
  const [asked, setAsked] = useState(0)

  useEffect(() => {
    let isCurrent = true
    const counts = day === undefined ? askCounts(id) : dayCounts(day)
    void counts.then((found) => {
      if (!isCurrent) return
      if (found === 'gone') setLiked(false)
      setLikes(found === 'gone' ? undefined : found?.likes)
      setFinished(found === 'gone' || day === undefined ? undefined : found?.completed)
    })
    return () => {
      isCurrent = false
    }
  }, [day, id, asked])

  async function toggle() {
    setLiked(!liked)
    setLikes((likes) => (likes === undefined ? undefined : Math.max(0, likes + (liked ? -1 : 1))))
    if (day !== undefined) return setLikedDay(day, !liked)
    setIsRefused(false)
    // Liking a generated deck lists it.
    if (!liked) rememberListed(id)
    const isTold = await tellDeck(id, liked ? 'unliked' : 'liked')
    if (!isTold) {
      setLiked(false)
      setIsRefused(true)
    }
    if (!isTold || likes === undefined) setAsked((asked) => asked + 1)
  }

  const canLike = deck.kind === 'generated'
  return { likes, finished, liked, canLike, isRefused, toggle }
}

/** Never asks about a deck that isn't listed. */
async function askCounts(id: string): Promise<DayCounts | 'gone' | undefined> {
  return isListed(id) ? deckCounts(id) : undefined
}
