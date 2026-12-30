import { useState } from 'react'
import { shortDay, type Day } from '../daily/daily'
import { SegmentText } from '../display/SegmentText'
import { useText } from '../text/text'
import { DayGraph, typeName } from './DayGraph'
import { PLAY_TYPES, recentPlays, totalOf } from './plays'

/**
 * How many games of each type were played on each of the last 30 days. Choosing a day shows its
 * numbers instead of those of all 30 days.
 */
export function PlaysGraph({ today }: { today: Day }) {
  const t = useText()
  const [days] = useState(() => recentPlays(today))
  const [chosen, setChosen] = useState<number>()
  const all = PLAY_TYPES.map((_, i) => days.reduce((sum, { counts }) => sum + counts[i]!, 0))
  if (totalOf(all) === 0) return null

  const shown = chosen === undefined ? all : days[chosen]!.counts
  /** A type nobody played needs no colour. The others stay in the legend, so it never moves. */
  const types = PLAY_TYPES.map((type, i) => ({ type, i })).filter(({ i }) => all[i]! > 0)
  const { day, counts } = days[chosen ?? days.length - 1]!
  const name = shortDay(t, day, true)
  const spoken = types.filter(({ i }) => counts[i]! > 0).map(({ type, i }) => `${typeName(t, type)} ${counts[i]}`)

  return (
    <section className="graph">
      <h2>{t.stats.gamesPerDay}</h2>
      <div className="graph-card">
        <p className="graph-headline">
          <b>
            <SegmentText text={t.games(totalOf(shown))} />
          </b>{' '}
          <span className="quiet">{chosen === undefined ? t.stats.in30Days : name}</span>
        </p>
        <ul className="graph-legend">
          {types.map(({ type, i }) => (
            <li key={type}>
              <span className={`graph-key ${type}`} />
              {typeName(t, type)} <b>{shown[i]}</b>
            </li>
          ))}
        </ul>
        <DayGraph
          days={days.map(({ day, counts }) => ({
            day,
            parts: PLAY_TYPES.map((type, i) => ({ type, value: counts[i]! })).filter(({ value }) => value > 0),
            label: totalOf(counts) > 0 ? String(totalOf(counts)) : undefined,
          }))}
          chosen={chosen}
          onChoose={setChosen}
          name={t.stats.gamesPerDay}
          spoken={[`${name}: ${t.games(totalOf(counts))}`, ...spoken].join(', ')}
        />
      </div>
    </section>
  )
}
