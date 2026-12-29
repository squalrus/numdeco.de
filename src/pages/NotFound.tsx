import { SegmentDisplay } from '../display/SegmentDisplay'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { useText } from '../text/text'
import './Pages.css'

interface NotFoundProps {
  onHome: () => void
  onPractice: () => void
}

export function NotFound({ onHome, onPractice }: NotFoundProps) {
  const t = useText()
  const ruleset = RULESETS[t.locale === 'de' ? 'german' : 'englishGermanRules']
  return (
    <div className="not-found">
      <h1>{numberToWords(404, ruleset)}</h1>
      <div className="not-found-digits">
        <SegmentDisplay digits="404" />
      </div>
      <p className="lead">{t.notFound.text}</p>
      <div className="column">
        <button type="button" className="button primary" autoFocus onClick={onHome}>
          {t.backToStart}
        </button>
        <button type="button" className="button text" onClick={onPractice}>
          {t.notFound.practice}
        </button>
      </div>
    </div>
  )
}
