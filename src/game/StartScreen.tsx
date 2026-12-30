import { useState } from 'react'
import { dailyScore, type Day } from '../daily/daily'
import { DailyPanel } from '../daily/DailyPanel'
import { useToday } from '../daily/useToday'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { hasPlayed } from '../results/plays'
import { rulesetFor } from '../settings/RulesetPicker'
import { EndlessIcon, HelpIcon } from '../shell/icons'
import { useText } from '../text/text'
import { randomExample } from './example'
import { MODE_IDS, MODES, type ModeId } from './modes'
import './Start.css'

interface StartScreenProps {
  /** The mode that Enter starts. Left out before the first game, when it plays today's deck. */
  preferred?: ModeId
  onStart: (id: ModeId) => void
  onOpenDay: (day: Day) => void
  onPastDays: () => void
  /** Left out where there is no intro. */
  onHowItWorks?: () => void
}

/** Today's deck and the game modes. Before the first game, phones also show what the game is about. */
export function StartScreen({ preferred, onStart, onOpenDay, onPastDays, onHowItWorks }: StartScreenProps) {
  const t = useText()
  const today = useToday()
  const [isNew] = useState(() => !hasPlayed())
  const [example] = useState(() => randomExample())
  const score = dailyScore(today)
  const focused = preferred ?? (score === undefined ? 'daily' : 'practice')

  return (
    <div className={isNew ? 'start is-new' : 'start'}>
      <div className="start-name">
        {/* Said as one word, however it's split up. */}
        <h1 aria-label="Num Decode">
          Num{' '}
          <span>
            Deco<span className="accent">de</span>
          </span>
        </h1>
        <p className="address">
          numdeco<span className="accent">.de</span>
        </p>
        <p className="tagline">{t.start.tagline}</p>
        <p className="example">
          <span lang={t.locale}>{numberToWords(example, RULESETS[rulesetFor(t.locale)])}</span>
          <span className="quiet" aria-hidden="true">
            →
          </span>
          <SegmentDisplay digits={String(example)} />
        </p>
        {onHowItWorks && (
          <button type="button" className="how-link" onClick={onHowItWorks}>
            <HelpIcon size={18} />
            <span>{t.start.howItWorks}</span>
          </button>
        )}
      </div>
      <div className="choices">
        <DailyPanel
          // The likes and the score are of one day.
          key={today}
          today={today}
          isNew={isNew}
          preferred={focused === 'daily'}
          onOpenDay={onOpenDay}
          onPastDays={onPastDays}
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
