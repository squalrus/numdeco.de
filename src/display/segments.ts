/** Which of the seven segments each digit lights: a top, b and c right, d bottom, e and f left, g middle. */
const LIT: Record<string, string> = {
  '0': 'abcdef',
  '1': 'bc',
  '2': 'abdeg',
  '3': 'abcdg',
  '4': 'bcfg',
  '5': 'acdfg',
  '6': 'acdefg',
  '7': 'abc',
  '8': 'abcdefg',
  '9': 'abcdfg',
}

export const DIGIT_WIDTH = 56
export const DIGIT_HEIGHT = 100

const HALF = 5
const across = (y: number) =>
  `M7 ${y}l${HALF}-${HALF}h32l${HALF} ${HALF}l-${HALF} ${HALF}h-32z`
const down = (x: number, y: number) =>
  `M${x} ${y}l${HALF} ${HALF}v32l-${HALF} ${HALF}l-${HALF}-${HALF}v-32z`

const SHAPES = {
  a: across(5),
  b: down(51, 7),
  c: down(51, 51),
  d: across(95),
  e: down(5, 51),
  f: down(5, 7),
  g: across(50),
}

/** SVG paths for a digit's lit and unlit segments. Anything but a digit leaves all of them unlit. */
export function segmentPaths(digit: string): { lit: string; unlit: string } {
  const on = LIT[digit] ?? ''
  let lit = ''
  let unlit = ''
  for (const [name, shape] of Object.entries(SHAPES)) {
    if (on.includes(name)) lit += shape
    else unlit += shape
  }
  return { lit, unlit }
}
