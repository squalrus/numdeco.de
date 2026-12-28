import { SLIDES } from './slides'

/** Shows which slide this is, next to an always visible Skip. */
export function StepBar({ slide, onSkip }: { slide: number; onSkip: () => void }) {
  return (
    <div className="step-bar">
      <div className="steps" role="img" aria-label={`Step ${slide + 1} of ${SLIDES.length}`}>
        {SLIDES.map((_, i) => (
          <span key={i} className={i <= slide ? 'done' : undefined} />
        ))}
      </div>
      <button type="button" className="button text" onClick={onSkip}>
        Skip
      </button>
    </div>
  )
}
