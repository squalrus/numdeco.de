import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { Words } from '../numbers/Prompt'
import type { Challenge } from './deck'

/** A number in digits, with its words below. */
export function NumberText({ challenge: { value, rulesetId } }: { challenge: Challenge }) {
  const ruleset = RULESETS[rulesetId]
  return (
    <span className="number-text">
      <b>{value}</b>
      <small lang={ruleset.language}>
        <Words text={numberToWords(value, ruleset)} language={ruleset.language} />
      </small>
    </span>
  )
}
