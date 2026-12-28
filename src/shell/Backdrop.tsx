import { useEffect, useRef } from 'react'
import { mix32 } from '../decks/deck'
import { segmentPaths } from '../display/segments'

const CELL_WIDTH = 40
const CELL_HEIGHT = 56
/** Digits across and down before the hidden numbers repeat. Large enough that nobody notices. */
const COLUMNS = 24
const ROWS = 14

const SCALE = 0.27

/**
 * One shape holding a digit for every cell, which is far lighter than an element for each.
 * The digits look random, but stay the same between visits.
 */
const HIDDEN = Array.from({ length: COLUMNS * ROWS }, (_, i) => {
  const x = ((i % COLUMNS) * CELL_WIDTH) / SCALE
  const y = (Math.floor(i / COLUMNS) * CELL_HEIGHT) / SCALE
  // Only the starting points are absolute, so moving those moves the digit.
  return segmentPaths(String(mix32(i) % 10)).lit.replace(
    /M(\d+) (\d+)/g,
    (_match, left: string, top: string) => `M${(Number(left) + x).toFixed(1)} ${(Number(top) + y).toFixed(1)}`,
  )
}).join('')

/** Faint unlit digits behind the page. The mouse lights them up, and each one hides a number. */
export function Backdrop() {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      container.current?.style.setProperty('--mouse-x', `${event.clientX}px`)
      container.current?.style.setProperty('--mouse-y', `${event.clientY}px`)
    }
    const leave = () => {
      container.current?.style.removeProperty('--mouse-x')
      container.current?.style.removeProperty('--mouse-y')
    }
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div className="backdrop" aria-hidden="true" ref={container}>
      <svg className="backdrop-unlit">
        <pattern id="unlit" width={CELL_WIDTH} height={CELL_HEIGHT} patternUnits="userSpaceOnUse">
          <Digits path={segmentPaths('8').lit} />
        </pattern>
        <rect width="100%" height="100%" fill="url(#unlit)" />
      </svg>
      <svg className="backdrop-lit">
        <pattern
          id="lit"
          width={COLUMNS * CELL_WIDTH}
          height={ROWS * CELL_HEIGHT}
          patternUnits="userSpaceOnUse"
        >
          <Digits path={HIDDEN} />
        </pattern>
        <rect width="100%" height="100%" fill="url(#lit)" />
      </svg>
    </div>
  )
}

function Digits({ path }: { path: string }) {
  return <path transform={`translate(12 15) scale(${SCALE})`} d={path} />
}
