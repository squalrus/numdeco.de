import { SegmentDisplay } from '../display/SegmentDisplay'
import { InvitationDetails } from '../share/InvitationScreen'
import type { Invitation } from '../share/links'
import { MovingWords } from './MovingWords'
import { EXAMPLE, SLIDES } from './slides'
import { StepBar } from './StepBar'
import './Intro.css'

interface IntroSlideProps {
  /** Which slide, counted from 0. */
  slide: number
  onStep: (step: number) => void
  onSkip: () => void
  /** Leaves without counting as seen. */
  onBack: () => void
  /** Set when a shared game is waiting. */
  onReturn?: () => void
}

/** Teaches the two rules with a fixed example. The words move when a slide changes them. */
export function IntroSlide({ slide, onStep, onSkip, onBack, onReturn }: IntroSlideProps) {
  const current = SLIDES[slide]!
  return (
    <div className="intro">
      {onReturn && <ReturnButton onClick={onReturn} />}
      <StepBar slide={slide} onSkip={onSkip} />
      <div className="intro-text" aria-live="polite">
        <h1>{current.title}</h1>
        <p>{current.text}</p>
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
          {slide === SLIDES.length - 1 ? 'Try three' : 'Next'}
        </button>
        <button
          type="button"
          className="button text"
          onClick={() => (slide === 0 ? onBack() : onStep(slide - 1))}
        >
          Back
        </button>
      </div>
    </div>
  )
}

/** Goes back to the game a friend shared. */
export function ReturnButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="button offer return-button" onClick={onClick}>
      Back to your shared game
    </button>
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
  return (
    <div className="column intro-done">
      <h1 className="title center">You’ve got it</h1>
      {invitation ? (
        <div className="card">
          <InvitationDetails invitation={invitation} />
        </div>
      ) : (
        <p className="lead">Three numbers down. A practice deck is ten, with no time limit.</p>
      )}
      <button
        type="button"
        className="button primary"
        autoFocus
        onClick={invitation ? onReturn : onPractice}
        // The Enter that sent the last answer must not start a game.
        onKeyDown={ignoreHeldKey}
      >
        {invitation ? 'Back to your shared game' : 'Play Practice'}
      </button>
      <button type="button" className="button text" onClick={onHome}>
        Back to start
      </button>
    </div>
  )
}

/** Holding Enter must not race through the steps. */
function ignoreHeldKey(event: React.KeyboardEvent) {
  if (event.repeat) event.preventDefault()
}
