import { useEffect, useEffectEvent, useState } from 'react'
import { Changelog } from './changelog/Changelog'
import { Calendar } from './daily/Calendar'
import { dailyDeck, dayOf, type Day } from './daily/daily'
import { challengeAt, generateDeck, type Deck } from './decks/deck'
import { PlayDeckScreen } from './decks/PlayDeckScreen'
import { endIfTimeUp, quitGame, startGame, submitAnswer, type Game } from './game/game'
import { MODES, type ModeId } from './game/modes'
import { PlayScreen } from './game/PlayScreen'
import { ResultScreen } from './game/ResultScreen'
import { StartScreen } from './game/StartScreen'
import { IntroDone, IntroSlide } from './intro/Intro'
import { DONE_STEP, TRY_OUT_STEP } from './intro/slides'
import { TryOut } from './intro/TryOut'
import { About } from './pages/About'
import { NotFound } from './pages/NotFound'
import { addressIn, pageAddress, pageAt, readAddress } from './pages/address'
import { usePageInfo } from './pages/pageInfo'
import { Privacy } from './pages/Privacy'
import { addToHistory } from './results/history'
import { HistoryScreen } from './results/HistoryScreen'
import { recordedResult, recordResult, type RecordedResult } from './results/results'
import { addToStats, statsFor } from './results/stats'
import { rulesetFor, RulesetPicker } from './settings/RulesetPicker'
import { readSetting, saveSetting } from './settings/storage'
import { AlreadyPlayed } from './share/AlreadyPlayed'
import { BrokenLink } from './share/BrokenLink'
import { InvitationScreen } from './share/InvitationScreen'
import { deckLanguage, readLink, type Invitation } from './share/links'
import type { Language } from './numbers/numberToWords'
import { Shell } from './shell/Shell'
import { TextContext, TEXTS } from './text/text'

type View = 'start' | 'playDeck' | 'calendar' | 'history' | 'about' | 'privacy' | 'changelog' | 'notFound' | 'brokenLink'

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
  /** The best score in this mode and ruleset from before this game. */
  best?: number
  /** Whether "Play again" repeats the same deck instead of making a new one. */
  repeats: boolean
}

const INTRO_KEY = 'introSeen'

export function App() {
  // The address and the language always match: English at the bare domain, German under /de/.
  const [language, setLanguage] = useState(initialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
    // Opening a deck in the other language moves to that language's address.
    const { pathname, search } = window.location
    const address = readAddress(pathname)
    if (address.language !== language) {
      window.history.replaceState(null, '', addressIn(language, address.path) + search)
    }
  }, [language])

  return (
    <TextContext value={TEXTS[language]}>
      <Screens language={language} onLanguage={setLanguage} />
    </TextContext>
  )
}

interface ScreensProps {
  language: Language
  onLanguage: (language: Language) => void
}

function Screens({ language, onLanguage }: ScreensProps) {
  const [englishRuleset, setEnglishRuleset] = useState(() => rulesetFor('en'))
  const [view, setView] = useState(initialView)
  const [waiting, setWaiting] = useState(sharedDeck)
  const [session, setSession] = useState<Session>()
  // Slides, then the try-out, then the end. Undefined while the intro is closed.
  const [introStep, setIntroStep] = useState<number>()
  const [introSeen, setIntroSeen] = useState(() => readSetting(INTRO_KEY) !== null)
  const [lastMode, setLastMode] = useState<ModeId>('practice')

  // A deck brings its own ruleset, without changing the player's saved choice.
  const deck = session?.game.deck ?? waiting?.deck
  const rulesetId = (deck && challengeAt(deck, 0)?.rulesetId) ?? (language === 'en' ? englishRuleset : rulesetFor(language))

  const ownPage = view === 'about' || view === 'privacy' || view === 'changelog'
  usePageInfo(waiting?.shared ? 'deck' : ownPage ? view : 'start')

  useEffect(() => {
    if (session) record(session)
  }, [session])

  // Leaving the page counts as quitting, or a reload would give a second first try.
  const onLeave = useEffectEvent(() => quit())
  useEffect(() => {
    const leave = () => onLeave()
    window.addEventListener('pagehide', leave)
    return () => window.removeEventListener('pagehide', leave)
  }, [])

  /** Saves a game that is over. Does nothing for one still being played. */
  function record(session: Session) {
    recordResult(session.game, session.modeId)
    addToStats(session.game, session.modeId, session.recorded !== undefined)
    addToHistory(session.game, session.modeId, session.recorded !== undefined)
  }

  /**
   * Stops the current game. It counts once a number has been answered, so nobody can look at a
   * deck's numbers first and then play it for a score.
   */
  function quit() {
    if (!session || session.game.finishedAt !== undefined) return
    const { game } = session
    if (game.round + game.wrongAnswers > 0) {
      // Not left to the effect, which never runs when the page is closing.
      record({ ...session, game: quitGame(game, performance.now()) })
    }
    setSession(undefined)
  }

  function play(deck: Deck, modeId: ModeId, repeats: boolean, scoreToBeat?: number) {
    setLastMode(modeId)
    setIntroStep(undefined)
    setSession({
      game: startGame(deck, MODES[modeId].limits, performance.now()),
      modeId,
      scoreToBeat,
      recorded: recordedResult(deck, modeId),
      best: deck.kind === 'generated' ? statsFor(modeId, deck.rulesetId)?.score : undefined,
      repeats,
    })
  }

  function start(modeId: ModeId) {
    leavePage()
    play(generateDeck({ ...MODES[modeId].settings, rulesetId }), modeId, false)
  }

  /** Plays a deck the player picked, or shows its score first if it has one. */
  function open({ deck, modeId, scoreToBeat }: Invitation) {
    onLanguage(deckLanguage(deck))
    if (recordedResult(deck, modeId)) setWaiting({ deck, modeId, scoreToBeat, shared: false })
    else play(deck, modeId, true, scoreToBeat)
  }

  const openDay = (day: Day) => open({ deck: dailyDeck(day, rulesetId), modeId: 'practice' })

  function playWaiting() {
    if (waiting) play(waiting.deck, waiting.modeId, true, waiting.scoreToBeat)
  }

  /** Drops a shared link, and the address of any other page. */
  function leavePage() {
    setWaiting(undefined)
    setView('start')
    const start = pageAddress('start', language)
    if (window.location.pathname !== start || window.location.search !== '') {
      window.history.replaceState(null, '', start)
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
        onQuit={quit}
      />
    )
  }
  // It teaches with English words, so it's no help to someone playing in German.
  const hasIntro = language === 'en'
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
      const { game, modeId, scoreToBeat, recorded, best, repeats } = session
      return (
        <ResultScreen
          game={game}
          modeId={modeId}
          scoreToBeat={scoreToBeat}
          recorded={recorded}
          best={best}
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
          onIntro={hasIntro ? () => setIntroStep(0) : undefined}
          onDecline={goToStart}
        />
      )
    }
    switch (view) {
      case 'about':
        return <About />
      case 'privacy':
        return <Privacy />
      case 'changelog':
        return <Changelog onBack={goToStart} />
      case 'notFound':
        return <NotFound onHome={goToStart} onPractice={() => start('practice')} />
      case 'brokenLink':
        return <BrokenLink onPlay={() => start('practice')} onDecline={goToStart} />
      case 'playDeck':
        return <PlayDeckScreen onPlay={open} onBack={goToStart} />
      case 'calendar':
        return <Calendar onOpen={openDay} onBack={goToStart} />
      case 'history':
        return (
          <HistoryScreen onOpen={open} onPractice={() => start('practice')} onBack={goToStart} />
        )
      case 'start':
        return (
          <StartScreen
            introSeen={introSeen}
            preferred={lastMode}
            onStart={start}
            onDaily={() => openDay(dayOf(new Date()))}
            onPlayDeck={() => setView('playDeck')}
            onCalendar={() => setView('calendar')}
            onHistory={() => setView('history')}
            onIntro={hasIntro ? () => setIntroStep(0) : undefined}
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
            addressFor={(other) =>
              pageAddress(!session && !waiting && (view === 'about' || view === 'privacy') ? view : 'start', other)
            }
            onChange={(id) => {
              setEnglishRuleset(id)
              // A game keeps one ruleset, so changing it goes back to the start.
              if (id !== rulesetId && (session || waiting)) goToStart()
            }}
          />
        )
      }
    >
      {screen()}
    </Shell>
  )
}

/** From the address. If a shared link was edited so the two disagree, the deck's language wins. */
function initialLanguage(): Language {
  const deck = sharedDeck()?.deck
  return deck ? deckLanguage(deck) : readAddress(window.location.pathname).language
}

function initialView(): View {
  const page = pageAt(window.location.pathname)
  if (page) return page
  const link = readLink(window.location.pathname, window.location.search)
  if (link === 'broken') return 'brokenLink'
  return link ? 'start' : 'notFound'
}

function sharedDeck(): WaitingDeck | undefined {
  const link = readLink(window.location.pathname, window.location.search)
  return link && link !== 'broken' ? { ...link, shared: true } : undefined
}
