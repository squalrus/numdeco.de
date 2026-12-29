import { useRef, useState } from 'react'
import { dailyScore, shortDay, type Day } from '../daily/daily'
import { DailyPanel } from '../daily/DailyPanel'
import { useToday } from '../daily/useToday'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { IntroCard } from '../intro/IntroCard'
import { CheckIcon, DeckIcon, EndlessIcon, FriendsIcon, HelpIcon, HistoryIcon } from '../shell/icons'
import { SiteAddress } from '../shell/Logo'
import { useText } from '../text/text'
import { MODE_IDS, MODES, type ModeId } from './modes'
import './Start.css'

interface StartScreenProps {
  /** How it works is open until someone has seen it. */
  introSeen: boolean
  /** The mode that Enter starts. Left out before the first game, when it plays today's deck. */
  preferred?: ModeId
  onStart: (id: ModeId) => void
  onOpenDay: (day: Day) => void
  onOpen: (page: 'myDecks' | 'pastDays' | 'history' | 'lobby') => void
  onIntroSeen: () => void
  /** Leads from the intro's slides to its numbers to try. Left out where there is no intro. */
  onTryOut?: () => void
}

export function StartScreen({
  introSeen,
  preferred,
  onStart,
  onOpenDay,
  onOpen,
  onIntroSeen,
  onTryOut,
}: StartScreenProps) {
  const t = useText()
  const today = useToday()
  const score = dailyScore(today)
  /** The intro's slide, while it's open. */
  const [slide, setSlide] = useState(introSeen || !onTryOut ? undefined : 0)
  const isTeaching = slide !== undefined
  const howItWorks = useRef<HTMLButtonElement>(null)
  const focused = preferred ?? (score === undefined ? 'daily' : 'practice')

  function closeIntro() {
    // Its buttons are about to disappear, and the focus with them.
    howItWorks.current?.focus()
    setSlide(undefined)
    onIntroSeen()
  }

  return (
    <div className={isTeaching ? 'start teaching' : 'start'}>
      <div className="start-name">
        <h1>Num Decode</h1>
        <p className="address">
          <SiteAddress />
        </p>
        <p className="tagline">{t.start.tagline}</p>
      </div>
      {isTeaching && onTryOut ? (
        <IntroCard slide={slide} onSlide={setSlide} onTryOut={onTryOut} onSkip={closeIntro} />
      ) : (
        <div className="emblem">
          <SegmentDisplay digits="23" />
          <p lang="de">dreiundzwanzig</p>
        </div>
      )}
      <div className="choices">
        {isTeaching ? (
          <button type="button" className="button daily-row" onClick={() => onOpenDay(today)}>
            <span>{t.dailyDeck}</span>{' '}
            {score === undefined ? (
              <span className="date">{shortDay(t, today, true)}</span>
            ) : (
              <span className="date">
                <CheckIcon /> {t.start.yourScore} <b>{score}</b>
              </span>
            )}
          </button>
        ) : (
          <DailyPanel
            today={today}
            preferred={focused === 'daily'}
            onOpenDay={onOpenDay}
            onPastDays={() => onOpen('pastDays')}
          />
        )}
        <div className="modes" role="group" aria-label={t.start.modes}>
          {MODE_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className="button"
              aria-labelledby={`mode-${id}`}
              aria-describedby={isTeaching ? undefined : `length-${id}`}
              autoFocus={!isTeaching && id === focused}
              onClick={() => onStart(id)}
            >
              {!isTeaching && (
                <span className="mode-sign" aria-hidden="true">
                  <ModeSign id={id} />
                </span>
              )}
              <span id={`mode-${id}`}>{t.modes[id]}</span>
              {!isTeaching && <small id={`length-${id}`}>{lengthOf(id)}</small>}
            </button>
          ))}
        </div>
        <button type="button" className="button friends-row" onClick={() => onOpen('lobby')}>
          <FriendsIcon />
          {t.lobby.title}
        </button>
        <nav className="more" aria-label={t.start.more}>
          <button type="button" className="button" onClick={() => onOpen('myDecks')}>
            <DeckIcon />
            {t.myDecks.title}
          </button>
          {onTryOut && (
            <button
              type="button"
              className="button"
              ref={howItWorks}
              aria-expanded={isTeaching}
              onClick={() => (isTeaching ? closeIntro() : setSlide(0))}
            >
              <HelpIcon />
              {t.start.howItWorks}
            </button>
          )}
          <button type="button" className="button" onClick={() => onOpen('history')}>
            <HistoryIcon />
            {t.start.history}
          </button>
        </nav>
      </div>
    </div>
  )

  function lengthOf(id: ModeId): string {
    if (id === 'practice') return t.numbers(ROUNDS)
    return id === 'timeAttack' ? t.seconds(SECONDS) : t.start.noEnd
  }
}

const ROUNDS = MODES.practice.limits.rounds
const SECONDS = MODES.timeAttack.limits.timeLimit / 1_000

function ModeSign({ id }: { id: ModeId }) {
  if (id === 'endless') return <EndlessIcon />
  return <SegmentDisplay digits={String(id === 'practice' ? ROUNDS : SECONDS)} />
}
