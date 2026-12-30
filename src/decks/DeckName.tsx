import { useState } from 'react'
import { useText } from '../text/text'
import { MAX_NAME, saveMyDeck, type MyDeck } from './myDecks'

interface DeckNameProps {
  mine: MyDeck
  onChange: (mine: MyDeck) => void
}

/** Renames a deck as the player types. */
export function DeckName({ mine, onChange }: DeckNameProps) {
  const t = useText()
  const [name, setName] = useState(mine.name)
  return (
    <div className="deck-name">
      <label>
        {t.myDecks.name}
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
