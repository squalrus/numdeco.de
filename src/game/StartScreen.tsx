import { dailyScore, type Day } from '../daily/daily'
import { DailyPanel } from '../daily/DailyPanel'
import { useToday } from '../daily/useToday'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { DeckIcon, EndlessIcon, FriendsIcon, HelpIcon, HistoryIcon } from '../shell/icons'
import { SiteAddress } from '../shell/Logo'
import { useText } from '../text/text'
import { MODE_IDS, MODES, type ModeId } from './modes'
import './Start.css'

interface StartScreenProps {
  /** The mode that Enter starts. Left out before the first game, when it plays today's deck. */
  preferred?: ModeId
  onStart: (id: ModeId) => void
  onOpenDay: (day: Day) => void
  onOpen: (page: 'myDecks' | 'pastDays' | 'history' | 'lobby') => void
  /** Left out where there is no intro. */
  onHowItWorks?: () => void
}

export function StartScreen({ preferred, onStart, onOpenDay, onOpen, onHowItWorks }: StartScreenProps) {
  const t = useText()
  const today = useToday()
  const score = dailyScore(today)
  const focused = preferred ?? (score === undefined ? 'daily' : 'practice')

  return (
    <div className="start">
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
      <div className="choices">
        <DailyPanel
          today={today}
          preferred={focused === 'daily'}
          onOpenDay={onOpenDay}
          onPastDays={() => onOpen('pastDays')}
        />
        <div className="modes" role="group" aria-label={t.start.modes}>
          {MODE_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className="button"
              aria-labelledby={`mode-${id}`}
              aria-describedby={`length-${id}`}
              autoFocus={id === focused}
              onClick={() => onStart(id)}
            >
              <span className="mode-sign" aria-hidden="true">
                <ModeSign id={id} />
              </span>
              <span id={`mode-${id}`}>{t.modes[id]}</span>
              <small id={`length-${id}`}>{lengthOf(id)}</small>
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
          {onHowItWorks && (
            <button type="button" className="button" onClick={onHowItWorks}>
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
