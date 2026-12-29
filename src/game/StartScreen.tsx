import { dailyScore, shortDay } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { CheckIcon } from '../shell/icons'
import { SiteAddress } from '../shell/Logo'
import { useText } from '../text/text'
import { MODE_IDS, type ModeId } from './modes'
import './Start.css'

interface StartScreenProps {
  /** Shrinks How it works from a button among the modes to a small link. */
  introSeen: boolean
  /** The mode that Enter starts. */
  preferred: ModeId
  onStart: (id: ModeId) => void
  onDaily: () => void
  onPlayDeck: () => void
  onCalendar: () => void
  onHistory: () => void
  /** Left out where there is no intro. */
  onIntro?: () => void
}

export function StartScreen({
  introSeen,
  preferred,
  onStart,
  onDaily,
  onPlayDeck,
  onCalendar,
  onHistory,
  onIntro,
}: StartScreenProps) {
  const t = useText()
  const today = useToday()
  const score = dailyScore(today)
  const date = shortDay(t, today, true)

  return (
    <div className="start two-columns">
      <div className="start-name">
        <h1>Num Decode</h1>
        <p className="address">
          <SiteAddress />
        </p>
        <p className="tagline">{t.start.tagline}</p>
      </div>
      <div className="emblem">
        <SegmentDisplay digits="23" />
        <p lang="de">dreiundzwanzig</p>
      </div>
      <div className="modes">
        <button type="button" className="button daily" onClick={onDaily}>
          {score === undefined ? (
            <>
              <span>{t.dailyDeck}</span> <span className="date">{date}</span>
            </>
          ) : (
            <>
              <span>
                {t.dailyDeck} <small>{date}</small>
              </span>{' '}
              <span className="date">
                <CheckIcon /> <span className="your-score">{t.start.yourScore}</span> <b>{score}</b>
              </span>
            </>
          )}
        </button>
        {MODE_IDS.map((id) => (
          <button
            key={id}
            type="button"
            className="button primary mode"
            autoFocus={id === preferred}
            onClick={() => onStart(id)}
          >
            {t.modes[id]}
          </button>
        ))}
        {!introSeen && onIntro && (
          <button type="button" className="button primary mode" onClick={onIntro}>
            {t.start.howItWorks}
          </button>
        )}
        <button type="button" className="button play-deck" onClick={onPlayDeck}>
          {t.start.playDeck}
        </button>
        <div className="more">
          {introSeen && onIntro && (
            <button type="button" className="button text" onClick={onIntro}>
              {t.start.howItWorks}
            </button>
          )}
          <button type="button" className="button text" onClick={onCalendar}>
            {t.start.pastDays}
          </button>
          <button type="button" className="button text" onClick={onHistory}>
            {t.start.history}
          </button>
        </div>
      </div>
    </div>
  )
}
