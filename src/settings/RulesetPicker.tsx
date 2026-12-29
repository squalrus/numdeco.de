import { useRef, useState, type ReactNode } from 'react'
import { numberToWords, RULESETS, type Language, type RulesetId } from '../numbers/numberToWords'
import { CheckIcon, DownIcon } from '../shell/icons'
import { useText } from '../text/text'
import { readSetting, saveSetting } from './storage'
import './RulesetPicker.css'

const RULESET_KEY = 'ruleset'
const DEFAULT_RULESET: RulesetId = 'englishGermanRules'
const EXAMPLE = 21

/** In the order they are offered. */
const OFFERED: readonly RulesetId[] = ['englishGermanRules', 'german', 'englishStandard']
const PLANNED = ['Dansk', 'Français']

/**
 * The ruleset for new games on a page in this language. The address alone decides the language;
 * the saved choice only picks between the two English rulesets.
 */
export function rulesetFor(language: Language): RulesetId {
  if (language === 'de') return 'german'
  return readSetting(RULESET_KEY) === 'englishStandard' ? 'englishStandard' : DEFAULT_RULESET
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
  const planned = PLANNED.filter(matches)
  const [long, short] = RULESETS[value].shortNames

  function save(id: RulesetId) {
    // German has only one ruleset, so choosing it keeps the English choice for later.
    if (RULESETS[id].language === 'en') saveSetting(RULESET_KEY, id)
  }

  function option(id: RulesetId, content: ReactNode) {
    const { language } = RULESETS[id]
    if (language !== t.locale) {
      return (
        <a href={addressFor(language)} hrefLang={language} onClick={() => save(id)}>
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
          save(id)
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
        className="ruleset-button"
        aria-haspopup="dialog"
        aria-label={t.picker.button(long)}
        onClick={() => {
          setFilter('')
          dialog.current?.showModal()
        }}
      >
        <span className="long-name">{long}</span>
        <span className="short-name">{short}</span>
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
            {planned.map((name) => (
              <li key={name} className="planned-language">
                <b>{name}</b> {t.comingSoon}
              </li>
            ))}
            {offered.length + planned.length === 0 && (
              <li className="planned-language">{t.picker.none}</li>
            )}
          </ul>
        </div>
      </dialog>
    </>
  )
}
