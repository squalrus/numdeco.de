import type { Deck } from '../decks/deck'
import type { Mark } from '../game/game'
import { gradeFor, savedPercent } from '../game/grade'
import type { ModeId } from '../game/modes'
import { gameRules, gameTitle } from '../game/titles'
import type { Text } from '../text/text'
import { fitsInPicture, patternText } from '../results/pattern'

/** What a shared game says above its link. */
export function shareText(
  t: Text,
  deck: Deck,
  modeId: ModeId,
  score: number,
  /** How it went, if that's known. */
  { marks, quit }: { marks: readonly Mark[]; quit?: boolean } = { marks: [] },
  /** If the picture has room for the pattern, the text doesn't repeat it. */
  hasPicture = false,
): string {
  const title = gameTitle(t, deck, modeId).replace(`${t.dailyDeck} ·`, t.dailyDeck)
  const grade = gradeFor(savedPercent({ deck, modeId, score, marks, quit }))
  const lines = [`Num Decode · ${title}`, t.points(score) + (grade ? ` · ${t.result.grade} ${grade}` : '')]
  if (marks.length > 0 && !(hasPicture && fitsInPicture(marks))) lines.push(patternText(marks))
  lines.push(t.share.beatMe)
  return lines.join('\n')
}

/** What a deck shared without a score says above its link. */
export function deckText(t: Text, deck: Deck, modeId: ModeId): string {
  return `Num Decode · ${gameTitle(t, deck, modeId)}\n${gameRules(t, deck, modeId)}`
}
