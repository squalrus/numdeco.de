import { useState, type FormEvent } from 'react'
import { dayOfDeck, formatDay } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { gameRules } from '../game/titles'
import { readPasted, type Invitation } from '../share/links'
import { ClockIcon, CrossIcon } from '../shell/icons'
import './DeckId.css'

interface PlayDeckScreenProps {
  onPlay: (invitation: Invitation) => void
  onBack: () => void
}

/** Lets a player type in a deck ID, or paste one or a shared link, to play that deck. */
export function PlayDeckScreen({ onPlay, onBack }: PlayDeckScreenProps) {
  const today = useToday()
  const [text, setText] = useState('')
  const [tried, setTried] = useState(false)

  const invitation = readPasted(text)
  const day = invitation && dayOfDeck(invitation.deck)
  const opensOn = day !== undefined && day > today ? day : undefined
  const ready = invitation !== undefined && !opensOn
  // Someone still typing hasn't made a mistake yet.
  const isLongEnough = text.replace(/[\s-]/g, '').length >= 8
  const isWrong = !invitation && text !== '' && (tried || isLongEnough)

  function submit(event: FormEvent) {
    event.preventDefault()
    setTried(true)
    if (ready) onPlay(invitation)
  }

  return (
    <form className="column deck-form" onSubmit={submit}>
      <h1 className="title">Play a deck</h1>
      <label className="deck-field">
        Deck ID or link
        <input
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
          value={text}
          onChange={(event) => {
            setText(event.target.value.trim())
            setTried(false)
          }}
          aria-invalid={isWrong}
          aria-describedby="deck-help"
        />
      </label>
      <div id="deck-help" role="status">
        {isWrong ? (
          <p className="deck-problem">
            <CrossIcon size={14} />
            No deck has this ID. Check it for typos.
          </p>
        ) : opensOn ? (
          <p className="deck-wait">
            <ClockIcon />
            This daily deck opens on {formatDay(opensOn, today)}
          </p>
        ) : invitation ? (
          <p>{gameRules(invitation.deck, invitation.modeId)}</p>
        ) : (
          <p className="quiet">A deck ID has 8 letters and digits. You can also paste a link.</p>
        )}
      </div>
      <button type="submit" className="button primary" aria-disabled={!ready}>
        Play
      </button>
      <button type="button" className="button text" onClick={onBack}>
        Back
      </button>
    </form>
  )
}
