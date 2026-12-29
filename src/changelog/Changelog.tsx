import { formatDay } from '../daily/daily'
import { useToday } from '../daily/useToday'
import './Changelog.css'
import { CHANGELOG_ENTRIES } from './entries'

/** What's new, one line per release. */
export function Changelog({ onBack }: { onBack: () => void }) {
  const today = useToday()
  return (
    <div className="column changelog">
      <h1 className="title">What’s new</h1>
      <ul>
        {CHANGELOG_ENTRIES.map(({ version, date, summary }) => (
          <li key={version}>
            <b>{summary}</b>
            <small>
              v{version} · <time dateTime={date}>{formatDay(date, today)}</time>
            </small>
          </li>
        ))}
      </ul>
      <button type="button" className="button text" onClick={onBack}>
        Back to start
      </button>
    </div>
  )
}
