import { SegmentDisplay } from '../display/SegmentDisplay'
import { ignoreHeldKey } from '../entry/entryKeys'
import { CheckIcon } from '../shell/icons'
import { useText } from '../text/text'
import { MovingWords } from './MovingWords'
import { EXAMPLE, SLIDES } from './slides'
import { StepBar } from './StepBar'
import './Intro.css'

interface IntroCardProps {
  /** Which slide, counted from 0. */
  slide: number
  onSlide: (slide: number) => void
  /** Leads on from the last slide. */
  onTryOut: () => void
  /** Closes the card and counts the intro as seen. */
  onSkip: () => void
}

/** The intro's slides in a small card, for the start screen. */
export function IntroCard({ slide, onSlide, onTryOut, onSkip }: IntroCardProps) {
  const t = useText()
  const { title, text } = t.intro.slides[slide]!
  const isLast = slide === SLIDES.length - 1
  return (
    <section className="intro-card" aria-labelledby="intro-title">
      <div className="intro-card-heading">
        <h2 id="intro-title">{t.start.howItWorks}</h2>
        <CheckIcon />
      </div>
      <div className="intro-card-content">
        <div className="intro-card-steps">
          <StepBar slide={slide} />
          <button type="button" className="button text" onClick={onSkip}>
            {t.intro.skip}
          </button>
        </div>
        <div className="intro-card-text" aria-live="polite">
          <h3>{title}</h3>
          {/* The first title says it all. Later ones come twice, and only the text tells them apart. */}
          {slide > 0 && <p>{text}</p>}
        </div>
        <div className="intro-card-words">
          <MovingWords slide={SLIDES[slide]!} />
        </div>
        <SegmentDisplay digits={String(EXAMPLE)} />
        <button
          type="button"
          className="button primary"
          autoFocus
          onClick={() => (isLast ? onTryOut() : onSlide(slide + 1))}
          onKeyDown={ignoreHeldKey}
        >
          {isLast ? t.intro.tryThree : t.next}
        </button>
      </div>
    </section>
  )
}
