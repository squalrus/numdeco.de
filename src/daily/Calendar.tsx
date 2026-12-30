import { useState } from 'react'
import { LeftIcon, RightIcon } from '../shell/icons'
import { MARKS } from '../results/RunPattern'
import { useText } from '../text/text'
import { dailyScore, dayOf, type Day } from './daily'
import { DayMarks, DayTile } from './DayTile'
import { useToday } from './useToday'
import { BackButton } from '../shell/BackButton'
import './Calendar.css'

/** The daily deck started in December 2026, so there is nothing to show before that. */
const FIRST_MONTH = '2026-12'

interface CalendarProps {
  onOpen: (day: Day) => void
  onBack: () => void
}

/** A month of daily decks. Any day up to today can be played. */
export function Calendar({ onOpen, onBack }: CalendarProps) {
  const t = useText()
  const today = useToday()
  const [month, setMonth] = useState(today.slice(0, 7))
  const first = new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, 1)
  const days = daysOf(first)
  // Weeks start on Monday, but getDay() counts from Sunday.
  const offset = (first.getDay() + 6) % 7
  const name = first.toLocaleDateString(t.locale, { month: 'long', year: 'numeric' })

  return (
    <div className="column calendar">
      <h1>{t.calendar.title}</h1>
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
      </div>
      <button type="button" className="button primary" autoFocus onClick={() => onOpen(today)}>
        {dailyScore(today) === undefined ? t.calendar.playToday : t.calendar.seeToday}
      </button>
      <BackButton onClick={onBack} />
    </div>
  )
}

interface CalendarDayProps {
  day: Day
  today: Day
  /** Set for the first day, to put it under its weekday. */
  column?: number
  onOpen: (day: Day) => void
}

function CalendarDay({ day, today, column, onOpen }: CalendarDayProps) {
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
