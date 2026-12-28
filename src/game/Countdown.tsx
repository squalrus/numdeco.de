import { useEffect, useEffectEvent, useState } from 'react'
import { SegmentDisplay } from '../display/SegmentDisplay'

interface CountdownProps {
  /** When time runs out, on the performance.now() clock. */
  deadline: number
  onTimeUp: () => void
  /** Called once when the last seconds start. */
  onEnding: () => void
}

export const ENDING_SECONDS = 10

/** Shows the time left, in minutes and whole seconds. */
export function Countdown({ deadline, onTimeUp, onEnding }: CountdownProps) {
  const [now, setNow] = useState(() => performance.now())

  const tick = useEffectEvent(() => {
    const current = performance.now()
    setNow(current)
    if (current >= deadline) onTimeUp()
  })

  useEffect(() => {
    const timer = setInterval(() => tick(), 100)
    return () => clearInterval(timer)
  }, [])

  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000))
  const ending = seconds <= ENDING_SECONDS
  const reportEnding = useEffectEvent(() => onEnding())

  useEffect(() => {
    if (ending) reportEnding()
  }, [ending])

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  return (
    <span role="timer" className={ending ? 'countdown ending' : 'countdown'}>
      <SegmentDisplay digits={time} spoken={`${seconds} s`} />
    </span>
  )
}
