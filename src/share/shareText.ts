import type { Deck } from '../decks/deck'
import type { Mark } from '../game/game'
import type { ModeId } from '../game/modes'
import { gameTitle } from '../game/titles'
import { patternText } from '../results/pattern'

/** What a shared game says above its link. */
export function shareText(
  deck: Deck,
  modeId: ModeId,
  score: number,
  marks: readonly Mark[] = [],
): string {
  const title = gameTitle(deck, modeId).replace('Daily deck ·', 'Daily deck')
  const lines = [`Num Decode · ${title}`, `${score} ${score === 1 ? 'point' : 'points'}`]
  if (marks.length > 0) lines.push(patternText(marks))
  return lines.join('\n')
}
