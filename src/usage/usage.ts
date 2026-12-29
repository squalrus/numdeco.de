import { challengeAt, type Deck } from '../decks/deck'
import type { ModeId } from '../game/modes'
import { liveServer } from '../live/server'
import { typeOf } from '../results/plays'
import { LIVE_HOST, type GameEvent, type Play, type UsageEvent } from './events'

/** Adds one to this hour's total on our server. The game never waits for it, or notices if it fails. */
export function countUsage(event: UsageEvent): void {
  if (window.location.hostname !== LIVE_HOST) return
  void fetch(`${liveServer()}/usage`, {
    method: 'POST',
    body: JSON.stringify(event),
    credentials: 'omit',
    // Still arrives when the page is closing, such as after quitting that way.
    keepalive: true,
  }).catch(() => {
    // One missing from the total doesn't matter.
  })
}

export function countGame(event: GameEvent, deck: Deck, modeId: ModeId, play: Play): void {
  const ruleset = challengeAt(deck, 0)?.rulesetId
  if (ruleset) countUsage({ event, game: typeOf({ deck, modeId }), ruleset, play })
}
