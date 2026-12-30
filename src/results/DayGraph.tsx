import type { CSSProperties, KeyboardEvent } from 'react'
import { shortDay, type Day } from '../daily/daily'
import { useText, type Text } from '../text/text'
import type { PlayType } from './plays'
import './DayGraph.css'

export interface GraphDay {
  day: Day
  /** The parts of the day's bar, from the bottom up. */
  parts: readonly { type: PlayType | 'weekly'; value: number }[]
  /** Stands on top of the bar. */
  label?: string
}

interface DayGraphProps {
  /** Ends with today, or this week if each stands for a week. */
  days: readonly GraphDay[]
  /** Which day is chosen, by its place in days. */
  chosen?: number
  onChoose: (chosen?: number) => void
  /** Shows the labels on phones too. Only for a few, or they would overlap. */
  hasFewLabels?: boolean
  /** The highest value there can be, if there is one. */
  most?: number
  /** How many bars apart the dates below the graph are. */
  dateEvery?: number
  /** Stands below the last bar. */
  lastDate?: string
  name: string
  /** What a screen reader says for the chosen day, or for today. */
  spoken: string
}

/** Bars for a row of days. Pointing at a day chooses it, and so do the arrow keys. */
export function DayGraph({ days, chosen, onChoose, hasFewLabels, most, dateEvery = 7, lastDate, name, spoken }: DayGraphProps) {
  const t = useText()
  const last = days.length - 1
  const top = topOf(most ?? Math.max(...days.map(({ parts }) => parts.reduce((sum, { value }) => sum + value, 0))))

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
      className={hasFewLabels ? 'graph-plot few-labels' : 'graph-plot'}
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
      <span className="graph-line middle">{top / 2}</span>
      <div className="graph-days">
        {days.map(({ day, parts, label }, i) => (
          <div
            key={day}
            className={i === chosen ? 'graph-day chosen' : 'graph-day'}
            onPointerEnter={() => onChoose(i)}
            onPointerDown={() => onChoose(i)}
          >
            {label && <span className="graph-label">{label}</span>}
            {[...parts].reverse().map(({ type, value }) => (
              <span key={type} className={`graph-bar ${type}`} style={{ height: `calc(${(value / top) * 100}% - 2px)` }} />
            ))}
          </div>
        ))}
      </div>
      <div className="graph-dates">
        {days.map(({ day }, i) => (
          <span key={day}>
            {i === last ? <span>{lastDate ?? t.today}</span> : (last - i) % dateEvery === 0 && <span>{shortDay(t, day)}</span>}
          </span>
        ))}
      </div>
    </div>
  )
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
