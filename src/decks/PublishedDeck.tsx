import { useEffect, useState } from 'react'
import { LikeIcon } from '../shell/icons'
import { useText } from '../text/text'
import { deckId, type DeckInMode } from './ids'
import {
  deckCounts,
  hasTold,
  isOwnPublished,
  isPublished,
  publishDeck,
  takeDownDeck,
  tellDeck,
  type PublishProblem,
} from './publishedDecks'
import type { DeckCounts } from './publishing'
import './MyDecks.css'

interface PublishedCountsProps extends DeckInMode {
  /** Only for someone who has played it. */
  canLike?: boolean
  /** Called if the deck turns out to be taken down. */
  onGone?: () => void
}

/** A published deck's counts, and a button to like it. Shows nothing for any other deck. */
export function PublishedCounts({ deck, modeId, canLike = false, onGone }: PublishedCountsProps) {
  const t = useText()
  const id = deckId(deck, modeId)
  const [counts, setCounts] = useState<DeckCounts>()
  const [liked, setLiked] = useState(() => hasTold(id, 'liked'))

  useEffect(() => {
    if (!isPublished(id)) return
    let isCurrent = true
    void deckCounts(id).then((result) => {
      if (!isCurrent) return
      if (result === 'gone') onGone?.()
      else setCounts(result)
    })
    return () => {
      isCurrent = false
    }
    // Only once per deck: what happens when it's gone doesn't change.
  }, [id])

  if (!counts) return null

  function toggleLike() {
    tellDeck(id, liked ? 'unliked' : 'liked')
    setLiked(!liked)
    setCounts((counts) => counts && { ...counts, likes: Math.max(0, counts.likes + (liked ? -1 : 1)) })
  }

  return (
    <div className="deck-counts">
      <p className="quiet">{t.published.counts(counts)}</p>
      {canLike && !isOwnPublished(id) && (
        <button type="button" className={liked ? 'small-button added' : 'small-button'} aria-pressed={liked} onClick={toggleLike}>
          <LikeIcon />
          {t.published.like}
        </button>
      )}
    </div>
  )
}

interface PublishDeckProps extends DeckInMode {
  /** Whether the player has published it. */
  isOwn: boolean
  /** Called after it was published or taken down. */
  onChange: () => void
}

/** Publishes a deck the player built, or takes it down again. */
export function PublishDeck({ deck, modeId, isOwn, onChange }: PublishDeckProps) {
  const t = useText()
  const id = deckId(deck, modeId)
  const [isBusy, setIsBusy] = useState(false)
  const [asked, setAsked] = useState(false)
  const [problem, setProblem] = useState<PublishProblem>()

  async function press() {
    if (isBusy) return
    if (isOwn && !asked) return setAsked(true)
    setIsBusy(true)
    setProblem(undefined)
    const found = isOwn ? ((await takeDownDeck(id)) ? undefined : 'failed') : await publishDeck(id)
    setIsBusy(false)
    setAsked(false)
    setProblem(found)
    if (!found) onChange()
  }

  return (
    <div className="publish">
      {isOwn && <PublishedCounts deck={deck} modeId={modeId} onGone={onChange} />}
      <button type="button" className="button" aria-describedby="publish-help" aria-disabled={isBusy} onClick={press}>
        {!isOwn ? t.published.publish : asked ? t.myDecks.reallyDelete : t.published.takeDown}
      </button>
      <p id="publish-help" className="quiet">
        {isOwn ? t.published.takeDownHelp : t.published.publishHelp}
      </p>
      <p className="problem" role="alert">
        {problem && t.published.problems[problem]}
      </p>
    </div>
  )
}
