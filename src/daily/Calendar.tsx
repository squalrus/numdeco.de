import { useState } from 'react'
import { LeftIcon, RightIcon } from '../shell/icons'
import type { Mark } from '../game/game'
import { recordedResult } from '../results/results'
import { countsOf, MARKS } from '../results/RunPattern'
import { useText } from '../text/text'
import { dailyDeck, dailyScore, dayOf, dayState, type Day } from './daily'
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
            <span className="completed" /> {t.calendar.completed}
          </li>
          <li>
            <span className="missed" /> {t.calendar.missed}
          </li>
          <li>
            <span className="today" /> {t.today}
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
  const style = { gridColumnStart: column }
  const date = Number(day.slice(8))
  if (day > today) {
    return (
      <span className="future" style={style}>
        {date}
        <span className="visually-hidden">{t.calendar.notOpen}</span>
      </span>
    )
  }
  const score = dailyScore(day)
  // Results are the same in every ruleset. Older ones may have only a score.
  const marks = recordedResult(dailyDeck(day, 'englishGermanRules'), 'practice')?.details?.marks ?? []
  const counts = countsOf(marks).map(([mark, count]) => `${count} ${t.marks[mark]}`)
  const state = [dayState(t, score, day === today), ...counts].join(', ')
  const kind = day === today ? 'today' : score === undefined ? 'missed' : 'completed'
  return (
    <button
      type="button"
      className={kind}
      style={style}
      aria-label={t.calendar.day(date, day === today, state)}
      onClick={() => onOpen(day)}
    >
      <b>{date}</b>
      {score ?? (day === today ? t.today : '–')}
      {marks.length > 0 && <DayMarks marks={marks} />}
    </button>
  )
}

/** A tiny square for each number of a day's deck. The deck's own page shows them with shapes too. */
function DayMarks({ marks }: { marks: readonly Mark[] }) {
  return (
    <span className="day-marks" aria-hidden="true">
      {marks.map((mark, i) => (
        <i key={i} className={mark} />
      ))}
    </span>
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
