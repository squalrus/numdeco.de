import { useState, type FormEvent } from 'react'
import { dayOfDeck, formatDay } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { gameRules } from '../game/titles'
import { readPasted, type Invitation } from '../share/links'
import { ClockIcon, CrossIcon } from '../shell/icons'
import { useText } from '../text/text'
import './DeckId.css'

interface PlayDeckScreenProps {
  onPlay: (invitation: Invitation) => void
  onPopular: () => void
  onBack: () => void
}

/** Lets a player type in a deck ID, or paste one or a shared link, to play that deck. */
export function PlayDeckScreen({ onPlay, onPopular, onBack }: PlayDeckScreenProps) {
  const t = useText()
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
      <h1 className="title">{t.playDeck.title}</h1>
      <label className="deck-field">
        {t.playDeck.field}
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
            {t.playDeck.wrong}
          </p>
        ) : opensOn ? (
          <p className="deck-wait">
            <ClockIcon />
            {t.playDeck.opensOn(formatDay(t, opensOn, today))}
          </p>
        ) : invitation ? (
          <p>{gameRules(t, invitation.deck, invitation.modeId)}</p>
        ) : (
          <p className="quiet">{t.playDeck.help}</p>
        )}
      </div>
      <button type="submit" className="button primary" aria-disabled={!ready}>
        {t.play}
      </button>
      <button type="button" className="button" onClick={onPopular}>
        {t.published.title}
      </button>
      <button type="button" className="button text" onClick={onBack}>
        {t.back}
      </button>
    </form>
  )
}
