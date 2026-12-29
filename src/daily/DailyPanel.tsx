import { SegmentDisplay } from '../display/SegmentDisplay'
import { CheckIcon } from '../shell/icons'
import { useText } from '../text/text'
import { dailyScore, dayState, formatDay, lastDays, shortMonth, shortWeekday, type Day } from './daily'
import './DailyPanel.css'

const DAYS_SHOWN = 5

interface DailyPanelProps {
  today: Day
  /** Makes Enter play today's deck. */
  preferred: boolean
  onOpenDay: (day: Day) => void
  onPastDays: () => void
}

/** Today's deck on the start screen, with the scores of the last few days. */
export function DailyPanel({ today, preferred, onOpenDay, onPastDays }: DailyPanelProps) {
  const t = useText()
  const score = dailyScore(today)
  return (
    <section className="daily-panel" aria-labelledby="daily-title">
      <div className="daily-heading">
        <div className="daily-date" aria-hidden="true">
          <SegmentDisplay digits={String(dateOf(today))} />
          {shortWeekday(t, today)} · {shortMonth(t, today)}
        </div>
        <div>
          <h2 id="daily-title">{t.dailyDeck}</h2>
          {score === undefined ? (
            <p className="quiet">{t.start.notPlayed}</p>
          ) : (
            <p>
              <CheckIcon />
              <span>
                {t.start.yourScore} <b>{score}</b>
              </span>
            </p>
          )}
        </div>
      </div>
      <button
        type="button"
        className={score === undefined ? 'button primary' : 'button see-result'}
        autoFocus={preferred}
        onClick={() => onOpenDay(today)}
      >
        {score === undefined ? t.calendar.playToday : t.start.seeResult}
      </button>
      <div className="recent-days" role="group" aria-label={t.start.recentDays}>
        {lastDays(today, DAYS_SHOWN).map((day) => (
          <RecentDay key={day} day={day} today={today} onOpen={onOpenDay} />
        ))}
      </div>
      <button type="button" className="button text past-days" onClick={onPastDays}>
        <span>
          {t.start.allPastDays} <span aria-hidden="true">→</span>
        </span>
      </button>
    </section>
  )
}

function RecentDay({ day, today, onOpen }: { day: Day; today: Day; onOpen: (day: Day) => void }) {
  const t = useText()
  const isToday = day === today
  const score = dailyScore(day)
  return (
    <button
      type="button"
      className={`button ${isToday ? 'today' : score === undefined ? 'missed' : ''}`}
      aria-label={`${formatDay(t, day, today)}, ${dayState(t, score, isToday)}`}
      onClick={() => onOpen(day)}
    >
      <small>{isToday ? t.today : `${shortWeekday(t, day)} ${dateOf(day)}`}</small>
      {score ?? (isToday ? '•' : '–')}
    </button>
  )
}

const dateOf = (day: Day) => Number(day.slice(8))
