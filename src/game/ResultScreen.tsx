import { useEffect, useState } from 'react'
import { DeckCard } from '../results/DeckCard'
import type { RecordedResult } from '../results/results'
import { deckId } from '../decks/ids'
import { hasBuilt } from '../decks/myDecks'
import { LikeButton } from '../decks/Likes'
import { isOwnPublished } from '../decks/publishedDecks'
import { PublishDeck } from '../decks/PublishedDeck'
import { useLikes } from '../decks/useLikes'
import { deckLink } from '../share/links'
import { scorePicture } from '../share/scorePicture'
import { ShareButton } from '../share/ShareButton'
import { shareText } from '../share/shareText'
import { ReplayIcon } from '../shell/icons'
import { playSound } from '../sound/sounds'
import { useText, type Text } from '../text/text'
import { accuracy, type Game } from './game'
import type { ModeId } from './modes'
import { gameTitle } from './titles'
import '../decks/DeckPage.css'

/** How long the buttons ignore presses, so an Enter meant for the last answer can't skip the result. */
const GUARD_MS = 800

interface ResultScreenProps {
  game: Game
  modeId: ModeId
  scoreToBeat?: number
  /** Set when this deck already had a result. That one keeps counting, and is the one to share. */
  recorded?: RecordedResult
  /** The best score in this mode and ruleset from before this game. */
  best?: number
  onPlayAgain: () => void
  onChangeMode: () => void
}

/** Shows how a finished game went. */
export function ResultScreen({
  game,
  modeId,
  scoreToBeat,
  recorded,
  best,
  onPlayAgain,
  onChangeMode,
}: ResultScreenProps) {
  const t = useText()
  const finishedAt = game.finishedAt ?? game.startedAt
  const sharedScore = recorded?.score ?? game.score
  const shared = recorded ? recorded.details : game
  const site = window.location.origin
  const id = deckId(game.deck, modeId)
  const [result] = useState(
    (): RecordedResult => ({
      score: game.score,
      details: {
        at: Date.now(),
        ms: finishedAt - game.startedAt,
        accuracy: accuracy(game),
        marks: game.marks,
        quit: game.quit,
      },
    }),
  )
  // Here, so the link to share says it too.
  const [isOwn, setIsOwn] = useState(() => isOwnPublished(id))

  const isBuilt = isOwn || hasBuilt(id)
  const likes = useLikes({ deck: game.deck, modeId })

  useEffect(() => playSound('end'), [])

  return (
    <div className="deck-page">
      <div className="outcome">
        <DeckCard
          deck={game.deck}
          modeId={modeId}
          result={result}
          scoreToBeat={scoreToBeat}
          likes={isBuilt ? undefined : likes.likes}
          action={
            <button
              type="button"
              className="button primary"
              autoFocus
              onClick={() => {
                if (performance.now() - finishedAt >= GUARD_MS) onPlayAgain()
              }}
              onKeyDown={(event) => {
                if (event.repeat) event.preventDefault()
              }}
            >
              <ReplayIcon />
              {t.result.playAgain}
            </button>
          }
          note={
            !recorded && (
              <>
                {scoreToBeat !== undefined && <p className="stands-out">{compare(t, game.score, scoreToBeat)}</p>}
                {best !== undefined && (
                  <p className={game.score > best ? 'stands-out' : 'quiet'}>
                    {game.score > best ? t.result.newBest(best) : t.result.best(best)}
                  </p>
                )}
              </>
            )
          }
        >
          <h1>{recorded ? t.result.replayFinished : gameTitle(t, game.deck, modeId)}</h1>
        </DeckCard>
        {recorded && (
          <div className="replay">
            <p>
              {t.result.firstTryCounts} <b>{recorded.score}</b>
            </p>
            <p className="quiet">{t.result.notRecorded(game.score)}</p>
          </div>
        )}
      </div>
      <div className="actions">
        <div className="deck-actions">
          <ShareButton
            className="button"
            link={deckLink(site, game.deck, modeId, sharedScore)}
            message={shareText(t, game.deck, modeId, sharedScore, shared)}
            picture={{
              draw: () => scorePicture(t, { deck: game.deck, modeId }, recorded ?? result),
              message: shareText(t, game.deck, modeId, sharedScore, shared, true),
            }}
          >
            {t.result.share}
          </ShareButton>
          {!isBuilt && <LikeButton likes={likes} />}
        </div>
        {isBuilt && (
          <PublishDeck
            deck={game.deck}
            modeId={modeId}
            isOwn={isOwn}
            onChange={() => setIsOwn(isOwnPublished(id))}
          />
        )}
        <button type="button" className="button text" onClick={onChangeMode}>
          {t.result.changeMode}
        </button>
      </div>
    </div>
  )
}

function compare(t: Text, score: number, scoreToBeat: number): string {
  if (score > scoreToBeat) return t.result.beat(scoreToBeat)
  return score === scoreToBeat ? t.result.tied(scoreToBeat) : t.result.stillToBeat(scoreToBeat)
}
