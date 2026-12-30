import { SegmentDisplay } from '../display/SegmentDisplay'
import { EndlessIcon } from '../shell/icons'
import type { Text } from '../text/text'
import { MODES, type ModeId } from './modes'

const ROUNDS: number = MODES.practice.limits.rounds
const SECONDS = MODES.timeAttack.limits.timeLimit / 1_000

/** A mode's length as a big number, or a symbol for no end. */
export function ModeSign({ id, rounds = ROUNDS }: { id: ModeId; rounds?: number }) {
  const number = modeNumber(id, rounds)
  return number === undefined ? <EndlessIcon /> : <SegmentDisplay digits={number} />
}

/** The number alone, or undefined for no end. */
export function modeNumber(id: ModeId, rounds = ROUNDS): string | undefined {
  return id === 'endless' ? undefined : String(id === 'practice' ? rounds : SECONDS)
}

/** The same in words, such as "10 numbers". */
export function modeLength(t: Text, id: ModeId, rounds = ROUNDS): string {
  if (id === 'practice') return t.numbers(rounds)
  return id === 'timeAttack' ? t.seconds(SECONDS) : t.start.noEnd
}
