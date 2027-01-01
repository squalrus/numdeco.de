import { useEffect, useState } from 'react'
import type { DayCounts } from '../decks/publishing'
import { FinishedIcon, LeftIcon, LikeIcon, RightIcon } from '../shell/icons'
import { MARKS } from '../results/RunPattern'
import { useText } from '../text/text'
import { dayOf, type Day } from './daily'
import { TodayCard } from './DailyCards'
import { monthCounts } from './dayLikes'
import { DayMarks, DayTile } from './DayTile'
import { useToday } from './useToday'
import './Calendar.css'

/** The daily deck started in December 2026, so there is nothing to show before that. */
const FIRST_MONTH = '2026-12'
const NONE: DayCounts = { completed: 0, likes: 0 }

interface CalendarProps {
  onOpen: (day: Day) => void
}

/** Today's deck, and a month of daily decks. Any day up to today can be played. */
export function Calendar({ onOpen }: CalendarProps) {
  const t = useText()
  const today = useToday()
  const [month, setMonth] = useState(today.slice(0, 7))
  const counts = useMonthCounts(month)
  const first = new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, 1)
  const days = daysOf(first)
  // Weeks start on Monday, but getDay() counts from Sunday.
  const offset = (first.getDay() + 6) % 7
  const name = first.toLocaleDateString(t.locale, { month: 'long', year: 'numeric' })

  return (
    <div className="column calendar">
      <h1>{t.calendar.title}</h1>
      {/* The likes and the score are of one day. */}
      <TodayCard key={today} today={today} isNew={false} preferred onOpenDay={onOpen} />
      <div className="calendar-month">
        <button
          type="button"
          className="button"
          aria-label={t.calendar.previous}
          disabled={month <= FIRST_MONTH}
          onClick={() => setMonth(shift(first, -1))}
        >
          <LeftIcon />
        </button>
        <h2 aria-live="polite">{name}</h2>
        <button
          type="button"
          className="button"
          aria-label={t.calendar.next}
          disabled={month >= today.slice(0, 7)}
          onClick={() => setMonth(shift(first, 1))}
        >
          <RightIcon />
        </button>
      </div>
      <div className="calendar-days">
        {t.calendar.weekdays.map((weekday) => (
          <span key={weekday} className="weekday" aria-hidden="true">
            {weekday}
          </span>
        ))}
        {days.map((day, i) => (
          <CalendarDay
            key={day}
            day={day}
            today={today}
            column={i === 0 ? offset + 1 : undefined}
            everyone={counts && (counts.get(day) ?? NONE)}
            onOpen={onOpen}
          />
        ))}
      </div>
      <div className="calendar-legend" aria-hidden="true">
        <ul>
          <li>
            <span className="day-swatch completed" /> {t.calendar.completed}
          </li>
          <li>
            <span className="day-swatch missed" /> {t.calendar.missed}
          </li>
          <li>
            <span className="day-swatch today" /> {t.today}
          </li>
          <li>
            {days.length} {t.calendar.future}
          </li>
        </ul>
        <ul>
          {MARKS.map((mark) => (
            <li key={mark}>
              <DayMarks marks={[mark]} /> {t.marks[mark]}
            </li>
          ))}
        </ul>
        {counts && (
          <ul className="everyone">
            <li>
              <FinishedIcon size={14} /> {t.calendar.finishedBy}
            </li>
            <li className="liked">
              <LikeIcon size={14} /> {t.calendar.likedBy}
            </li>
          </ul>
        )}
      </div>
    </div>
  )
}

/** Everyone's counts for a month. Undefined until the server has answered, or if it can't be reached. */
function useMonthCounts(month: string): Map<Day, DayCounts> | undefined {
  const [found, setFound] = useState<{ month: string; counts?: Map<Day, DayCounts> }>()
  useEffect(() => {
    let isCurrent = true
    void monthCounts(month).then((counts) => {
      if (isCurrent) setFound({ month, counts })
    })
    return () => {
      isCurrent = false
    }
  }, [month])
  return found?.month === month ? found.counts : undefined
}

interface CalendarDayProps {
  day: Day
  today: Day
  /** Set for the first day, to put it under its weekday. */
  column?: number
  everyone?: DayCounts
  onOpen: (day: Day) => void
}

function CalendarDay({ day, today, column, everyone, onOpen }: CalendarDayProps) {
  const t = useText()
  const date = Number(day.slice(8))
  if (day > today) {
    return (
      <span className="day-tile future" style={{ gridColumnStart: column }}>
        {date}
        <span className="visually-hidden">{t.calendar.notOpen}</span>
      </span>
    )
  }
  return (
    <DayTile
      day={day}
      today={today}
      title={date}
      unplayedToday={t.today}
      label={(state) => t.calendar.day(date, day === today, state)}
      column={column}
      everyone={everyone}
      onOpen={onOpen}
    />
  )
}

function daysOf(first: Date): Day[] {
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  return Array.from({ length: count }, (_, i) =>
    dayOf(new Date(first.getFullYear(), first.getMonth(), i + 1)),
  )
}

/** The month some months away, such as "2027-01". */
function shift(first: Date, months: number): string {
  return dayOf(new Date(first.getFullYear(), first.getMonth() + months, 1)).slice(0, 7)
}
