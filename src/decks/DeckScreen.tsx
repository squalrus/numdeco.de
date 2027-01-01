import { dayOf, dayOfDeck, shortDay } from '../daily/daily'
import { ignoreHeldKey } from '../entry/entryKeys'
import { gameRules, gameTitle } from '../game/titles'
import { DeckCard } from '../results/DeckCard'
import type { RecordedResult } from '../results/results'
import { deckLink, type Invitation } from '../share/links'
import { scorePicture } from '../share/scorePicture'
import { ShareButton } from '../share/ShareButton'
import { deckText, shareText } from '../share/shareText'
import { BackButton } from '../shell/BackButton'
import { ReplayIcon } from '../shell/icons'
import { useText } from '../text/text'
import { LikeButton } from '../daily/Likes'
import { PageHeading } from './PageHeading'
import { useLikes } from '../daily/useLikes'

interface DeckScreenProps {
  invitation: Invitation
  /** Set once the deck has been played. */
  recorded?: RecordedResult
  /** Whether a link led here, rather than the player choosing the deck on the site. */
  isInvited: boolean
  onPlay: () => void
  /** Left out where there is no intro. */
  onIntro?: () => void
  onBack: () => void
  /** Whether going back leads home. */
  toStart: boolean
}

/** A deck's own page: how it went, or an invitation to play it. A game only starts when the player says so. */
export function DeckScreen({ invitation, recorded, isInvited, onPlay, onIntro, onBack, toStart }: DeckScreenProps) {
  const t = useText()
  const { deck, modeId, scoreToBeat } = invitation
  const likes = useLikes(invitation)
  const title = gameTitle(t, deck, modeId)
  const isDaily = modeId === 'practice' && dayOfDeck(deck) !== undefined
  const site = window.location.origin
  return (
    <div className="deck-page">
      {recorded ? <PageHeading title={t.deckPage.played} text={t.deckPage.playedHelp} /> : invitationHeading()}
      <DeckCard
        deck={deck}
        modeId={modeId}
        result={recorded}
        scoreToBeat={scoreToBeat}
        likes={likes.likes}
        liked={likes.liked}
        played={likes.played}
        action={
          <button type="button" className="button primary" autoFocus onClick={onPlay} onKeyDown={ignoreHeldKey}>
            {recorded && <ReplayIcon />}
            {recorded ? t.playForFun : t.play}
          </button>
        }
        note={recorded ? playedNote(recorded) : invitationNote()}
      >
        {/* The card shows a daily deck's date, but not to screen readers. */}
        <h2 aria-label={title}>{isDaily ? t.dailyDeck : title}</h2>
      </DeckCard>
      <div className="actions">
        <div className="deck-actions">
          {recorded ? (
            <ShareButton
              className="button"
              link={deckLink(site, deck, modeId, recorded.score)}
              message={shareText(t, deck, modeId, recorded.score, recorded.details)}
              picture={{
                draw: () => scorePicture(t, { deck, modeId }, recorded),
                message: shareText(t, deck, modeId, recorded.score, recorded.details, true),
              }}
            >
              {t.share.shareScore}
            </ShareButton>
          ) : (
            <ShareButton className="button" link={deckLink(site, deck, modeId, 0)} message={deckText(t, deck, modeId)}>
              {t.share.shareDeck}
            </ShareButton>
          )}
          {recorded && <LikeButton likes={likes} />}
        </div>
        {!recorded && onIntro && (
          <button type="button" className="button text how" onClick={onIntro}>
            {t.share.newHere}
          </button>
        )}
        <BackButton onClick={onBack} toStart={toStart} />
      </div>
    </div>
  )

  function playedNote({ details }: RecordedResult) {
    return (
      details && (
        <p className="quiet">
          {t.share.playedOn(shortDay(t, dayOf(new Date(details.at)), true))}
          {details.quit && ` · ${t.quitGame}`}
        </p>
      )
    )
  }

  function invitationHeading() {
    // Without a score there is nothing to beat, so a hand-picked deck is a gift rather than a challenge.
    const isGift = deck.kind === 'picked' && scoreToBeat === undefined
    const invited = isGift ? t.share.madeForYou : t.share.challenged
    return (
      <PageHeading
        title={isInvited ? invited : t.deckPage.ready}
        text={scoreToBeat === undefined ? t.deckPage.firstTry : t.deckPage.beat(scoreToBeat)}
      />
    )
  }

  function invitationNote() {
    return (
      <>
        <p className="quiet">{gameRules(t, deck, modeId)}</p>
        {isDaily && <p className="quiet">{t.start.dailyHelp}</p>}
      </>
    )
  }
}
