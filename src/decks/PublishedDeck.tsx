import { useEffect, useState } from 'react'
import { useText } from '../text/text'
import { deckId, type DeckInMode } from './ids'
import { LikeButton } from './LikeDeck'
import {
  deckCounts,
  hasTold,
  isOwnPublished,
  isListed,
  publishDeck,
  rememberListed,
  takeDownDeck,
  tellDeck,
  type PublishProblem,
} from './publishedDecks'
import type { DeckCounts } from './publishing'
import './MyDecks.css'

interface ListedCountsProps extends DeckInMode {
  /** Only for someone who has played it. */
  canLike?: boolean
  /** Called if the deck turns out to be taken down. */
  onGone?: () => void
}

/** A listed deck's counts, and a button to like it. Any other deck has only the button, if it's a generated one. */
export function ListedCounts({ deck, modeId, canLike = false, onGone }: ListedCountsProps) {
  const t = useText()
  const id = deckId(deck, modeId)
  const [counts, setCounts] = useState<DeckCounts>()
  const [liked, setLiked] = useState(() => hasTold(id, 'liked'))
  const [isRefused, setIsRefused] = useState(false)
  /** Raised to ask for the counts again. */
  const [asked, setAsked] = useState(0)

  useEffect(() => {
    if (!isListed(id)) return
    let isCurrent = true
    void deckCounts(id).then((result) => {
      if (!isCurrent) return
      if (result !== 'gone') return setCounts(result)
      setCounts(undefined)
      setLiked(false)
      onGone?.()
    })
    return () => {
      isCurrent = false
    }
    // Only once per deck: what happens when it's gone doesn't change.
  }, [id, asked])

  const isGenerated = deck.kind === 'generated'
  if (!counts && !(isGenerated && canLike)) return null

  async function toggleLike() {
    // Liking it lists it.
    if (isGenerated && !liked) rememberListed(id)
    setLiked(!liked)
    setIsRefused(false)
    setCounts((counts) => counts && { ...counts, likes: Math.max(0, counts.likes + (liked ? -1 : 1)) })
    const isTold = await tellDeck(id, liked ? 'unliked' : 'liked')
    if (!isTold) {
      setLiked(false)
      setIsRefused(true)
    }
    if (!isTold || !counts) setAsked((asked) => asked + 1)
  }

  return (
    <div className="deck-counts">
      {canLike && !isOwnPublished(id) && <LikeButton liked={liked} onToggle={toggleLike} />}
      {counts && (!isGenerated || counts.likes > 0) && <p className="quiet">{t.published.counts(counts)}</p>}
      {canLike && (
        <p className="problem" role="alert">
          {isRefused && t.published.problems.tooMany}
        </p>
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
      {isOwn && <ListedCounts deck={deck} modeId={modeId} onGone={onChange} />}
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
