import type { Challenge } from '../decks/deck'

/** The number every slide explains. */
export const EXAMPLE = 47_583

/** One number each of 3, 4 and 5 digits to try after the slides. */
export const TRY_OUT: readonly Challenge[] = [342, 5_861, 27_594].map((value) => ({
  value,
  rulesetId: 'englishGermanRules',
}))

/** The words of the example, with what follows each one in normal English. */
export const WORDS = {
  forty: { text: 'forty', gap: '-' },
  seven: { text: 'seven', gap: ' ' },
  thousand: { text: 'thousand', gap: ' ' },
  five: { text: 'five', gap: ' ' },
  hundred: { text: 'hundred', gap: ' ' },
  eighty: { text: 'eighty', gap: '-' },
  three: { text: 'three', gap: '' },
  // Only appear once the tens and ones are swapped.
  and1: { text: 'and', gap: '' },
  and2: { text: 'and', gap: '' },
} as const

export type WordId = keyof typeof WORDS

export interface Slide {
  title: string
  text: string
  words: readonly WordId[]
  /** The spaces and hyphens between the words. Left out once they are gone. */
  gaps?: 'plain' | 'marked'
  /** Underlined words. */
  marked?: readonly WordId[]
}

const NORMAL: WordId[] = ['forty', 'seven', 'thousand', 'five', 'hundred', 'eighty', 'three']
const SWAPPED: WordId[] = [
  'seven', 'and1', 'forty', 'thousand', 'five', 'hundred', 'three', 'and2', 'eighty',
]
const TENS_AND_ONES: WordId[] = ['forty', 'seven', 'eighty', 'three']

/** Each rule takes two slides: first find what changes, then change it. */
export const SLIDES: readonly Slide[] = [
  {
    title: 'Start with a normal number',
    text: 'Forty-seven thousand, the way you’d write it.',
    words: NORMAL,
    gaps: 'plain',
  },
  {
    title: 'Rule 1: No spaces',
    text: 'Find every space and hyphen.',
    words: NORMAL,
    gaps: 'marked',
  },
  {
    title: 'Rule 1: No spaces',
    text: 'Close them all up.',
    words: NORMAL,
  },
  {
    title: 'Rule 2: Swap tens and ones',
    text: 'Find each pair.',
    words: NORMAL,
    marked: TENS_AND_ONES,
  },
  {
    title: 'Rule 2: Swap tens and ones',
    text: 'Ones first, joined by “and”.',
    words: SWAPPED,
    marked: TENS_AND_ONES,
  },
]

/** The intro's steps: the slides, then the numbers to try, then the end. */
export const TRY_OUT_STEP = SLIDES.length
export const DONE_STEP = TRY_OUT_STEP + 1
