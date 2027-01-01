import type { Mark } from '../game/game'
import { recordedResult } from '../results/results'
import { FinishedIcon, LikeIcon } from '../shell/icons'
import type { DayCounts } from './dayCounts'
import { hasLikedDay } from './dayLikes'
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
  /** How many players played and liked it. Left out while that's unknown. */
  everyone?: DayCounts
  /** The column to start in, in a grid. */
  column?: number
  onOpen: (day: Day) => void
}

/** A day's deck as a button, with how it went in this browser. */
export function DayTile({ day, today, onOpen, ...rest }: DayTileProps) {
  return (
    <DayTileButton
      {...rest}
      isToday={day === today}
      score={dailyScore(day)}
      // Results are the same in every ruleset. Older ones may have only a score.
      marks={recordedResult(dailyDeck(day, 'englishGermanRules'), 'practice')?.details?.marks ?? []}
      liked={hasLikedDay(day)}
      onClick={() => onOpen(day)}
    />
  )
}

interface DayTileButtonProps extends Omit<DayTileProps, 'day' | 'today' | 'onOpen'> {
  isToday: boolean
  /** Left out for a day the player hasn't played. */
  score?: number
  marks: readonly Mark[]
  liked: boolean
  onClick: () => void
}

/** What a day's tile looks like: its score, and a tiny square for how each number went. */
export function DayTileButton({ isToday, score, marks, liked, title, unplayedToday, label, everyone, column, onClick }: DayTileButtonProps) {
  const t = useText()
  const hasPlayed = score !== undefined
  const counts = countsOf(marks).map(([mark, count]) => `${count} ${t.marks[mark]}`)
  const totals = everyone ? [t.likes.played(everyone.completed, hasPlayed), t.likes.count(everyone.likes, liked)] : []
  const kind = isToday ? 'today' : hasPlayed ? 'completed' : 'missed'
  return (
    <button
      type="button"
      className={`day-tile ${kind}`}
      style={{ gridColumnStart: column }}
      aria-label={label([dayState(t, score, isToday), ...counts, ...totals].join(', '))}
      onClick={onClick}
    >
      <b>{title}</b>
      <span>{score ?? (isToday ? unplayedToday : '–')}</span>
      {marks.length > 0 && <DayMarks marks={marks} />}
      {everyone && (
        <span className="day-counts" aria-hidden="true">
          <span className={hasPlayed ? 'own' : undefined}>
            <FinishedIcon size={12} on={hasPlayed} /> {short(everyone.completed)}
          </span>
          <span className={liked ? 'own' : undefined}>
            <LikeIcon size={12} on={liked} /> {short(everyone.likes)}
          </span>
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
