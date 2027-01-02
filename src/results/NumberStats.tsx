import { SegmentText } from '../display/SegmentText'
import { useText } from '../text/text'
import type { PastGame } from './history'
import { statsByLength } from './progress'

/** Which numbers are hard: how often each length is right first time. */
export function NumberStats({ games }: { games: readonly PastGame[] }) {
  const t = useText()
  const lengths = statsByLength(games)
  if (lengths.length === 0) return null
  return (
    <section>
      <h2>{t.stats.byLength}</h2>
      <ul className="length-list">
        {lengths.map(({ digits, numbers, firstTime }) => (
          <li key={digits}>
            <span>
              <b>{t.stats.digits(digits)}</b> <small>{t.numbers(numbers)}</small>
            </span>{' '}
            <span className="length-bar" aria-hidden="true">
              <span style={{ width: `${firstTime}%` }} />
            </span>
            <span className="length-share">
              <SegmentText text={`${firstTime}%`} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
