import type { Mark } from '../game/game'

const GROUP = 5
const GROUPS_PER_ROW = 2

const SYMBOLS: Record<Mark, string> = { fast: '■', slow: '◧', retried: '□' }

/** Splits a game's marks into rows of two groups of five, which are easy to count. */
export function inRows(marks: readonly Mark[]): Mark[][][] {
  return chunk(chunk(marks, GROUP), GROUPS_PER_ROW)
}

/** The same pattern as text, for messages. */
export function patternText(marks: readonly Mark[]): string {
  return inRows(marks)
    .map((groups) => groups.map((group) => group.map((mark) => SYMBOLS[mark]).join('')).join(' '))
    .join('\n')
}

function chunk<T>(items: readonly T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size))
  return chunks
}
