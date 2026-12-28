import { describe, expect, test } from 'vitest'
import { MAX_NUMBER, numberToWords, RULESETS, splitWords, type RulesetId } from './numberToWords'

const EXAMPLES: Record<RulesetId, [number, string][]> = {
  german: [
    [0, 'null'],
    [1, 'eins'],
    [16, 'sechzehn'],
    [17, 'siebzehn'],
    [21, 'einundzwanzig'],
    [30, 'dreißig'],
    [66, 'sechsundsechzig'],
    [77, 'siebenundsiebzig'],
    [100, 'einhundert'],
    [101, 'einhunderteins'],
    [1_000, 'eintausend'],
    [1_001, 'eintausendeins'],
    [21_000, 'einundzwanzigtausend'],
    [101_000, 'einhunderteintausend'],
    [654_321, 'sechshundertvierundfünfzigtausenddreihunderteinundzwanzig'],
    [1_000_000, 'eine Million'],
    [1_000_001, 'eine Million eins'],
    [2_000_000, 'zwei Millionen'],
    [21_000_000, 'einundzwanzig Millionen'],
    [101_000_000, 'einhunderteine Millionen'],
    [1_000_000_000, 'eine Milliarde'],
    [2_001_000_012, 'zwei Milliarden eine Million zwölf'],
  ],
  englishGermanRules: [
    [0, 'zero'],
    [13, 'thirteen'],
    [21, 'oneandtwenty'],
    [40, 'forty'],
    [84_932, 'fourandeightythousandninehundredtwoandthirty'],
    [716_408, 'sevenhundredsixteenthousandfourhundredeight'],
    [1_000_000, 'one million'],
    [25_000_021, 'fiveandtwenty million oneandtwenty'],
    [3_000_000_000, 'three billion'],
  ],
  englishStandard: [
    [0, 'zero'],
    [21, 'twentyone'],
    [105, 'onehundredfive'],
    [84_932, 'eightyfourthousandninehundredthirtytwo'],
    [2_000_021, 'twomilliontwentyone'],
    [1_002_003_004, 'onebilliontwomillionthreethousandfour'],
  ],
}

const rulesetIds = Object.keys(RULESETS) as RulesetId[]

describe.each(rulesetIds)('%s', (id) => {
  test.each(EXAMPLES[id])('%i is %s', (value, words) => {
    expect(numberToWords(value, RULESETS[id])).toBe(words)
  })

  test('reads back as the same number', () => {
    const wrong = sampleNumbers().filter(
      (value) => readWords(numberToWords(value, RULESETS[id]), id) !== value,
    )
    expect(wrong).toEqual([])
  })
})

test('splits a number into its words', () => {
  expect(splitWords('zwei Millionen dreizehntausendeinhunderteinundzwanzig', 'de')).toEqual([
    'zwei ', 'Millionen ', 'dreizehn', 'tausend', 'ein', 'hundert', 'ein', 'und', 'zwanzig',
  ])
  expect(splitWords('eightyeightthousandeighteen', 'en')).toEqual([
    'eighty', 'eight', 'thousand', 'eighteen',
  ])
})

test.each(rulesetIds)('splitting %s numbers loses nothing', (id) => {
  const { language } = RULESETS[id]
  const wrong = sampleNumbers().filter((value) => {
    const text = numberToWords(value, RULESETS[id])
    return splitWords(text, language).join('') !== text
  })
  expect(wrong).toEqual([])
})

test.each([-1, 1.5, NaN, Infinity, MAX_NUMBER + 1])('rejects %d', (value) => {
  expect(() => numberToWords(value, RULESETS.german)).toThrow(RangeError)
})

/** Every number below 10,000, then a fixed spread of larger ones at every length. */
function sampleNumbers(): number[] {
  const numbers = Array.from({ length: 10_000 }, (_, i) => i)
  let state = 1
  for (let digits = 5; digits <= 12; digits++) {
    const lowest = 10 ** (digits - 1)
    numbers.push(lowest, lowest * 10 - 1)
    for (let i = 0; i < 1_000; i++) {
      state = (state * 48_271) % 2_147_483_647
      numbers.push(lowest + Math.floor((state / 2_147_483_647) * lowest * 9))
    }
  }
  return numbers
}

/** A separate reader with its own word lists, so it can't share the generator's mistakes. */
function readWords(text: string, id: RulesetId): number {
  const german = id === 'german'
  const small = (
    german
      ? 'null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'
      : 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'
  ).split(' ')
  const tens = (
    german
      ? 'zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig'
      : 'twenty thirty forty fifty sixty seventy eighty ninety'
  ).split(' ')

  const lookup = new Map<string, number>([['', 0], ['ein', 1], ['eine', 1]])
  small.forEach((word, i) => lookup.set(word, i))
  tens.forEach((word, i) => {
    const value = (i + 2) * 10
    lookup.set(word, value)
    for (let ones = 1; ones <= 9; ones++) {
      const one = german && ones === 1 ? 'ein' : small[ones]!
      const joined =
        id === 'englishStandard' ? word + one : one + (german ? 'und' : 'and') + word
      lookup.set(joined, value + ones)
    }
  })

  const scales: [RegExp, number][] = german
    ? [[/ ?Milliarden? ?/, 1e9], [/ ?Million(?:en)? ?/, 1e6], [/tausend/, 1e3], [/hundert/, 100]]
    : [[/ ?billion ?/, 1e9], [/ ?million ?/, 1e6], [/thousand/, 1e3], [/hundred/, 100]]

  const read = (part: string, level: number): number => {
    const scale = scales[level]
    if (!scale) return lookup.get(part) ?? NaN
    const pieces = part.split(scale[0])
    if (pieces.length === 1) return read(part, level + 1)
    return read(pieces[0]!, level + 1) * scale[1] + read(pieces[1]!, level + 1)
  }
  return read(text, 0)
}
