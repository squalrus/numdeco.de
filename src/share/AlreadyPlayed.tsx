import { dayOf, shortDay } from '../daily/daily'
import { SegmentDisplay } from '../display/SegmentDisplay'
import type { RecordedResult } from '../results/results'
import { RunPattern } from '../results/RunPattern'
import { DeckIdLabel } from '../decks/DeckIdLabel'
import { deckLink, type Invitation } from './links'
import { ShareButton } from './ShareButton'
import { shareText } from './shareText'
import './Share.css'

interface AlreadyPlayedProps {
  invitation: Invitation
  recorded: RecordedResult
  onPlay: () => void
  onDecline: () => void
}

/** Shown instead of starting a deck that already has a recorded score. */
export function AlreadyPlayed({ invitation, recorded, onPlay, onDecline }: AlreadyPlayedProps) {
  const { deck, modeId, scoreToBeat } = invitation
  const { score, details } = recorded
  return (
    <div className="column already">
      <h1>You’ve played this deck</h1>
      <div className="card">
        <p className="label">Your recorded score</p>
        <div className="recorded-score">
          <SegmentDisplay digits={String(score)} />
        </div>
        {details && (
          <p className="facts">
            Played {shortDay(dayOf(new Date(details.at)), true)} ·{' '}
            {modeId === 'timeAttack'
              ? `${details.marks.length} ${details.marks.length === 1 ? 'number' : 'numbers'}`
              : `${(details.ms / 1000).toFixed(1)} s`}{' '}
            · {details.accuracy}%
          </p>
        )}
        {scoreToBeat !== undefined && <p className="facts">Score to beat: {scoreToBeat}</p>}
        {details && <RunPattern marks={details.marks} />}
        <DeckIdLabel deck={deck} modeId={modeId} />
      </div>
      <p className="lead">
        Your recorded score stays <b>{score}</b>. Playing again won’t change it.
      </p>
      <button type="button" className="button primary" autoFocus onClick={onPlay}>
        Play again for fun
      </button>
      <ShareButton
        className="button share"
        link={deckLink(window.location.origin, deck, modeId, score)}
        message={shareText(deck, modeId, score, details?.marks)}
      >
        Share my score
      </ShareButton>
      <button type="button" className="button text" onClick={onDecline}>
        Other games
      </button>
    </div>
  )
}
