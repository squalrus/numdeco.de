import { useState } from 'react'
import { dayOf, formatDay, type Day } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { challengeAt } from '../decks/deck'
import type { DeckInMode } from '../decks/ids'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { gradeFor, savedPercent, type Grade } from '../game/grade'
import { gameTitle } from '../game/titles'
import { RULESETS } from '../numbers/numberToWords'
import { RightIcon } from '../shell/icons'
import { useText } from '../text/text'
import { pastDuels, pastGames, type PastDuel, type PastGame } from './history'
import { DailyRuns } from './DailyRuns'
import { NumberStats } from './NumberStats'
import { typeOf, type PlayType } from './plays'
import { PlaysGraph } from './PlaysGraph'
import { ProgressGraph } from './ProgressGraph'
import { factsText } from './results'
import { PatternKey, RunPatternRow } from './RunPattern'
import { ScoresGraph } from './ScoresGraph'
import { StatCards } from './StatCards'
import { allStats, statsText, type StatsOfType } from './stats'
import './StatsScreen.css'

interface StatsScreenProps {
  /** Opens a deck's own page. */
  onView: (game: DeckInMode) => void
  onPractice: () => void
}

/**
 * Shows how the player is doing, then the games finished in this browser. Each leads to its deck's
 * page, and narrow screens leave most of a game to that.
 */
export function StatsScreen({ onView, onPractice }: StatsScreenProps) {
  const t = useText()
  const today = useToday()
  const [games] = useState(pastGames)
  const [duels] = useState(pastDuels)
  const [bests] = useState(allStats)
  const days = byDay([...games, ...duels].sort((a, b) => b.at - a.at))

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
              return (
                <GameRow
                  key={`${stats.type}:${stats.rulesetId}`}
                  type={stats.type}
                  title={stats.type === 'daily' ? t.dailyDeck : t.modes[stats.type]}
                  ruleset={RULESETS[stats.rulesetId].name}
                  facts={statsText(t, stats)}
                  score={stats.score}
                  grade={gradeFor(stats.percent)}
                  game={game}
                  onView={onView}
                />
              )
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
                    <GameRow
                      key={`${day}:${i}`}
                      type={typeOf(game)}
                      title={gameTitle(t, game.deck, game.modeId)}
                      ruleset={RULESETS[challengeAt(game.deck, 0)!.rulesetId].name}
                      facts={factsText(t, game.modeId, game)}
                      score={game.score}
                      grade={gradeFor(savedPercent(game))}
                      game={game}
                      onView={onView}
                    />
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

/** Looks like any other game, but has no deck to view. */
function DuelRow({ duel: { points, best, target, players, won, quit, rulesetId, marks } }: { duel: PastDuel }) {
  const t = useText()
  const outcome = quit ? t.quitGame : won ? t.duel.won : t.duel.lost
  return (
    <li className="past-game">
      <span>
        <b>{t.modes.duel}</b>
        <small className="wide-only">{RULESETS[rulesetId].name}</small>
      </span>{' '}
      <RunPatternRow marks={marks} />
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
  onView: (game: DeckInMode) => void
}

function GameRow({ type, title, ruleset, facts, score, grade, game, onView }: GameRowProps) {
  const t = useText()
  return (
    <li className="past-game">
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
      </span>{' '}
      {game && (
        <button
          type="button"
          className="small-button"
          title={t.stats.view}
          onClick={() => onView({ deck: game.deck, modeId: game.modeId })}
        >
          <span className="wide-only" aria-hidden="true">{t.stats.view}</span>
          <span className="visually-hidden">
            {t.stats.view} {title}
          </span>
          <RightIcon size={16} />
        </button>
      )}
      <TypeCorner type={type} />
    </li>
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
