import { SegmentDisplay } from '../display/SegmentDisplay'
import { CheckIcon } from '../shell/icons'
import { MovingWords } from './MovingWords'
import { EXAMPLE, SLIDES } from './slides'
import { StepBar } from './StepBar'
import './Intro.css'

interface FirstRunProps {
  onNext: () => void
  onSkip: () => void
}

/** The first slide, already open on the start screen of someone who hasn't seen the intro. */
export function FirstRun({ onNext, onSkip }: FirstRunProps) {
  const slide = SLIDES[0]!
  return (
    <section className="first-run" aria-label="How it works">
      <div className="first-run-heading">
        <h2>How it works</h2>
        <CheckIcon />
      </div>
      <div className="first-run-content">
        <StepBar slide={0} onSkip={onSkip} />
        <h3>{slide.title}</h3>
        <MovingWords slide={slide} />
        <div className="intro-digits">
          <SegmentDisplay digits={String(EXAMPLE)} />
        </div>
        <button type="button" className="button primary" autoFocus onClick={onNext}>
          Next
        </button>
      </div>
    </section>
  )
}
