import { MODES } from '../game/modes'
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
  return (
    <>
      {scoreToBeat !== undefined && (
        <p>
          Score to beat
          <strong className="score">{scoreToBeat}</strong>
        </p>
      )}
      <p>{single ? 'Can you read this number?' : MODES[modeId].name}</p>
      <button type="button" className="big-button" autoFocus onClick={onPlay}>
        Play
      </button>
      <button type="button" className="quiet-button" onClick={onDecline}>
        Other games
      </button>
    </>
  )
}
