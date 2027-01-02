import { useState } from 'react'
import { SegmentText } from '../display/SegmentText'
import { useText } from '../text/text'
import { typeName } from './DayGraph'
import type { PastGame } from './history'
import { PLAY_TYPES, totalOf, type PlayType } from './plays'
import { gradeStats } from './progress'
import { readTotals } from './totals'

interface Card {
  label: string
  value: string
  /** Marks the card with the type's colour. */
  type?: PlayType
}

/** How many games were played in this browser, of each type too, how good they were and what they add up to. */
export function StatCards({ games }: { games: readonly PastGame[] }) {
  const t = useText()
  const [{ counts, numbers, ms }] = useState(readTotals)
  const all = totalOf(counts)
  if (all === 0) return null

  const cards: Card[] = [{ label: t.stats.allGames, value: String(all) }]
  const grades = gradeStats(games)
  if (grades) cards.push({ label: t.stats.overallGrade, value: grades.overall })
  PLAY_TYPES.forEach((type, i) => {
    if (counts[i]! > 0) cards.push({ label: typeName(t, type), value: String(counts[i]), type })
  })
  if (numbers > 0) {
    const minutes = Math.max(1, Math.round(ms / 60_000))
    cards.push(
      { label: t.stats.numbersSolved, value: String(numbers) },
      { label: t.stats.timePlayed, value: t.duration(Math.floor(minutes / 60), minutes % 60) },
    )
  }
  return (
    <section>
      <h2>{t.stats.glance}</h2>
      <dl className="stat-cards">
        {cards.map(({ label, value, type }) => (
          <div key={label}>
            <dt>
              {type && <span className={`type-corner ${type}`} />}
              {label}
            </dt>
            <dd>
              <SegmentText text={value} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
