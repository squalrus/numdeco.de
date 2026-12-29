import { useText } from '../text/text'
import { SLIDES } from './slides'

/** Shows which slide this is, next to an always visible Skip. */
export function StepBar({ slide, onSkip }: { slide: number; onSkip: () => void }) {
  const t = useText()
  return (
    <div className="step-bar">
      <div className="steps" role="img" aria-label={t.intro.step(slide + 1, SLIDES.length)}>
        {SLIDES.map((_, i) => (
          <span key={i} className={i <= slide ? 'done' : undefined} />
        ))}
      </div>
      <button type="button" className="button text" onClick={onSkip}>
        {t.skip}
      </button>
    </div>
  )
}
