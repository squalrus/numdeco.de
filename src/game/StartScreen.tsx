import { dailyScore, formatDay } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { MODE_IDS, MODES, type ModeId } from './modes'

interface StartScreenProps {
  /** The mode that Enter starts. */
  preferred: ModeId
  onStart: (id: ModeId) => void
  onDaily: () => void
  onIntro: () => void
}

export function StartScreen({ preferred, onStart, onDaily, onIntro }: StartScreenProps) {
  const today = useToday()
  const score = dailyScore(today)
  return (
    <>
      <p>Read the number. Type the digits.</p>
      <div className="modes">
        <button type="button" className="big-button daily" onClick={onDaily}>
          Daily deck{' '}
          <small>
            {formatDay(today)}
            {score !== undefined && ` · ${score} points`}
          </small>
        </button>
        {MODE_IDS.map((id) => (
          <button
            key={id}
            type="button"
            className="big-button"
            autoFocus={id === preferred}
            onClick={() => onStart(id)}
          >
            {MODES[id].name}
          </button>
        ))}
      </div>
      <button type="button" className="quiet-button" onClick={onIntro}>
        How it works
      </button>
    </>
  )
}
