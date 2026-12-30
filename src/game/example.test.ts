import { expect, test } from 'vitest'
import { randomExample } from './example'

test('an example is any number from 21 to 98 whose digits differ and don’t end in 0', () => {
  const found = new Set<number>()
  for (let tens = 0; tens < 8; tens++) {
    for (let ones = 0; ones < 8; ones++) {
      const values = [tens / 8, ones / 8]
      found.add(randomExample(() => values.shift()!))
    }
  }
  const expected = Array.from({ length: 79 }, (_, i) => 21 + i).filter((n) => n % 10 !== 0 && n % 11 !== 0)
  expect([...found].sort((a, b) => a - b)).toEqual(expected)
})
