import { useState } from 'react'
import { DigitEntry } from './entry/DigitEntry'
import { numberToWords, RULESETS } from './numbers/numberToWords'
import { initialRuleset, RulesetSelect } from './settings/RulesetSelect'
import { ThemeToggle } from './settings/ThemeToggle'

// One fixed number to try the keypad with, until rounds and decks exist.
const SAMPLE = 654_321

export function App() {
  const [rulesetId, setRulesetId] = useState(initialRuleset)
  const [message, setMessage] = useState('')
  const ruleset = RULESETS[rulesetId]

  return (
    <>
      <header className="settings">
        <RulesetSelect
          value={rulesetId}
          onChange={(id) => {
            setRulesetId(id)
            setMessage('')
          }}
        />
        <ThemeToggle />
      </header>
      <main className="app">
        <h1>numdeco.de</h1>
        <p className="prompt" lang={ruleset.language}>
          {numberToWords(SAMPLE, ruleset)}
        </p>
        {/* The key starts a fresh entry when the ruleset changes. */}
        <DigitEntry
          key={rulesetId}
          onSubmit={(digits) => setMessage(digits === String(SAMPLE) ? 'Correct' : 'Try again')}
        />
        <p className="message" role="status">
          {message}
        </p>
      </main>
    </>
  )
}
