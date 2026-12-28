import { DIGIT_HEIGHT, DIGIT_WIDTH, segmentPaths } from './segments'
import './SegmentDisplay.css'

interface SegmentDisplayProps {
  /** Digits to show. When empty, one unlit digit keeps the place. */
  digits: string
  /** What screen readers say instead of the digits. */
  spoken?: string
}

/** Shows digits like an alarm clock. The parent's font size sets their height. */
export function SegmentDisplay({ digits, spoken = digits }: SegmentDisplayProps) {
  return (
    <span className="segments">
      <span className="visually-hidden">{spoken}</span>
      {[...(digits || ' ')].map((digit, i) => {
        const { lit, unlit } = segmentPaths(digit)
        return (
          <svg key={i} viewBox={`0 0 ${DIGIT_WIDTH} ${DIGIT_HEIGHT}`} aria-hidden="true">
            <path className="unlit" d={unlit} />
            <path d={lit} />
          </svg>
        )
      })}
    </span>
  )
}
