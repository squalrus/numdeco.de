import { useRef, useState, type ReactNode } from 'react'
import { numberToWords, RULESETS, type Language, type RulesetId } from '../numbers/numberToWords'
import { CheckIcon, DownIcon } from '../shell/icons'
import { useText } from '../text/text'
import './RulesetPicker.css'

const EXAMPLE = 21

/** In the order they are offered. English (Standard) isn't, but old links and results still use it. */
const OFFERED: readonly RulesetId[] = ['englishGermanRules', 'german']

/** The ruleset for new games on a page in this language. */
export function rulesetFor(language: Language): RulesetId {
  return language === 'de' ? 'german' : 'englishGermanRules'
}

interface RulesetPickerProps {
  value: RulesetId
  /** Called for a ruleset in the page's own language. Any other one is a link to its address. */
  onChange: (id: RulesetId) => void
  /** Where this page is in another language. */
  addressFor: (language: Language) => string
}

/** Chooses the language of the numbers, and of the interface with it, in a dialog, which has room for many more. */
export function RulesetPicker({ value, onChange, addressFor }: RulesetPickerProps) {
  const t = useText()
  const dialog = useRef<HTMLDialogElement>(null)
  const [filter, setFilter] = useState('')
  const matches = (name: string) => name.toLowerCase().includes(filter.trim().toLowerCase())
  const offered = OFFERED.filter((id) => matches(RULESETS[id].name))
  const { name } = RULESETS[value]

  function option(id: RulesetId, content: ReactNode) {
    const { language } = RULESETS[id]
    if (language !== t.locale) {
      return (
        <a href={addressFor(language)} hrefLang={language}>
          {content}
        </a>
      )
    }
    return (
      <button
        type="button"
        aria-current={id === value}
        onClick={() => {
          dialog.current?.close()
          onChange(id)
        }}
      >
        {content}
        {id === value && <CheckIcon />}
      </button>
    )
  }

  return (
    <>
      <button
        type="button"
        className="header-button"
        aria-haspopup="dialog"
        aria-label={t.picker.button(name)}
        onClick={() => {
          setFilter('')
          dialog.current?.showModal()
        }}
      >
        {name}
        <DownIcon />
      </button>
      <dialog
        ref={dialog}
        className="ruleset-dialog"
        aria-label={t.picker.title}
        onClick={(event) => {
          // The dialog's own area is covered by its content, so this is a click beside it.
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className="ruleset-content">
          <div className="ruleset-heading">
            <h2>{t.picker.title}</h2>
            <button type="button" className="button text" onClick={() => dialog.current?.close()}>
              {t.close}
            </button>
          </div>
          <input
            className="field"
            aria-label={t.picker.find}
            placeholder={t.picker.find}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
          <ul>
            {offered.map((id) => (
              <li key={id}>
                {option(
                  id,
                  <span>
                    <b>{RULESETS[id].name}</b>{' '}
                    <span lang={RULESETS[id].language}>{numberToWords(EXAMPLE, RULESETS[id])}</span> ={' '}
                    {EXAMPLE}
                  </span>,
                )}
              </li>
            ))}
            {offered.length === 0 && <li className="no-language">{t.picker.none}</li>}
          </ul>
        </div>
      </dialog>
    </>
  )
}
