import { useEffect, useState } from 'react'
import { Calendar } from './daily/Calendar'
import { dailyDeck, dayOf, type Day } from './daily/daily'
import { challengeAt, generateDeck, type Deck } from './decks/deck'
import { endIfTimeUp, startGame, submitAnswer, type Game } from './game/game'
import { MODES, type ModeId } from './game/modes'
import { PlayScreen } from './game/PlayScreen'
import { ResultScreen } from './game/ResultScreen'
import { StartScreen } from './game/StartScreen'
import { IntroDone, IntroSlide } from './intro/Intro'
import { DONE_STEP, TRY_OUT_STEP } from './intro/slides'
import { TryOut } from './intro/TryOut'
import { About } from './pages/About'
import { NotFound } from './pages/NotFound'
import { recordedResult, recordResult, type RecordedResult } from './results/results'
import { SeedScreen } from './seed/SeedScreen'
import { initialRuleset, RulesetPicker } from './settings/RulesetPicker'
import { readSetting, saveSetting } from './settings/storage'
import { AlreadyPlayed } from './share/AlreadyPlayed'
import { BrokenLink } from './share/BrokenLink'
import { InvitationScreen } from './share/InvitationScreen'
import { readLink, type Invitation } from './share/links'
import { Shell } from './shell/Shell'

type View = 'start' | 'seed' | 'calendar' | 'about' | 'notFound' | 'brokenLink'

/** A deck waiting to be played: a friend's, or one of your own that you have played before. */
interface WaitingDeck extends Invitation {
  shared: boolean
}

interface Session {
  game: Game
  modeId: ModeId
  scoreToBeat?: number
  /** The deck's result from before this game, if it had one. */
  recorded?: RecordedResult
  /** Whether "Play again" repeats the same deck instead of making a new one. */
  repeats: boolean
}

const INTRO_KEY = 'introSeen'

export function App() {
  const [view, setView] = useState(initialView)
  const [waiting, setWaiting] = useState(sharedDeck)
  const [session, setSession] = useState<Session>()
  // Slides, then the try-out, then the end. Undefined while the intro is closed.
  const [introStep, setIntroStep] = useState<number>()
  const [introSeen, setIntroSeen] = useState(() => readSetting(INTRO_KEY) !== null)
  const [savedRuleset, setSavedRuleset] = useState(initialRuleset)
  const [lastMode, setLastMode] = useState<ModeId>('practice')

  // A shared game brings its own language, without changing the player's saved choice.
  const rulesetId =
    (waiting?.shared ? challengeAt(waiting.deck, 0)?.rulesetId : undefined) ?? savedRuleset

  useEffect(() => {
    if (session) recordResult(session.game, session.modeId)
  }, [session])

  function play(deck: Deck, modeId: ModeId, repeats: boolean, scoreToBeat?: number) {
    setLastMode(modeId)
    setIntroStep(undefined)
    setSession({
      game: startGame(deck, MODES[modeId].limits, performance.now()),
      modeId,
      scoreToBeat,
      recorded: recordedResult(deck, modeId),
      repeats,
    })
  }

  function start(modeId: ModeId) {
    leavePage()
    play(generateDeck({ ...MODES[modeId].settings, rulesetId }), modeId, false)
  }

  /** Plays a deck the player picked, or shows its score first if it has one. */
  function open(deck: Deck, modeId: ModeId) {
    if (recordedResult(deck, modeId)) setWaiting({ deck, modeId, shared: false })
    else play(deck, modeId, true)
  }

  const openDay = (day: Day) => open(dailyDeck(day, rulesetId), 'practice')

  function playWaiting() {
    if (waiting) play(waiting.deck, waiting.modeId, true, waiting.scoreToBeat)
  }

  /** Drops a shared link, and the address of any other page. */
  function leavePage() {
    setWaiting(undefined)
    setView('start')
    if (window.location.pathname !== '/' || window.location.search !== '') {
      window.history.replaceState(null, '', '/')
    }
  }

  function goToStart() {
    leavePage()
    setIntroStep(undefined)
    setSession(undefined)
  }

  function markIntroSeen() {
    saveSetting(INTRO_KEY, '1')
    setIntroSeen(true)
  }

  // Back to the shared game or the start screen, whichever is underneath.
  const closeIntro = () => setIntroStep(undefined)

  function skipIntro() {
    markIntroSeen()
    closeIntro()
  }

  function updateGame(change: (game: Game) => Game) {
    setSession((current) => {
      if (!current) return current
      const game = change(current.game)
      return game === current.game ? current : { ...current, game }
    })
  }

  function submit(digits: string) {
    const now = performance.now()
    updateGame((game) => submitAnswer(game, digits, now))
  }

  function checkTime() {
    const now = performance.now()
    updateGame((game) => endIfTimeUp(game, now))
  }

  // Playing has no header or footer, so nothing distracts from the number.
  if (session && session.game.finishedAt === undefined) {
    return (
      <PlayScreen
        // A new game starts with a fresh screen.
        key={session.game.startedAt}
        game={session.game}
        modeId={session.modeId}
        onSubmit={submit}
        onTimeUp={checkTime}
        onQuit={() => setSession(undefined)}
      />
    )
  }
  const returnToShared = waiting?.shared ? closeIntro : undefined
  if (!session && introStep === TRY_OUT_STEP) {
    return (
      <TryOut
        onDone={() => {
          markIntroSeen()
          setIntroStep(DONE_STEP)
        }}
        onBack={() => setIntroStep(TRY_OUT_STEP - 1)}
        onSkip={skipIntro}
        onReturn={returnToShared}
      />
    )
  }

  function screen() {
    if (session) {
      const { game, modeId, scoreToBeat, recorded, repeats } = session
      return (
        <ResultScreen
          game={game}
          modeId={modeId}
          scoreToBeat={scoreToBeat}
          recorded={recorded}
          onPlayAgain={() =>
            repeats ? play(game.deck, modeId, true, scoreToBeat) : start(modeId)
          }
          onChangeMode={goToStart}
        />
      )
    }
    if (introStep === DONE_STEP) {
      return (
        <IntroDone
          invitation={waiting?.shared ? waiting : undefined}
          onReturn={closeIntro}
          onPractice={() => start('practice')}
          onHome={goToStart}
        />
      )
    }
    if (introStep !== undefined) {
      return (
        <IntroSlide
          slide={introStep}
          onStep={setIntroStep}
          onSkip={skipIntro}
          onBack={closeIntro}
          onReturn={returnToShared}
        />
      )
    }
    if (waiting) {
      const recorded = recordedResult(waiting.deck, waiting.modeId)
      return recorded ? (
        <AlreadyPlayed
          invitation={waiting}
          recorded={recorded}
          onPlay={playWaiting}
          onDecline={goToStart}
        />
      ) : (
        <InvitationScreen
          invitation={waiting}
          firstVisit={!introSeen}
          onPlay={playWaiting}
          onIntro={() => setIntroStep(0)}
          onDecline={goToStart}
        />
      )
    }
    switch (view) {
      case 'about':
        return <About />
      case 'notFound':
        return <NotFound onHome={goToStart} onPractice={() => start('practice')} />
      case 'brokenLink':
        return <BrokenLink onPlay={() => start('practice')} onDecline={goToStart} />
      case 'seed':
        return (
          <SeedScreen
            onPlay={(seed, modeId) =>
              open(generateDeck({ ...MODES[modeId].settings, rulesetId }, seed), modeId)
            }
            onBack={goToStart}
          />
        )
      case 'calendar':
        return <Calendar onOpen={openDay} onBack={goToStart} />
      case 'start':
        return (
          <StartScreen
            firstVisit={!introSeen}
            preferred={lastMode}
            onStart={start}
            onDaily={() => openDay(dayOf(new Date()))}
            onSeed={() => setView('seed')}
            onCalendar={() => setView('calendar')}
            onIntro={setIntroStep}
            onSkipIntro={skipIntro}
          />
        )
    }
  }

  const onIntro = !session && introStep !== undefined
  const onStart = !session && !waiting && !onIntro && view === 'start'
  return (
    <Shell
      showName={!onStart}
      onHome={goToStart}
      language={
        // The intro always uses English words.
        onIntro ? undefined : (
          <RulesetPicker
            value={rulesetId}
            onChange={(id) => {
              setSavedRuleset(id)
              // A game keeps one ruleset, so changing it goes back to the start.
              if (session || waiting) goToStart()
            }}
          />
        )
      }
    >
      {screen()}
    </Shell>
  )
}

function initialView(): View {
  if (window.location.pathname === '/about') return 'about'
  if (window.location.pathname !== '/') return 'notFound'
  return readLink(window.location.search) === 'broken' ? 'brokenLink' : 'start'
}

function sharedDeck(): WaitingDeck | undefined {
  if (initialView() !== 'start') return undefined
  const link = readLink(window.location.search)
  return link && link !== 'broken' ? { ...link, shared: true } : undefined
}
