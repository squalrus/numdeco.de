import { useState } from 'react'
import { dayOf, formatDay, type Day } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { challengeAt } from '../decks/deck'
import type { DeckInMode } from '../decks/ids'
import { gameTitle } from '../game/titles'
import { RULESETS } from '../numbers/numberToWords'
import { pastGames, type PastGame } from './history'
import './HistoryScreen.css'
import { factsText } from './results'

interface HistoryScreenProps {
  onOpen: (game: DeckInMode) => void
  onPractice: () => void
  onBack: () => void
}

/** Lists the games finished in this browser. Choosing one opens its deck again. */
export function HistoryScreen({ onOpen, onPractice, onBack }: HistoryScreenProps) {
  const today = useToday()
  const [days] = useState(() => byDay(pastGames()))

  return (
    <div className="column history">
      <h1 className="title">History</h1>
      {days.length === 0 ? (
        <>
          <div className="card">
            <h2>No results yet</h2>
            <p className="quiet">Every game you finish shows up here.</p>
          </div>
          <button type="button" className="button primary" autoFocus onClick={onPractice}>
            Play Practice
          </button>
        </>
      ) : (
        days.map(([day, games]) => (
          <section key={day}>
            <h2>{day === today ? 'Today' : formatDay(day, today)}</h2>
            <ul>
              {games.map((game, i) => (
                <li key={i}>
                  <button type="button" onClick={() => onOpen(game)}>
                    <span>
                      <b>{gameTitle(game.deck, game.modeId)}</b>
                      {game.replay && <span className="replay-tag"> Replay</span>}
                      <small>
                        {RULESETS[challengeAt(game.deck, 0)!.rulesetId].name} · {factsText(game.modeId, game)}
                      </small>
                    </span>{' '}
                    <span className="past-score">
                      {game.score}
                      <span className="visually-hidden"> points</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
      <button type="button" className="button text" onClick={onBack}>
        Back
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
