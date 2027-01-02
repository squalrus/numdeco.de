import { useEffect, type ReactNode } from 'react'
import type { DeckInMode } from '../decks/ids'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { playSound } from '../sound/sounds'
import { useText } from '../text/text'
import { gameRules } from './titles'
import { useSecondsTo } from './useSecondsTo'
import { useStartSound } from './useStartSound'
import './GetReady.css'

interface GetReadyProps extends DeckInMode {
  seconds: number
}

/** The seconds that have a sound, however long the countdown is. */
const SECONDS_HEARD = 3

/** The large digits of a countdown, with a sound for 3, 2 and 1. */
export function SecondsToStart({ seconds }: { seconds: number }) {
  useEffect(() => {
    if (seconds > 0 && seconds <= SECONDS_HEARD) playSound('count')
  }, [seconds])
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
  useStartSound(seconds > 0 ? 'counting' : 'started')
  return seconds > 0 ? <GetReady seconds={seconds} {...game} /> : children
}
