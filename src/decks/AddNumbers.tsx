import { useState } from 'react'
import type { Mark } from '../game/game'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { Words } from '../numbers/Prompt'
import { MarkIcon } from '../results/RunPattern'
import { deckLanguage } from '../share/links'
import { CheckIcon } from '../shell/icons'
import { useText } from '../text/text'
import { MAX_PICKED, type Challenge } from './deck'
import { deckId } from './ids'
import { builtChallenges, isSameChallenge, myDecks, newKey, saveMyDeck, type MyDeck } from './myDecks'
import { isOwnPublished } from './publishedDecks'
import './MyDecks.css'

interface AddNumbersProps {
  /** The numbers of a finished game. At least one, all in the same language. */
  challenges: readonly Challenge[]
  /** How each of them went, in the same order. */
  marks: readonly Mark[]
  onOpenDeck: (mine: MyDeck) => void
}

/** Lets the player add numbers they have just played to a deck of their own. */
export function AddNumbers({ challenges, marks, onOpenDeck }: AddNumbersProps) {
  const t = useText()
  const { language } = RULESETS[challenges[0]!.rulesetId]
  const [decks, setDecks] = useState(myDecks)
  // The address decides the language, so a deck can't mix two. A published deck can't change.
  const offered = decks.filter(
    ({ deck, modeId, built }) => built && deckLanguage(deck) === language && !isOwnPublished(deckId(deck, modeId)),
  )
  const [chosen, setChosen] = useState(() => offered.at(-1)?.key)
  const target = offered.find(({ key }) => key === chosen)
  const inTarget = target ? builtChallenges(target) : []
  const isFull = inTarget.length >= MAX_PICKED

  function toggle(challenge: Challenge, isAdded: boolean) {
    const key = target?.key ?? newKey(decks)
    const next = isAdded
      ? inTarget.filter((other) => !isSameChallenge(other, challenge))
      : [...inTarget, challenge]
    saveMyDeck({
      key,
      name: target?.name ?? t.myDecks.newName(key),
      deck: { kind: 'picked', challenges: next },
      modeId: 'practice',
      built: true,
    })
    setDecks(myDecks())
    setChosen(key)
  }

  return (
    <details className="add-numbers">
      <summary>{t.myDecks.add}</summary>
      {offered.length > 0 && (
        <label className="add-to">
          {t.myDecks.addTo}
          <select
            className="field"
            value={target?.key ?? ''}
            onChange={(event) => setChosen(event.target.value === '' ? undefined : Number(event.target.value))}
          >
            {offered.map(({ key, name }) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
            <option value="">{t.myDecks.newDeck}</option>
          </select>
        </label>
      )}
      <ul className="numbers">
        {challenges.map((challenge, i) => {
          const mark = marks[i]!
          const isAdded = inTarget.some((other) => isSameChallenge(other, challenge))
          return (
            <li key={i}>
              <span className="run number-mark">
                <MarkIcon mark={mark} />
                <span className="visually-hidden">{t.marks[mark]}</span>
              </span>
              <NumberText challenge={challenge} />
              <button
                type="button"
                className={isAdded ? 'small-button added' : 'small-button'}
                aria-pressed={isAdded}
                aria-label={t.myDecks.addNumber(challenge.value)}
                disabled={isFull && !isAdded}
                onClick={() => toggle(challenge, isAdded)}
              >
                {isAdded && <CheckIcon size={14} />}
                {isAdded ? t.myDecks.added : t.myDecks.addOne}
              </button>
            </li>
          )
        })}
      </ul>
      {isFull && <p className="quiet">{t.myDecks.full(MAX_PICKED)}</p>}
      {target && (
        <button type="button" className="button open-deck" onClick={() => onOpenDeck(target)}>
          {t.myDecks.open(target.name)}
        </button>
      )}
    </details>
  )
}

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
