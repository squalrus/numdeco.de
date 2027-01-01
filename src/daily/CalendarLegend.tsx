import { useState, type ReactNode } from 'react'
import { MARKS } from '../results/RunPattern'
import { Dialog } from '../shell/Dialog'
import { FinishedIcon, HelpIcon, LikeIcon } from '../shell/icons'
import { useText } from '../text/text'
import { DayMarks } from './DayTile'
import './CalendarLegend.css'

/** A button that explains everything on a day's tile, in a dialog, so the calendar stays clear. */
export function CalendarLegend() {
  const t = useText()
  const { calendar } = t
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button type="button" className="button text" aria-haspopup="dialog" onClick={() => setIsOpen(true)}>
        <HelpIcon size={18} />
        {calendar.legend}
      </button>
      {isOpen && (
        <Dialog title={calendar.legend} onClosed={() => setIsOpen(false)}>
          {() => (
            <div className="calendar-legend">
              <h3>{calendar.days}</h3>
              <ul>
                <Entry text={calendar.completed} symbol={<span className="day-swatch completed" />} />
                <Entry text={calendar.missed} symbol={<span className="day-swatch missed" />} />
                <Entry text={calendar.today} symbol={<span className="day-swatch today" />} />
                <Entry text={calendar.future} symbol="31" />
              </ul>
              <h3>{calendar.numbers}</h3>
              <p className="quiet">{calendar.numbersHelp}</p>
              <ul>
                {MARKS.map((mark) => (
                  <Entry key={mark} text={calendar[mark]} symbol={<DayMarks marks={[mark]} />} />
                ))}
              </ul>
              <h3>{calendar.everyone}</h3>
              <ul>
                <Entry text={calendar.plays} symbol={<FinishedIcon size={20} />} />
                <Entry text={calendar.likes} symbol={<LikeIcon size={20} />} />
                <Entry
                  text={calendar.youToo}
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
