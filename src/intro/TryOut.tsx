import { useState } from 'react'
import { DigitEntry } from '../entry/DigitEntry'
import { Verdict } from '../game/Verdict'
import { Prompt } from '../numbers/Prompt'
import { playSound } from '../sound/sounds'
import { useText } from '../text/text'
import { ReturnButton } from './Intro'
import { TRY_OUT } from './slides'
import '../game/Play.css'

interface TryOutProps {
  onDone: () => void
  onBack: () => void
  onSkip: () => void
  /** Set when a shared game is waiting. */
  onReturn?: () => void
}

/** A few numbers to solve, with no score or clock. */
export function TryOut({ onDone, onBack, onSkip, onReturn }: TryOutProps) {
  const t = useText()
  const [solved, setSolved] = useState(0)
  const [wrongAnswers, setWrongAnswers] = useState(0)
  const challenge = TRY_OUT[solved]!
  const verdict = wrongAnswers > 0 ? 'wrong' : solved > 0 ? 'right' : undefined

  function submit(digits: string) {
    const correct = digits === String(challenge.value)
    playSound(correct ? 'right' : 'wrong')
    if (!correct) {
      setWrongAnswers(wrongAnswers + 1)
    } else if (solved === TRY_OUT.length - 1) {
      onDone()
    } else {
      setSolved(solved + 1)
      setWrongAnswers(0)
    }
  }

  return (
    <main className="play">
      {onReturn && <ReturnButton onClick={onReturn} />}
      <div className="play-top">
        <button type="button" className="button text" onClick={onBack}>
          {t.back}
        </button>
        <button type="button" className="button text skip" onClick={onSkip}>
          {t.skip}
        </button>
      </div>
      <div className="progress">
        <span aria-label={t.game.round(solved + 1, TRY_OUT.length)}>
          {solved + 1} / {TRY_OUT.length}
        </span>
        <span role="alert">
          {verdict && (
            // The key replays the motion for each answer.
            <Verdict key={`${solved}-${wrongAnswers}`} correct={verdict === 'right'}>
              {verdict === 'right' ? t.game.correct : t.tryAgain}
            </Verdict>
          )}
        </span>
        <span />
      </div>
      <DigitEntry
        onSubmit={submit}
        verdict={verdict}
        hint={
          wrongAnswers > 0 && (
            <p className="hint">{t.intro.hint}</p>
          )
        }
      >
        <Prompt challenge={challenge} />
      </DigitEntry>
    </main>
  )
}
