import { SegmentDisplay } from '../display/SegmentDisplay'
import { ignoreHeldKey } from '../entry/entryKeys'
import { InvitationDetails } from '../share/InvitationScreen'
import type { Invitation } from '../share/links'
import { useText } from '../text/text'
import { MovingWords } from './MovingWords'
import { EXAMPLE, SLIDES } from './slides'
import { StepBar } from './StepBar'
import './Intro.css'

interface IntroSlideProps {
  /** Which slide, counted from 0. */
  slide: number
  onStep: (step: number) => void
  /** Closes the intro and counts it as seen. */
  onClose: () => void
}

/** Teaches the two rules with a fixed example. The words move when a slide changes them. */
export function IntroSlide({ slide, onStep, onClose }: IntroSlideProps) {
  const t = useText()
  const current = SLIDES[slide]!
  const { title, text } = t.intro.slides[slide]!
  return (
    <div className="intro">
      <StepBar slide={slide} />
      <div className="intro-text" aria-live="polite">
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      <div className="intro-words">
        <MovingWords slide={current} />
      </div>
      <div className="intro-digits">
        <SegmentDisplay digits={String(EXAMPLE)} />
      </div>
      <div className="intro-buttons">
        <button
          type="button"
          className="button primary"
          autoFocus
          onClick={() => onStep(slide + 1)}
          onKeyDown={ignoreHeldKey}
        >
          {slide === SLIDES.length - 1 ? t.intro.tryThree : t.next}
        </button>
        <button type="button" className="button" onClick={onClose}>
          {t.intro.gotIt}
        </button>
      </div>
    </div>
  )
}

interface IntroDoneProps {
  /** The shared game that is waiting, if any. */
  invitation?: Invitation
  onReturn: () => void
  onPractice: () => void
  onHome: () => void
}

/** Leads from the last try-out number to a real game. */
export function IntroDone({ invitation, onReturn, onPractice, onHome }: IntroDoneProps) {
  const t = useText()
  return (
    <div className="column intro-done">
      <h1 className="title center">{t.intro.done}</h1>
      {invitation ? (
        <div className="card">
          <InvitationDetails invitation={invitation} />
        </div>
      ) : (
        <p className="lead">{t.intro.doneHelp}</p>
      )}
      <button
        type="button"
        className="button primary"
        autoFocus
        onClick={invitation ? onReturn : onPractice}
        // The Enter that sent the last answer must not start a game.
        onKeyDown={ignoreHeldKey}
      >
        {invitation ? t.intro.backToShared : t.playPractice}
      </button>
      <button type="button" className="button text" onClick={onHome}>
        {t.backToStart}
      </button>
    </div>
  )
}
