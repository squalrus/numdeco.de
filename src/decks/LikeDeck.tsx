import { dayOfDeck, type Day } from '../daily/daily'
import { useDayLikes } from '../daily/dayLikes'
import { LikeIcon } from '../shell/icons'
import { useText } from '../text/text'
import type { DeckInMode } from './ids'
import { ListedCounts } from './PublishedDeck'

/**
 * Lets someone who has played a deck like it, alone or in a race. A like lists a generated deck.
 * Shows nothing for a hand-picked deck its maker didn't publish, which our server must not hear about.
 */
export function LikeDeck({ deck, modeId }: DeckInMode) {
  const day = modeId === 'practice' ? dayOfDeck(deck) : undefined
  return day === undefined ? <ListedCounts deck={deck} modeId={modeId} canLike /> : <LikeDay day={day} />
}

function LikeDay({ day }: { day: Day }) {
  const t = useText()
  const { liked, likes, toggle } = useDayLikes(day)
  return (
    <div className="deck-counts">
      <LikeButton liked={liked} onToggle={toggle} />
      {likes !== undefined && likes > 0 && <p className="quiet">{t.published.dayLikes(likes)}</p>}
    </div>
  )
}

export function LikeButton({ liked, onToggle }: { liked: boolean; onToggle: () => void }) {
  const t = useText()
  return (
    <button type="button" className={liked ? 'button added' : 'button'} aria-pressed={liked} onClick={onToggle}>
      <LikeIcon size={18} />
      {t.published.like}
    </button>
  )
}
