import { useLikes } from '../decks/useLikes'
import { focusInPlace } from '../entry/focus'
import { DeckCard } from '../results/DeckCard'
import { recordedResult } from '../results/results'
import { rulesetFor } from '../settings/RulesetPicker'
import { useText } from '../text/text'
import { dailyDeck, dailyScore, dayState, formatDay, lastDays, shortWeekday, type Day } from './daily'
import './DailyCards.css'

const DAYS_SHOWN = 5

interface TodayCardProps {
  today: Day
  /** Before someone's first game. */
  isNew: boolean
  /** Makes Enter play today's deck. */
  preferred: boolean
  onOpenDay: (day: Day) => void
}

/** Today's deck on the home screen: an invitation to play it, or how it went. */
export function TodayCard({ today, isNew, preferred, onOpenDay }: TodayCardProps) {
  const t = useText()
  const deck = dailyDeck(today, rulesetFor(t.locale))
  const recorded = recordedResult(deck, 'practice')
  const { likes } = useLikes({ deck, modeId: 'practice' })
  return (
    <section aria-labelledby="daily-title">
      <DeckCard
        deck={deck}
        modeId="practice"
        result={recorded}
        likes={likes}
        isCompact
        note={!recorded && <p className="quiet">{t.start.dailyHelp}</p>}
        action={
          <button type="button" className="button primary" ref={preferred ? focusInPlace : undefined} onClick={() => onOpenDay(today)}>
            {recorded ? t.start.seeResult : isNew ? t.start.playDaily : t.calendar.playToday}
          </button>
        }
      >
        <h2 id="daily-title">{t.dailyDeck}</h2>
      </DeckCard>
    </section>
  )
}

interface RecentDaysProps {
  today: Day
  onOpenDay: (day: Day) => void
  onPastDays: () => void
}

/** The scores of the last few daily decks, and the way to all of them. */
export function RecentDays({ today, onOpenDay, onPastDays }: RecentDaysProps) {
  const t = useText()
  return (
    <section className="past-days-card" aria-labelledby="recent-title">
      <div className="past-days-heading">
        <h2 id="recent-title">{t.start.recentDays}</h2>
        <button type="button" className="button text" onClick={onPastDays}>
          <span>
            {t.start.allPastDays} <span aria-hidden="true">→</span>
          </span>
        </button>
      </div>
      <div className="recent-days" role="group" aria-labelledby="recent-title">
        {lastDays(today, DAYS_SHOWN).map((day) => (
          <RecentDay key={day} day={day} today={today} onOpen={onOpenDay} />
        ))}
      </div>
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
