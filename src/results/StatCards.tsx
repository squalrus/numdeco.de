import { decimal, useText } from '../text/text'
import { MAX_SAVED, type PastGame } from './history'
import { overviewOf } from './overview'

interface StatCardsProps {
  games: readonly PastGame[]
  /** How many duels are stored too. They have no score or pattern to add up. */
  duels: number
}

/** A few numbers about every game in the history. */
export function StatCards({ games, duels }: StatCardsProps) {
  const t = useText()
  const overview = overviewOf(games)
  if (!overview) return null
  const { numbers, firstTime, ms } = overview
  const stored = games.length + duels
  const minutes = Math.max(1, Math.round(ms / 60_000))
  const cards = [
    [t.history.numbersSolved, String(numbers)],
    [t.history.firstTime, `${firstTime}%`],
    [t.history.perNumber, `${decimal(t, ms / numbers / 1_000)} s`],
    [t.history.timePlayed, t.duration(Math.floor(minutes / 60), minutes % 60)],
  ] as const
  return (
    <section>
      <h2>{stored < MAX_SAVED ? t.history.storedGames(stored) : t.history.lastGames(MAX_SAVED)}</h2>
      <dl className="stat-cards">
        {cards.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="quiet stored-note">
        {t.history.stored(MAX_SAVED)}
        {duels > 0 && ` ${t.history.withoutDuels}`}
      </p>
    </section>
  )
}
