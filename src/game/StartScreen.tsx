import { dailyScore, shortDay } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { FirstRun } from '../intro/FirstRun'
import { CheckIcon } from '../shell/icons'
import { SiteAddress } from '../shell/Logo'
import { useText } from '../text/text'
import { MODE_IDS, type ModeId } from './modes'
import './Start.css'

interface StartScreenProps {
  /** Puts How it works in front of someone who hasn't seen it. */
  firstVisit: boolean
  /** The mode that Enter starts. */
  preferred: ModeId
  onStart: (id: ModeId) => void
  onDaily: () => void
  onPlayDeck: () => void
  onCalendar: () => void
  onHistory: () => void
  /** Opens the intro at a slide, counted from 0. Left out where there is no intro. */
  onIntro?: (slide: number) => void
  onSkipIntro: () => void
}

export function StartScreen({
  firstVisit,
  preferred,
  onStart,
  onDaily,
  onPlayDeck,
  onCalendar,
  onHistory,
  onIntro,
  onSkipIntro,
}: StartScreenProps) {
  const t = useText()
  const today = useToday()
  const score = dailyScore(today)
  const date = shortDay(t, today, true)

  return (
    <div className={firstVisit ? 'start first-visit two-columns' : 'start two-columns'}>
      <div className="start-name">
        <h1>Num Decode</h1>
        <p className="address">
          <SiteAddress />
        </p>
        <p className="tagline">{t.start.tagline}</p>
      </div>
      {firstVisit ? (
        <FirstRun onNext={() => onIntro?.(1)} onSkip={onSkipIntro} />
      ) : (
        <div className="emblem">
          <SegmentDisplay digits="23" />
          <p lang="de">dreiundzwanzig</p>
        </div>
      )}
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
            className={firstVisit ? 'button mode' : 'button primary mode'}
            autoFocus={!firstVisit && id === preferred}
            onClick={() => onStart(id)}
          >
            {t.modes[id]}
          </button>
        ))}
        <button
          type="button"
          className={firstVisit ? 'button text' : 'button play-deck'}
          onClick={onPlayDeck}
        >
          {t.start.playDeck}
        </button>
        <div className="more">
          {!firstVisit && onIntro && (
            <button type="button" className="button text" onClick={() => onIntro(0)}>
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
