import type { Day } from '../daily/daily'
import { SegmentText } from '../display/SegmentText'
import { useText } from '../text/text'
import { dailyRuns } from './progress'

/** How many daily decks in a row the player has a score for. */
export function DailyRuns({ today }: { today: Day }) {
  const t = useText()
  const { current, longest } = dailyRuns(today)
  if (longest === 0) return null
  return (
    <section>
      <h2>{t.stats.dailyRuns}</h2>
      <dl className="stat-cards">
        <div>
          <dt>{t.stats.currentRun}</dt>
          <dd>
            <SegmentText text={t.stats.days(current)} />
          </dd>
        </div>
        <div>
          <dt>{t.stats.longestRun}</dt>
          <dd>
            <SegmentText text={t.stats.days(longest)} />
          </dd>
        </div>
      </dl>
    </section>
  )
}
