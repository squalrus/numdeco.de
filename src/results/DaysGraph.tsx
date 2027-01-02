import { useState } from 'react'
import { shortDay, type Day } from '../daily/daily'
import { SegmentText } from '../display/SegmentText'
import { decimal, useText } from '../text/text'
import { DayGraph, typeName, type GraphDay } from './DayGraph'
import type { PastGame } from './history'
import { bestDayOf, bestScores, SCORED_TYPES, type ScoredType } from './overview'
import { PLAY_TYPES, recentPlays, totalOf } from './plays'
import { DAILY_TOP, recentProgress } from './progress'

const MEASURES = ['games', 'firstTime', 'perNumber', 'bestScore'] as const
type Measure = (typeof MEASURES)[number]

/** What one measure shows. */
interface Shown {
  bars: Omit<GraphDay, 'day'>[]
  /** What each day comes to, in words. */
  texts: string[]
  /** Stands above the graph until a day is chosen. */
  headline: [value: string, about: string]
  hasFewLabels?: boolean
  top?: number
}

/**
 * How the last 30 days went, one measure at a time. Choosing a day shows its value instead of the
 * one for all 30 days.
 */
export function DaysGraph({ games, today }: { games: readonly PastGame[]; today: Day }) {
  const t = useText()
  const [plays] = useState(() => recentPlays(today))
  const [pickedMeasure, setMeasure] = useState<Measure>('games')
  const [pickedType, setType] = useState<ScoredType>()
  const [chosen, setChosen] = useState<number>()

  const totals = PLAY_TYPES.map((_, i) => plays.reduce((sum, { counts }) => sum + counts[i]!, 0))
  if (totalOf(totals) === 0) return null
  const { days: progress, overall } = recentProgress(games, today)
  /** A score in Endless can't be compared with one in Practice, so each type has its own. */
  const scores = SCORED_TYPES.map((type) => ({ type, days: bestScores(games, type, today) })).filter(
    ({ days }) => bestDayOf(days) >= 0,
  )

  const measures = MEASURES.filter(
    (measure) => measure === 'games' || (measure === 'bestScore' ? scores.length > 0 : overall !== undefined),
  )
  const measure = measures.includes(pickedMeasure) ? pickedMeasure : 'games'
  const scored = scores.find(({ type }) => type === pickedType) ?? scores[0]

  function showGames(): Shown {
    return {
      bars: plays.map(({ counts }) => ({
        parts: PLAY_TYPES.map((type, i) => ({ type, value: counts[i]! })).filter(({ value }) => value > 0),
        label: totalOf(counts) > 0 ? String(totalOf(counts)) : undefined,
      })),
      texts: plays.map(({ counts }) => t.games(totalOf(counts))),
      headline: [t.games(totalOf(totals)), t.stats.in30Days],
    }
  }

  function showAverage(values: (number | undefined)[], all: number, textOf: (value: number) => string, top?: number): Shown {
    return {
      bars: values.map((value) => ({ parts: value === undefined ? [] : [{ type: 'overall', value }] })),
      texts: values.map((value) => (value === undefined ? t.stats.noGames : textOf(value))),
      headline: [textOf(all), t.stats.in30Days],
      top,
    }
  }

  function showScores({ type, days }: (typeof scores)[number]): Shown {
    const best = bestDayOf(days)
    const texts = days.map(({ score }) => (score === undefined ? t.stats.noScore : t.points(score)))
    return {
      bars: days.map(({ score }, i) => ({
        parts: score === undefined ? [] : [{ type, value: score }],
        label: i === best ? String(score) : undefined,
      })),
      texts,
      headline: [texts[best]!, `${shortDay(t, days[best]!.day, true)} · ${t.stats.bestIn30Days}`],
      hasFewLabels: true,
      top: type === 'daily' ? DAILY_TOP : undefined,
    }
  }

  function show(): Shown {
    if (measure === 'bestScore') return showScores(scored!)
    if (measure === 'firstTime') {
      return showAverage(progress.map(({ firstTime }) => firstTime), overall!.firstTime, (share) => `${share}%`, 100)
    }
    if (measure === 'perNumber') {
      return showAverage(
        progress.map(({ msPerNumber }) => msPerNumber && msPerNumber / 1_000),
        overall!.ms / overall!.numbers / 1_000,
        (seconds) => `${decimal(t, seconds)} s`,
      )
    }
    return showGames()
  }

  const { bars, texts, headline, hasFewLabels, top } = show()
  const nameOf = (i: number) => shortDay(t, plays[i]!.day, true)
  const [value, about] = chosen === undefined ? headline : [texts[chosen]!, nameOf(chosen)]
  const current = chosen ?? plays.length - 1

  const counts = chosen === undefined ? totals : plays[chosen]!.counts
  /** A type nobody played needs no colour. The others stay in the legend, so it never moves. */
  const types = PLAY_TYPES.map((type, i) => ({ type, i })).filter(({ i }) => totals[i]! > 0)
  const spokenTypes =
    measure === 'games'
      ? types.flatMap(({ type, i }) => {
          const count = plays[current]!.counts[i]!
          return count > 0 ? [`${typeName(t, type)} ${count}`] : []
        })
      : []

  return (
    <section className="graph">
      <h2>{t.stats.perDay}</h2>
      <div className="graph-card">
        {measures.length > 1 && (
          <div className="graph-types" role="group" aria-label={t.stats.perDay}>
            {measures.map((other) => (
              <button key={other} type="button" aria-pressed={other === measure} onClick={() => setMeasure(other)}>
                {t.stats[other]}
              </button>
            ))}
          </div>
        )}
        {measure === 'bestScore' && (
          <div className="graph-types" role="group" aria-label={t.stats.bestScore}>
            {scores.map(({ type }) => (
              <button key={type} type="button" aria-pressed={type === scored!.type} onClick={() => setType(type)}>
                <span className={`graph-key ${type}`} />
                {typeName(t, type)}
              </button>
            ))}
          </div>
        )}
        <p className="graph-headline">
          <b>
            <SegmentText text={value} />
          </b>{' '}
          <span className="quiet">{about}</span>
        </p>
        {measure === 'games' && (
          <ul className="graph-legend">
            {types.map(({ type, i }) => (
              <li key={type}>
                <span className={`graph-key ${type}`} />
                {typeName(t, type)} <b>{counts[i]}</b>
              </li>
            ))}
          </ul>
        )}
        <DayGraph
          days={bars.map((bar, i) => ({ ...bar, day: plays[i]!.day }))}
          chosen={chosen}
          onChoose={setChosen}
          hasFewLabels={hasFewLabels}
          top={top}
          name={[t.stats.perDay, t.stats[measure], ...(measure === 'bestScore' ? [typeName(t, scored!.type)] : [])].join(', ')}
          spoken={[`${nameOf(current)}: ${texts[current]}`, ...spokenTypes].join(', ')}
        />
      </div>
      {measure !== 'games' && <p className="quiet stored-note">{t.stats.firstTriesOnly}</p>}
    </section>
  )
}
