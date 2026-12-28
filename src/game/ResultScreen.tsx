import { challengeAt } from '../decks/deck'
import { SegmentDisplay } from '../display/SegmentDisplay'
import type { RecordedResult } from '../results/results'
import { RunPattern } from '../results/RunPattern'
import { DeckIdLabel } from '../decks/DeckIdLabel'
import { challengeLink, deckLink } from '../share/links'
import { ShareButton } from '../share/ShareButton'
import { shareText } from '../share/shareText'
import { accuracy, type Game } from './game'
import type { ModeId } from './modes'
import { gameTitle } from './titles'
import './Result.css'

/** How long the buttons ignore presses, so an Enter meant for the last answer can't skip the result. */
const GUARD_MS = 800

interface ResultScreenProps {
  game: Game
  modeId: ModeId
  scoreToBeat?: number
  /** Set when this deck already had a result. That one keeps counting, and is the one to share. */
  recorded?: RecordedResult
  onPlayAgain: () => void
  onChangeMode: () => void
}

/** Shows how a finished game went. */
export function ResultScreen({
  game,
  modeId,
  scoreToBeat,
  recorded,
  onPlayAgain,
  onChangeMode,
}: ResultScreenProps) {
  const finishedAt = game.finishedAt ?? game.startedAt
  const solved = Array.from({ length: game.round }, (_, i) => challengeAt(game.deck, i)!)
  const sharedScore = recorded?.score ?? game.score
  const sharedMarks = recorded ? recorded.details?.marks : game.marks
  const site = window.location.origin

  return (
    <div className="result two-columns">
      <div className="outcome">
        <h1>{recorded ? 'Replay finished' : gameTitle(game.deck, modeId)}</h1>
        <div className="score">
          <SegmentDisplay digits={String(game.score)} spoken={`Score ${game.score}`} />
        </div>
        {recorded ? (
          <div className="replay">
            <p>
              Your first try counts: <b>{recorded.score}</b>
            </p>
            <p className="quiet">This replay: {game.score}. It isn’t recorded.</p>
          </div>
        ) : (
          scoreToBeat !== undefined && <p className="compared">{compare(game.score, scoreToBeat)}</p>
        )}
        <dl>
          {game.timeLimit === undefined ? (
            <Fact name="Time" value={`${((finishedAt - game.startedAt) / 1000).toFixed(1)} s`} />
          ) : (
            <Fact name="Numbers" value={String(game.round)} />
          )}
          <Fact name="Accuracy" value={`${accuracy(game)}%`} />
          {scoreToBeat !== undefined && <Fact name="To beat" value={String(scoreToBeat)} />}
        </dl>
        <RunPattern marks={game.marks} />
        <DeckIdLabel deck={game.deck} modeId={modeId} />
      </div>
      <div className="actions">
        <button
          type="button"
          className="button primary"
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
          className="button"
          link={deckLink(site, game.deck, modeId, sharedScore)}
          message={shareText(game.deck, modeId, sharedScore, sharedMarks)}
        >
          Share this game
        </ShareButton>
        <button type="button" className="button text" onClick={onChangeMode}>
          Change mode
        </button>
        {solved.length > 0 && (
          <details>
            <summary>Share one number</summary>
            <ul>
              {solved.map((challenge, i) => (
                <li key={i}>
                  <span>{challenge.value}</span>
                  <ShareButton
                    className="button"
                    label={`Share ${challenge.value}`}
                    link={challengeLink(site, challenge)}
                    message="Can you read this number?"
                  >
                    Share
                  </ShareButton>
                </li>
              ))}
            </ul>
            <p className="later">
              Collect numbers into a deck <small>Coming soon</small>
            </p>
          </details>
        )}
      </div>
    </div>
  )
}

function Fact({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function compare(score: number, scoreToBeat: number): string {
  if (score > scoreToBeat) return `You beat ${scoreToBeat}!`
  return score === scoreToBeat ? `You tied with ${scoreToBeat}` : `${scoreToBeat} still to beat`
}
