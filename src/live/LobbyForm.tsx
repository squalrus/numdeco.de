import { useState, type FormEvent } from 'react'
import { readSetting, saveSetting } from '../settings/storage'
import { BackButton } from '../shell/BackButton'
import { useText } from '../text/text'
import { countUsage } from '../usage/usage'
import type { Membership } from './membership'
import { CODE_LENGTH, MAX_NAME_LENGTH, parseLobbyCode, parseName, type Role } from './protocol'
import { createLobby, type CreateProblem } from './server'
import './Live.css'

interface LobbyFormProps {
  /** The lobby someone was invited to. Without one, they can create a lobby or type in a code. */
  code?: string
  onEnter: (membership: Membership) => void
  onBack: () => void
}

type Problem = CreateProblem | 'name' | 'code'

const NAME_KEY = 'playerName'

/** The name last used in a lobby. */
export const savedName = () => readSetting(NAME_KEY) ?? undefined

/** Asks for a name, and creates a lobby or joins one. */
export function LobbyForm({ code: invitedTo, onEnter, onBack }: LobbyFormProps) {
  const t = useText()
  const [name, setName] = useState(() => savedName() ?? '')
  const [role, setRole] = useState<Role>('player')
  const [codeText, setCodeText] = useState('')
  const [problem, setProblem] = useState<Problem>()
  const [isCreating, setIsCreating] = useState(false)

  /** The name, tidied and saved for next time. */
  function takeName(): string | undefined {
    const tidy = parseName(name)
    if (tidy === undefined) setProblem('name')
    else saveSetting(NAME_KEY, tidy)
    return tidy
  }

  function join(code: string | undefined) {
    const name = takeName()
    if (name === undefined) return
    if (code === undefined) setProblem('code')
    else onEnter({ code, name, role })
  }

  async function create() {
    const name = takeName()
    if (name === undefined || isCreating) return
    setProblem(undefined)
    setIsCreating(true)
    const created = await createLobby({ name, role })
    setIsCreating(false)
    if (typeof created === 'string') setProblem(created)
    else {
      countUsage({ event: 'lobbyCreated' })
      onEnter({ ...created, name, role })
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (invitedTo !== undefined) join(invitedTo)
    // Enter joins if there is a code, so nobody creates a lobby by accident.
    else if (codeText !== '') join(parseLobbyCode(codeText))
    else void create()
  }

  return (
    <form className="column lobby-form" onSubmit={submit} noValidate>
      <h1 className="title">{invitedTo === undefined ? t.lobby.title : t.lobby.join(invitedTo.toUpperCase())}</h1>
      <label className="lobby-field">
        {t.lobby.name}
        <input
          className="field"
          autoComplete="nickname"
          autoFocus
          maxLength={MAX_NAME_LENGTH}
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setProblem(undefined)
          }}
          aria-invalid={problem === 'name'}
          aria-describedby="lobby-problem"
        />
      </label>
      <label className="lobby-watch">
        <input
          type="checkbox"
          checked={role === 'spectator'}
          onChange={(event) => setRole(event.target.checked ? 'spectator' : 'player')}
        />
        <span>
          {t.lobby.watchOnly}
          <small>{t.lobby.watchHelp}</small>
        </span>
      </label>
      <p id="lobby-problem" className="lobby-problem" role="alert">
        {problem && t.lobby.problems[problem]}
      </p>
      {invitedTo !== undefined ? (
        <button type="submit" className="button primary">
          {t.lobby.joinButton}
        </button>
      ) : (
        <>
          <button type="button" className="button primary" aria-disabled={isCreating} onClick={() => void create()}>
            {isCreating ? t.lobby.creating : t.lobby.create}
          </button>
          <div className="lobby-code-entry">
            <label className="lobby-field">
              {t.lobby.haveCode}
              <input
                className="field code-input"
                autoComplete="off"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                placeholder={'–'.repeat(CODE_LENGTH)}
                value={codeText}
                onChange={(event) => {
                  setCodeText(codeIn(event.target.value))
                  setProblem(undefined)
                }}
                aria-invalid={problem === 'code'}
                aria-describedby="lobby-problem"
              />
            </label>
            <button type="submit" className="button" aria-disabled={codeText === ''}>
              {t.lobby.joinButton}
            </button>
          </div>
        </>
      )}
      {/* The navigation leads away from the page itself, but someone invited came from outside. */}
      {invitedTo !== undefined && <BackButton onClick={onBack} toStart />}
    </form>
  )
}

/** What the field keeps: no more than a code's length, taken from the end of a pasted link. */
function codeIn(text: string): string {
  const end = text.trim().replace(/\/$/, '').split('/').at(-1) ?? ''
  return end.replace(/[\s-]/g, '').slice(0, CODE_LENGTH)
}
