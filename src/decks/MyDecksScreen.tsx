import { useState } from 'react'
import { useText } from '../text/text'
import { myDecks, type MyDeck } from './myDecks'
import { DecksHeading, type DecksHeadingProps } from './DecksHeading'
import './MyDecks.css'

interface MyDecksScreenProps extends Pick<DecksHeadingProps, 'onOpen'> {
  /** Without a deck, it starts a new one. */
  onOpenDeck: (mine?: MyDeck) => void
}

/** Lists the decks the player built or saved, newest first. */
export function MyDecksScreen({ onOpenDeck, onOpen }: MyDecksScreenProps) {
  const t = useText()
  const [decks] = useState(() => myDecks().reverse())
  return (
    <div className="column my-decks">
      <DecksHeading current="myDecks" onOpen={onOpen} />
      {decks.length === 0 ? (
        <p className="quiet">{t.myDecks.none}</p>
      ) : (
        <ul>
          {decks.map((mine) => (
            <li key={mine.key}>
              <button type="button" onClick={() => onOpenDeck(mine)}>
                <b>{mine.name}</b>{' '}
                <small>
                  {!mine.built && `${t.myDecks.saved} · `}
                  {mine.deck.kind === 'picked' ? t.numbers(mine.deck.challenges.length) : t.modes[mine.modeId]}
                </small>
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="button" onClick={() => onOpenDeck()}>
        {t.myDecks.newDeck}
      </button>
    </div>
  )
}
