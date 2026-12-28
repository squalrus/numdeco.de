import { dayOfDeck, formatDay } from '../daily/daily'
import { MODES } from '../game/modes'
import { SegmentDisplay } from '../display/SegmentDisplay'
import type { Invitation } from './links'

interface InvitationScreenProps {
  invitation: Invitation
  onPlay: () => void
  onDecline: () => void
}

/** What someone sees after opening a shared link. */
export function InvitationScreen({ invitation, onPlay, onDecline }: InvitationScreenProps) {
  const { deck, modeId, scoreToBeat } = invitation
  const single = deck.kind === 'picked' && deck.challenges.length === 1
  const day = modeId === 'practice' ? dayOfDeck(deck) : undefined
  const title = day === undefined ? MODES[modeId].name : `Daily deck · ${formatDay(day)}`
  return (
    <>
      {scoreToBeat !== undefined && (
        <>
          <p>Score to beat</p>
          <div className="score">
            <SegmentDisplay digits={String(scoreToBeat)} />
          </div>
        </>
      )}
      <p>{single ? 'Can you read this number?' : title}</p>
      <button type="button" className="big-button" autoFocus onClick={onPlay}>
        Play
      </button>
      <button type="button" className="quiet-button" onClick={onDecline}>
        Other games
      </button>
    </>
  )
}
