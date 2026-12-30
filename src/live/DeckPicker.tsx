import { useState, type FormEvent } from 'react'
import { dailyDeck, dayOfDeck, formatDay } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { generateDeck } from '../decks/deck'
import type { DeckInMode } from '../decks/ids'
import { myDecks } from '../decks/myDecks'
import { MODE_IDS, MODES, type ModeId } from '../game/modes'
import { rulesetFor } from '../settings/RulesetPicker'
import { readPasted } from '../share/links'
import { useText } from '../text/text'
import { DEFAULT_TARGET, TARGETS, type DuelSettings } from './duel'

interface DeckPickerProps {
  /** The chosen deck. Missing while a duel is chosen. */
  current?: DeckInMode
  duel?: DuelSettings
  onPick: (game: DeckInMode) => void
  onPickDuel: (duel: DuelSettings) => void
}

/** Lets the host choose what everyone plays: a new deck in any mode, today's, one of their own, any by ID, or a duel. */
export function DeckPicker({ current, duel, onPick, onPickDuel }: DeckPickerProps) {
  const t = useText()
  const today = useToday()
  const [text, setText] = useState('')
  const [problem, setProblem] = useState<string>()
  const [mine] = useState(() => myDecks().reverse())
  const rulesetId = rulesetFor(t.locale)
  const isToday = current?.modeId === 'practice' && dayOfDeck(current.deck) === today
  const isNew = (modeId: ModeId) =>
    current?.modeId === modeId && current.deck.kind === 'generated' && dayOfDeck(current.deck) === undefined

  function pickPasted(event: FormEvent) {
    event.preventDefault()
    const pasted = readPasted(text)
    const day = pasted && dayOfDeck(pasted.deck)
    if (!pasted) setProblem(t.playDeck.wrong)
    else if (day !== undefined && day > today) setProblem(t.playDeck.opensOn(formatDay(t, day, today)))
    else {
      onPick({ deck: pasted.deck, modeId: pasted.modeId })
      setText('')
    }
  }

  return (
    <div className="deck-picker">
      <div className="deck-choices" role="group" aria-label={t.lobby.chooseDeck}>
        {MODE_IDS.map((modeId) => (
          <button
            key={modeId}
            type="button"
            className="small-button"
            aria-pressed={isNew(modeId)}
            onClick={() => onPick({ deck: generateDeck({ ...MODES[modeId].settings, rulesetId }), modeId })}
          >
            {t.modes[modeId]}
          </button>
        ))}
        <button
          type="button"
          className="small-button"
          aria-pressed={isToday}
          onClick={() => onPick({ deck: dailyDeck(today, rulesetId), modeId: 'practice' })}
        >
          {t.dailyDeck}
        </button>
        <button
          type="button"
          className="small-button"
          aria-pressed={duel !== undefined}
          onClick={() => onPickDuel(duel ?? { target: DEFAULT_TARGET, rulesetId })}
        >
          {t.modes.duel}
        </button>
      </div>
      {duel && (
        <div className="deck-choices duel-targets" role="group" aria-label={t.duel.pointsToWin}>
          <span aria-hidden="true">{t.duel.pointsToWin}</span>
          {TARGETS.map((target) => (
            <button
              key={target}
              type="button"
              className="small-button"
              aria-pressed={duel.target === target}
              onClick={() => onPickDuel({ ...duel, target })}
            >
              {target}
            </button>
          ))}
        </div>
      )}
      <details>
        <summary>{t.lobby.otherDeck}</summary>
        {mine.length > 0 && (
          <ul className="deck-choices" aria-label={t.myDecks.title}>
            {mine.map((deck) => (
              <li key={deck.key}>
                <button
                  type="button"
                  className="small-button"
                  onClick={() => onPick({ deck: deck.deck, modeId: deck.modeId })}
                >
                  {deck.name}
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className="deck-by-id" onSubmit={pickPasted}>
          <label className="lobby-field">
            {t.playDeck.field}
            <input
              className="field"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={text}
              onChange={(event) => {
                setText(event.target.value.trim())
                setProblem(undefined)
              }}
              aria-invalid={problem !== undefined}
              aria-describedby="picker-problem"
            />
          </label>
          <button type="submit" className="small-button" aria-disabled={text === ''}>
            {t.lobby.useDeck}
          </button>
        </form>
        <p id="picker-problem" className="lobby-problem" role="alert">
          {problem}
        </p>
      </details>
    </div>
  )
}
