import { SegmentDisplay } from '../display/SegmentDisplay'
import { gameRules, gameTitle } from '../game/titles'
import { DeckIdLabel } from '../decks/DeckIdLabel'
import type { Invitation } from './links'
import './Share.css'

interface InvitationScreenProps {
  invitation: Invitation
  /** Makes How it works stand out for someone who hasn't seen it. */
  firstVisit: boolean
  onPlay: () => void
  onIntro: () => void
  onDecline: () => void
}

/** What someone sees after opening a shared link. */
export function InvitationScreen({
  invitation,
  firstVisit,
  onPlay,
  onIntro,
  onDecline,
}: InvitationScreenProps) {
  return (
    <div className="column">
      <div className="card">
        <h1>You’ve been challenged</h1>
        <InvitationDetails invitation={invitation} />
        <DeckIdLabel deck={invitation.deck} modeId={invitation.modeId} />
      </div>
      <button type="button" className="button primary play-button" autoFocus onClick={onPlay}>
        Play
      </button>
      <button type="button" className={firstVisit ? 'button offer' : 'button text how'} onClick={onIntro}>
        New here? See how it works
      </button>
      <button type="button" className="button text" onClick={onDecline}>
        Other games
      </button>
    </div>
  )
}

/** Which game it is, and the score to beat. */
export function InvitationDetails({ invitation }: { invitation: Invitation }) {
  const { deck, modeId, scoreToBeat } = invitation
  const title = gameTitle(deck, modeId, true)
  // An ordinary deck is named after its mode, which the rules already say.
  const isNamed = !gameRules(deck, modeId).startsWith(title)
  return (
    <>
      <p>
        <b>{isNamed ? title : 'Shared deck'}</b>
        <br />
        <span className="quiet">{gameRules(deck, modeId)}</span>
      </p>
      {scoreToBeat !== undefined && (
        <>
          <p className="label">Score to beat</p>
          <div className="big-digits">
            <SegmentDisplay digits={String(scoreToBeat)} />
          </div>
        </>
      )}
    </>
  )
}
