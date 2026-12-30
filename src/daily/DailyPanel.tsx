import { recordedResult } from '../results/results'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { gradeFor, savedPercent } from '../game/grade'
import { rulesetFor } from '../settings/RulesetPicker'
import { LikeIcon } from '../shell/icons'
import { useText } from '../text/text'
import { dailyDeck, dailyScore, dayState, formatDay, lastDays, shortMonth, shortWeekday, type Day } from './daily'
import { useDayLikes } from './dayLikes'
import './DailyPanel.css'

const DAYS_SHOWN = 5

interface DailyPanelProps {
  today: Day
  /** Before someone's first game, there are no other days to show. */
  isNew: boolean
  /** Makes Enter play today's deck. */
  preferred: boolean
  onOpenDay: (day: Day) => void
  onPastDays: () => void
}

/** Today's deck on the start screen: an invitation to play it, or how it went. */
export function DailyPanel({ today, isNew, preferred, onOpenDay, onPastDays }: DailyPanelProps) {
  const t = useText()
  const { liked, likes = 0, toggle } = useDayLikes(today)
  const score = dailyScore(today)
  const date = (
    <div className="daily-date" aria-hidden="true">
      <SegmentDisplay digits={String(dateOf(today))} />
      {shortWeekday(t, today)} · {shortMonth(t, today)}
    </div>
  )
  return (
    <section className={isNew ? 'daily-panel is-new' : 'daily-panel'} aria-labelledby="daily-title">
      {score === undefined ? (
        <>
          <div className="daily-heading">
            {date}
            <div>
              <h2 id="daily-title">{t.dailyDeck}</h2>
              <p>{t.start.dailyHelp}</p>
              {likes > 0 && (
                <p className="daily-likes">
                  <LikeIcon size={14} />
                  {t.published.dayLikes(likes)}
                </p>
              )}
            </div>
          </div>
          <button type="button" className="button primary" autoFocus={preferred} onClick={() => onOpenDay(today)}>
            {isNew ? t.start.playDaily : t.calendar.playToday}
          </button>
        </>
      ) : (
        <>
          <h2 id="daily-title">{t.dailyDeck}</h2>
          <div className="daily-heading">
            {date}
            <div className="daily-score">
              <SegmentDisplay digits={String(score)} spoken={`${t.start.yourScore} ${score}`} />
              <span aria-hidden="true">{t.start.yourScore}</span>
            </div>
            <DailyGrade day={today} />
          </div>
          <div className="daily-actions">
            <button type="button" className="button see-result" autoFocus={preferred} onClick={() => onOpenDay(today)}>
              {t.start.seeResult}
            </button>
            <button
              type="button"
              className={liked ? 'button added' : 'button'}
              aria-pressed={liked}
              aria-label={likes > 0 ? `${t.published.like}, ${t.published.dayLikes(likes)}` : t.published.like}
              title={t.published.like}
              onClick={toggle}
            >
              <LikeIcon size={18} />
              {likes > 0 && likes.toLocaleString(t.locale)}
            </button>
          </div>
        </>
      )}
      {!isNew && (
        <>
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
        </>
      )}
    </section>
  )
}

/** Shows nothing for a game that was quit, or whose details are gone. */
function DailyGrade({ day }: { day: Day }) {
  const t = useText()
  const deck = dailyDeck(day, rulesetFor(t.locale))
  const result = recordedResult(deck, 'practice')
  const grade =
    result?.details && gradeFor(savedPercent({ deck, modeId: 'practice', score: result.score, ...result.details }))
  if (!grade) return null
  return (
    <p className="daily-grade">
      <b>{grade}</b> <span>{t.result.grade}</span>
    </p>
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
