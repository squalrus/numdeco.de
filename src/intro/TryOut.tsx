import { useState } from 'react'
import { DigitEntry } from '../entry/DigitEntry'
import { Prompt } from '../numbers/Prompt'
import { TRY_OUT } from './slides'

interface TryOutProps {
  onPractice: () => void
  onBack: () => void
  onExit: () => void
}

/** A few numbers to solve, with no score or clock. */
export function TryOut({ onPractice, onBack, onExit }: TryOutProps) {
  const [solved, setSolved] = useState(0)
  const [wrongAnswers, setWrongAnswers] = useState(0)
  const challenge = TRY_OUT[solved]

  if (!challenge) {
    return (
      <>
        <h2>You’ve got it!</h2>
        <p>Now try it with longer numbers.</p>
        <button
          type="button"
          className="big-button"
          autoFocus
          onClick={onPractice}
          onKeyDown={(event) => {
            // The Enter that sent the last answer must not start a game.
            if (event.repeat) event.preventDefault()
          }}
        >
          Practice
        </button>
        <button type="button" className="quiet-button" onClick={onExit}>
          Back to start
        </button>
      </>
    )
  }

  function submit(digits: string) {
    if (digits === String(challenge!.value)) {
      setSolved(solved + 1)
      setWrongAnswers(0)
    } else {
      setWrongAnswers(wrongAnswers + 1)
    }
  }

  return (
    <div className="play">
      <div className="progress">
        <span aria-label={`Number ${solved + 1} of ${TRY_OUT.length}`}>
          {solved + 1} / {TRY_OUT.length}
        </span>
        <span className="message" role="alert">
          {wrongAnswers > 0 ? (
            // The key replays the highlight for each wrong answer.
            <span key={wrongAnswers} className="wrong">
              Try again
            </span>
          ) : (
            solved > 0 && <span className="right">Correct!</span>
          )}
        </span>
        <span />
      </div>
      <Prompt challenge={challenge} />
      {wrongAnswers > 0 && (
        <p className="hint">Tens and ones are swapped: oneandtwenty is 21.</p>
      )}
      <DigitEntry onSubmit={submit} />
      <button type="button" className="quiet-button" onClick={onBack}>
        Back
      </button>
    </div>
  )
}
