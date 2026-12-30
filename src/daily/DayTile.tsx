import type { Mark } from '../game/game'
import { recordedResult } from '../results/results'
import { countsOf } from '../results/RunPattern'
import { useText } from '../text/text'
import { dailyDeck, dailyScore, dayState, type Day } from './daily'
import './DayTile.css'

interface DayTileProps {
  day: Day
  today: Day
  /** The large text, such as the date. */
  title: string | number
  /** Stands in for today's score until there is one. */
  unplayedToday: string
  /** What screen readers say, given how the day went. */
  label: (state: string) => string
  /** The column to start in, in a grid. */
  column?: number
  onOpen: (day: Day) => void
}

/** A day's deck as a button: its score, and a tiny square for how each number went. */
export function DayTile({ day, today, title, unplayedToday, label, column, onOpen }: DayTileProps) {
  const t = useText()
  const isToday = day === today
  const score = dailyScore(day)
  // Results are the same in every ruleset. Older ones may have only a score.
  const marks = recordedResult(dailyDeck(day, 'englishGermanRules'), 'practice')?.details?.marks ?? []
  const counts = countsOf(marks).map(([mark, count]) => `${count} ${t.marks[mark]}`)
  const kind = isToday ? 'today' : score === undefined ? 'missed' : 'completed'
  return (
    <button
      type="button"
      className={`day-tile ${kind}`}
      style={{ gridColumnStart: column }}
      aria-label={label([dayState(t, score, isToday), ...counts].join(', '))}
      onClick={() => onOpen(day)}
    >
      <b>{title}</b>
      <span>{score ?? (isToday ? unplayedToday : '–')}</span>
      {marks.length > 0 && <DayMarks marks={marks} />}
    </button>
  )
}

/** The deck's own page shows these with shapes too. */
export function DayMarks({ marks }: { marks: readonly Mark[] }) {
  return (
    <span className="day-marks" aria-hidden="true">
      {marks.map((mark, i) => (
        <i key={i} className={mark} />
      ))}
    </span>
  )
}
