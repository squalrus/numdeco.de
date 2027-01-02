import { useEffect, useState } from 'react'
import type { Day } from './daily'
import type { DayCounts } from './dayCounts'
import { monthCounts } from './dayLikes'

const NONE: DayCounts = { completed: 0, likes: 0 }

const monthOf = (day: Day) => day.slice(0, 7)

/**
 * Looks up everyone's counts of these days, with one request for each of their months. A day's are
 * undefined until the server has answered, or if it can't be reached.
 */
export function useMonthCounts(days: readonly Day[]): (day: Day) => DayCounts | undefined {
  const months = [...new Set(days.map(monthOf))].join()
  const [found, setFound] = useState<{ months: string; counts: Map<string, Map<Day, DayCounts> | undefined> }>()
  useEffect(() => {
    if (!months) return
    let isCurrent = true
    void Promise.all(months.split(',').map(async (month) => [month, await monthCounts(month)] as const)).then((counts) => {
      if (isCurrent) setFound({ months, counts: new Map(counts) })
    })
    return () => {
      isCurrent = false
    }
  }, [months])
  return (day) => {
    const counts = found?.months === months ? found.counts.get(monthOf(day)) : undefined
    return counts && (counts.get(day) ?? NONE)
  }
}
