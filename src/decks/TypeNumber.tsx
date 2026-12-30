import { useState, type FormEvent } from 'react'
import { numberToWords, RULESETS, type RulesetId } from '../numbers/numberToWords'
import { Words } from '../numbers/Prompt'
import { useText } from '../text/text'
import { MAX_DIGITS, type Challenge } from './deck'
import { isSameChallenge } from './myDecks'

interface TypeNumberProps {
  rulesetId: RulesetId
  /** The numbers already in the deck. */
  challenges: readonly Challenge[]
  onAdd: (challenge: Challenge) => void
}

/** Lets the player add any number to a deck by typing it in digits. Shows its words before it's added. */
export function TypeNumber({ rulesetId, challenges, onAdd }: TypeNumberProps) {
  const t = useText()
  const [text, setText] = useState('')
  const ruleset = RULESETS[rulesetId]
  const value = parseNumber(text)
  const challenge = value === undefined ? undefined : { value, rulesetId }
  const isDouble = challenge && challenges.some((other) => isSameChallenge(other, challenge))
  const isWrong = text.trim() !== '' && !challenge
  const isReady = challenge && !isDouble

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!isReady) return
    onAdd(challenge)
    setText('')
  }

  return (
    <form className="type-number" onSubmit={submit}>
      <label htmlFor="type-number">{t.myDecks.typeNumber}</label>
      <div>
        <input
          id="type-number"
          className="field"
          inputMode="numeric"
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-invalid={isWrong || isDouble}
          aria-describedby="type-number-help"
        />
        <button type="submit" className="small-button" aria-disabled={!isReady}>
          {t.myDecks.addOne}
        </button>
      </div>
      <p id="type-number-help" role="status" className={isWrong || isDouble ? 'problem' : 'quiet'}>
        {isDouble ? (
          t.myDecks.double
        ) : challenge ? (
          <span lang={ruleset.language}>
            <Words text={numberToWords(challenge.value, ruleset)} language={ruleset.language} />
          </span>
        ) : (
          t.myDecks.typeHelp(MAX_DIGITS)
        )}
      </p>
    </form>
  )
}

/** Reads digits, also when grouped in threes, such as "100,010" or "100.010". */
export function parseNumber(text: string): number | undefined {
  const trimmed = text.trim()
  const digits = /^\d{1,3}([.,\s'’]\d{3})+$/.test(trimmed) ? trimmed.replace(/\D/g, '') : trimmed
  return /^\d+$/.test(digits) && digits.length <= MAX_DIGITS ? Number(digits) : undefined
}
