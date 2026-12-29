import { useEffect, useState, type ReactNode } from 'react'
import { DigitEntry } from '../entry/DigitEntry'
import { Prompt } from '../numbers/Prompt'
import { DeckIdLabel } from '../decks/DeckIdLabel'
import { SoundToggle } from '../sound/SoundToggle'
import { playSound } from '../sound/sounds'
import { decimal, useText } from '../text/text'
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
  /** Goes above the number, such as the leaders of a race. */
  children?: ReactNode
}

export function PlayScreen({ game, modeId, onSubmit, onTimeUp, onQuit, children }: PlayScreenProps) {
  const t = useText()
  const [ending, setEnding] = useState(false)
  const answers = game.round + game.wrongAnswers
  const correct = game.lastAnswer?.correct
  useEffect(() => {
    if (correct !== undefined) playSound(correct ? 'right' : 'wrong')
    // Two right answers in a row are still two sounds.
  }, [answers, correct])

  const challenge = currentChallenge(game)
  if (!challenge) return null
  const last = game.lastAnswer
  const deadline = deadlineOf(game)
  const bonusMs = speedBonusMs(String(challenge.value).length)

  return (
    <main className="play">
      <div className="play-top">
        <button type="button" className="button text" onClick={onQuit}>
          {t.game.quit}
        </button>
        <span className="play-tools">
          <DeckIdLabel deck={game.deck} modeId={modeId} />
          <SoundToggle />
        </span>
      </div>
      <div className="progress">
        {deadline === undefined ? (
          <span aria-label={t.game.round(game.round + 1, game.rounds)}>
            {game.round + 1} / {game.rounds}
          </span>
        ) : (
          <Countdown deadline={deadline} onTimeUp={onTimeUp} onEnding={() => setEnding(true)} />
        )}
        <span role="alert">
          {/* When answers add time, the last seconds can start again and again. */}
          {ending && !game.missed && !game.timeChanges ? (
            <span className="verdict wrong">{t.game.lastSeconds(ENDING_SECONDS)}</span>
          ) : (
            last && (
              // The key replays the motion when the same result comes twice.
              <Verdict key={`${game.round}-${game.wrongAnswers}`} correct={last.correct}>
                {last.timeChange !== undefined
                  ? secondsText(last.timeChange)
                  : last.correct
                    ? `+${last.points}`
                    : t.tryAgain}
              </Verdict>
            )
          )}
        </span>
        <span className="points">
          {game.streak > 0 && (
            <span className="accent" title={t.game.streakBonus}>
              ×{decimal(t, streakMultiplier(game.streak))}
            </span>
          )}
          <span aria-label={t.game.score(game.score)}>{game.score}</span>
        </span>
      </div>
      {children}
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
