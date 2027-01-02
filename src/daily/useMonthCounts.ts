import { useEffect, useRef, useState } from 'react'
import type { Day } from './daily'
import type { DayCounts } from './dayCounts'
import { monthCounts } from './dayLikes'

const NONE: DayCounts = { completed: 0, likes: 0 }

const monthOf = (day: Day) => day.slice(0, 7)

/**
 * Looks up everyone's counts of these days, with one request for each of their months. When days are
 * added, it asks only for their new months. A day's are undefined until the server has answered, or if
 * it can't be reached.
 */
export function useMonthCounts(days: readonly Day[]): (day: Day) => DayCounts | undefined {
  const months = [...new Set(days.map(monthOf))].join()
  const asked = useRef(new Set<string>())
  const [found, setFound] = useState<ReadonlyMap<string, ReadonlyMap<Day, DayCounts>>>(new Map())
  useEffect(() => {
    for (const month of months ? months.split(',') : []) {
      if (asked.current.has(month)) continue
      asked.current.add(month)
      void monthCounts(month).then((counts) => {
        if (counts) setFound((others) => new Map(others).set(month, counts))
        // Asked again when more days are added.
        else asked.current.delete(month)
      })
    }
  }, [months])
  return (day) => {
    const counts = found.get(monthOf(day))
    return counts && (counts.get(day) ?? NONE)
  }
}
