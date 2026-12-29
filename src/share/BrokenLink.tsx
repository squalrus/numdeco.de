import { SegmentDisplay } from '../display/SegmentDisplay'
import { useText } from '../text/text'
import './Share.css'

interface BrokenLinkProps {
  onPlay: () => void
  onDecline: () => void
}

/** Shown when a shared link can't be read. */
export function BrokenLink({ onPlay, onDecline }: BrokenLinkProps) {
  const t = useText()
  return (
    <div className="column">
      <div className="big-digits broken-digits">
        <SegmentDisplay digits="404" spoken="" />
      </div>
      <h1 className="title center">{t.share.broken}</h1>
      <p className="lead">
        {t.share.brokenHelp}
      </p>
      <button type="button" className="button primary" autoFocus onClick={onPlay}>
        {t.share.newGame}
      </button>
      <button type="button" className="button text" onClick={onDecline}>
        {t.backToStart}
      </button>
    </div>
  )
}
