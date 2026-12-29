export const MAX_NUMBER = 999_999_999_999

export type Language = 'de' | 'en'

export interface Ruleset {
  name: string
  /** For tight spaces. The second one is for phones. */
  shortNames: readonly [string, string]
  /** Of the words, and of the interface for players who choose this ruleset. */
  language: Language
  /** Say the ones before the tens: 21 is "einundzwanzig" or "oneandtwenty". */
  flipTensAndOnes: boolean
  /** Put spaces around million and billion. Below a million there are never spaces. */
  spaceAroundMillions: boolean
}

export const RULESETS = {
  englishStandard: {
    name: 'English (Standard)',
    shortNames: ['English · Standard', 'EN · Standard'],
    language: 'en',
    flipTensAndOnes: false,
    spaceAroundMillions: false,
  },
  englishGermanRules: {
    name: 'English (German rules)',
    shortNames: ['English · German rules', 'EN · German rules'],
    language: 'en',
    flipTensAndOnes: true,
    spaceAroundMillions: true,
  },
  german: {
    name: 'Deutsch',
    shortNames: ['Deutsch', 'Deutsch'],
    language: 'de',
    flipTensAndOnes: true,
    spaceAroundMillions: true,
  },
} as const satisfies Record<string, Ruleset>

export type RulesetId = keyof typeof RULESETS

interface Vocabulary {
  zero: string
  /** 1 to 19, starting at index 1. */
  small: readonly string[]
  /** 20 to 90, starting at index 2. */
  tens: readonly string[]
  and: string
  hundred: string
  thousand: string
  million: ScaleWord
  billion: ScaleWord
  /**
   * How a trailing 1 is written. German changes it by position:
   * "eins" at the end, "ein" before hundert, tausend and und, "eine" before Million.
   */
  one: { final: string; joined: string; beforeMillions: string }
}

interface ScaleWord {
  singular: string
  plural: string
}

const VOCABULARY: Record<Ruleset['language'], Vocabulary> = {
  de: {
    zero: 'null',
    small: [
      '', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun',
      'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn',
    ],
    tens: ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'],
    and: 'und',
    hundred: 'hundert',
    thousand: 'tausend',
    million: { singular: 'Million', plural: 'Millionen' },
    billion: { singular: 'Milliarde', plural: 'Milliarden' },
    one: { final: 'eins', joined: 'ein', beforeMillions: 'eine' },
  },
  en: {
    zero: 'zero',
    small: [
      '', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
      'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
    ],
    tens: ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'],
    and: 'and',
    hundred: 'hundred',
    thousand: 'thousand',
    million: { singular: 'million', plural: 'million' },
    billion: { singular: 'billion', plural: 'billion' },
    one: { final: 'one', joined: 'one', beforeMillions: 'one' },
  },
}

/** Spells out a whole number from 0 to MAX_NUMBER using the given ruleset. */
export function numberToWords(value: number, ruleset: Ruleset): string {
  if (!Number.isInteger(value) || value < 0 || value > MAX_NUMBER) {
    throw new RangeError(`Expected a whole number from 0 to ${MAX_NUMBER}, got ${value}`)
  }

  const words = VOCABULARY[ruleset.language]
  if (value === 0) return words.zero

  const billions = Math.floor(value / 1_000_000_000)
  const millions = Math.floor(value / 1_000_000) % 1000
  const rest = value % 1_000_000

  const parts: string[] = []
  for (const [count, scale] of [[billions, words.billion], [millions, words.million]] as const) {
    if (count === 0) continue
    parts.push(
      underThousand(count, words, ruleset, words.one.beforeMillions),
      count === 1 ? scale.singular : scale.plural,
    )
  }
  if (rest > 0) parts.push(underMillion(rest, words, ruleset))

  return parts.join(ruleset.spaceAroundMillions ? ' ' : '')
}

/**
 * Splits a spelled-out number into its words, so long ones can wrap between them.
 * Joining the parts gives the original text, including any spaces.
 */
export function splitWords(text: string, language: Ruleset['language']): string[] {
  const { zero, small, tens, and, hundred, thousand, million, billion, one } = VOCABULARY[language]
  const words = [zero, ...small, ...tens, and, hundred, thousand, ...Object.values(one)]
    .concat(Object.values(million), Object.values(billion))
    .filter((word) => word !== '')
    // Longest first, so "dreizehn" is not read as "drei" and "zehn".
    .sort((a, b) => b.length - a.length)
  return text.match(new RegExp(`(?:${words.join('|')}) ?`, 'g')) ?? [text]
}

function underMillion(value: number, words: Vocabulary, ruleset: Ruleset): string {
  const thousands = Math.floor(value / 1000)
  const prefix =
    thousands > 0 ? underThousand(thousands, words, ruleset, words.one.joined) + words.thousand : ''
  return prefix + underThousand(value % 1000, words, ruleset, words.one.final)
}

function underThousand(value: number, words: Vocabulary, ruleset: Ruleset, trailingOne: string): string {
  const hundreds = Math.floor(value / 100)
  const prefix = hundreds > 0 ? smallWord(hundreds, words, words.one.joined) + words.hundred : ''
  return prefix + underHundred(value % 100, words, ruleset, trailingOne)
}

function underHundred(value: number, words: Vocabulary, ruleset: Ruleset, trailingOne: string): string {
  if (value < 20) return smallWord(value, words, trailingOne)

  const tens = words.tens[Math.floor(value / 10)]!
  const ones = value % 10
  if (ones === 0) return tens
  return ruleset.flipTensAndOnes
    ? smallWord(ones, words, words.one.joined) + words.and + tens
    : tens + smallWord(ones, words, trailingOne)
}

function smallWord(value: number, words: Vocabulary, one: string): string {
  return value === 1 ? one : words.small[value]!
}
