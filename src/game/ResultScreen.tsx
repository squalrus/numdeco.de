import { accuracy, type Game } from './game'

/** How long the buttons ignore presses, so an Enter meant for the last answer can't skip the result. */
const GUARD_MS = 800

interface ResultScreenProps {
  game: Game
  onPlayAgain: () => void
  onChangeMode: () => void
}

/** Shows how a finished game went. */
export function ResultScreen({ game, onPlayAgain, onChangeMode }: ResultScreenProps) {
  const finishedAt = game.finishedAt ?? game.startedAt
  const summary =
    game.timeLimit === undefined
      ? `${((finishedAt - game.startedAt) / 1000).toFixed(1)} s`
      : `${game.round} ${game.round === 1 ? 'number' : 'numbers'}`

  return (
    <>
      <p className="score" aria-label={`Score ${game.score}`}>
        {game.score}
      </p>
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
      <button type="button" className="quiet-button" onClick={onChangeMode}>
        Change mode
      </button>
    </>
  )
}
