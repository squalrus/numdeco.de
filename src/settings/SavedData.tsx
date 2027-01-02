import { useState } from 'react'
import { daysPlayed } from '../daily/daily'
import { likedDays } from '../daily/dayLikes'
import { readUnsent } from '../daily/unsent'
import { savedName } from '../live/LobbyForm'
import { useMembership } from '../live/membership'
import { readTotals } from '../results/totals'
import { Dialog } from '../shell/Dialog'
import { DataIcon } from '../shell/icons'
import { savedStars } from '../shell/useStars'
import { usePurse } from '../store/coins'
import { useText } from '../text/text'
import { clearSaved } from './clearSaved'
import './SavedData.css'

/** Shows what this browser has saved, and clears it, in a dialog. It's a row of the menu. */
export function SavedData() {
  const t = useText()
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setIsOpen(true)}>
        <DataIcon />
        {t.savedData.title}
      </button>
      {isOpen && (
        <Dialog title={t.savedData.title} onClosed={() => setIsOpen(false)}>
          {() => <SavedList />}
        </Dialog>
      )}
    </>
  )
}

/** Its own component, so nothing is read until the dialog is open. */
function SavedList() {
  const t = useText()
  const { savedData } = t
  const purse = usePurse()
  const membership = useMembership()
  const bought = purse.themes.length + purse.sounds.length
  const rows: readonly (readonly [name: string, value: number | string | undefined])[] = [
    [savedData.games, readTotals().counts.reduce((sum, count) => sum + count, 0)],
    [savedData.dailyDecks, daysPlayed().length],
    [savedData.likes, likedDays().length],
    [savedData.unsent, readUnsent().length],
    [savedData.coins, purse.coins],
    [savedData.bought, bought],
    [savedData.name, savedName()],
    [savedData.lobby, membership?.code.toUpperCase()],
    [t.shell.stars, savedStars()],
  ]
  // Only what there is, so a new player sees a short list.
  const saved = rows.filter(([, value]) => value)

  return (
    <div className="saved-data">
      <p>{savedData.help}</p>
      {saved.length === 0 ? (
        <p className="quiet">{savedData.nothing}</p>
      ) : (
        <dl>
          {saved.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{typeof value === 'number' ? value.toLocaleString(t.locale) : value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="quiet">{savedData.kept}</p>
      {saved.length > 0 && <ClearButton hasBought={bought > 0} />}
    </div>
  )
}

/** Asks first, because clearing can't be undone. */
function ClearButton({ hasBought }: { hasBought: boolean }) {
  const { savedData } = useText()
  /** Undefined until it has asked once. After that, the focus returns to the button. */
  const [isAsking, setIsAsking] = useState<boolean>()

  if (!isAsking) {
    return (
      <button type="button" className="button danger" autoFocus={isAsking === false} onClick={() => setIsAsking(true)}>
        {savedData.clear}
      </button>
    )
  }
  return (
    <div className="clear-question" role="alertdialog" aria-labelledby="clear-question" aria-describedby="clear-help">
      <p id="clear-question">
        <b>{savedData.question}</b>
      </p>
      <p id="clear-help">
        {savedData.noUndo}
        {hasBought && ` ${savedData.losesBought}`}
      </p>
      <div>
        <button type="button" className="button" autoFocus onClick={() => setIsAsking(false)}>
          {savedData.cancel}
        </button>
        <button
          type="button"
          className="button danger"
          onClick={() => {
            clearSaved()
            window.location.reload()
          }}
        >
          {savedData.confirm}
        </button>
      </div>
    </div>
  )
}
