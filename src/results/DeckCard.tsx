import type { ReactNode } from 'react'
import type { Deck } from '../decks/deck'
import { deckId, formatDeckId } from '../decks/ids'
import { FinishedCount, LikeCount } from '../decks/Likes'
import type { ModeId } from '../game/modes'
import { useText } from '../text/text'
import type { RecordedResult } from './results'
import { ScoreSummary } from './ScoreSummary'
import './DeckCard.css'

interface DeckCardProps {
  /** Left out for a mode, which makes a new deck once the game starts. */
  deck?: Deck
  modeId: ModeId
  /** Its heading, which also names the game. */
  children: ReactNode
  /** Left out for a deck that hasn't been played. */
  result?: RecordedResult
  scoreToBeat?: number
  /** Goes below the score. */
  note?: ReactNode
  likes?: number
  /** How many finished it, for a daily deck. */
  finished?: number
  /** The one thing most people want next, such as playing it. */
  action?: ReactNode
  /** Leaves out the key to the squares, and makes the score smaller. */
  isCompact?: boolean
}

/** A deck and how a game of it went, on the home screen, its own page and the result screen. */
export function DeckCard({ children, likes, finished, action, isCompact = false, ...summary }: DeckCardProps) {
  const t = useText()
  const { deck, modeId } = summary
  return (
    <div className="card deck-card">
      <div className="deck-card-heading">
        <div>
          {children}
          {/* A hand-picked deck's ID grows with every number, so it's too long to show. */}
          {deck?.kind === 'generated' && <p className="quiet">{t.deckId.deck(formatDeckId(deckId(deck, modeId)))}</p>}
        </div>
        <div className="deck-card-counts">
          {finished !== undefined && <FinishedCount finished={finished} />}
          <LikeCount likes={likes} />
        </div>
      </div>
      <ScoreSummary {...summary} isLarge={!isCompact} />
      {action}
    </div>
  )
}
