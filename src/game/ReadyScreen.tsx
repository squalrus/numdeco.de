import { PageHeading } from '../decks/PageHeading'
import { ignoreHeldKey } from '../entry/entryKeys'
import { DeckCard } from '../results/DeckCard'
import { BackButton } from '../shell/BackButton'
import { useText } from '../text/text'
import type { ModeId } from './modes'

interface ReadyScreenProps {
  modeId: ModeId
  onPlay: () => void
  /** Left out where there is no intro. */
  onIntro?: () => void
  onBack: () => void
}

/** A mode's own page, which looks like a deck's. A game only starts when the player says so. */
export function ReadyScreen({ modeId, onPlay, onIntro, onBack }: ReadyScreenProps) {
  const t = useText()
  return (
    <div className="deck-page">
      <PageHeading title={t.modes[modeId]} text={t.about.modeHelp[modeId]} />
      <DeckCard
        modeId={modeId}
        note={<p className="quiet">{t.deckPage.scoring}</p>}
        action={
          <button type="button" className="button primary" autoFocus onClick={onPlay} onKeyDown={ignoreHeldKey}>
            {t.play}
          </button>
        }
      >
        <h2>{t.deckPage.newDeck}</h2>
      </DeckCard>
      <div className="actions">
        {onIntro && (
          <button type="button" className="button text how" onClick={onIntro}>
            {t.share.newHere}
          </button>
        )}
        <BackButton onClick={onBack} toStart />
      </div>
    </div>
  )
}
