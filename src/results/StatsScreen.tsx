import { useState } from 'react'
import { dayOf, formatDay, shortDay, type Day } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { challengeAt } from '../decks/deck'
import { DeckIdLabel } from '../decks/DeckIdLabel'
import type { DeckInMode } from '../decks/ids'
import { SaveDeck } from '../decks/SaveDeck'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { gradeFor, savedPercent, type Grade } from '../game/grade'
import { gameTitle } from '../game/titles'
import { RULESETS } from '../numbers/numberToWords'
import { deckLink } from '../share/links'
import { ShareButton } from '../share/ShareButton'
import { shareText } from '../share/shareText'
import { DownIcon, ReplayIcon } from '../shell/icons'
import { useText } from '../text/text'
import { pastDuels, pastGames, type PastDuel, type PastGame } from './history'
import { DailyRuns } from './DailyRuns'
import { NumberStats } from './NumberStats'
import { typeOf, type PlayType } from './plays'
import { PlaysGraph } from './PlaysGraph'
import { ProgressGraph } from './ProgressGraph'
import { factsText } from './results'
import { fitsInRow, PatternKey, RunPattern, RunPatternRow } from './RunPattern'
import { ScoresGraph } from './ScoresGraph'
import { StatCards } from './StatCards'
import { allStats, statsText, type StatsOfType } from './stats'
import './StatsScreen.css'

interface StatsScreenProps {
  /** Plays a deck again at once. */
  onReplay: (game: DeckInMode) => void
  onPractice: () => void
}

/**
 * Shows how the player is doing, then the games finished in this browser. Choosing one shows more below it.
 * Narrow screens leave most of a game to that.
 */
export function StatsScreen({ onReplay, onPractice }: StatsScreenProps) {
  const t = useText()
  const today = useToday()
  const [games] = useState(pastGames)
  const [duels] = useState(pastDuels)
  const [bests] = useState(allStats)
  /** The key of the row that shows more. */
  const [expanded, setExpanded] = useState<string>()
  const days = byDay([...games, ...duels].sort((a, b) => b.at - a.at))

  function row(key: string, content: Omit<GameRowProps, 'isExpanded' | 'onToggle' | 'onReplay'>) {
    const isExpanded = key === expanded
    return (
      <GameRow
        key={key}
        {...content}
        isExpanded={isExpanded}
        onToggle={() => setExpanded(isExpanded ? undefined : key)}
        onReplay={onReplay}
      />
    )
  }

  return (
    <div className="column stats-page">
      <h1 className="title">{t.stats.title}</h1>
      <StatCards games={games} duels={duels.length} />
      <DailyRuns today={today} />
      <ProgressGraph games={games} today={today} />
      <PlaysGraph key={today} today={today} />
      <ScoresGraph games={games} today={today} />
      <NumberStats games={games} />
      {games.length > 0 && <PatternKey />}
      {bests.length > 0 && (
        <section className="bests">
          <h2>{t.stats.bests}</h2>
          <ul className="game-list">
            {bests.map((stats) => {
              const game = bestGame(games, stats)
              return row(`best:${stats.type}:${stats.rulesetId}`, {
                type: stats.type,
                title: stats.type === 'daily' ? t.dailyDeck : t.modes[stats.type],
                ruleset: RULESETS[stats.rulesetId].name,
                facts: statsText(t, stats),
                score: stats.score,
                grade: gradeFor(stats.percent),
                game,
                // The facts above are the best of every game, not only of this one.
                note: game && t.share.played(shortDay(t, dayOf(new Date(game.at)), true), factsText(t, game.modeId, game)),
              })
            })}
          </ul>
        </section>
      )}
      {days.length === 0 ? (
        <>
          <div className="card">
            <h2>{t.stats.empty}</h2>
            <p className="quiet">{t.stats.emptyHelp}</p>
          </div>
          <button type="button" className="button primary" autoFocus onClick={onPractice}>
            {t.playPractice}
          </button>
        </>
      ) : (
        <section className="past-games">
          <h2>{t.stats.games}</h2>
          {days.map(([day, games]) => (
            <section key={day}>
              <h3>{day === today ? t.today : formatDay(t, day, today)}</h3>
              <ul className="game-list">
                {games.map((game, i) =>
                  'target' in game ? (
                    <DuelRow key={`${day}:${i}`} duel={game} />
                  ) : (
                    row(`${day}:${i}`, {
                      type: typeOf(game),
                      title: gameTitle(t, game.deck, game.modeId),
                      ruleset: RULESETS[challengeAt(game.deck, 0)!.rulesetId].name,
                      facts: factsText(t, game.modeId, game),
                      score: game.score,
                      grade: gradeFor(savedPercent(game)),
                      game,
                    })
                  ),
                )}
              </ul>
            </section>
          ))}
        </section>
      )}
    </div>
  )
}

/** Looks like any other game, but has nothing more to show or play again. */
function DuelRow({ duel: { points, best, target, players, won, quit, rulesetId } }: { duel: PastDuel }) {
  const t = useText()
  const outcome = quit ? t.quitGame : won ? t.duel.won : t.duel.lost
  return (
    <li className="past-game fixed">
      <span>
        <b>{t.modes.duel}</b>
        <small className="wide-only">{RULESETS[rulesetId].name}</small>
      </span>{' '}
      <RunPatternRow marks={[]} />
      <small className="past-facts">
        {outcome} · {t.duel.firstTo(target)} · {t.duel.players(players)}
      </small>{' '}
      <span className="past-score">
        <SegmentDisplay digits={`${points}:${best}`} spoken={`${points} : ${best}`} />
        <span className="visually-hidden"> {t.pointsUnit}</span>
      </span>
      <TypeCorner type="duel" />
    </li>
  )
}

/** Its colour is the type's in the graphs. The title says the type in words. */
function TypeCorner({ type }: { type: PlayType }) {
  return <span className={`type-corner ${type}`} aria-hidden="true" />
}

interface GameRowProps {
  type: PlayType
  title: string
  ruleset: string
  facts: string
  score: number
  grade?: Grade
  /** Left out for a personal best whose game is no longer in the history. */
  game?: PastGame
  /** Tells a personal best's own game apart. */
  note?: string
  isExpanded: boolean
  onToggle: () => void
  onReplay: (game: DeckInMode) => void
}

function GameRow({ type, title, ruleset, facts, score, grade, game, note, isExpanded, onToggle, onReplay }: GameRowProps) {
  const t = useText()
  const content = (
    <>
      <span>
        <b>{title}</b>
        <small className="wide-only">{ruleset}</small>
      </span>{' '}
      <RunPatternRow marks={game?.marks ?? []} />
      <small className="past-facts">
        {facts}
        {/* On a line every row has, so rows with it are no taller. */}
        {game?.replay && (
          <>
            {' · '}
            <span className="replay-tag">{t.stats.replay}</span>
          </>
        )}
      </small>{' '}
      <span className="past-score">
        {grade && (
          <span className="past-grade">
            <span className="visually-hidden">{t.result.grade} </span>
            {grade}
          </span>
        )}{' '}
        <SegmentDisplay digits={String(score)} />
        <span className="visually-hidden"> {t.pointsUnit}</span>
        {game && <DownIcon />}
      </span>
      <TypeCorner type={type} />
    </>
  )
  if (!game) return <li className="past-game fixed">{content}</li>
  return (
    <li>
      <button type="button" className="past-game" aria-expanded={isExpanded} onClick={onToggle}>
        {content}
      </button>
      {isExpanded && <PastGameDetails game={game} ruleset={ruleset} note={note} onReplay={onReplay} />}
    </li>
  )
}

interface PastGameDetailsProps extends Pick<GameRowProps, 'ruleset' | 'note' | 'onReplay'> {
  game: PastGame
}

function PastGameDetails({ game, ruleset, note, onReplay }: PastGameDetailsProps) {
  const t = useText()
  const { deck, modeId, score, marks, replay, quit } = game
  return (
    <div className={fitsInRow(marks) ? 'past-details' : 'past-details long'}>
      <p className="narrow-only quiet">{ruleset}</p>
      {note && <p className="past-note quiet">{note}</p>}
      <RunPattern marks={marks} />
      <DeckIdLabel deck={deck} modeId={modeId} />
      <button type="button" className="button primary" onClick={() => onReplay({ deck, modeId })}>
        <ReplayIcon />
        {t.playForFun}
      </button>
      {/* Only the first try counts, so that's the one to share. */}
      {!replay && (
        <ShareButton
          className="button"
          link={deckLink(window.location.origin, deck, modeId, score)}
          message={shareText(t, deck, modeId, score, { marks, quit })}
        >
          {t.share.shareScore}
        </ShareButton>
      )}
      <SaveDeck deck={deck} modeId={modeId} />
    </div>
  )
}

/** The game that set the best score, if it's still in the history. The newest, if several tied. */
function bestGame(games: readonly PastGame[], { type, rulesetId, score }: StatsOfType): PastGame | undefined {
  return games.find(
    (game) =>
      game.score === score &&
      typeOf(game) === type &&
      challengeAt(game.deck, 0)!.rulesetId === rulesetId &&
      !game.replay &&
      !game.quit,
  )
}

/** Groups games by the day they finished, keeping their order. */
function byDay<Entry extends { at: number }>(games: readonly Entry[]): [Day, Entry[]][] {
  const days = new Map<Day, Entry[]>()
  for (const game of games) {
    const day = dayOf(new Date(game.at))
    days.set(day, [...(days.get(day) ?? []), game])
  }
  return [...days]
}
