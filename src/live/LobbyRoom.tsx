import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { dayOfDeck } from '../daily/daily'
import { generateDeck } from '../decks/deck'
import { deckId, parseDeckId, type DeckInMode } from '../decks/ids'
import { quitGame, type Game } from '../game/game'
import { MODES, type ModeId } from '../game/modes'
import { lobbyAddress } from '../pages/address'
import { recordedResult } from '../results/results'
import { rulesetFor } from '../settings/RulesetPicker'
import { ShareButton } from '../share/ShareButton'
import { CrossIcon } from '../shell/icons'
import type { Frame } from '../shell/Shell'
import { useText } from '../text/text'
import { countGame, countUsage } from '../usage/usage'
import { ANSWER_LIMIT_MS, isDueling, MIN_DUELISTS, type DuelSettings, type PublicDuel } from './duel'
import { DuelScreen, playerCount } from './DuelScreen'
import { GameCard } from './GameCard'
import { GamePicker } from './GamePicker'
import type { Membership } from './membership'
import type { PublicMember, Role } from './protocol'
import { QrCode } from './QrCode'
import { RaceScreen } from './RaceScreen'
import { useLobby, type DuelState } from './useLobby'
import './Live.css'

interface LobbyRoomProps {
  membership: Membership
  /** The site's header and navigation. */
  frame: Frame
  /** Saves this player's finished game, like any other. */
  onRecord: (game: Game, modeId: ModeId) => void
  /** Saves how a duel went for this player, who took this long to answer its numbers. */
  onRecordDuel: (duel: PublicDuel, youId: string, hasPlayed: boolean, ms: number) => void
  /** With one of the CLOSED codes. */
  onClosed: (reason: number) => void
}

/** Whether someone has answered any number of a duel. Their last answer may not have reached the server yet. */
function hasPlayed({ standings, ownGuess }: DuelState, youId: string): boolean {
  return ownGuess !== undefined || standings.some((standing) => standing.id === youId && standing.hasPlayed)
}

/** Where everyone waits for the game: who is here, what they'll play, and how to invite others. */
export function LobbyRoom({ membership, frame, onRecord, onRecordDuel, onClosed }: LobbyRoomProps) {
  const t = useText()
  const { lobby, you, race, duel, game: ownGame, finished, finishedDuel, isLost, fullRole, closed, ...actions } = useLobby(membership)
  const { send } = actions
  const isHost = you !== undefined && lobby?.hostId === you.id
  /** The number of the race or duel whose result the player has closed. */
  const [doneWith, setDoneWith] = useState<number>()

  const close = useEffectEvent(onClosed)
  useEffect(() => {
    if (closed !== undefined) close(closed)
  }, [closed])

  const pickDeck = ({ deck, modeId }: DeckInMode) => send({ type: 'deck', deckId: deckId(deck, modeId) })
  const pickDuel = (duel: DuelSettings) => send({ type: 'duel', ...duel })
  const pickNewDeck = useEffectEvent(() => {
    const last = lobby?.deckId === undefined ? undefined : parseDeckId(lobby.deckId)
    if (!last) {
      const settings = { ...MODES.practice.settings, rulesetId: rulesetFor(t.locale) }
      pickDeck({ deck: generateDeck(settings), modeId: 'practice' })
      return
    }
    // A daily deck has no fresh numbers, so it stays until the host changes it.
    const { deck, modeId } = last
    const canRenew = deck.kind === 'generated' && dayOfDeck(deck) === undefined && lobby?.deckId === race?.deckId
    if (canRenew) pickDeck({ deck: generateDeck({ ...MODES[modeId].settings, rulesetId: deck.rulesetId }), modeId })
  })
  // So the host can start right away, without choosing anything, with numbers nobody has seen.
  const needsDeck =
    isHost && !lobby.duel && (lobby.deckId === undefined ? 'first' : race?.isOver && race.wasSeen && race.number)
  useEffect(() => {
    if (needsDeck) pickNewDeck()
  }, [needsDeck])

  // Not once it has an answer, so reloading in the middle of a race doesn't count it again.
  const isFresh = ownGame?.finishedAt === undefined && ownGame?.round === 0 && ownGame.wrongAnswers === 0
  const freshRace = isFresh ? race?.number : undefined
  const countStart = useEffectEvent(() => {
    const started = race && parseDeckId(race.deckId)
    if (started) countGame('gameStarted', started.deck, started.modeId, 'race')
  })
  useEffect(() => {
    if (freshRace !== undefined) countStart()
  }, [freshRace])

  const recorded = useRef<number>(undefined)
  /** Saves a finished game once. */
  const record = useEffectEvent((number: number, game: Game) => {
    const modeId = race && parseDeckId(race.deckId)?.modeId
    if (recorded.current === number || !modeId) return
    recorded.current = number
    onRecord(game, modeId)
  })
  useEffect(() => {
    if (finished) record(finished.number, finished.game)
  }, [finished])
  const youId = you?.id
  /** Only as it starts, so reloading in the middle doesn't count it again. */
  const freshDuel = duel?.round === 0 && duel.value === undefined && isDueling(duel, youId) ? duel.number : undefined
  const countDuelStart = useEffectEvent(() => {
    if (duel) countUsage({ event: 'gameStarted', game: 'duel', ruleset: duel.rulesetId, play: 'duel' })
  })
  useEffect(() => {
    if (freshDuel !== undefined) countDuelStart()
  }, [freshDuel])
  /** How long this player took for each number of a duel, as far as this page has seen them revealed. */
  const answerTimes = useRef({ number: 0, byRound: new Map<number, number>() })
  const timeOfDuel = (number: number) =>
    answerTimes.current.number === number ? [...answerTimes.current.byRound.values()].reduce((sum, ms) => sum + ms, 0) : 0
  // Before the duel is saved below, because the last number is revealed in the same message.
  useEffect(() => {
    const own = duel?.last?.answers.find(({ id }) => id === youId)
    if (!duel || !own) return
    if (answerTimes.current.number !== duel.number) answerTimes.current = { number: duel.number, byRound: new Map() }
    answerTimes.current.byRound.set(duel.round, own.ms ?? ANSWER_LIMIT_MS)
  }, [duel, youId])
  const recordDuel = useEffectEvent((duel: DuelState) => {
    if (recorded.current === duel.number || youId === undefined) return
    recorded.current = duel.number
    onRecordDuel(duel, youId, hasPlayed(duel, youId), timeOfDuel(duel.number))
  })
  useEffect(() => {
    if (finishedDuel) recordDuel(finishedDuel)
  }, [finishedDuel])

  const deckInLobby = lobby?.deckId
  const knowsDeck = you?.played
  const tellPlayed = useEffectEvent((id: string) => {
    const chosen = parseDeckId(id)
    if (chosen && recordedResult(chosen.deck, chosen.modeId)) send({ type: 'played', deckId: id })
  })
  // After saving a finished race, so it notices that the deck is known now.
  useEffect(() => {
    if (deckInLobby !== undefined && knowsDeck === false) tellPlayed(deckInLobby)
  }, [deckInLobby, knowsDeck, finished])

  // Leaving in the middle of a race or duel counts as quitting, as it does alone.
  const latest = useRef<() => void>(undefined)
  useEffect(() => {
    latest.current = () => {
      if (duel && youId !== undefined && isDueling(duel, youId) && recorded.current !== duel.number) {
        recorded.current = duel.number
        const standings = duel.standings.map((one) => (one.id === youId ? { ...one, quit: true } : one))
        onRecordDuel({ ...duel, standings }, youId, hasPlayed(duel, youId), timeOfDuel(duel.number))
      }
      if (!race || !ownGame || ownGame.finishedAt !== undefined) return
      const modeId = parseDeckId(race.deckId)?.modeId
      if (recorded.current === race.number || !modeId) return
      recorded.current = race.number
      onRecord(quitGame(ownGame, performance.now() - race.zeroAt), modeId)
    }
  })
  useEffect(() => () => latest.current?.(), [])

  const code = membership.code.toUpperCase()
  if (!lobby || !you) {
    return frame(
      <div className="column center" role="status">
        <h1 className="title">{t.lobby.connecting(code)}</h1>
        {isLost && <p className="lead">{t.lobby.noConnection}</p>}
      </div>,
    )
  }
  if (race?.wasSeen && race.number !== doneWith) {
    return (
      <RaceScreen
        key={race.number}
        lobby={lobby}
        you={you}
        race={race}
        game={ownGame}
        isLost={isLost}
        frame={frame}
        onDone={() => setDoneWith(race.number)}
        {...actions}
      />
    )
  }

  if (duel?.wasSeen && duel.number !== doneWith) {
    return (
      <DuelScreen
        key={duel.number}
        lobby={lobby}
        you={you}
        duel={duel}
        isLost={isLost}
        frame={frame}
        onDone={() => setDoneWith(duel.number)}
        {...actions}
      />
    )
  }

  const chosenDuel = lobby.duel
  const game = chosenDuel || lobby.deckId === undefined ? undefined : parseDeckId(lobby.deckId)
  const host = lobby.members.find(({ id }) => id === lobby.hostId)
  const link = window.location.origin + lobbyAddress(membership.code, t.locale)
  const otherRole: Role = you.role === 'player' ? 'spectator' : 'player'
  const canStart = chosenDuel
    ? playerCount(lobby) >= MIN_DUELISTS
    : lobby.deckId !== undefined && playerCount(lobby) > 0

  return frame(
    <div className="lobby">
      <p className="lobby-lost" role="status">
        {isLost && t.lobby.lost}
      </p>
      <h1 className="title">{t.lobby.title}</h1>
      <div className="lobby-column">
        <section className="card lobby-invite">
          <h2 className="label">{t.lobby.code}</h2>
          <div className="lobby-codes">
            <p className="lobby-code">{code}</p>
            <QrCode text={link} label={t.lobby.qrCode} />
          </div>
          <p className="quiet">{t.lobby.howToJoin(window.location.host + lobbyAddress('', t.locale))}</p>
          <ShareButton link={link} message={t.lobby.invitation} className="button" counts="lobbyShared">
            {t.lobby.invite}
          </ShareButton>
        </section>
        {isHost && (
          <section>
            <h2 id="picker-title">{t.lobby.chooseGame}</h2>
            <GamePicker
              current={game}
              duel={chosenDuel}
              onPick={pickDeck}
              onPickDuel={pickDuel}
            />
          </section>
        )}
      </div>
      <div className="lobby-column">
        <GameCard game={game} duel={chosenDuel} onPickDuel={isHost ? pickDuel : undefined}>
          {isHost ? (
            <button
              type="button"
              className="button primary"
              aria-disabled={!canStart}
              onClick={() => canStart && send({ type: 'start' })}
            >
              {t.lobby.start}
            </button>
          ) : (
            <p className="stands-out">{t.lobby.waitingFor(host?.name ?? '')}</p>
          )}
          {!canStart && isHost && <p className="quiet">{chosenDuel ? t.duel.needsPlayers : t.lobby.needsPlayer}</p>}
        </GameCard>
        <section className="lobby-members">
          {memberList('player', t.lobby.players)}
          {memberList('spectator', t.lobby.spectators)}
          {fullRole && <p className="lobby-problem" role="alert">{t.lobby.roleFull[fullRole]}</p>}
          <div className="lobby-actions">
            <button type="button" className="button text" onClick={() => send({ type: 'role', role: otherRole })}>
              {otherRole === 'player' ? t.lobby.playInstead : t.lobby.watchInstead}
            </button>
            <button type="button" className="button text" onClick={() => send({ type: 'leave' })}>
              {t.lobby.leave}
            </button>
          </div>
        </section>
      </div>
    </div>,
  )

  function memberList(role: Role, title: (count: number) => string) {
    const members = lobby!.members.filter((member) => member.role === role)
    // Most lobbies have no spectators, so that list only shows up when it's needed.
    if (members.length === 0 && role === 'spectator') return null
    return (
      <>
        <h2>{title(members.length)}</h2>
        <ul>{members.map((member) => memberRow(member))}</ul>
      </>
    )
  }

  function memberRow({ id, name, role, away, played }: PublicMember) {
    const facts = [
      id === you!.id && t.lobby.you,
      id === lobby!.hostId && t.lobby.host,
      role === 'player' && played && !lobby!.duel && t.lobby.played,
      away && t.lobby.away,
    ].filter((fact) => fact !== false)
    return (
      <li key={id} className={away ? 'away' : undefined}>
        <span>
          <b>{name}</b> {facts.length > 0 && <small>{facts.join(' · ')}</small>}
        </span>
        {isHost && id !== you!.id && (
          <button
            type="button"
            className="small-button"
            aria-label={t.lobby.remove(name)}
            title={t.lobby.remove(name)}
            onClick={() => send({ type: 'remove', id })}
          >
            <CrossIcon size={12} />
          </button>
        )}
      </li>
    )
  }
}
