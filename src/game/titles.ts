import { dayOfDeck, shortDay } from '../daily/daily'
import { challengeAt, type Deck } from '../decks/deck'
import { RULESETS } from '../numbers/numberToWords'
import type { Text } from '../text/text'
import { MODES, type ModeId } from './modes'

/** What to call a game, such as "Daily deck · 28 Dec". */
export function gameTitle(t: Text, deck: Deck, modeId: ModeId, weekday = false): string {
  if (deck.kind === 'picked') return deck.challenges.length === 1 ? t.oneNumber : t.handPicked
  const day = modeId === 'practice' ? dayOfDeck(deck) : undefined
  return day === undefined ? t.modes[modeId] : `${t.dailyDeck} · ${shortDay(t, day, weekday)}`
}

/** The game's title, unless it only repeats the mode, which gameRules already says. */
export function ownTitle(t: Text, deck: Deck, modeId: ModeId): string | undefined {
  const title = gameTitle(t, deck, modeId, true)
  return title === t.modes[modeId] ? undefined : title
}

/** For example "Practice · 10 numbers · English". */
export function gameRules(t: Text, deck: Deck, modeId: ModeId): string {
  const { limits } = MODES[modeId]
  const parts: string[] = [t.modes[modeId]]
  if ('timeLimit' in limits) {
    const seconds = limits.timeLimit / 1000
    parts.push('timeChanges' in limits ? t.secondsToStart(seconds) : t.seconds(seconds))
  } else {
    const count = deck.kind === 'picked' ? deck.challenges.length : limits.rounds
    parts.push(t.numbers(count))
  }
  parts.push(RULESETS[challengeAt(deck, 0)!.rulesetId].name)
  return parts.join(' · ')
}
