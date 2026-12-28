import { challengeAt } from '../decks/deck'
import { challengeLink, deckLink } from '../share/links'
import { ShareButton } from '../share/ShareButton'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { accuracy, type Game } from './game'
import type { ModeId } from './modes'

/** How long the buttons ignore presses, so an Enter meant for the last answer can't skip the result. */
const GUARD_MS = 800

interface ResultScreenProps {
  game: Game
  modeId: ModeId
  scoreToBeat?: number
  onPlayAgain: () => void
  onChangeMode: () => void
}

/** Shows how a finished game went. */
export function ResultScreen({
  game,
  modeId,
  scoreToBeat,
  onPlayAgain,
  onChangeMode,
}: ResultScreenProps) {
  const finishedAt = game.finishedAt ?? game.startedAt
  const summary =
    game.timeLimit === undefined
      ? `${((finishedAt - game.startedAt) / 1000).toFixed(1)} s`
      : `${game.round} ${game.round === 1 ? 'number' : 'numbers'}`
  const solved = Array.from({ length: game.round }, (_, i) => challengeAt(game.deck, i)!)
  const site = window.location.origin

  return (
    <>
      <div className="score">
        <SegmentDisplay digits={String(game.score)} spoken={`Score ${game.score}`} />
      </div>
      {scoreToBeat !== undefined && <p>{compare(game.score, scoreToBeat)}</p>}
      <p>
        {summary} · {accuracy(game)}% correct
      </p>
      <button
        type="button"
        className="big-button"
        autoFocus
        onClick={() => {
          if (performance.now() - finishedAt >= GUARD_MS) onPlayAgain()
        }}
        onKeyDown={(event) => {
          if (event.repeat) event.preventDefault()
        }}
      >
        Play again
      </button>
      <ShareButton
        className="quiet-button"
        link={deckLink(site, game.deck, modeId, game.score)}
        message={game.score > 0 ? `Can you beat ${game.score}?` : 'Can you read these numbers?'}
      >
        Share this game
      </ShareButton>
      <button type="button" className="quiet-button" onClick={onChangeMode}>
        Change mode
      </button>
      {solved.length > 0 && (
        <details className="solved">
          <summary>Share one number</summary>
          <ul>
            {solved.map((challenge, i) => (
              <li key={i}>
                {challenge.value}
                <ShareButton
                  className="quiet-button"
                  label={`Share ${challenge.value}`}
                  link={challengeLink(site, challenge)}
                  message="Can you read this number?"
                >
                  Share
                </ShareButton>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  )
}

function compare(score: number, scoreToBeat: number): string {
  if (score > scoreToBeat) return `You beat ${scoreToBeat}!`
  return score === scoreToBeat ? `You tied with ${scoreToBeat}` : `${scoreToBeat} still to beat`
}
