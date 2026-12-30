import { SegmentDisplay } from '../display/SegmentDisplay'
import { SegmentText } from '../display/SegmentText'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { useText } from '../text/text'
import type { PastGame } from './history'
import { missedNumbers, statsByLength } from './progress'

const MISSED_SHOWN = 5

/** Which numbers are hard: how each length goes, and the ones that needed another try. */
export function NumberStats({ games }: { games: readonly PastGame[] }) {
  const t = useText()
  const lengths = statsByLength(games)
  const missed = missedNumbers(games, MISSED_SHOWN)
  if (lengths.length === 0) return null
  return (
    <div className="number-stats">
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
      {missed.length > 0 && (
        <section>
          <h2>{t.stats.missed}</h2>
          <ul className="missed-list">
            {missed.map(({ value, rulesetId, times }) => {
              const ruleset = RULESETS[rulesetId]
              return (
                <li key={`${rulesetId}:${value}`}>
                  <span className="missed-digits">
                    <SegmentDisplay digits={String(value)} />
                  </span>{' '}
                  <small>{t.stats.missedTimes(times)}</small>{' '}
                  <span className="missed-words quiet" lang={ruleset.language}>
                    {numberToWords(value, ruleset)}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
