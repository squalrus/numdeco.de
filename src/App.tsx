import { useState } from 'react'
import { generateDeck } from './decks/deck'
import { endIfTimeUp, startGame, submitAnswer, type Game } from './game/game'
import { MODES, type ModeId } from './game/modes'
import { PlayScreen } from './game/PlayScreen'
import { ResultScreen } from './game/ResultScreen'
import { StartScreen } from './game/StartScreen'
import { initialRuleset, RulesetSelect } from './settings/RulesetSelect'
import { ThemeToggle } from './settings/ThemeToggle'

export function App() {
  const [rulesetId, setRulesetId] = useState(initialRuleset)
  const [modeId, setModeId] = useState<ModeId>('practice')
  const [game, setGame] = useState<Game>()
  const leaveGame = () => setGame(undefined)

  function start(id: ModeId) {
    const { settings, limits } = MODES[id]
    setModeId(id)
    setGame(startGame(generateDeck({ ...settings, rulesetId }), limits, performance.now()))
  }

  function submit(digits: string) {
    const now = performance.now()
    setGame((current) => current && submitAnswer(current, digits, now))
  }

  function checkTime() {
    const now = performance.now()
    setGame((current) => current && endIfTimeUp(current, now))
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
            leaveGame()
          }}
        />
        <ThemeToggle />
      </header>
      <main className="app">
        {!game ? (
          <StartScreen preferred={modeId} onStart={start} />
        ) : game.finishedAt === undefined ? (
          <PlayScreen game={game} onSubmit={submit} onTimeUp={checkTime} onQuit={leaveGame} />
        ) : (
          <ResultScreen game={game} onPlayAgain={() => start(modeId)} onChangeMode={leaveGame} />
        )}
      </main>
    </>
  )
}
