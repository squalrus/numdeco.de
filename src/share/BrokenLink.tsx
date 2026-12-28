import { SegmentDisplay } from '../display/SegmentDisplay'
import './Share.css'

interface BrokenLinkProps {
  onPlay: () => void
  onDecline: () => void
}

/** Shown when a shared link can't be read. */
export function BrokenLink({ onPlay, onDecline }: BrokenLinkProps) {
  return (
    <div className="column">
      <div className="big-digits broken-digits">
        <SegmentDisplay digits="404" spoken="" />
      </div>
      <h1 className="title center">That link doesn’t work</h1>
      <p className="lead">
        Part of it may be missing. Ask your friend to send it again, or pick another game.
      </p>
      <button type="button" className="button primary" autoFocus onClick={onPlay}>
        Play a new game
      </button>
      <button type="button" className="button text" onClick={onDecline}>
        Other games
      </button>
    </div>
  )
}
