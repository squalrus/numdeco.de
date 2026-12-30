import { useState } from 'react'
import { shortDay, type Day } from '../daily/daily'
import { SegmentText } from '../display/SegmentText'
import { decimal, useText } from '../text/text'
import { DayGraph } from './DayGraph'
import type { PastGame } from './history'
import { recentWeeks, type WeekStats } from './progress'

const MEASURES = ['firstTime', 'perNumber'] as const
type Measure = (typeof MEASURES)[number]

/** How accurate and how fast the first tries of each of the last weeks were, one at a time. */
export function ProgressGraph({ games, today }: { games: readonly PastGame[]; today: Day }) {
  const t = useText()
  const [measure, setMeasure] = useState<Measure>('firstTime')
  const [chosen, setChosen] = useState<number>()
  const weeks = recentWeeks(games, today)
  const newest = weeks.map(({ firstTime }) => firstTime !== undefined).lastIndexOf(true)
  if (newest < 0) return null

  const isShare = measure === 'firstTime'
  const valueOf = ({ firstTime, msPerNumber }: WeekStats) =>
    isShare ? firstTime : msPerNumber === undefined ? undefined : msPerNumber / 1_000
  const labelOf = (value: number) => (isShare ? String(value) : decimal(t, value))
  const textOf = (week: WeekStats) => {
    const value = valueOf(week)
    return value === undefined ? t.stats.noGames : `${labelOf(value)}${isShare ? '%' : ' s'}`
  }
  const nameOf = (i: number) => (i === weeks.length - 1 ? t.stats.thisWeek : t.stats.weekOf(shortDay(t, weeks[i]!.day)))
  const shown = chosen ?? newest
  const current = chosen ?? weeks.length - 1

  return (
    <section className="graph">
      <h2>{t.stats.progress}</h2>
      <div className="graph-card">
        <div className="graph-types" role="group" aria-label={t.stats.progress}>
          {MEASURES.map((other) => (
            <button key={other} type="button" aria-pressed={other === measure} onClick={() => setMeasure(other)}>
              {t.stats[other]}
            </button>
          ))}
        </div>
        <p className="graph-headline">
          <b>
            <SegmentText text={textOf(weeks[shown]!)} />
          </b>{' '}
          <span className="quiet">{nameOf(shown)}</span>
        </p>
        <DayGraph
          days={weeks.map((week) => {
            const value = valueOf(week)
            return {
              day: week.day,
              parts: value === undefined ? [] : [{ type: 'weekly', value }],
              label: value === undefined ? undefined : labelOf(value),
            }
          })}
          chosen={chosen}
          onChoose={setChosen}
          hasFewLabels
          most={isShare ? 100 : undefined}
          dateEvery={4}
          lastDate={t.stats.thisWeek}
          name={`${t.stats.progress}, ${t.stats[measure]}`}
          spoken={`${nameOf(current)}: ${textOf(weeks[current]!)}`}
        />
      </div>
      <p className="quiet stored-note">{t.stats.firstTriesOnly}</p>
    </section>
  )
}
