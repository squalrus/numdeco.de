import { useState } from 'react'
import { LeftIcon, RightIcon } from '../shell/icons'
import { dailyScore, dayOf, type Day } from './daily'
import { useToday } from './useToday'
import './Calendar.css'

/** The daily deck started in December 2026, so there is nothing to show before that. */
const FIRST_MONTH = '2026-12'
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

interface CalendarProps {
  onOpen: (day: Day) => void
  onBack: () => void
}

/** A month of daily decks. Any day up to today can be played. */
export function Calendar({ onOpen, onBack }: CalendarProps) {
  const today = useToday()
  const [month, setMonth] = useState(today.slice(0, 7))
  const first = new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, 1)
  const days = daysOf(first)
  // Weeks start on Monday, but getDay() counts from Sunday.
  const offset = (first.getDay() + 6) % 7
  const name = first.toLocaleDateString('en', { month: 'long', year: 'numeric' })

  return (
    <div className="column calendar">
      <h1>Daily decks</h1>
      <div className="calendar-month">
        <button
          type="button"
          className="button"
          aria-label="Previous month"
          disabled={month <= FIRST_MONTH}
          onClick={() => setMonth(shift(first, -1))}
        >
          <LeftIcon />
        </button>
        <h2 aria-live="polite">{name}</h2>
        <button
          type="button"
          className="button"
          aria-label="Next month"
          disabled={month >= today.slice(0, 7)}
          onClick={() => setMonth(shift(first, 1))}
        >
          <RightIcon />
        </button>
      </div>
      <div className="calendar-days">
        {WEEKDAYS.map((weekday) => (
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
      <ul className="calendar-legend" aria-hidden="true">
        <li>
          <span className="completed" /> Completed
        </li>
        <li>
          <span className="missed" /> Missed
        </li>
        <li>
          <span className="today" /> Today
        </li>
        <li>{days.length} Future</li>
      </ul>
      <button type="button" className="button primary" autoFocus onClick={() => onOpen(today)}>
        {dailyScore(today) === undefined ? 'Play today' : 'See today’s score'}
      </button>
      <button type="button" className="button text" onClick={onBack}>
        Back
      </button>
      <p className="later">
        Daily leaderboard <small>Coming soon</small>
      </p>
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
  const style = { gridColumnStart: column }
  const date = Number(day.slice(8))
  if (day > today) {
    return (
      <span className="future" style={style}>
        {date}
        <span className="visually-hidden">, not open yet</span>
      </span>
    )
  }
  const score = dailyScore(day)
  const state = score !== undefined ? `score ${score}` : day === today ? 'not played yet' : 'missed'
  const kind = day === today ? 'today' : score === undefined ? 'missed' : 'completed'
  return (
    <button
      type="button"
      className={kind}
      style={style}
      aria-label={`${date}, ${day === today ? 'today, ' : ''}${state}`}
      onClick={() => onOpen(day)}
    >
      <b>{date}</b>
      {score ?? (day === today ? 'Today' : '–')}
    </button>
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
