import { SegmentDisplay } from './SegmentDisplay'

/** Shows a short text, such as "3.4 s" or "2 h 14 min", with its numbers like on an alarm clock. */
export function SegmentText({ text }: { text: string }) {
  // Because of the group in the pattern, every second part is a number.
  const parts = text.split(/(\d+(?:[.,]\d+)*)/)
  return (
    <span>
      <span className="visually-hidden">{text}</span>
      <span className="segment-text" aria-hidden="true">
        {parts.map((part, i) => {
          if (i % 2 === 1) return <SegmentDisplay key={i} digits={part} spoken="" />
          return part.trim() && <span key={i}>{part.trim()}</span>
        })}
      </span>
    </span>
  )
}
