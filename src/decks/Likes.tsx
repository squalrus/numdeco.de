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
      <span className="visually-hidden">{t.published.dayLikes(likes)}</span>
    </small>
  )
}

/** How many finished a deck on their first try. Unlike likes, it also shows none. */
export function FinishedCount({ finished }: { finished: number }) {
  const t = useText()
  return (
    <small className="finished-count">
      <FinishedIcon size={14} />
      <span aria-hidden="true">{finished.toLocaleString(t.locale)}</span>
      <span className="visually-hidden">{t.published.finished(finished)}</span>
    </small>
  )
}

/** Likes a deck, or takes that back. Only on a deck's own page, for someone who has played it. */
export function LikeButton({ likes: { liked, canLike, isRefused, toggle } }: { likes: Likes }) {
  const t = useText()
  if (!canLike) return null
  return (
    <>
      <button
        type="button"
        className={liked ? 'button like added' : 'button like'}
        aria-pressed={liked}
        onClick={toggle}
      >
        <LikeIcon size={18} />
        {t.published.like}
      </button>
      <p className="problem" role="alert">
        {isRefused && t.published.problems.tooMany}
      </p>
    </>
  )
}
