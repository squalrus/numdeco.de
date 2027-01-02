import { focusInPlace } from '../entry/focus'
import { DeckCard } from '../results/DeckCard'
import { recordedResult } from '../results/results'
import { rulesetFor } from '../settings/RulesetPicker'
import { useText } from '../text/text'
import { dailyDeck, daysBack, type Day } from './daily'
import { DayTile } from './DayTile'
import { useLikes } from './useLikes'
import { useMonthCounts } from './useMonthCounts'
import './DailyCards.css'

/** Two rows of two. */
const DAYS_SHOWN = 4

interface TodayCardProps {
  today: Day
  /** Before someone's first game. */
  isNew: boolean
  /** Makes Enter play today's deck. */
  preferred: boolean
  onOpenDay: (day: Day) => void
}

/** Today's deck on the home screen and on the Daily page: an invitation to play it, or how it went. */
export function TodayCard({ today, isNew, preferred, onOpenDay }: TodayCardProps) {
  const t = useText()
  const deck = dailyDeck(today, rulesetFor(t.locale))
  const recorded = recordedResult(deck, 'practice')
  const { likes, liked, played } = useLikes({ deck, modeId: 'practice' })
  return (
    <section aria-labelledby="daily-title">
      <DeckCard
        deck={deck}
        modeId="practice"
        result={recorded}
        likes={likes}
        liked={liked}
        played={played}
        isCompact
        note={!recorded && <p className="quiet">{t.start.dailyHelp}</p>}
        action={
          <button type="button" className="button primary" ref={preferred ? focusInPlace : undefined} onClick={() => onOpenDay(today)}>
            {recorded ? t.start.seeResult : isNew ? t.start.playDaily : t.daily.playToday}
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

/** The last few daily decks before today's, which has its own card, and the way to all of them. */
export function RecentDays({ today, onOpenDay, onPastDays }: RecentDaysProps) {
  const t = useText()
  const days = daysBack(today, DAYS_SHOWN + 1).slice(1)
  const countsOn = useMonthCounts(days)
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
      <ul className="played-list" aria-labelledby="recent-title">
        {days.map((day) => (
          <li key={day}>
            <DayTile day={day} today={today} everyone={countsOn(day)} onOpen={onOpenDay} />
          </li>
        ))}
      </ul>
    </section>
  )
}
