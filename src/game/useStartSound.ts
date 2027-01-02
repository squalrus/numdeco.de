import { useEffect, useRef } from 'react'
import { playSound } from '../sound/sounds'

/**
 * Plays the sound for the first number when a countdown ends. Someone who arrives later, for example
 * after a reload, doesn't hear it. Undefined is for anything else, such as a game that is over.
 */
export function useStartSound(phase: 'counting' | 'started' | undefined): void {
  const before = useRef<typeof phase>(undefined)
  useEffect(() => {
    if (before.current === 'counting' && phase === 'started') playSound('go')
    before.current = phase
  }, [phase])
}
