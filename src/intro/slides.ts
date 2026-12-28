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

/** One still picture. A slide plays its frames in order and stops on the last. */
export interface Frame {
  words: readonly WordId[]
  gaps?: 'plain' | 'marked'
  /** Words underlined in red. */
  marked?: readonly WordId[]
  /** Digits typed so far. */
  digits?: string
  /** How long to wait before the next frame. */
  ms: number
}

export interface Slide {
  title: string
  text: string
  /** Without frames, the slide shows the example in German. */
  frames?: readonly Frame[]
}

const NORMAL: WordId[] = ['forty', 'seven', 'thousand', 'five', 'hundred', 'eighty', 'three']
const SWAPPED: WordId[] = [
  'seven', 'and1', 'forty', 'thousand', 'five', 'hundred', 'three', 'and2', 'eighty',
]
const PARTS: { words: WordId[]; digits: string }[] = [
  { words: ['seven', 'and1', 'forty', 'thousand'], digits: '47' },
  { words: ['five', 'hundred'], digits: '5' },
  { words: ['three', 'and2', 'eighty'], digits: '83' },
]

export const SLIDES: readonly Slide[] = [
  {
    title: 'This is a number',
    text: 'In German, it’s written as one long word.',
  },
  {
    title: 'The same number in English',
    text: 'Two rules make it look German.',
    frames: [{ words: NORMAL, gaps: 'plain', ms: 0 }],
  },
  {
    title: 'Rule 1: No spaces',
    text: 'Every space and hyphen goes.',
    frames: [
      { words: NORMAL, gaps: 'marked', ms: 2_000 },
      { words: NORMAL, ms: 0 },
    ],
  },
  {
    title: 'Rule 2: Swap the tens and ones',
    text: 'Forty-seven becomes seven-and-forty.',
    frames: [
      { words: NORMAL, marked: ['forty', 'seven', 'eighty', 'three'], ms: 2_000 },
      { words: SWAPPED, marked: ['seven', 'and1', 'forty', 'three', 'and2', 'eighty'], ms: 0 },
    ],
  },
  {
    title: 'Now read it',
    text: 'Take it one part at a time, and type as you go.',
    frames: readingFrames(),
  },
]

/** Underlines each part in turn, then types its digits. */
function readingFrames(): Frame[] {
  const frames: Frame[] = [{ words: SWAPPED, digits: '', ms: 1_000 }]
  let digits = ''
  for (const part of PARTS) {
    frames.push({ words: SWAPPED, marked: part.words, digits, ms: 1_200 })
    for (const digit of part.digits) {
      digits += digit
      frames.push({ words: SWAPPED, marked: part.words, digits, ms: 500 })
    }
  }
  frames.push({ words: SWAPPED, digits, ms: 0 })
  return frames
}
