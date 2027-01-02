import type { Day } from '../daily/daily'
import { SegmentText } from '../display/SegmentText'
import { useText } from '../text/text'
import { dailyDays } from './progress'

/** How many of the daily decks the player has a score for. */
export function DailyDays({ today }: { today: Day }) {
  const t = useText()
  const { longest, share } = dailyDays(today)
  if (longest === 0) return null
  return (
    <section>
      <h2>{t.stats.dailyDays}</h2>
      <dl className="stat-cards">
        <div>
          <dt>{t.stats.longestRun}</dt>
          <dd>
            <SegmentText text={t.stats.days(longest)} />
          </dd>
        </div>
        <div>
          <dt>{t.stats.daysPlayed}</dt>
          <dd>
            <SegmentText text={`${share}%`} />
          </dd>
        </div>
      </dl>
    </section>
  )
}
