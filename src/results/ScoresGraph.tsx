import { useState } from 'react'
import { shortDay, type Day } from '../daily/daily'
import { SegmentText } from '../display/SegmentText'
import { useText } from '../text/text'
import { DayGraph, typeName } from './DayGraph'
import type { PastGame } from './history'
import { bestScores, SCORED_TYPES, type ScoredType } from './overview'

/**
 * The best score on each of the last 30 days. It shows one type of game at a time, because a
 * score in Endless can't be compared with one in Practice.
 */
export function ScoresGraph({ games, today }: { games: readonly PastGame[]; today: Day }) {
  const t = useText()
  const [picked, setPicked] = useState<ScoredType>()
  const [chosen, setChosen] = useState<number>()
  const graphs = SCORED_TYPES.map((type) => ({ type, days: bestScores(games, type, today) })).filter(({ days }) =>
    days.some(({ score }) => score !== undefined),
  )
  const graph = graphs.find(({ type }) => type === picked) ?? graphs[0]
  if (!graph) return null

  const { type, days } = graph
  const best = Math.max(...days.map(({ score }) => score ?? 0))
  // The newest, if several days tied.
  const bestDay = days.map(({ score }) => score).lastIndexOf(best)
  const shown = days[chosen ?? bestDay]!
  const current = days[chosen ?? days.length - 1]!
  const textOf = (score?: number) => (score === undefined ? t.stats.noScore : t.points(score))

  return (
    <section className="graph">
      <h2>{t.stats.bestPerDay}</h2>
      <div className="graph-card">
        <div className="graph-types" role="group" aria-label={t.stats.bestPerDay}>
          {graphs.map(({ type: other }) => (
            <button key={other} type="button" aria-pressed={other === type} onClick={() => setPicked(other)}>
              <span className={`graph-key ${other}`} />
              {typeName(t, other)}
            </button>
          ))}
        </div>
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
            parts: score === undefined ? [] : [{ type, value: score }],
            label: i === bestDay ? String(best) : undefined,
          }))}
          chosen={chosen}
          onChoose={setChosen}
          hasFewLabels
          name={`${t.stats.bestPerDay}, ${typeName(t, type)}`}
          spoken={`${shortDay(t, current.day, true)}: ${textOf(current.score)}`}
        />
      </div>
    </section>
  )
}
