import { useState } from 'react'
import { shortDay, type Day } from '../daily/daily'
import { SegmentText } from '../display/SegmentText'
import { useText } from '../text/text'
import { DayGraph } from './DayGraph'
import type { PastDuel } from './history'
import { recentDuels } from './progress'

/** The duels of the last 30 days: those won above the line, and those lost below it. */
export function DuelsGraph({ duels, today }: { duels: readonly PastDuel[]; today: Day }) {
  const t = useText()
  const [chosen, setChosen] = useState<number>()
  const days = recentDuels(duels, today)
  const all = {
    won: days.reduce((sum, { won }) => sum + won, 0),
    lost: days.reduce((sum, { lost }) => sum + lost, 0),
  }
  if (all.won + all.lost === 0) return null

  const nameOf = (i: number) => shortDay(t, days[i]!.day, true)
  const shown = chosen === undefined ? all : days[chosen]!
  const current = chosen ?? days.length - 1
  const { won, lost } = days[current]!
  const spoken = [t.stats.duelCount(won + lost), `${t.duel.won} ${won}`, `${t.duel.lost} ${lost}`]

  return (
    <section className="graph">
      <h2>{t.stats.duels}</h2>
      <div className="graph-card">
        <p className="graph-headline">
          <b>
            <SegmentText text={t.stats.duelCount(shown.won + shown.lost)} />
          </b>{' '}
          <span className="quiet">{chosen === undefined ? t.stats.in30Days : nameOf(chosen)}</span>
        </p>
        <ul className="graph-legend">
          {(['won', 'lost'] as const).map((result) => (
            <li key={result}>
              <span className={`graph-key ${result}`} />
              {t.duel[result]} <b>{shown[result]}</b>
            </li>
          ))}
        </ul>
        <DayGraph
          days={days.map(({ day, won, lost }) => ({
            day,
            parts: won > 0 ? [{ type: 'won', value: won }] : [],
            label: won > 0 ? String(won) : undefined,
            lost,
          }))}
          chosen={chosen}
          onChoose={setChosen}
          isDiverging
          name={t.stats.duels}
          spoken={`${nameOf(current)}: ${spoken.join(', ')}`}
        />
      </div>
      <p className="quiet stored-note">{t.stats.duelsNote}</p>
    </section>
  )
}
