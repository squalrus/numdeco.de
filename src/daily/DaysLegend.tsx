import { useState, type ReactNode } from 'react'
import { MarkIcon, MARKS } from '../results/RunPattern'
import { Dialog } from '../shell/Dialog'
import { FinishedIcon, HelpIcon, LikeIcon } from '../shell/icons'
import { useText } from '../text/text'
import './DaysLegend.css'

/** A button that explains everything on a day's tile, in a dialog, so the list stays clear. */
export function DaysLegend() {
  const t = useText()
  const { daily } = t
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button type="button" className="button text" aria-haspopup="dialog" onClick={() => setIsOpen(true)}>
        <HelpIcon size={18} />
        {daily.legend}
      </button>
      {isOpen && (
        <Dialog title={daily.legend} onClosed={() => setIsOpen(false)}>
          {() => (
            <div className="days-legend">
              <h3>{daily.days}</h3>
              <ul>
                <Entry text={daily.completed} symbol={<span className="day-swatch completed" />} />
                <Entry text={daily.missed} symbol={<span className="day-swatch missed" />} />
                <Entry text={daily.today} symbol={<span className="day-swatch today" />} />
              </ul>
              <h3>{daily.numbers}</h3>
              <p className="quiet">{daily.numbersHelp}</p>
              <ul>
                {MARKS.map((mark) => (
                  <Entry key={mark} text={daily[mark]} symbol={<span className="played-squares"><MarkIcon mark={mark} /></span>} />
                ))}
              </ul>
              <h3>{daily.everyone}</h3>
              <ul>
                <Entry text={daily.plays} symbol={<FinishedIcon size={20} />} />
                <Entry text={daily.likes} symbol={<LikeIcon size={20} />} />
                <Entry
                  text={daily.youToo}
                  symbol={
                    <span className="own">
                      <FinishedIcon size={20} on />
                      <LikeIcon size={20} on />
                    </span>
                  }
                />
              </ul>
            </div>
          )}
        </Dialog>
      )}
    </>
  )
}

function Entry({ symbol, text: [name, meaning] }: { symbol: ReactNode; text: readonly string[] }) {
  return (
    <li>
      <span className="legend-symbol" aria-hidden="true">
        {symbol}
      </span>
      <span>
        <b>{name}</b> <span className="quiet">{meaning}</span>
      </span>
    </li>
  )
}
