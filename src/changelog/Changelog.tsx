import { formatDay } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { useText } from '../text/text'
import './Changelog.css'
import { CHANGELOG_ENTRIES } from './entries'

/** What's new, one line per release. The lines themselves are only in English. */
export function Changelog({ onBack }: { onBack: () => void }) {
  const t = useText()
  const today = useToday()
  return (
    <div className="column changelog">
      <h1 className="title">{t.shell.whatsNew}</h1>
      <ul>
        {CHANGELOG_ENTRIES.map(({ version, date, summary }) => (
          <li key={version}>
            <b lang="en">{summary}</b>
            <small>
              v{version} · <time dateTime={date}>{formatDay(t, date, today)}</time>
            </small>
          </li>
        ))}
      </ul>
      <button type="button" className="button text" onClick={onBack}>
        {t.backToStart}
      </button>
    </div>
  )
}
