/**
 * A number from 21 to 98 that shows the point of the game: its ones are said before its tens. So
 * none that ends in 0, which has no ones, and no 33 or 44, which look the same either way round.
 */
export function randomExample(random: () => number = Math.random): number {
  const tens = 2 + Math.floor(random() * 8)
  // One of the eight digits that are neither 0 nor the tens.
  const ones = 1 + Math.floor(random() * 8)
  return tens * 10 + (ones < tens ? ones : ones + 1)
}
