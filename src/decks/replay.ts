import { challengeAt, random, type Deck } from './deck'

/**
 * Generated decks never run out, so they're shuffled in groups of this many. It must divide the
 * number of rounds in Practice, or a replay would bring in numbers the first try didn't have.
 */
const GROUP = 10

/**
 * Which challenge a replay shows at a position. Numbers only trade places with others of the same
 * length, so the game still gets harder at the same pace. The same shuffle always gives the same order.
 */
export function replayPosition(deck: Deck, index: number, shuffle: number): number {
  const size = deck.kind === 'picked' ? deck.challenges.length : GROUP
  const start = index - (index % size)
  const lengthAt = (position: number) => String(challengeAt(deck, position)?.value ?? '').length
  const length = lengthAt(index)
  const positions = Array.from({ length: size }, (_, i) => start + i).filter(
    (position) => lengthAt(position) === length,
  )
  const shuffled = [...positions]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const other = Math.floor(random(shuffle, start + length, i) * (i + 1))
    ;[shuffled[i], shuffled[other]] = [shuffled[other]!, shuffled[i]!]
  }
  return shuffled[positions.indexOf(index)] ?? index
}
