import { Fragment } from 'react'
import { numberToWords, RULESETS, splitWords, type Language } from './numberToWords'
import type { Challenge } from '../decks/deck'
import './Prompt.css'

/** A spelled-out number. */
export function Prompt({ challenge }: { challenge: Challenge }) {
  const ruleset = RULESETS[challenge.rulesetId]
  const text = numberToWords(challenge.value, ruleset)
  return (
    <p
      className={text.length > 55 ? 'prompt long' : 'prompt'}
      lang={ruleset.language}
      aria-live="polite"
    >
      <Words text={text} language={ruleset.language} />
    </p>
  )
}

/** A spelled-out number's text. Lines only break between its words, never inside one. */
export function Words({ text, language }: { text: string; language: Language }) {
  return splitWords(text, language).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ))
}
