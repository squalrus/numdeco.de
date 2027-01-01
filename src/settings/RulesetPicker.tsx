import { useState, type ReactNode } from 'react'
import { numberToWords, RULESETS, type Language, type RulesetId } from '../numbers/numberToWords'
import { Dialog } from '../shell/Dialog'
import { CheckIcon, LanguageIcon } from '../shell/icons'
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

/** Chooses the language of the numbers, and of the interface with it, in a dialog, which has room for many more. It's a row of the menu. */
export function RulesetPicker({ value, onChange, addressFor }: RulesetPickerProps) {
  const t = useText()
  const [isOpen, setIsOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const matches = (name: string) => name.toLowerCase().includes(filter.trim().toLowerCase())
  const offered = OFFERED.filter((id) => matches(RULESETS[id].name))
  const { name } = RULESETS[value]

  function option(id: RulesetId, content: ReactNode, close: () => void) {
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
          close()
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
        aria-haspopup="dialog"
        aria-label={t.picker.button(name)}
        onClick={() => {
          setFilter('')
          setIsOpen(true)
        }}
      >
        <LanguageIcon />
        {t.picker.title} <span className="menu-value">{name}</span>
      </button>
      {isOpen && (
        <Dialog title={t.picker.title} onClosed={() => setIsOpen(false)}>
          {(close) => (
            <>
              <input
                className="field"
                aria-label={t.picker.find}
                placeholder={t.picker.find}
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              />
              <ul className="ruleset-list">
                {offered.map((id) => (
                  <li key={id}>
                    {option(
                      id,
                      <span>
                        <b>{RULESETS[id].name}</b>{' '}
                        <span lang={RULESETS[id].language}>{numberToWords(EXAMPLE, RULESETS[id])}</span> ={' '}
                        {EXAMPLE}
                      </span>,
                      close,
                    )}
                  </li>
                ))}
                {offered.length === 0 && <li className="no-language">{t.picker.none}</li>}
              </ul>
            </>
          )}
        </Dialog>
      )}
    </>
  )
}
