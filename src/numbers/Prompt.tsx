import { Fragment } from 'react'
import { numberToWords, RULESETS, splitWords } from './numberToWords'
import type { Challenge } from '../decks/deck'
import './Prompt.css'

/** A spelled-out number. Lines only break between its words, never inside one. */
export function Prompt({ challenge }: { challenge: Challenge }) {
  const ruleset = RULESETS[challenge.rulesetId]
  const text = numberToWords(challenge.value, ruleset)
  return (
    <p
      className={text.length > 55 ? 'prompt long' : 'prompt'}
      lang={ruleset.language}
      aria-live="polite"
    >
      <span>
        {splitWords(text, ruleset.language).map((part, i) => (
          <Fragment key={i}>
            {i > 0 && <wbr />}
            {part}
          </Fragment>
        ))}
      </span>
    </p>
  )
}
