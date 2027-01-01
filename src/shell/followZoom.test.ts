import { expect, test } from 'vitest'
import { zoomTransform } from './followZoom'

const unzoomed = { scale: 1, offsetLeft: 0, offsetTop: 0, height: 800 }

test('leaves the bar alone without a zoom', () => {
  expect(zoomTransform(unzoomed, 800)).toBe('')
})

test('fits the bar into the visible part during a slight zoom', () => {
  const visible = { scale: 1.25, offsetLeft: 30, offsetTop: 50, height: 640 }
  expect(zoomTransform(visible, 800)).toBe('translate(30px, -110px) scale(0.8)')
})

test('leaves the bar alone during a larger zoom, so it can be enlarged', () => {
  expect(zoomTransform({ scale: 2, offsetLeft: 0, offsetTop: 0, height: 400 }, 800)).toBe('')
})

test('does not put the bar above the on-screen keyboard', () => {
  expect(zoomTransform({ scale: 1.25, offsetLeft: 0, offsetTop: 0, height: 360 }, 800)).toBe('')
})
