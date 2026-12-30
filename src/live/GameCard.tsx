import type { ReactNode } from 'react'
import { dayOfDeck } from '../daily/daily'
import { deckId, formatDeckId, type DeckInMode } from '../decks/ids'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { ModeSign } from '../game/ModeSign'
import { gameRules, gameTitle, ownTitle } from '../game/titles'
import { RULESETS } from '../numbers/numberToWords'
import { DuelIcon } from '../shell/icons'
import { useText } from '../text/text'
import { TARGETS, type DuelSettings } from './duel'
import '../game/ModeCard.css'
import '../results/DeckCard.css'

interface GameCardProps {
  /** The chosen deck. Missing while a duel is chosen, or before the host has chosen anything. */
  game?: DeckInMode
  duel?: DuelSettings
  /** Lets the host choose how many points win a duel. Left out for everyone else. */
  onPickDuel?: (duel: DuelSettings) => void
  /** Starts it, or says who can. */
  children: ReactNode
}

/** What everyone in the lobby plays next. Looks like the card of a deck. */
export function GameCard({ game, duel, onPickDuel, children }: GameCardProps) {
  const t = useText()
  return (
    <section className="card deck-card game-card">
      <div className="game-card-top" role="status">
        {content()}
      </div>
      {duel && onPickDuel && (
        <div className="duel-targets" role="group" aria-label={t.duel.pointsToWin}>
          <span aria-hidden="true">{t.duel.targetBefore}</span>
          {TARGETS.map((target) => (
            <button
              key={target}
              type="button"
              className="small-button"
              aria-pressed={duel.target === target}
              onClick={() => onPickDuel({ ...duel, target })}
            >
              {target}
            </button>
          ))}
          <span aria-hidden="true">{t.duel.targetAfter}</span>
        </div>
      )}
      {children}
    </section>
  )

  function content(): ReactNode {
    if (duel) {
      return (
        <>
          <Sign>
            <DuelIcon />
          </Sign>
          <div>
            <h2>{t.modes.duel}</h2>
            <p className="quiet">
              {/* The host sees the points on the buttons below. */}
              {!onPickDuel && `${t.duel.firstTo(duel.target)} · `}
              {RULESETS[duel.rulesetId].name}
            </p>
            <p className="quiet">{t.duel.help}</p>
          </div>
        </>
      )
    }
    if (!game) return <h2>{t.lobby.noDeck}</h2>
    const { deck, modeId } = game
    const day = modeId === 'practice' ? dayOfDeck(deck) : undefined
    const rules = gameRules(t, deck, modeId)
    return (
      <>
        <Sign>
          {day === undefined ? (
            <ModeSign id={modeId} rounds={deck.kind === 'picked' ? deck.challenges.length : undefined} />
          ) : (
            <SegmentDisplay digits={String(Number(day.slice(8)))} />
          )}
        </Sign>
        <div>
          <h2>{gameTitle(t, deck, modeId, true)}</h2>
          {/* The title already names the mode, unless it's a deck with a title of its own. */}
          <p className="quiet">{ownTitle(t, deck, modeId) ? rules : rules.split(' · ').slice(1).join(' · ')}</p>
          {deck.kind === 'generated' && <p className="quiet">{t.deckId.deck(formatDeckId(deckId(deck, modeId)))}</p>}
        </div>
      </>
    )
  }
}

function Sign({ children }: { children: ReactNode }) {
  return (
    <span className="mode-sign" aria-hidden="true">
      {children}
    </span>
  )
}
