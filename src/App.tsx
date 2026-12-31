import { lazy, Suspense, useEffect, useEffectEvent, useMemo, useState, type ReactNode } from 'react'
import { Changelog } from './changelog/Changelog'
import { Calendar } from './daily/Calendar'
import { dailyDeck, dayOfDeck, type Day } from './daily/daily'
import { tellDayFinished } from './daily/dayLikes'
import { useToday } from './daily/useToday'
import { challengeAt, generateDeck } from './decks/deck'
import { DeckScreen } from './decks/DeckScreen'
import { deckId } from './decks/ids'
import { MyDeckScreen } from './decks/MyDeckScreen'
import { findMyDeck, myDecks, newKey, type MyDeck } from './decks/myDecks'
import { MyDecksScreen } from './decks/MyDecksScreen'
import { PlayDeckScreen } from './decks/PlayDeckScreen'
import { PopularDecksScreen } from './decks/PopularDecksScreen'
import { rememberListed, sendUnsent, tellDeck } from './decks/publishedDecks'
import { endIfTimeUp, quitGame, startGame, submitAnswer, type Game } from './game/game'
import { MODES, type ModeId } from './game/modes'
import { PlayScreen, PlayTools } from './game/PlayScreen'
import { AfterCountdown } from './game/GetReady'
import { GET_READY_MS } from './game/getReadyMs'
import { ReadyScreen } from './game/ReadyScreen'
import { ResultScreen } from './game/ResultScreen'
import { StartScreen } from './game/StartScreen'
import { IntroDone, IntroSlide } from './intro/Intro'
import { DONE_STEP, TRY_OUT_STEP } from './intro/slides'
import { TryOut } from './intro/TryOut'
import type { PublicDuel } from './live/duel'
import { LobbyScreen } from './live/LobbyScreen'
import { answerCount } from './live/race'
import { About } from './pages/About'
import { NotFound } from './pages/NotFound'
import { addressIn, lobbyAddress, pageAddress, pageLanguages, readAddress } from './pages/address'
import { addressOf, useNavigation } from './pages/navigation'
import { PageInfo, type PageId } from './pages/pageInfo'
import { Privacy } from './pages/Privacy'
import { readRoute } from './pages/route'
import { addDuelToHistory, addToHistory } from './results/history'
import { addPlay, countPlay, typeOf } from './results/plays'
import { recordedResult, recordResult, type RecordedResult } from './results/results'
import { addToStats, statsFor } from './results/stats'
import { StatsScreen } from './results/StatsScreen'
import { rulesetFor, RulesetPicker } from './settings/RulesetPicker'
import { BrokenLink } from './share/BrokenLink'
import { deckLanguage, deckLink, type Invitation } from './share/links'
import { Shell } from './shell/Shell'
import type { Section } from './shell/SiteNav'
import type { Language } from './numbers/numberToWords'
import { earnCoin } from './store/coins'
import { TextContext, TEXTS } from './text/text'
import type { Play } from './usage/events'
import { countGame, countUsage } from './usage/usage'

/** Loaded only when opened, because players never see it. */
const StylePage = lazy(() => import('./style/StylePage'))

interface Session {
  game: Game
  modeId: ModeId
  scoreToBeat?: number
  /** The deck's result from before this game, if it had one. */
  recorded?: RecordedResult
  /** The best score in this type of game and ruleset from before this game. */
  best?: number
  /** Whether starting it added an entry to the browser's history, so quitting goes back. */
  added: boolean
  /** Whether "Play again" repeats the same deck instead of making a new one. */
  repeats: boolean
}

const playOf = ({ recorded }: Session): Play => (recorded ? 'replay' : 'first')

/** Counts a game that is over. The public counts are for finished first tries, alone or in a race. */
function countEnd(game: Game, modeId: ModeId, play: Play, isFirstTry: boolean) {
  countGame(game.quit ? 'gameQuit' : 'gameFinished', game.deck, modeId, play)
  if (!isFirstTry || game.quit) return
  const day = modeId === 'practice' ? dayOfDeck(game.deck) : undefined
  if (day !== undefined) return tellDayFinished(day)
  const id = deckId(game.deck, modeId)
  // A race doesn't say so when it starts. Alone, it's known already, and only counts once.
  void tellDeck(id, 'started')
  void tellDeck(id, 'completed')
}

/** Remembers that a deck is listed, if its link or the list says so. */
function noteIfListed({ deck, modeId, isListed }: Invitation) {
  if (isListed) rememberListed(deckId(deck, modeId))
}

export function App() {
  const [session, setSession] = useState<Session>()
  const { entry, go, replace, leaveTo } = useNavigation(stop)
  const { path, search } = entry
  const { introStep, opened, mine } = entry.state
  const route = useMemo(() => {
    const route = readRoute(path, search)
    // Before anything is drawn, because the screens look up whether their deck is listed.
    if (route.page === 'deck') noteIfListed(route.invitation)
    return route
  }, [path, search])
  const today = useToday()
  const [lastMode, setLastMode] = useState<ModeId>()

  // The address and the language always match: English at the bare domain, German under /de/.
  // If a shared link was edited so the two disagree, the deck's language wins.
  const address = readAddress(path)
  const language = route.page === 'deck' ? deckLanguage(route.invitation.deck) : address.language
  const t = TEXTS[language]
  const start = pageAddress('start', language)
  const newDeckAddress = `${pageAddress('myDecks', language)}/new`

  /** A deck waiting to be played: a friend's, today's, or one of your own. */
  const waiting: Invitation | undefined =
    route.page === 'deck'
      ? route.invitation
      : route.page === 'daily'
        ? { deck: dailyDeck(today, rulesetFor(language)), modeId: 'practice' }
        : undefined
  // A deck brings its own ruleset, which may be one that new games no longer use.
  const deck = session?.game.deck ?? waiting?.deck
  const rulesetId = (deck && challengeAt(deck, 0)?.rulesetId) ?? rulesetFor(language)
  /** Set where the address is one of the player's own decks, or a new one. */
  const myDeckKey = useMemo(() => {
    if (route.page === 'deck') return findMyDeck(route.invitation, mine)?.key
    return route.page === 'newDeck' ? (mine ?? newKey(myDecks())) : undefined
  }, [route, mine])

  useEffect(() => {
    document.documentElement.lang = language
    if (address.language !== language) replace(addressIn(language, address.path) + search)
  })

  useEffect(() => {
    if (!session) return
    record(session)
    if (session.game.finishedAt !== undefined) countEnd(session.game, session.modeId, playOf(session), !session.recorded)
  }, [session])

  // Opening one's own deck, or playing a mode's new one, isn't a visit: the game itself is counted.
  const visited = route.page === 'deck' && opened ? undefined : route.page
  useEffect(() => {
    if (visited) countUsage({ event: 'visit', page: visited, language })
  }, [visited, language])

  // Leaving the page counts as quitting, or a reload would give a second first try.
  const onLeave = useEffectEvent(() => {
    // A result stays, in case the browser brings this page back as it was.
    if (session?.game.finishedAt === undefined) stop()
  })
  useEffect(() => {
    const leave = () => onLeave()
    window.addEventListener('pagehide', leave)
    return () => window.removeEventListener('pagehide', leave)
  }, [])

  // Finished games and likes that didn't reach the server last time.
  useEffect(() => {
    const send = () => void sendUnsent()
    send()
    window.addEventListener('online', send)
    return () => window.removeEventListener('online', send)
  }, [])

  /** Saves a game that is over. Does nothing for one still being played. */
  function record(session: Session) {
    // First, because it may still have to work out older bests from the saved games.
    addToStats(session.game, session.modeId, session.recorded !== undefined)
    recordResult(session.game, session.modeId)
    addPlay(session.game, session.modeId)
    if (session.game.finishedAt !== undefined && !session.game.quit) earnCoin()
    addToHistory(session.game, session.modeId, session.recorded !== undefined)
  }

  /**
   * Saves a race like any other game: the first try of a deck is the one that counts. One stopped
   * before the first answer is only cancelled.
   */
  function recordRace(game: Game, modeId: ModeId) {
    if (game.quit && answerCount(game) === 0) return countGame('gameCancelled', game.deck, modeId, 'race')
    const recorded = recordedResult(game.deck, modeId)
    record({ game, modeId, recorded, added: false, repeats: false })
    countEnd(game, modeId, 'race', !recorded)
  }

  /**
   * Saves a duel as won, lost or quit. One that ended without a winner was none of these, and one
   * the player left before their first answer is only cancelled.
   */
  function recordDuel(duel: PublicDuel, youId: string, hasPlayed: boolean) {
    const hasQuit = duel.standings.some(({ id, quit }) => id === youId && quit)
    const isDecided = duel.winnerId !== undefined
    const hasStopped = hasQuit || !isDecided
    const event = !hasStopped ? 'gameFinished' : hasPlayed ? 'gameQuit' : 'gameCancelled'
    countUsage({ event, game: 'duel', ruleset: duel.rulesetId, play: 'duel' })
    if (event === 'gameCancelled' || (!hasQuit && !isDecided)) return
    countPlay('duel')
    if (!hasQuit) earnCoin()
    addDuelToHistory(duel, youId)
  }

  /**
   * Ends the current game, finished or not. It counts once a number has been answered, so nobody
   * can look at a deck's numbers first and then play it for a score. Before that, it's only cancelled.
   */
  function stop() {
    if (!session) return
    const { game } = session
    if (game.finishedAt === undefined) {
      // Not left to the effect, which never runs when the page is closing.
      const ended = quitGame(game, performance.now())
      if (answerCount(game) === 0) countGame('gameCancelled', game.deck, session.modeId, playOf(session))
      else {
        record({ ...session, game: ended })
        countEnd(ended, session.modeId, playOf(session), !session.recorded)
      }
    }
    setSession(undefined)
  }

  /** Back to where the game was started. */
  function quit() {
    // Going back also stops the game.
    if (session?.added) window.history.back()
    else stop()
  }

  function play({ deck, modeId, scoreToBeat }: Invitation, repeats: boolean, added = session?.added ?? false) {
    const recorded = recordedResult(deck, modeId)
    const type = typeOf({ deck, modeId })
    setLastMode(modeId)
    countGame('gameStarted', deck, modeId, recorded ? 'replay' : 'first')
    if (!recorded) tellDeck(deckId(deck, modeId), 'started')
    setSession({
      // The first try has the same order for everyone, so recorded scores stay comparable.
      game: startGame(deck, MODES[modeId].limits, performance.now() + GET_READY_MS, recorded && Math.floor(Math.random() * 2 ** 32)),
      modeId,
      scoreToBeat,
      recorded,
      best: type === 'picked' ? undefined : statsFor(type, challengeAt(deck, 0)!.rulesetId)?.score,
      added,
      repeats,
    })
  }

  /** Starts a new game in a mode. It moves to its deck's address, so copying that shares the same numbers. */
  function playMode(modeId: ModeId) {
    const deck = generateDeck({ ...MODES[modeId].settings, rulesetId: rulesetFor(language) })
    // Playing again takes the last game's place, so Back still leads to the mode.
    if (session) replace(deckLink('', deck, modeId, 0))
    else openDeck({ deck, modeId })
    play({ deck, modeId }, false, true)
  }

  /** Starts the deck the page shows. */
  function playWaiting(waiting: Invitation) {
    const isMoving = route.page !== 'deck'
    if (isMoving) openDeck(waiting)
    play(waiting, true, isMoving)
  }

  /** Shows a mode's own page, where the player starts when ready. */
  function openMode(modeId: ModeId) {
    const target = pageAddress(modeId, language)
    // It takes the intro's place, so Back doesn't lead into that again.
    if (introStep === undefined) go(target)
    else if (entry.state.from === target) closeIntro()
    else replace(target, { from: entry.state.from })
  }

  function openDeck(invitation: Invitation) {
    const { deck, modeId, scoreToBeat } = invitation
    noteIfListed(invitation)
    go(deckLink('', deck, modeId, scoreToBeat ?? 0), { opened: true })
  }

  function openDay(day: Day) {
    if (day === today) go(pageAddress('daily', language))
    else openDeck({ deck: dailyDeck(day, rulesetFor(language)), modeId: 'practice' })
  }

  function openMyDeck(mine?: MyDeck) {
    if (mine) go(deckLink('', mine.deck, mine.modeId, 0), { opened: true, mine: mine.key })
    else go(newDeckAddress)
  }

  /** Follows a deck's ID as it changes. A link sent earlier keeps the numbers it had. */
  function followMyDeck({ key, deck, modeId }: MyDeck) {
    const isEmpty = deck.kind === 'picked' && deck.challenges.length === 0
    replace(isEmpty ? newDeckAddress : deckLink('', deck, modeId, 0), { ...entry.state, opened: true, mine: key })
  }

  const goToStart = () => leaveTo(start)
  const goToMyDecks = () => leaveTo(pageAddress('myDecks', language))

  // It covers the page it was opened from, and has the same address.
  const setIntroStep = (step: number) => replace(addressOf(entry), { ...entry.state, introStep: step })
  const openIntro = () => {
    countUsage({ event: 'introOpened' })
    go(addressOf(entry), { opened, introStep: 0 })
  }
  // It teaches with English words, so it's no help to someone playing in German.
  const hasIntro = language === 'en'

  const closeIntro = () => window.history.back()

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

  return (
    <TextContext value={t}>
      <PageInfo page={infoPage()} />
      {content()}
    </TextContext>
  )

  function infoPage(): PageId {
    switch (route.page) {
      case 'deck':
        if (myDeckKey !== undefined) return 'myDecks'
        // The title for a friend's link says you've been challenged.
        return opened ? 'start' : 'deck'
      case 'newDeck':
        return 'myDecks'
      case 'lobbyRoom':
        return 'lobby'
      case 'brokenLink':
      case 'notFound':
        return 'start'
      default:
        return route.page
    }
  }

  function content() {
    if (session && session.game.finishedAt === undefined) {
      const { game, modeId } = session
      return framed(
        // A new game starts with a fresh screen.
        <AfterCountdown key={game.startedAt} startsAt={game.startedAt} deck={game.deck} modeId={modeId}>
          <PlayScreen game={game} onSubmit={submit} onTimeUp={checkTime} />
        </AfterCountdown>,
        <PlayTools deck={game.deck} modeId={modeId} onQuit={quit} />,
      )
    }
    if (!session && introStep === TRY_OUT_STEP) {
      return framed(
        <TryOut
          onDone={() => {
            countUsage({ event: 'introFinished' })
            setIntroStep(DONE_STEP)
          }}
        />,
        <button type="button" className="header-button" onClick={closeIntro}>
          {t.intro.gotIt}
        </button>,
      )
    }
    if (!session && (route.page === 'lobby' || route.page === 'lobbyRoom')) {
      const code = route.page === 'lobbyRoom' ? route.code : undefined
      return (
        <LobbyScreen
          key={code}
          code={code}
          // The lobby knows when a race is being played.
          frame={framed}
          onRecord={recordRace}
          onRecordDuel={recordDuel}
          onOpen={(code) => go(lobbyAddress(code, language))}
          onNew={() => go(pageAddress('lobby', language))}
          onHome={goToStart}
        />
      )
    }
    return framed(screen())
  }

  /** Puts the header and footer around a screen. See Frame. */
  function framed(content: ReactNode, playTools?: ReactNode) {
    const onIntro = !session && introStep !== undefined
    return (
      <Shell
        playTools={playTools}
        section={onIntro || session ? undefined : section()}
        shownLobby={route.page === 'lobbyRoom' ? route.code : undefined}
        onOpen={leaveTo}
        language={
          // A game keeps its language, and the intro always uses English words.
          onIntro || playTools ? undefined : (
            <RulesetPicker
              value={rulesetId}
              addressFor={addressFor}
              onChange={(id) => {
                // A game keeps one ruleset, so changing it goes back to the start.
                if (id !== rulesetId && (session || waiting)) goToStart()
              }}
            />
          )
        }
      >
        {content}
      </Shell>
    )
  }

  /** Where the page is in the navigation. */
  function section(): Section | undefined {
    if (myDeckKey !== undefined) return 'decks'
    switch (route.page) {
      case 'start':
        return 'start'
      case 'playDeck':
      case 'popularDecks':
      case 'myDecks':
        return 'decks'
      case 'history':
        return 'stats'
      case 'lobby':
      case 'lobbyRoom':
        return 'friends'
      default:
        return undefined
    }
  }

  /** This page in another language, or the start for one that has none, such as a deck. */
  function addressFor(other: Language): string {
    if (myDeckKey !== undefined) return pageAddress('myDecks', other)
    switch (route.page) {
      case 'lobbyRoom':
        return lobbyAddress(route.code, other)
      case 'newDeck':
      case 'deck':
      case 'brokenLink':
      case 'notFound':
        return pageAddress('start', other)
      default:
        return pageAddress(pageLanguages(route.page).includes(other) ? route.page : 'start', other)
    }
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
          onPlayAgain={() => (repeats ? play({ deck: game.deck, modeId, scoreToBeat }, true) : playMode(modeId))}
          onChangeMode={goToStart}
        />
      )
    }
    if (introStep === DONE_STEP) {
      return (
        <IntroDone
          invitation={route.page === 'deck' ? waiting : undefined}
          onReturn={closeIntro}
          onPractice={() => openMode('practice')}
          onHome={goToStart}
        />
      )
    }
    if (introStep !== undefined) {
      return (
        <IntroSlide
          slide={introStep}
          onStep={setIntroStep}
          onClose={closeIntro}
        />
      )
    }
    if (myDeckKey !== undefined) {
      return (
        <MyDeckScreen
          key={myDeckKey}
          deckKey={myDeckKey}
          rulesetId={rulesetFor(language)}
          onChange={followMyDeck}
          onPlay={(game) => play(game, true)}
          onBack={goToMyDecks}
        />
      )
    }
    if (waiting) return waitingScreen(waiting)
    switch (route.page) {
      case 'practice':
      case 'timeAttack':
      case 'endless': {
        const modeId = route.page
        return (
          <ReadyScreen
            modeId={modeId}
            onPlay={() => playMode(modeId)}
            onIntro={hasIntro ? openIntro : undefined}
            onBack={goToStart}
          />
        )
      }
      case 'about':
        return <About />
      case 'privacy':
        return <Privacy />
      case 'changelog':
        return <Changelog onBack={goToStart} />
      case 'style':
        return (
          <Suspense>
            <StylePage />
          </Suspense>
        )
      case 'notFound':
        return <NotFound onHome={goToStart} onPractice={() => openMode('practice')} />
      case 'brokenLink':
        return <BrokenLink onPlay={() => openMode('practice')} onDecline={goToStart} />
      case 'playDeck':
        return <PlayDeckScreen onPlay={openDeck} onOpen={leaveTo} />
      case 'popularDecks':
        return <PopularDecksScreen key={language} today={today} onOpenDeck={openDeck} onOpenDay={openDay} onOpen={leaveTo} />
      case 'myDecks':
        return <MyDecksScreen onOpenDeck={openMyDeck} onOpen={leaveTo} />
      case 'pastDays':
        return <Calendar onOpen={openDay} onBack={goToStart} />
      case 'history':
        return <StatsScreen onView={openDeck} onPractice={() => openMode('practice')} />
      default:
        return (
          <StartScreen
            preferred={lastMode}
            onStart={openMode}
            onOpenDay={openDay}
            onPastDays={() => go(pageAddress('pastDays', language))}
            onHowItWorks={hasIntro ? openIntro : undefined}
          />
        )
    }
  }

  function waitingScreen(waiting: Invitation) {
    const { deck, modeId } = waiting
    // Back to the list it was opened from, if any.
    const { from } = entry.state
    const isFromList = opened === true && from !== undefined && from !== start
    return (
      <DeckScreen
        key={deckLink('', deck, modeId, 0)}
        invitation={waiting}
        recorded={recordedResult(deck, modeId)}
        isInvited={route.page === 'deck' && !opened}
        onPlay={() => playWaiting(waiting)}
        onIntro={hasIntro ? openIntro : undefined}
        onBack={isFromList ? () => window.history.back() : goToStart}
        toStart={!isFromList}
      />
    )
  }
}
