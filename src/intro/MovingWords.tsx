import { useLayoutEffect, useRef } from 'react'
import { WORDS, type Slide } from './slides'

const MOVE_MS = 600

/** Shows a slide's words. When they change place on the next slide, they move there. */
export function MovingWords({ slide }: { slide: Slide }) {
  const container = useRef<HTMLSpanElement>(null)
  const places = useRef(new Map<string, { x: number; y: number }>())
  const { words, gaps, marked = [] } = slide

  useLayoutEffect(() => {
    const before = places.current
    const after = new Map<string, { x: number; y: number }>()
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    for (const word of container.current!.querySelectorAll<HTMLElement>('[data-word]')) {
      const place = { x: word.offsetLeft, y: word.offsetTop }
      after.set(word.dataset.word!, place)
      if (still || before.size === 0) continue
      const old = before.get(word.dataset.word!)
      if (!old) {
        word.animate({ opacity: [0, 1] }, MOVE_MS)
      } else if (old.x !== place.x || old.y !== place.y) {
        word.animate(
          { transform: [`translate(${old.x - place.x}px, ${old.y - place.y}px)`, 'none'] },
          { duration: MOVE_MS, easing: 'ease-in-out' },
        )
      }
    }
    places.current = after
  }, [words, gaps])

  return (
    <p className="prompt" lang="en">
      <span className="visually-hidden">
        {words.map((id) => WORDS[id].text + (gaps ? WORDS[id].gap : '')).join('')}
      </span>
      <span className="moving-words" aria-hidden="true" ref={container}>
        {words.map((id) => (
          <span key={id} data-word={id} className={marked.includes(id) ? 'marked' : undefined}>
            {WORDS[id].text}
            {gaps && WORDS[id].gap && (
              <span className={gaps === 'marked' ? 'marked' : undefined}>{WORDS[id].gap}</span>
            )}
          </span>
        ))}
      </span>
    </p>
  )
}
