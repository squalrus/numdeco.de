import { SegmentDisplay } from '../display/SegmentDisplay'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import './Pages.css'

interface NotFoundProps {
  onHome: () => void
  onPractice: () => void
}

export function NotFound({ onHome, onPractice }: NotFoundProps) {
  return (
    <div className="not-found">
      <h1>{numberToWords(404, RULESETS.englishGermanRules)}</h1>
      <div className="not-found-digits">
        <SegmentDisplay digits="404" />
      </div>
      <p className="lead">You read it right. There’s just no page here.</p>
      <div className="column">
        <button type="button" className="button primary" autoFocus onClick={onHome}>
          Back to start
        </button>
        <button type="button" className="button text" onClick={onPractice}>
          Practice instead
        </button>
      </div>
    </div>
  )
}
