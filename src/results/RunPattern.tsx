import type { Mark } from '../game/game'
import { useText } from '../text/text'
import { inRows } from './pattern'
import './RunPattern.css'

const MARKS: readonly Mark[] = ['fast', 'slow', 'retried']

/** Shows how each number of a game went. Every mark has its own shape, so colour isn't needed. */
export function RunPattern({ marks }: { marks: readonly Mark[] }) {
  const t = useText()
  if (marks.length === 0) return null
  return (
    <div className="run">
      <div className="run-pattern" aria-hidden="true">
        {inRows(marks).map((groups, row) => (
          <div key={row}>
            {groups.map((group, i) => (
              <span key={i}>
                {group.map((mark, j) => (
                  <MarkIcon key={j} mark={mark} />
                ))}
              </span>
            ))}
          </div>
        ))}
      </div>
      <ul className="run-legend" aria-label={t.marksLabel}>
        {MARKS.map((mark) => {
          const count = marks.filter((other) => other === mark).length
          return (
            count > 0 && (
              <li key={mark}>
                <MarkIcon mark={mark} />
                {count} {t.marks[mark]}
              </li>
            )
          )
        })}
      </ul>
    </div>
  )
}

function MarkIcon({ mark }: { mark: Mark }) {
  return (
    <svg className={mark} viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
      {mark === 'fast' ? (
        <rect width="20" height="20" fill="currentColor" stroke="none" />
      ) : (
        <rect x="1" y="1" width="18" height="18" strokeWidth="2" />
      )}
      {mark === 'slow' && <path d="M2 2h8v16H2z" fill="currentColor" stroke="none" />}
      {mark === 'retried' && <path d="M6 6l8 8M14 6l-8 8" strokeWidth="2" />}
    </svg>
  )
}
