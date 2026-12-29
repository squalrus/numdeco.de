import { SegmentDisplay } from '../display/SegmentDisplay'
import { gameRules, gameTitle } from '../game/titles'
import { DeckIdLabel } from '../decks/DeckIdLabel'
import { SaveDeck } from '../decks/SaveDeck'
import { useText } from '../text/text'
import type { Invitation } from './links'
import './Share.css'

interface InvitationScreenProps {
  invitation: Invitation
  /** Makes How it works stand out for someone who hasn't seen it. */
  firstVisit: boolean
  onPlay: () => void
  /** Left out where there is no intro. */
  onIntro?: () => void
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
  const t = useText()
  const { deck, modeId, scoreToBeat } = invitation
  // Without a score there is nothing to beat, so it's a gift rather than a challenge.
  const isGift = deck.kind === 'picked' && scoreToBeat === undefined
  return (
    <div className="column">
      <div className="card">
        <h1>{isGift ? t.share.madeForYou : t.share.challenged}</h1>
        <InvitationDetails invitation={invitation} />
        <DeckIdLabel deck={deck} modeId={modeId} />
      </div>
      <button type="button" className="button primary play-button" autoFocus onClick={onPlay}>
        {t.play}
      </button>
      {onIntro && (
        <button
          type="button"
          className={firstVisit ? 'button offer' : 'button text how'}
          onClick={onIntro}
        >
          {t.share.newHere}
        </button>
      )}
      <SaveDeck deck={deck} modeId={modeId} />
      <button type="button" className="button text" onClick={onDecline}>
        {t.otherGames}
      </button>
    </div>
  )
}

/** Which game it is, and the score to beat. */
export function InvitationDetails({ invitation }: { invitation: Invitation }) {
  const t = useText()
  const { deck, modeId, scoreToBeat } = invitation
  const title = gameTitle(t, deck, modeId, true)
  // An ordinary deck is named after its mode, which the rules already say.
  const isNamed = !gameRules(t, deck, modeId).startsWith(title)
  return (
    <>
      <p>
        <b>{isNamed ? title : t.share.sharedDeck}</b>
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
