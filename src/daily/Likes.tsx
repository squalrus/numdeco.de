import { FinishedIcon, LikeIcon } from '../shell/icons'
import { useText } from '../text/text'
import type { Likes } from './useLikes'
import './Likes.css'

/** How many like a deck, with the icon filled in if the player does. */
export function LikeCount({ likes, liked }: { likes: number; liked: boolean }) {
  const t = useText()
  return (
    <small className={liked ? 'deck-count own' : 'deck-count'}>
      <LikeIcon size={16} on={liked} />
      <span aria-hidden="true">{likes.toLocaleString(t.locale)}</span>
      <span className="visually-hidden">{t.likes.count(likes, liked)}</span>
    </small>
  )
}

/** How many played a deck, by their first tries, with the icon filled in if the player did. */
export function PlayedCount({ played, hasPlayed }: { played: number; hasPlayed: boolean }) {
  const t = useText()
  return (
    <small className={hasPlayed ? 'deck-count own' : 'deck-count'}>
      <FinishedIcon size={16} on={hasPlayed} />
      <span aria-hidden="true">{played.toLocaleString(t.locale)}</span>
      <span className="visually-hidden">{t.likes.played(played, hasPlayed)}</span>
    </small>
  )
}

/** Likes a daily deck, or takes that back. Only on a deck's own page, for someone who has played it. */
export function LikeButton({ likes: { liked, canLike, toggle } }: { likes: Likes }) {
  const t = useText()
  if (!canLike) return null
  return (
    <button type="button" className={liked ? 'button added' : 'button'} aria-pressed={liked} onClick={toggle}>
      <LikeIcon size={18} on={liked} />
      {t.likes.like}
    </button>
  )
}
