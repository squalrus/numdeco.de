import { useEffect, useState } from 'react'

/** Whole seconds until a moment on the performance.now() clock, or 0 once it has passed or without one. */
export function useSecondsTo(moment: number | undefined): number {
  const [, setSeconds] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => {
      const left = secondsTo(moment)
      setSeconds(left)
      if (left === 0) clearInterval(timer)
    }, 30)
    return () => clearInterval(timer)
  }, [moment])
  // Not the state, which would be out of date for a moment after the moment changes.
  return secondsTo(moment)
}

const secondsTo = (moment = 0) => Math.max(0, Math.ceil((moment - performance.now()) / 1000))
