import { useEffect, useState } from 'react'
import { useText } from '../text/text'
import { deckId, type DeckInMode } from './ids'
import { deckCounts, publishDeck, takeDownDeck, type PublishProblem } from './publishedDecks'
import type { DeckCounts } from './publishing'
import './MyDecks.css'

interface OwnCountsProps {
  id: string
  /** Called if the deck turns out to be taken down. */
  onGone: () => void
}

/** The counts of a deck the player published. */
function OwnCounts({ id, onGone }: OwnCountsProps) {
  const t = useText()
  const [counts, setCounts] = useState<DeckCounts>()

  useEffect(() => {
    let isCurrent = true
    void deckCounts(id).then((result) => {
      if (!isCurrent) return
      if (result === 'gone') onGone()
      else setCounts(result)
    })
    return () => {
      isCurrent = false
    }
    // Only once per deck: what happens when it's gone doesn't change.
  }, [id])

  return counts && <p className="deck-counts quiet">{t.published.counts(counts)}</p>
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
      {isOwn && <OwnCounts id={id} onGone={onChange} />}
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
