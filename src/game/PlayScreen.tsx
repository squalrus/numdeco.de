import { DigitEntry } from '../entry/DigitEntry'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { currentChallenge, type Game } from './game'

interface PlayScreenProps {
  game: Game
  onSubmit: (digits: string) => void
  onQuit: () => void
}

export function PlayScreen({ game, onSubmit, onQuit }: PlayScreenProps) {
  const challenge = currentChallenge(game)
  if (!challenge) return null
  const ruleset = RULESETS[challenge.rulesetId]
  const last = game.lastAnswer

  return (
    <>
      <div className="progress">
        <span aria-label={`Number ${game.round + 1} of ${game.rounds}`}>
          {game.round + 1} / {game.rounds}
        </span>
        <span className="message" role="alert">
          {last && (
            // The key replays the highlight when the same result comes twice.
            <span
              key={`${game.round}-${game.wrongAnswers}`}
              className={last.correct ? 'right' : 'wrong'}
            >
              {last.correct ? `+${last.points}` : 'Try again'}
            </span>
          )}
        </span>
        <span aria-label={`Score ${game.score}`}>{game.score}</span>
      </div>
      <p className="prompt" lang={ruleset.language} aria-live="polite">
        {numberToWords(challenge.value, ruleset)}
      </p>
      <DigitEntry onSubmit={onSubmit} />
      <button type="button" className="quiet-button" onClick={onQuit}>
        Quit
      </button>
    </>
  )
}
