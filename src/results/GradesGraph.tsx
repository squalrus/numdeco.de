import { SegmentText } from '../display/SegmentText'
import { useText } from '../text/text'
import { MAX_SAVED, type PastGame } from './history'
import { gradeStats } from './progress'

/** The height of the tallest column. */
const TALLEST_REM = 6

/** The share of games with each grade, from the best to the worst. */
export function GradesGraph({ games }: { games: readonly PastGame[] }) {
  const t = useText()
  const stats = gradeStats(games)
  if (!stats) return null
  const most = Math.max(...stats.grades.map(({ games }) => games))
  return (
    <section className="graph">
      <h2>{t.stats.grades}</h2>
      <div className="graph-card">
        <p className="graph-headline">
          <b>
            <SegmentText text={t.stats.graded(stats.games)} />
          </b>
        </p>
        <ul className="grade-list">
          {stats.grades.map(({ grade, games, share }) => (
            <li key={grade}>
              <b>{grade}</b>{' '}
              <span className={games > 0 ? 'grade-column' : 'grade-column none'}>
                {share}%
                {games > 0 && <span className="grade-bar" style={{ height: `${(games / most) * TALLEST_REM}rem` }} />}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className="quiet stored-note">{t.stats.gradesNote(MAX_SAVED)}</p>
    </section>
  )
}
