import { ignoreHeldKey } from '../entry/entryKeys'
import { useText } from '../text/text'
import '../share/Share.css'

interface ReadyScreenProps {
  title: string
  text: string
  /** Makes How it works stand out for someone who hasn't seen it. */
  firstVisit: boolean
  onPlay: () => void
  /** Left out where there is no intro. */
  onIntro?: () => void
  onDecline: () => void
}

/** Comes before a game, because its clock starts at once. */
export function ReadyScreen({ title, text, firstVisit, onPlay, onIntro, onDecline }: ReadyScreenProps) {
  const t = useText()
  return (
    <div className="column">
      <h1 className="title center">{title}</h1>
      <p className="lead">{text}</p>
      <button type="button" className="button primary play-button" autoFocus onClick={onPlay} onKeyDown={ignoreHeldKey}>
        {t.play}
      </button>
      {onIntro && (
        <button type="button" className={firstVisit ? 'button offer' : 'button text how'} onClick={onIntro}>
          {t.share.newHere}
        </button>
      )}
      <button type="button" className="button text" onClick={onDecline}>
        {t.backToStart}
      </button>
    </div>
  )
}
