import type { ReactNode } from 'react'
import type { DeckInMode } from '../decks/ids'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { useText } from '../text/text'
import { gameRules } from './titles'
import { useSecondsTo } from './useSecondsTo'
import './GetReady.css'

interface GetReadyProps extends DeckInMode {
  seconds: number
}

/** The large digits of a countdown. */
export function SecondsToStart({ seconds }: { seconds: number }) {
  return (
    <div className="get-ready-seconds" role="timer">
      <SegmentDisplay digits={String(seconds)} />
    </div>
  )
}

/** Counts down to a game or a race. */
export function GetReady({ seconds, deck, modeId }: GetReadyProps) {
  const t = useText()
  return (
    <div className="column center">
      <h1 className="title">{t.race.getReady}</h1>
      <SecondsToStart seconds={seconds} />
      <p className="lead">{gameRules(t, deck, modeId)}</p>
    </div>
  )
}

interface AfterCountdownProps extends DeckInMode {
  /** When the game starts, on the performance.now() clock. */
  startsAt: number
  children: ReactNode
}

/** Shows a game once its countdown is over, so nobody sees the first number early. */
export function AfterCountdown({ startsAt, children, ...game }: AfterCountdownProps) {
  const seconds = useSecondsTo(startsAt)
  return seconds > 0 ? <GetReady seconds={seconds} {...game} /> : children
}
