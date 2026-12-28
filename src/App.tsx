import { useState } from 'react'
import { generateDeck } from './decks/deck'
import { startGame, submitAnswer, type Game } from './game/game'
import { PlayScreen } from './game/PlayScreen'
import { PRACTICE_ROUNDS, PRACTICE_SETTINGS } from './game/practice'
import { ResultScreen } from './game/ResultScreen'
import { initialRuleset, RulesetSelect } from './settings/RulesetSelect'
import { ThemeToggle } from './settings/ThemeToggle'

export function App() {
  const [rulesetId, setRulesetId] = useState(initialRuleset)
  const [game, setGame] = useState<Game>()
  const playing = game !== undefined && game.finishedAt === undefined

  function start() {
    const deck = generateDeck({ ...PRACTICE_SETTINGS, rulesetId })
    setGame(startGame(deck, PRACTICE_ROUNDS, performance.now()))
  }

  function submit(digits: string) {
    const now = performance.now()
    setGame((current) => current && submitAnswer(current, digits, now))
  }

  return (
    <>
      <header className="settings">
        <h1>numdeco.de</h1>
        <RulesetSelect
          value={rulesetId}
          onChange={(id) => {
            setRulesetId(id)
            // A game keeps one ruleset, so changing it goes back to the start.
            setGame(undefined)
          }}
        />
        <ThemeToggle />
      </header>
      <main className="app">
        {playing ? (
          <PlayScreen game={game} onSubmit={submit} onQuit={() => setGame(undefined)} />
        ) : (
          <>
            {game ? <ResultScreen game={game} /> : <p>Read the number. Type the digits.</p>}
            <button
              key={game ? 'again' : 'start'}
              type="button"
              className="start-button"
              autoFocus
              onClick={start}
              // Holding Enter on the last answer must not skip the result.
              onKeyDown={(event) => {
                if (event.repeat) event.preventDefault()
              }}
            >
              {game ? 'Play again' : 'Start'}
            </button>
          </>
        )}
      </main>
    </>
  )
}
