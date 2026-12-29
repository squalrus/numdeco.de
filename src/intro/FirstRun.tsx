import { SegmentDisplay } from '../display/SegmentDisplay'
import { CheckIcon } from '../shell/icons'
import { useText } from '../text/text'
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
  const t = useText()
  const slide = SLIDES[0]!
  return (
    <section className="first-run" aria-label={t.start.howItWorks}>
      <div className="first-run-heading">
        <h2>{t.start.howItWorks}</h2>
        <CheckIcon />
      </div>
      <div className="first-run-content">
        <StepBar slide={0} onSkip={onSkip} />
        <h3>{t.intro.slides[0]!.title}</h3>
        <MovingWords slide={slide} />
        <div className="intro-digits">
          <SegmentDisplay digits={String(EXAMPLE)} />
        </div>
        <button type="button" className="button primary" autoFocus onClick={onNext}>
          {t.next}
        </button>
      </div>
    </section>
  )
}
