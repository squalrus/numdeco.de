import { FinishedIcon, LikeIcon } from '../shell/icons'
import { useText } from '../text/text'
import type { Likes } from './useLikes'
import './Likes.css'

/** How many like a deck. Shows nothing for none, or while that's unknown. */
export function LikeCount({ likes = 0 }: { likes?: number }) {
  const t = useText()
  if (likes === 0) return null
  return (
    <small className="like-count">
      <LikeIcon size={14} />
      <span aria-hidden="true">{likes.toLocaleString(t.locale)}</span>
      <span className="visually-hidden">{t.likes.count(likes)}</span>
    </small>
  )
}

/** How many played a deck, by their first tries. Unlike likes, it also shows none. */
export function PlayedCount({ played }: { played: number }) {
  const t = useText()
  return (
    <small className="played-count">
      <FinishedIcon size={14} />
      <span aria-hidden="true">{played.toLocaleString(t.locale)}</span>
      <span className="visually-hidden">{t.likes.played(played)}</span>
    </small>
  )
}

/** Likes a daily deck, or takes that back. Only on a deck's own page, for someone who has played it. */
export function LikeButton({ likes: { liked, canLike, toggle } }: { likes: Likes }) {
  const t = useText()
  if (!canLike) return null
  return (
    <button type="button" className={liked ? 'button like added' : 'button like'} aria-pressed={liked} onClick={toggle}>
      <LikeIcon size={18} />
      {t.likes.like}
    </button>
  )
}
