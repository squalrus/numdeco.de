import { accuracy, type Game } from './game'

/** Shows how a finished game went. */
export function ResultScreen({ game }: { game: Game }) {
  const seconds = ((game.finishedAt ?? game.startedAt) - game.startedAt) / 1000
  return (
    <>
      <p className="score" aria-label={`Score ${game.score}`}>
        {game.score}
      </p>
      <p>
        {seconds.toFixed(1)} s · {accuracy(game)}% correct
      </p>
    </>
  )
}
