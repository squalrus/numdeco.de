import { useEffect, useState } from 'react'
import { SegmentDisplay } from '../display/SegmentDisplay'
import type { RecordedResult } from '../results/results'
import { RunPattern } from '../results/RunPattern'
import { AddNumbers } from '../decks/AddNumbers'
import { DeckIdLabel } from '../decks/DeckIdLabel'
import { deckId } from '../decks/ids'
import { hasBuilt, type MyDeck } from '../decks/myDecks'
import { LikeDeck } from '../decks/LikeDeck'
import { isOwnPublished } from '../decks/publishedDecks'
import { PublishDeck } from '../decks/PublishedDeck'
import { SaveDeck } from '../decks/SaveDeck'
import { deckLink } from '../share/links'
import { ShareButton } from '../share/ShareButton'
import { shareText } from '../share/shareText'
import { ReplayIcon } from '../shell/icons'
import { playSound } from '../sound/sounds'
import { decimal, useText, type Text } from '../text/text'
import { accuracy, playedChallenges, type Game } from './game'
import { gradeOf } from './grade'
import type { ModeId } from './modes'
import { gameTitle } from './titles'
import './Result.css'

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
  onOpenDeck: (mine: MyDeck) => void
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
  onOpenDeck,
  onChangeMode,
}: ResultScreenProps) {
  const t = useText()
  const finishedAt = game.finishedAt ?? game.startedAt
  const sharedScore = recorded?.score ?? game.score
  const shared = recorded ? recorded.details : game
  const site = window.location.origin
  const grade = gradeOf(game)
  const id = deckId(game.deck, modeId)
  // Here, so the link to share says it too.
  const [isOwn, setIsOwn] = useState(() => isOwnPublished(id))

  useEffect(() => playSound('end'), [])

  return (
    <div className="result two-columns">
      <div className="outcome">
        <h1>{recorded ? t.result.replayFinished : gameTitle(t, game.deck, modeId)}</h1>
        <div className="score">
          <SegmentDisplay digits={String(game.score)} spoken={t.game.score(game.score)} />
        </div>
        {grade && (
          <p className="grade">
            {t.result.grade} <b>{grade}</b>
          </p>
        )}
        {recorded ? (
          <div className="replay">
            <p>
              {t.result.firstTryCounts} <b>{recorded.score}</b>
            </p>
            <p className="quiet">{t.result.notRecorded(game.score)}</p>
          </div>
        ) : (
          scoreToBeat !== undefined && <p className="compared">{compare(t, game.score, scoreToBeat)}</p>
        )}
        {!recorded && best !== undefined && (
          <p className={game.score > best ? 'new-best' : 'quiet'}>
            {game.score > best ? t.result.newBest(best) : t.result.best(best)}
          </p>
        )}
        <dl>
          {game.timeLimit === undefined ? (
            <Fact name={t.result.time} value={`${decimal(t, (finishedAt - game.startedAt) / 1000)} s`} />
          ) : (
            <Fact name={t.result.numbers} value={String(game.round)} />
          )}
          <Fact name={t.result.accuracy} value={`${accuracy(game)}%`} />
          {scoreToBeat !== undefined && <Fact name={t.result.toBeat} value={String(scoreToBeat)} />}
        </dl>
        <RunPattern marks={game.marks} />
        <DeckIdLabel deck={game.deck} modeId={modeId} />
      </div>
      <div className="actions">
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
        <ShareButton
          className="button"
          link={deckLink(site, game.deck, modeId, sharedScore)}
          message={shareText(t, game.deck, modeId, sharedScore, shared)}
        >
          {t.result.share}
        </ShareButton>
        {isOwn || hasBuilt(id) ? (
          <PublishDeck
            deck={game.deck}
            modeId={modeId}
            isOwn={isOwn}
            onChange={() => setIsOwn(isOwnPublished(id))}
          />
        ) : (
          <LikeDeck deck={game.deck} modeId={modeId} />
        )}
        {game.round > 0 && (
          <AddNumbers challenges={playedChallenges(game)} marks={game.marks} onOpenDeck={onOpenDeck} />
        )}
        <SaveDeck deck={game.deck} modeId={modeId} />
        <button type="button" className="button text" onClick={onChangeMode}>
          {t.result.changeMode}
        </button>
      </div>
    </div>
  )
}

function Fact({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function compare(t: Text, score: number, scoreToBeat: number): string {
  if (score > scoreToBeat) return t.result.beat(scoreToBeat)
  return score === scoreToBeat ? t.result.tied(scoreToBeat) : t.result.stillToBeat(scoreToBeat)
}
