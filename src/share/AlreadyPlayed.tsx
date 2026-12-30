import { dayOf, shortDay } from '../daily/daily'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { factsText, type RecordedResult } from '../results/results'
import { RunPattern } from '../results/RunPattern'
import { DeckIdLabel } from '../decks/DeckIdLabel'
import { LikeDeck } from '../decks/LikeDeck'
import { SaveDeck } from '../decks/SaveDeck'
import { BackButton } from '../shell/BackButton'
import { ReplayIcon } from '../shell/icons'
import { useText } from '../text/text'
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
  const t = useText()
  const { deck, modeId, scoreToBeat } = invitation
  const { score, details } = recorded
  return (
    <div className="column already">
      <h1>{t.share.alreadyPlayed}</h1>
      <div className="card">
        <p className="label">{t.share.recordedScore}</p>
        <div className="recorded-score">
          <SegmentDisplay digits={String(score)} />
        </div>
        {details && (
          <p className="facts">
            {t.share.played(
              shortDay(t, dayOf(new Date(details.at)), true),
              factsText(t, modeId, details),
            )}
          </p>
        )}
        {scoreToBeat !== undefined && <p className="facts">{t.share.toBeat(scoreToBeat)}</p>}
        {details && <RunPattern marks={details.marks} />}
        <DeckIdLabel deck={deck} modeId={modeId} />
      </div>
      <p className="lead">
        {t.share.stays[0]}
        <b>{score}</b>
        {t.share.stays[1]}
      </p>
      <button type="button" className="button primary" autoFocus onClick={onPlay}>
        <ReplayIcon />
        {t.playForFun}
      </button>
      <ShareButton
        className="button share"
        link={deckLink(window.location.origin, deck, modeId, score)}
        message={shareText(t, deck, modeId, score, details)}
      >
        {t.share.shareScore}
      </ShareButton>
      <LikeDeck deck={deck} modeId={modeId} />
      <SaveDeck deck={deck} modeId={modeId} />
      <BackButton onClick={onDecline} toStart />
    </div>
  )
}
