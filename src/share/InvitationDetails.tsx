import { SegmentDisplay } from '../display/SegmentDisplay'
import { gameRules, ownTitle } from '../game/titles'
import { useText } from '../text/text'
import type { Invitation } from './links'

/** Which game it is, and the score to beat. */
export function InvitationDetails({ invitation }: { invitation: Invitation }) {
  const t = useText()
  const { deck, modeId, scoreToBeat } = invitation
  return (
    <>
      <p>
        <b>{ownTitle(t, deck, modeId) ?? t.share.sharedDeck}</b>
        <br />
        <span className="quiet">{gameRules(t, deck, modeId)}</span>
      </p>
      {scoreToBeat !== undefined && (
        <>
          <p className="label">{t.share.scoreToBeat}</p>
          <div className="big-digits">
            <SegmentDisplay digits={String(scoreToBeat)} />
          </div>
        </>
      )}
    </>
  )
}
