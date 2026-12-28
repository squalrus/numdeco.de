import { dailyScore, shortDay } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { FirstRun } from '../intro/FirstRun'
import { CheckIcon } from '../shell/icons'
import { SiteAddress } from '../shell/Logo'
import { MODE_IDS, MODES, type ModeId } from './modes'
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
  /** Opens the intro at a slide, counted from 0. */
  onIntro: (slide: number) => void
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
  const today = useToday()
  const score = dailyScore(today)
  const date = shortDay(today, true)

  return (
    <div className={firstVisit ? 'start first-visit two-columns' : 'start two-columns'}>
      <div className="start-name">
        <h1>Num Decode</h1>
        <p className="address">
          <SiteAddress />
        </p>
        <p className="tagline">Type German-style numbers as fast as you can</p>
      </div>
      {firstVisit ? (
        <FirstRun onNext={() => onIntro(1)} onSkip={onSkipIntro} />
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
              <span>Daily deck</span> <span className="date">{date}</span>
            </>
          ) : (
            <>
              <span>
                Daily deck <small>{date}</small>
              </span>{' '}
              <span className="date">
                <CheckIcon /> <span className="your-score">Your score:</span> <b>{score}</b>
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
            {MODES[id].name}
          </button>
        ))}
        <button
          type="button"
          className={firstVisit ? 'button text' : 'button play-deck'}
          onClick={onPlayDeck}
        >
          Play a deck
        </button>
        <div className="more">
          {!firstVisit && (
            <button type="button" className="button text" onClick={() => onIntro(0)}>
              How it works
            </button>
          )}
          <button type="button" className="button text" onClick={onCalendar}>
            Past days
          </button>
          <button type="button" className="button text" onClick={onHistory}>
            History
          </button>
        </div>
      </div>
    </div>
  )
}
