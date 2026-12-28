import { useEffect, useRef, useState } from 'react'
import type { Deck } from '../decks/deck'
import type { ModeId } from '../game/modes'
import { CopyByHand, copyText } from '../share/copy'
import { deckLink } from '../share/links'
import { CheckIcon, CrossIcon, LinkIcon } from '../shell/icons'
import './Seed.css'

const COPIED_MS = 2_000

/** Shows a deck's seed. Tapping it copies a link to the deck. Hand-picked decks have no seed. */
export function SeedLabel({ deck, modeId }: { deck: Deck; modeId: ModeId }) {
  const button = useRef<HTMLButtonElement>(null)
  const [width, setWidth] = useState<number>()
  const [result, setResult] = useState<'copied' | 'failed'>()

  useEffect(() => {
    if (result !== 'copied') return
    const timer = setTimeout(() => setResult(undefined), COPIED_MS)
    return () => clearTimeout(timer)
  }, [result])

  if (deck.kind === 'picked') return null
  const link = deckLink(window.location.origin, deck, modeId, 0)

  async function copy() {
    // Keeps its width, so nothing around it moves.
    setWidth(button.current?.offsetWidth)
    setResult((await copyText(link)) ? 'copied' : 'failed')
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        className={result ? `seed-label ${result}` : 'seed-label'}
        style={{ minWidth: width }}
        aria-label={`Seed ${deck.seed}. Copy a link to this deck`}
        onClick={copy}
        // A mouse click must not take focus, or the next Enter would copy again instead of submitting.
        onMouseDown={(event) => event.preventDefault()}
      >
        {result === 'copied' ? <CheckIcon size={14} /> : result ? <CrossIcon size={14} /> : <LinkIcon />}
        {result === 'copied' ? 'Link copied' : result ? 'Couldn’t copy' : `Seed ${deck.seed}`}
      </button>
      <span role="status" className="visually-hidden">
        {result === 'copied' ? 'Link copied' : result && 'Couldn’t copy the link'}
      </span>
      {result === 'failed' && <CopyByHand link={link} />}
    </>
  )
}
