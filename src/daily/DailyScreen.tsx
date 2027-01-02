import { useEffect, useEffectEvent, useRef } from 'react'
import { useText } from '../text/text'
import { daysBack, FIRST_DAILY, type Day } from './daily'
import { TodayCard } from './DailyCards'
import { DaysLegend } from './DaysLegend'
import { DayTile } from './DayTile'
import { useMonthCounts } from './useMonthCounts'
import { useToday } from './useToday'
import './DailyScreen.css'

/** Fills whole rows of two, three or four tiles. */
const DAYS_ADDED = 24

/** How far below the window the end of the list may be when more days are added. */
const MARGIN = '400px'

interface DailyScreenProps {
  /** How many days the player has scrolled through, if they were here before. */
  shown?: number
  onShow: (count: number) => void
  onOpen: (day: Day) => void
}

/** Today's deck, and every daily deck with the newest first. Older days are added while scrolling. */
export function DailyScreen({ shown = DAYS_ADDED, onShow, onOpen }: DailyScreenProps) {
  const t = useText()
  const today = useToday()
  const days = daysBack(today, shown)
  const countsOn = useMonthCounts(days)
  const hasMore = days.length === shown && days.at(-1)! > FIRST_DAILY
  const list = useRef<HTMLUListElement>(null)
  const more = useRef<HTMLButtonElement>(null)
  /** The first day added by the button, which gets the focus. */
  const added = useRef<number>(undefined)

  function showMore(moveFocus: boolean) {
    if (moveFocus) added.current = shown
    onShow(shown + DAYS_ADDED)
  }

  // Observing again after each step also adds more while the window still isn't full.
  const onNear = useEffectEvent(() => showMore(document.activeElement === more.current))
  useEffect(() => {
    if (!hasMore || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) onNear()
    }, { rootMargin: MARGIN })
    observer.observe(more.current!)
    return () => observer.disconnect()
  }, [hasMore, shown])

  // The button moves below the new days, or goes away with the last of them.
  useEffect(() => {
    if (added.current === undefined) return
    list.current?.children[added.current]?.querySelector('button')?.focus({ preventScroll: true })
    added.current = undefined
  }, [shown])

  return (
    <div className="column daily-page">
      <h1>{t.daily.title}</h1>
      {/* The likes and the score are of one day. */}
      <TodayCard key={today} today={today} isNew={false} preferred onOpenDay={onOpen} />
      <section aria-labelledby="days-title">
        <div className="days-heading">
          <h2 id="days-title">{t.daily.allDays}</h2>
          <DaysLegend />
        </div>
        <ul ref={list} className="played-list">
          {days.map((day) => (
            <li key={day}>
              <DayTile day={day} today={today} everyone={countsOn(day)} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      </section>
      {hasMore && (
        <button ref={more} type="button" className="button" onClick={() => showMore(true)}>
          {t.daily.showOlder}
        </button>
      )}
    </div>
  )
}
