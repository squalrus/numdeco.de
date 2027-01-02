import { useState } from 'react'
import { shortDay, type Day } from '../daily/daily'
import { SegmentText } from '../display/SegmentText'
import { useText } from '../text/text'
import { DayGraph } from './DayGraph'
import { bestDayOf } from './overview'
import { DAILY_TOP, recentDailyScores } from './progress'

/** The first try of each of the last 30 daily decks, as a line with a dot for each. */
export function DailyScoresGraph({ today }: { today: Day }) {
  const t = useText()
  const [chosen, setChosen] = useState<number>()
  const days = recentDailyScores(today)
  const bestDay = bestDayOf(days)
  if (bestDay < 0) return null

  const textOf = (score?: number) => (score === undefined ? t.stats.noScore : t.points(score))
  const shown = days[chosen ?? bestDay]!
  const current = days[chosen ?? days.length - 1]!

  return (
    <section className="graph">
      <h2>{t.stats.dailyScores}</h2>
      <div className="graph-card">
        <p className="graph-headline">
          <b>
            <SegmentText text={textOf(shown.score)} />
          </b>{' '}
          <span className="quiet">
            {shortDay(t, shown.day, true)}
            {chosen === undefined && ` · ${t.stats.bestIn30Days}`}
          </span>
        </p>
        <DayGraph
          days={days.map(({ day, score }, i) => ({
            day,
            parts: score === undefined ? [] : [{ type: 'daily', value: score }],
            label: i === bestDay ? String(score) : undefined,
          }))}
          chosen={chosen}
          onChoose={setChosen}
          hasFewLabels
          isLine
          top={DAILY_TOP}
          name={t.stats.dailyScores}
          spoken={`${shortDay(t, current.day, true)}: ${textOf(current.score)}`}
        />
      </div>
      <p className="quiet stored-note">{t.stats.dailyScoresNote}</p>
    </section>
  )
}
