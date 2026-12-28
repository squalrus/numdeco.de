import { useEffect, useState } from 'react'
import { SegmentDisplay } from '../display/SegmentDisplay'
import { Prompt } from '../numbers/Prompt'
import { MovingWords } from './MovingWords'
import { EXAMPLE, SLIDES } from './slides'
import { TryOut } from './TryOut'
import './Intro.css'

interface IntroProps {
  onPractice: () => void
  onExit: () => void
}

/** Teaches the two rules with a fixed example, then gives three numbers to try. */
export function Intro({ onPractice, onExit }: IntroProps) {
  const [{ slide, frame }, setPosition] = useState({ slide: 0, frame: 0 })
  const current = SLIDES[slide]
  const frames = current?.frames
  const shown = frames?.[frame]

  useEffect(() => {
    if (!frames || frame >= frames.length - 1) return
    const timer = setTimeout(() => setPosition({ slide, frame: frame + 1 }), frames[frame]!.ms)
    return () => clearTimeout(timer)
  }, [frames, slide, frame])

  const goTo = (next: number) => setPosition({ slide: next, frame: 0 })

  if (!current) {
    return <TryOut onPractice={onPractice} onBack={() => goTo(SLIDES.length - 1)} onExit={onExit} />
  }

  return (
    <div className="play intro">
      <div className="intro-text" aria-live="polite">
        <h2>{current.title}</h2>
        <p>{current.text}</p>
      </div>
      {shown ? (
        <MovingWords frame={shown} />
      ) : (
        <Prompt challenge={{ value: EXAMPLE, rulesetId: 'german' }} />
      )}
      {/* Always takes up space, so the words stay put between slides. */}
      <div className="intro-digits">
        {shown?.digits !== undefined && <SegmentDisplay digits={shown.digits} />}
      </div>
      <button
        type="button"
        className="big-button"
        autoFocus
        onClick={() => goTo(slide + 1)}
        onKeyDown={(event) => {
          // Holding Enter must not race through the slides.
          if (event.repeat) event.preventDefault()
        }}
      >
        {slide === SLIDES.length - 1 ? 'Try it' : 'Next'}
      </button>
      <button
        type="button"
        className="quiet-button"
        onClick={() => (slide === 0 ? onExit() : goTo(slide - 1))}
      >
        Back
      </button>
    </div>
  )
}
