import { useText } from '../text/text'
import { SLIDES } from './slides'

/** Shows which slide this is. */
export function StepBar({ slide }: { slide: number }) {
  const t = useText()
  return (
    <div className="steps" role="img" aria-label={t.intro.step(slide + 1, SLIDES.length)}>
      {SLIDES.map((_, i) => (
        <span key={i} className={i <= slide ? 'done' : undefined} />
      ))}
    </div>
  )
}
