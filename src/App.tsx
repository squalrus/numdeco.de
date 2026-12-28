import { useEffect, useState } from 'react'
import { dailyDeck, dailyScore, dayOf, dayOfDeck, saveDailyScore } from './daily/daily'
import { challengeAt, generateDeck, type Deck } from './decks/deck'
import { endIfTimeUp, startGame, submitAnswer, type Game } from './game/game'
import { MODES, type ModeId } from './game/modes'
import { PlayScreen } from './game/PlayScreen'
import { ResultScreen } from './game/ResultScreen'
import { StartScreen } from './game/StartScreen'
import { Intro } from './intro/Intro'
import { initialRuleset, RulesetSelect } from './settings/RulesetSelect'
import { ThemeToggle } from './settings/ThemeToggle'
import { InvitationScreen } from './share/InvitationScreen'
import { readLink } from './share/links'

export function App() {
  const [link, setLink] = useState(() => readLink(window.location.search))
  const [savedRuleset, setSavedRuleset] = useState(initialRuleset)
  const [modeId, setModeId] = useState<ModeId>('practice')
  const [game, setGame] = useState<Game>()
  const [showIntro, setShowIntro] = useState(false)

  const invitation = link === 'broken' ? undefined : link
  // A shared game brings its own language, without changing the player's saved choice.
  const rulesetId = (invitation && challengeAt(invitation.deck, 0)?.rulesetId) ?? savedRuleset

  // A daily deck opened from a friend's link counts as well.
  const day = game && modeId === 'practice' ? dayOfDeck(game.deck) : undefined
  const finalScore = game?.finishedAt === undefined ? undefined : game.score

  useEffect(() => {
    if (day !== undefined && finalScore !== undefined) saveDailyScore(day, finalScore)
  }, [day, finalScore])

  function play(deck: Deck, id: ModeId) {
    setModeId(id)
    setGame(startGame(deck, MODES[id].limits, performance.now()))
  }

  function start(id: ModeId) {
    leaveLink()
    setShowIntro(false)
    play(generateDeck({ ...MODES[id].settings, rulesetId }), id)
  }

  function startDaily() {
    leaveLink()
    play(dailyDeck(dayOf(new Date()), rulesetId), 'practice')
  }

  function playInvitation() {
    if (invitation) play(invitation.deck, invitation.modeId)
  }

  function leaveLink() {
    if (link === undefined) return
    setLink(undefined)
    window.history.replaceState(null, '', window.location.pathname)
  }

  function goToStart() {
    leaveLink()
    setShowIntro(false)
    setGame(undefined)
  }

  function openIntro() {
    leaveLink()
    setShowIntro(true)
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
            setSavedRuleset(id)
            // A game keeps one ruleset, so changing it goes back to the start.
            goToStart()
          }}
        />
        <ThemeToggle />
      </header>
      <main className="app">
        {game?.finishedAt !== undefined ? (
          <ResultScreen
            game={game}
            modeId={modeId}
            scoreToBeat={invitation?.scoreToBeat}
            daily={day === undefined ? undefined : { day, firstScore: dailyScore(day) ?? game.score }}
            onPlayAgain={
              invitation || day !== undefined
                ? () => play(game.deck, modeId)
                : () => start(modeId)
            }
            onChangeMode={goToStart}
          />
        ) : game ? (
          <PlayScreen
            game={game}
            onSubmit={submit}
            onTimeUp={checkTime}
            onQuit={() => setGame(undefined)}
          />
        ) : invitation ? (
          <InvitationScreen invitation={invitation} onPlay={playInvitation} onDecline={goToStart} />
        ) : showIntro ? (
          <Intro onPractice={() => start('practice')} onExit={goToStart} />
        ) : (
          <>
            {link === 'broken' && <p role="alert">That link doesn't work. Try a new game instead.</p>}
            <StartScreen preferred={modeId} onStart={start} onDaily={startDaily} onIntro={openIntro} />
          </>
        )}
      </main>
    </>
  )
}
