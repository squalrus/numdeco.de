import { useEffect, useState } from 'react'
import { dayOf, type Day } from './daily'

/** Today's date, checked again when the player comes back to a page left open overnight. */
export function useToday(): Day {
  const [today, setToday] = useState(() => dayOf(new Date()))

  useEffect(() => {
    const check = () => setToday(dayOf(new Date()))
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])

  return today
}
