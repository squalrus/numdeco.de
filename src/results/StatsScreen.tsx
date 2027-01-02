import { useState } from 'react'
import { dayOf, dayOfDeck, formatDay, type Day } from '../daily/daily'
import type { DayCounts } from '../daily/dayCounts'
import { hasLikedDay } from '../daily/dayLikes'
import { useMonthCounts } from '../daily/useMonthCounts'
import { useToday } from '../daily/useToday'
import { challengeAt } from '../decks/deck'
import type { DeckInMode } from '../decks/ids'
import { gradeFor, savedPercent } from '../game/grade'
import { gameTitle } from '../game/titles'
import { RULESETS } from '../numbers/numberToWords'
import { useText } from '../text/text'
import { MAX_SAVED, pastDuels, pastGames, type PastDuel, type PastGame } from './history'
import { DailyDays } from './DailyDays'
import { DailyScoresGraph } from './DailyScoresGraph'
import { DaysGraph } from './DaysGraph'
import { DuelsGraph } from './DuelsGraph'
import { GradesGraph } from './GradesGraph'
import { NumberStats } from './NumberStats'
import { PlayedTile } from './PlayedTile'
import { typeOf } from './plays'
import { factsText } from './results'
import { PatternKey } from './RunPattern'
import { SpeedGraph } from './SpeedGraph'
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
 * page, which also has what a tile leaves out, such as the ruleset.
 */
export function StatsScreen({ onView, onPractice }: StatsScreenProps) {
  const t = useText()
  const today = useToday()
  const [games] = useState(pastGames)
  const [duels] = useState(pastDuels)
  const [bests] = useState(allStats)
  const hasRulesets = new Set(bests.map(({ rulesetId }) => rulesetId)).size > 1
  const countsOn = useMonthCounts(games.flatMap((game) => dailyDayOf(game) ?? []))
  const days = byDay([...games, ...duels].sort((a, b) => b.at - a.at))

  return (
    <div className="column stats-page">
      <h1 className="title">{t.stats.title}</h1>
      <StatCards games={games} />
      <DailyDays today={today} />
      <DailyScoresGraph today={today} />
      <DaysGraph key={today} games={games} today={today} />
      <DuelsGraph duels={duels} today={today} />
      <GradesGraph games={games} />
      <SpeedGraph games={games} />
      <NumberStats games={games} />
      {games.length > 0 && <PatternKey />}
      {bests.length > 0 && (
        <section className="bests">
          <h2>{t.stats.bests}</h2>
          <ul className="game-list played-list">
            {bests.map((stats) => {
              const game = bestGame(games, stats)
              const facts = statsText(t, stats)
              return (
                <li key={`${stats.type}:${stats.rulesetId}`}>
                  <PlayedTile
                    type={stats.type}
                    title={stats.type === 'daily' ? t.dailyDeck : t.modes[stats.type]}
                    score={String(stats.score)}
                    grade={gradeFor(stats.percent)}
                    marks={game?.marks}
                    // Nothing else tells two bests in the same mode apart.
                    facts={hasRulesets ? `${RULESETS[stats.rulesetId].name} · ${facts}` : facts}
                    isBest
                    onClick={game && (() => onView({ deck: game.deck, modeId: game.modeId }))}
                  />
                </li>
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
          <div>
            <h2>{t.stats.games}</h2>
            <p className="quiet stored-note">{t.stats.stored(MAX_SAVED)}</p>
          </div>
          {days.map(([day, games]) => (
            <section key={day}>
              <h3>{day === today ? t.today : formatDay(t, day, today)}</h3>
              <ul className="game-list played-list">
                {games.map((game, i) => (
                  <li key={`${day}:${i}`}>
                    {'target' in game ? <DuelTile duel={game} /> : <GameTile game={game} countsOn={countsOn} onView={onView} />}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </section>
      )}
    </div>
  )
}

/** Looks like any other game, but has no deck to view. */
function DuelTile({ duel: { points, best, players, won, quit, marks } }: { duel: PastDuel }) {
  const t = useText()
  return (
    <PlayedTile
      type="duel"
      title={t.modes.duel}
      score={`${points}:${best}`}
      marks={marks}
      facts={quit ? t.duel.players(players) : `${won ? t.duel.won : t.duel.lost} · ${t.duel.players(players)}`}
      isQuit={quit}
    />
  )
}

interface GameTileProps {
  game: PastGame
  countsOn: (day: Day) => DayCounts | undefined
  onView: (game: DeckInMode) => void
}

function GameTile({ game, countsOn, onView }: GameTileProps) {
  const t = useText()
  const { deck, modeId, score, marks, replay, quit } = game
  const day = dailyDayOf(game)
  return (
    <PlayedTile
      type={typeOf(game)}
      title={gameTitle(t, deck, modeId)}
      score={String(score)}
      grade={gradeFor(savedPercent(game))}
      marks={marks}
      facts={factsText(t, modeId, game)}
      everyone={day === undefined ? undefined : countsOn(day)}
      liked={day !== undefined && hasLikedDay(day)}
      isReplay={replay}
      isQuit={quit}
      onClick={() => onView({ deck, modeId })}
    />
  )
}

/** The day of a daily deck. Other games have none. */
const dailyDayOf = (game: PastGame): Day | undefined => (typeOf(game) === 'daily' ? dayOfDeck(game.deck) : undefined)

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
