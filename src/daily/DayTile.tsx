import { PlayedTile } from '../results/PlayedTile'
import { factsText, recordedGrade, recordedResult } from '../results/results'
import { useText } from '../text/text'
import { dailyDeck, shortDay, type Day } from './daily'
import type { DayCounts } from './dayCounts'
import { hasLikedDay } from './dayLikes'

interface DayTileProps {
  day: Day
  today: Day
  /** How many players played and liked it. Left out while that's unknown. */
  everyone?: DayCounts
  onOpen: (day: Day) => void
}

/** A day's deck as a button, with how it went in this browser. */
export function DayTile({ day, today, everyone, onOpen }: DayTileProps) {
  const t = useText()
  // Results are the same in every ruleset. Older ones may have only a score.
  const played = { deck: dailyDeck(day, 'englishGermanRules'), modeId: 'practice' } as const
  const recorded = recordedResult(played.deck, played.modeId)
  const details = recorded?.details
  return (
    <PlayedTile
      type="daily"
      title={day === today ? t.today : shortDay(t, day, true)}
      score={recorded && String(recorded.score)}
      grade={recorded && recordedGrade(played, recorded)}
      marks={details?.marks}
      facts={details && factsText(t, played.modeId, details)}
      everyone={everyone}
      liked={hasLikedDay(day)}
      isQuit={details?.quit}
      isToday={day === today}
      onClick={() => onOpen(day)}
    />
  )
}
