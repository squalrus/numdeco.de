import { DigitEntry } from '../entry/DigitEntry'
import { Prompt } from '../numbers/Prompt'
import { Countdown } from './Countdown'
import { currentChallenge, deadlineOf, speedBonusMs, streakMultiplier, type Game } from './game'

interface PlayScreenProps {
  game: Game
  onSubmit: (digits: string) => void
  onTimeUp: () => void
  onQuit: () => void
}

export function PlayScreen({ game, onSubmit, onTimeUp, onQuit }: PlayScreenProps) {
  const challenge = currentChallenge(game)
  if (!challenge) return null
  const last = game.lastAnswer
  const deadline = deadlineOf(game)
  const bonusMs = speedBonusMs(String(challenge.value).length)

  return (
    <div className="play">
      <div className="progress">
        {deadline === undefined ? (
          <span aria-label={`Number ${game.round + 1} of ${game.rounds}`}>
            {game.round + 1} / {game.rounds}
          </span>
        ) : (
          <Countdown deadline={deadline} onTimeUp={onTimeUp} />
        )}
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
        <span className="points">
          {game.streak > 0 && (
            <span className="streak" title="Streak bonus">
              ×{streakMultiplier(game.streak).toFixed(1)}
            </span>
          )}
          <span aria-label={`Score ${game.score}`}>{game.score}</span>
        </span>
      </div>
      <Prompt challenge={challenge} />
      <div className="speed-bonus" aria-hidden="true">
        {/* The key restarts the bar for each number. A wrong answer loses the bonus. */}
        {!game.missed && <div key={game.round} style={{ animationDuration: `${bonusMs}ms` }} />}
      </div>
      <DigitEntry onSubmit={onSubmit} />
      <button type="button" className="quiet-button" onClick={onQuit}>
        Quit
      </button>
    </div>
  )
}
