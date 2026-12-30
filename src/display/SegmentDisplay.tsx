import { DIGIT_HEIGHT, DIGIT_WIDTH, segmentPaths } from './segments'
import './SegmentDisplay.css'

interface SegmentDisplayProps {
  /** Digits to show, with a colon in a time or score, or a decimal point or comma. When empty, one unlit digit keeps the place. */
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
        if (digit === ':') {
          return (
            <svg key={i} className="colon" viewBox={`0 0 18 ${DIGIT_HEIGHT}`} aria-hidden="true">
              <path d="M4 28h10v10h-10zM4 66h10v10h-10z" />
            </svg>
          )
        }
        if (digit === '.' || digit === ',') {
          return (
            <svg key={i} className="colon" viewBox={`0 0 18 ${DIGIT_HEIGHT}`} aria-hidden="true">
              <path d={digit === '.' ? 'M4 90h10v10h-10z' : 'M4 82h10v10l-6 8h-4z'} />
            </svg>
          )
        }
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
