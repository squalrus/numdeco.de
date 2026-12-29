import { useState } from 'react'
import { dayOf, formatDay, type Day } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { challengeAt } from '../decks/deck'
import type { DeckInMode } from '../decks/ids'
import { gameTitle } from '../game/titles'
import { RULESETS } from '../numbers/numberToWords'
import { useText } from '../text/text'
import { pastGames, type PastGame } from './history'
import './HistoryScreen.css'
import { factsText } from './results'
import { allStats, statsText } from './stats'

interface HistoryScreenProps {
  onOpen: (game: DeckInMode) => void
  onPractice: () => void
  onBack: () => void
}

/** Shows personal bests and the games finished in this browser. Choosing one opens its deck again. */
export function HistoryScreen({ onOpen, onPractice, onBack }: HistoryScreenProps) {
  const t = useText()
  const today = useToday()
  const [days] = useState(() => byDay(pastGames()))
  const [bests] = useState(allStats)

  return (
    <div className="column history">
      <h1 className="title">{t.history.title}</h1>
      {bests.length > 0 && (
        <section>
          <h2>{t.history.bests}</h2>
          <ul>
            {bests.map((stats) => (
              <li key={`${stats.modeId}:${stats.rulesetId}`} className="best">
                <span>
                  <b>{t.modes[stats.modeId]}</b>
                  <small>
                    {RULESETS[stats.rulesetId].name} · {statsText(t, stats)}
                  </small>
                </span>{' '}
                <span className="past-score">
                  {stats.score}
                  <span className="visually-hidden"> {t.pointsUnit}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {days.length === 0 ? (
        <>
          <div className="card">
            <h2>{t.history.empty}</h2>
            <p className="quiet">{t.history.emptyHelp}</p>
          </div>
          <button type="button" className="button primary" autoFocus onClick={onPractice}>
            {t.playPractice}
          </button>
        </>
      ) : (
        days.map(([day, games]) => (
          <section key={day}>
            <h2>{day === today ? t.today : formatDay(t, day, today)}</h2>
            <ul>
              {games.map((game, i) => (
                <li key={i}>
                  <button type="button" onClick={() => onOpen(game)}>
                    <span>
                      <b>{gameTitle(t, game.deck, game.modeId)}</b>
                      {game.replay && <span className="replay-tag"> {t.history.replay}</span>}
                      <small>
                        {RULESETS[challengeAt(game.deck, 0)!.rulesetId].name} · {factsText(t, game.modeId, game)}
                      </small>
                    </span>{' '}
                    <span className="past-score">
                      {game.score}
                      <span className="visually-hidden"> {t.pointsUnit}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
      <button type="button" className="button text" onClick={onBack}>
        {t.back}
      </button>
    </div>
  )
}

/** Groups games by the day they finished, keeping their order. */
function byDay(games: readonly PastGame[]): [Day, PastGame[]][] {
  const days = new Map<Day, PastGame[]>()
  for (const game of games) {
    const day = dayOf(new Date(game.at))
    days.set(day, [...(days.get(day) ?? []), game])
  }
  return [...days]
}
