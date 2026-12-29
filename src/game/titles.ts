import { dayOfDeck, shortDay } from '../daily/daily'
import { challengeAt, type Deck } from '../decks/deck'
import { RULESETS } from '../numbers/numberToWords'
import { MODES, type ModeId } from './modes'

/** What to call a game, such as "Daily deck · 28 Dec". */
export function gameTitle(deck: Deck, modeId: ModeId, weekday = false): string {
  if (deck.kind === 'picked') return deck.challenges.length === 1 ? 'One number' : 'Hand-picked deck'
  const day = modeId === 'practice' ? dayOfDeck(deck) : undefined
  return day === undefined ? MODES[modeId].name : `Daily deck · ${shortDay(day, weekday)}`
}

/** For example "Practice · 10 numbers · English (German rules)". */
export function gameRules(deck: Deck, modeId: ModeId): string {
  const { limits, name } = MODES[modeId]
  const parts: string[] = [name]
  if ('timeLimit' in limits) {
    const seconds = `${limits.timeLimit / 1000} seconds`
    parts.push('timeChanges' in limits ? `${seconds} to start` : seconds)
  } else {
    const count = deck.kind === 'picked' ? Math.min(limits.rounds, deck.challenges.length) : limits.rounds
    parts.push(count === 1 ? '1 number' : `${count} numbers`)
  }
  parts.push(RULESETS[challengeAt(deck, 0)!.rulesetId].name)
  return parts.join(' · ')
}
