import { expect, test } from 'vitest'
import { segmentPaths } from './segments'

const count = (path: string) => path.split('z').length - 1

test('lights the right number of segments for each digit', () => {
  const lit = [...'0123456789'].map((digit) => count(segmentPaths(digit).lit))
  expect(lit).toEqual([6, 2, 5, 5, 4, 5, 6, 3, 7, 6])
})

test('every digit looks different, and uses all seven segments between lit and unlit', () => {
  const paths = [...'0123456789 '].map(segmentPaths)
  expect(new Set(paths.map(({ lit }) => lit)).size).toBe(11)
  for (const { lit, unlit } of paths) expect(count(lit) + count(unlit)).toBe(7)
})
