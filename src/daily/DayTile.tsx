import type { Mark } from '../game/game'
import { recordedResult } from '../results/results'
import { FinishedIcon, LikeIcon } from '../shell/icons'
import type { DayCounts } from '../decks/publishing'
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
  /** How many players finished and liked it. Left out while that's unknown. */
  everyone?: DayCounts
  /** The column to start in, in a grid. */
  column?: number
  onOpen: (day: Day) => void
}

/** A day's deck as a button: its score, and a tiny square for how each number went. */
export function DayTile({ day, today, title, unplayedToday, label, everyone, column, onOpen }: DayTileProps) {
  const t = useText()
  const isToday = day === today
  const score = dailyScore(day)
  // Results are the same in every ruleset. Older ones may have only a score.
  const marks = recordedResult(dailyDeck(day, 'englishGermanRules'), 'practice')?.details?.marks ?? []
  const counts = countsOf(marks).map(([mark, count]) => `${count} ${t.marks[mark]}`)
  const totals = everyone ? [t.published.finished(everyone.completed), ...(everyone.likes > 0 ? [t.published.dayLikes(everyone.likes)] : [])] : []
  const kind = isToday ? 'today' : score === undefined ? 'missed' : 'completed'
  return (
    <button
      type="button"
      className={`day-tile ${kind}`}
      style={{ gridColumnStart: column }}
      aria-label={label([dayState(t, score, isToday), ...counts, ...totals].join(', '))}
      onClick={() => onOpen(day)}
    >
      <b>{title}</b>
      <span>{score ?? (isToday ? unplayedToday : '–')}</span>
      {marks.length > 0 && <DayMarks marks={marks} />}
      {everyone && (
        <span className="day-counts" aria-hidden="true">
          <span>
            <FinishedIcon size={10} /> {short(everyone.completed)}
          </span>
          {everyone.likes > 0 && (
            <span className="day-likes">
              <LikeIcon size={10} /> {short(everyone.likes)}
            </span>
          )}
        </span>
      )}
    </button>
  )
}

/** A tile has room for four characters, such as "9999" or "12k". */
const short = (count: number) => (count > 9_999 ? `${Math.floor(count / 1_000)}k` : String(count))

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
