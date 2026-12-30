import { useState } from 'react'
import { gameTitle } from '../game/titles'
import { SaveIcon } from '../shell/icons'
import { useText } from '../text/text'
import { countUsage } from '../usage/usage'
import { deckId, formatDeckId, type DeckInMode } from './ids'
import { MAX_NAME, myDecks, newKey, saveMyDeck, type MyDeck } from './myDecks'
import { tellDeck } from './publishedDecks'
import './MyDecks.css'

/** Keeps any deck, such as a friend's, under My decks. Once saved, it can be given a name. */
export function SaveDeck({ deck, modeId }: DeckInMode) {
  const t = useText()
  const id = deckId(deck, modeId)
  const find = () => myDecks().find((mine) => deckId(mine.deck, mine.modeId) === id)
  const [mine, setMine] = useState(find)

  function save() {
    const title = gameTitle(t, deck, modeId)
    // Other titles are the same for every deck of their kind, so this tells them apart.
    const name = title === t.modes[modeId] ? `${title} ${formatDeckId(id)}` : title
    saveMyDeck({ key: newKey(myDecks()), name, deck, modeId, built: false })
    countUsage({ event: 'deckSaved' })
    tellDeck(id, 'saved')
    setMine(find())
  }

  return mine ? (
    <DeckName mine={mine} label={t.myDecks.savedAs} onChange={setMine} />
  ) : (
    <button type="button" className="button text" onClick={save}>
      <SaveIcon />
      {t.myDecks.save}
    </button>
  )
}

interface DeckNameProps {
  mine: MyDeck
  label: string
  onChange: (mine: MyDeck) => void
}

/** Renames a deck as the player types. */
export function DeckName({ mine, label, onChange }: DeckNameProps) {
  const t = useText()
  const [name, setName] = useState(mine.name)
  return (
    <div className="deck-name">
      <label>
        {label}
        <input
          className="field"
          value={name}
          maxLength={MAX_NAME}
          autoComplete="off"
          aria-describedby="name-help"
          onChange={(event) => {
            setName(event.target.value)
            // An empty name keeps the last one.
            const trimmed = event.target.value.trim()
            if (!trimmed) return
            const next = { ...mine, name: trimmed }
            saveMyDeck(next)
            onChange(next)
          }}
        />
      </label>
      <p id="name-help" className="quiet">
        {t.myDecks.nameHelp}
      </p>
    </div>
  )
}
