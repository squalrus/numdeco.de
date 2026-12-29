import { useEffect, useRef, useState } from 'react'
import type { ModeId } from '../game/modes'
import { CopyByHand, copyText } from '../share/copy'
import { CheckIcon, CopyIcon, CrossIcon } from '../shell/icons'
import { useText } from '../text/text'
import { countUsage } from '../usage/usage'
import type { Deck } from './deck'
import './DeckId.css'
import { deckId, formatDeckId } from './ids'

const COPIED_MS = 2_000

/** Shows a deck's ID. Tapping it copies the ID. */
export function DeckIdLabel({ deck, modeId }: { deck: Deck; modeId: ModeId }) {
  const t = useText()
  const button = useRef<HTMLButtonElement>(null)
  const [width, setWidth] = useState<number>()
  const [result, setResult] = useState<'copied' | 'failed'>()

  useEffect(() => {
    if (result !== 'copied') return
    const timer = setTimeout(() => setResult(undefined), COPIED_MS)
    return () => clearTimeout(timer)
  }, [result])

  const id = formatDeckId(deckId(deck, modeId))
  // A hand-picked deck's ID grows with every number, so it's too long to show.
  const isShown = deck.kind === 'generated'

  async function copy() {
    // Keeps its width, so nothing around it moves.
    setWidth(button.current?.offsetWidth)
    const isCopied = await copyText(id)
    if (isCopied) countUsage({ event: 'deckIdCopied' })
    setResult(isCopied ? 'copied' : 'failed')
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        className={result ? `deck-id ${result}` : 'deck-id'}
        style={{ minWidth: width }}
        aria-label={isShown ? t.deckId.label(id) : t.deckId.copy}
        onClick={copy}
        // A mouse click must not take focus, or the next Enter would copy again instead of submitting.
        onMouseDown={(event) => event.preventDefault()}
      >
        {result === 'copied' ? <CheckIcon size={14} /> : result ? <CrossIcon size={14} /> : <CopyIcon />}
        <span className="deck-id-text">
          {result === 'copied'
            ? t.deckId.copied
            : result
              ? t.deckId.failed
              : isShown
                ? t.deckId.deck(id)
                : t.deckId.copy}
        </span>
      </button>
      <span role="status" className="visually-hidden">
        {result === 'copied' ? t.deckId.copied : result && t.deckId.failedLong}
      </span>
      {result === 'failed' && <CopyByHand text={id} label={t.deckId.byHand} />}
    </>
  )
}
