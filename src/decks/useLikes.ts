import { useEffect, useState } from 'react'
import { dayOfDeck, type Day } from '../daily/daily'
import { dayLikes, hasLikedDay, setLikedDay } from '../daily/dayLikes'
import { deckId, type DeckInMode } from './ids'
import { deckCounts, hasTold, isListed, isOwnPublished, rememberListed, tellDeck } from './publishedDecks'

export interface Likes {
  /** How many like it. Unknown until the server has answered, if it can't be reached, or if the deck isn't listed. */
  likes?: number
  liked: boolean
  /** False for the player's own deck, and for a hand-picked one its maker didn't publish, which our server must not hear about. */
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
  const [isRefused, setIsRefused] = useState(false)
  /** Raised to ask for the likes again. */
  const [asked, setAsked] = useState(0)

  useEffect(() => {
    let isCurrent = true
    void askLikes(day, id).then((found) => {
      if (!isCurrent) return
      if (found === 'gone') setLiked(false)
      setLikes(found === 'gone' ? undefined : found)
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
    if (deck.kind === 'generated' && !liked) rememberListed(id)
    const isTold = await tellDeck(id, liked ? 'unliked' : 'liked')
    if (!isTold) {
      setLiked(false)
      setIsRefused(true)
    }
    if (!isTold || likes === undefined) setAsked((asked) => asked + 1)
  }

  const canLike = !isOwnPublished(id) && (deck.kind === 'generated' || likes !== undefined)
  return { likes, liked, canLike, isRefused, toggle }
}

async function askLikes(day: Day | undefined, id: string): Promise<number | 'gone' | undefined> {
  if (day !== undefined) return dayLikes(day)
  if (!isListed(id)) return undefined
  const counts = await deckCounts(id)
  return counts === 'gone' ? 'gone' : counts?.likes
}
