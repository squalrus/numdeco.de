import type { Mark } from '../game/game'
import { useText } from '../text/text'
import { inRows } from './pattern'
import './RunPattern.css'

export const MARKS: readonly Mark[] = ['fast', 'slow', 'retried']

/** Shows how each number of a game went. Every mark has its own shape, so colour isn't needed. */
export function RunPattern({ marks, hasKey = true }: { marks: readonly Mark[]; hasKey?: boolean }) {
  const t = useText()
  if (marks.length === 0) return null
  return (
    <div className="run">
      <Squares marks={marks} />
      {/* Without a key, only screen readers get the counts. */}
      <ul className={hasKey ? 'run-legend' : 'visually-hidden'} aria-label={t.marksLabel}>
        {countsOf(marks).map(([mark, count]) => (
          <li key={mark}>
            <MarkIcon mark={mark} />
            {count} {t.marks[mark]}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** A longer game's squares would make its row too tall. */
const MOST_IN_ROW = 20

function fitsInRow(marks: readonly Mark[]): boolean {
  return marks.length <= MOST_IN_ROW
}

/** Explains the symbols once, for a list whose rows show them without names. */
export function PatternKey() {
  const t = useText()
  return (
    // Screen readers get the names in each row instead.
    <p className="run pattern-key" aria-hidden="true">
      {t.marksLabel}:
      {MARKS.map((mark) => (
        <span key={mark}>
          <MarkIcon mark={mark} />
          {t.marks[mark]}
        </span>
      ))}
    </p>
  )
}

/** The same in one line of a wide list: the squares or, for a longer game, how many of each. */
export function RunPatternRow({ marks }: { marks: readonly Mark[] }) {
  const t = useText()
  const hasSquares = fitsInRow(marks)
  return (
    <span className="run row-pattern">
      {hasSquares && <Squares marks={marks} />}
      {/* Screen readers always get the counts. */}
      <span className={hasSquares ? 'visually-hidden' : 'row-counts'}>
        {countsOf(marks).map(([mark, count]) => (
          <span key={mark}>
            <MarkIcon mark={mark} />
            {count} <span className="visually-hidden">{t.marks[mark]} </span>
          </span>
        ))}
      </span>
    </span>
  )
}

export function Squares({ marks }: { marks: readonly Mark[] }) {
  return (
    <span className="run-pattern" aria-hidden="true">
      {inRows(marks).map((groups, row) => (
        <span key={row}>
          {groups.map((group, i) => (
            <span key={i}>
              {group.map((mark, j) => (
                <MarkIcon key={j} mark={mark} />
              ))}
            </span>
          ))}
        </span>
      ))}
    </span>
  )
}

/** How many of each mark there are, leaving out those there are none of. */
export function countsOf(marks: readonly Mark[]): [Mark, number][] {
  return MARKS.map((mark): [Mark, number] => [mark, marks.filter((other) => other === mark).length]).filter(
    ([, count]) => count > 0,
  )
}

export function MarkIcon({ mark }: { mark: Mark }) {
  return (
    <svg className={mark} viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
      {mark === 'fast' ? (
        <rect width="20" height="20" fill="currentColor" stroke="none" />
      ) : (
        <rect x="1" y="1" width="18" height="18" strokeWidth="2" />
      )}
      {mark === 'slow' && <path d="M1 1h9v18H1z" fill="currentColor" stroke="none" />}
      {mark === 'retried' && <path d="M6 6l8 8M14 6l-8 8" strokeWidth="2" />}
    </svg>
  )
}
