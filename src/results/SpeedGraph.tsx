import { SegmentText } from '../display/SegmentText'
import { useText } from '../text/text'
import type { PastGame } from './history'
import { markShares } from './progress'
import { MarkIcon } from './RunPattern'

/** The share of numbers that were fast, slow and retried, as one bar in the colours of the pattern. */
export function SpeedGraph({ games }: { games: readonly PastGame[] }) {
  const t = useText()
  const { numbers, shares } = markShares(games)
  if (numbers === 0) return null
  return (
    <section className="graph">
      <h2>{t.stats.speed}</h2>
      <div className="graph-card">
        <p className="graph-headline">
          <b>
            <SegmentText text={t.numbers(numbers)} />
          </b>
        </p>
        <div className="speed-bar" aria-hidden="true">
          {shares.map(({ mark, count }) => count > 0 && <span key={mark} className={mark} style={{ flexGrow: count }} />)}
        </div>
        <ul className="speed-list">
          {shares.map(({ mark, percent }) => (
            <li key={mark}>
              <MarkIcon mark={mark} />
              {t.calendar[mark][0]} <b>{percent}%</b>
            </li>
          ))}
        </ul>
      </div>
      <p className="quiet stored-note">{t.stats.speedNote}</p>
    </section>
  )
}
