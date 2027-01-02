import type { CSSProperties, KeyboardEvent } from 'react'
import { shortDay, type Day } from '../daily/daily'
import { useText, type Text } from '../text/text'
import type { PlayType } from './plays'
import './DayGraph.css'

export interface GraphDay {
  day: Day
  /** The parts of the day's bar, from the bottom up. A line has one at most. */
  parts: readonly { type: PlayType | 'overall' | 'won'; value: number }[]
  /** Stands on top of the bar or dot. */
  label?: string
  /** How many were lost. Hangs below the line in the middle, in a graph with isDiverging. */
  lost?: number
}

interface DayGraphProps {
  /** Ends with today. */
  days: readonly GraphDay[]
  /** Which day is chosen, by its place in days. */
  chosen?: number
  onChoose: (chosen?: number) => void
  /** Shows the labels on phones too. Only for a few, or they would overlap. */
  hasFewLabels?: boolean
  /** The top of the graph, if it's always the same. Otherwise it follows the highest value. */
  top?: number
  /** Draws a dot for each day instead of a bar, joined by a line. A day without a value leaves a gap. */
  isLine?: boolean
  /** Puts the line for 0 in the middle, with bars above and below it on the same scale. */
  isDiverging?: boolean
  name: string
  /** What a screen reader says for the chosen day, or for today. */
  spoken: string
}

/** How many days apart the dates below the graph are. */
const DATE_EVERY = 7

/** Bars, or dots on a line, for a row of days. Pointing at a day chooses it, and so do the arrow keys. */
export function DayGraph({ days, chosen, onChoose, hasFewLabels, top: fixedTop, isLine, isDiverging, name, spoken }: DayGraphProps) {
  const t = useText()
  const last = days.length - 1
  const top = fixedTop ?? topOf(Math.max(...days.map(({ parts, lost = 0 }) => Math.max(lost, parts.reduce((sum, { value }) => sum + value, 0)))))

  function onKeyDown(event: KeyboardEvent) {
    const from = chosen ?? last
    const to = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }[event.key]
    if (event.key === 'Escape') onChoose(undefined)
    if (to === undefined) return
    event.preventDefault()
    onChoose(Math.min(Math.max(to, 0), last))
  }

  return (
    <div
      className={['graph-plot', hasFewLabels && 'few-labels', isDiverging && 'diverging'].filter(Boolean).join(' ')}
      style={{ paddingLeft: `${String(top).length * 0.5 + 0.5}rem`, '--bars': days.length } as CSSProperties}
      tabIndex={0}
      role="slider"
      aria-label={name}
      aria-orientation="horizontal"
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={chosen ?? last}
      aria-valuetext={spoken}
      onKeyDown={onKeyDown}
      onFocus={(event) => {
        // A tap or click has chosen a day already.
        if (event.currentTarget.matches(':focus-visible')) onChoose(chosen ?? last)
      }}
      onBlur={() => onChoose(undefined)}
      onPointerLeave={(event) => {
        // A finger always leaves, and the day it tapped should stay.
        if (event.pointerType === 'mouse') onChoose(undefined)
      }}
    >
      <span className="graph-line top">{top}</span>
      <span className="graph-line middle">{isDiverging ? 0 : top / 2}</span>
      {isDiverging && <span className="graph-line bottom">{top}</span>}
      <div className="graph-days">
        {isLine && (
          <svg className="graph-path" viewBox={`0 0 ${days.length} 100`} preserveAspectRatio="none" aria-hidden="true">
            {runsOf(days).map((run) => (
              <polyline key={run[0]!.i} points={run.map(({ i, value }) => `${i + 0.5},${100 - (value / top) * 100}`).join(' ')} />
            ))}
          </svg>
        )}
        {days.map(({ day, parts, label, lost = 0 }, i) => (
          <div
            key={day}
            className={i === chosen ? 'graph-day chosen' : 'graph-day'}
            onPointerEnter={() => onChoose(i)}
            onPointerDown={() => onChoose(i)}
          >
            {label && <span className="graph-label">{label}</span>}
            {[...parts].reverse().map(({ type, value }) =>
              isLine ? (
                <span key={type} className="graph-stem" style={{ height: `${(value / top) * 100}%` }}>
                  <span className={`graph-dot ${type}`} />
                </span>
              ) : (
                <span key={type} className={`graph-bar ${type}`} style={{ height: `calc(${(value / top) * 100}% - 2px)` }} />
              ),
            )}
            {isDiverging && (
              <span className="graph-below">
                {lost > 0 && (
                  <>
                    <span className="graph-bar lost" style={{ height: `${(lost / top) * 100}%` }} />
                    <span className="graph-label">{lost}</span>
                  </>
                )}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="graph-dates">
        {days.map(({ day }, i) => (
          <span key={day}>
            {i === last ? <span>{t.today}</span> : (last - i) % DATE_EVERY === 0 && <span>{shortDay(t, day)}</span>}
          </span>
        ))}
      </div>
    </div>
  )
}

/** The days with a value, split wherever a day has none. */
function runsOf(days: readonly GraphDay[]): { i: number; value: number }[][] {
  const runs: { i: number; value: number }[][] = [[]]
  days.forEach(({ parts: [part] }, i) => {
    if (part) runs.at(-1)!.push({ i, value: part.value })
    else runs.push([])
  })
  return runs.filter(({ length }) => length > 0)
}

/** The top of the graph: the next round number, so its middle line is a whole number too. */
export function topOf(most: number): number {
  for (let unit = 1; ; unit *= 10) {
    const top = [2, 4, 6, 10].find((step) => step * unit >= most)
    if (top) return top * unit
  }
}

export function typeName(t: Text, type: PlayType): string {
  if (type === 'daily') return t.dailyDeck
  return type === 'picked' ? t.handPicked : t.modes[type]
}
