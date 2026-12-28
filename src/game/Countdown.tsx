import { useEffect, useEffectEvent, useState } from 'react'
import { SegmentDisplay } from '../display/SegmentDisplay'

interface CountdownProps {
  /** When time runs out, on the performance.now() clock. */
  deadline: number
  onTimeUp: () => void
}

/** Shows the whole seconds left. */
export function Countdown({ deadline, onTimeUp }: CountdownProps) {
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
  return (
    <span role="timer" className={seconds <= 10 ? 'countdown ending' : 'countdown'}>
      <SegmentDisplay digits={String(seconds)} spoken={`${seconds} s`} />
    </span>
  )
}
