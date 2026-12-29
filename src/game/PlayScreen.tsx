import { useState } from 'react'
import { DigitEntry } from '../entry/DigitEntry'
import { Prompt } from '../numbers/Prompt'
import { DeckIdLabel } from '../decks/DeckIdLabel'
import { Countdown, ENDING_SECONDS } from './Countdown'
import { currentChallenge, deadlineOf, speedBonusMs, streakMultiplier, type Game } from './game'
import type { ModeId } from './modes'
import { Verdict } from './Verdict'
import './Play.css'

interface PlayScreenProps {
  game: Game
  modeId: ModeId
  onSubmit: (digits: string) => void
  onTimeUp: () => void
  onQuit: () => void
}

export function PlayScreen({ game, modeId, onSubmit, onTimeUp, onQuit }: PlayScreenProps) {
  const [ending, setEnding] = useState(false)
  const challenge = currentChallenge(game)
  if (!challenge) return null
  const last = game.lastAnswer
  const deadline = deadlineOf(game)
  const bonusMs = speedBonusMs(String(challenge.value).length)

  return (
    <main className="play">
      <div className="play-top">
        <button type="button" className="button text" onClick={onQuit}>
          Quit
        </button>
        <DeckIdLabel deck={game.deck} modeId={modeId} />
      </div>
      <div className="progress">
        {deadline === undefined ? (
          <span aria-label={`Number ${game.round + 1} of ${game.rounds}`}>
            {game.round + 1} / {game.rounds}
          </span>
        ) : (
          <Countdown deadline={deadline} onTimeUp={onTimeUp} onEnding={() => setEnding(true)} />
        )}
        <span role="alert">
          {/* When answers add time, the last seconds can start again and again. */}
          {ending && !game.missed && !game.timeChanges ? (
            <span className="verdict wrong">Last {ENDING_SECONDS} s</span>
          ) : (
            last && (
              // The key replays the motion when the same result comes twice.
              <Verdict key={`${game.round}-${game.wrongAnswers}`} correct={last.correct}>
                {last.timeChange !== undefined
                  ? secondsText(last.timeChange)
                  : last.correct
                    ? `+${last.points}`
                    : 'Try again'}
              </Verdict>
            )
          )}
        </span>
        <span className="points">
          {game.streak > 0 && (
            <span className="accent" title="Streak bonus">
              ×{streakMultiplier(game.streak).toFixed(1)}
            </span>
          )}
          <span aria-label={`Score ${game.score}`}>{game.score}</span>
        </span>
      </div>
      <DigitEntry onSubmit={onSubmit} verdict={last && (last.correct ? 'right' : 'wrong')}>
        <Prompt challenge={challenge} />
        <div className="speed-bonus" aria-hidden="true">
          {/* The key restarts the bar for each number. A wrong answer loses the bonus. */}
          {!game.missed && <div key={game.round} style={{ animationDuration: `${bonusMs}ms` }} />}
        </div>
      </DigitEntry>
    </main>
  )
}

/** For example "+4 s" or "−5 s". */
function secondsText(ms: number): string {
  return `${ms < 0 ? '−' : '+'}${Math.abs(ms) / 1000} s`
}
