import { useEffect, useRef, useState } from 'react'
import type { Game } from '../game/game'
import { connectToLobby, type Connection } from './connection'
import { saveMembership, type Membership } from './membership'
import type { ClientMessage, PublicLobby, PublicMember, Role, ServerMessage } from './protocol'
import type { PublicRace, Standing } from './race'
import { RacePlayer } from './racePlayer'

export interface RaceState extends PublicRace {
  /** When the race's clock is at 0, on this page's performance.now() clock. */
  zeroAt: number
  /** Whether it was still going on when this page heard of it. */
  wasSeen: boolean
}

export interface LobbyState {
  /** Missing until the server has answered. */
  lobby?: PublicLobby
  you?: PublicMember
  /** The current race, or the last one. */
  race?: RaceState
  /** This player's own game in the race, on the race's clock. Missing for anyone only watching. */
  game?: Game
  /** Set once that game has ended here, so it can be saved. */
  finished?: { number: number; game: Game }
  /** Whether the connection was lost and is being made again. The lobby may be out of date meanwhile. */
  isLost: boolean
  /** Set if the server just refused a change of role, because too many people have that one. */
  fullRole?: Role
  /** One of the CLOSED codes, once the connection has ended for good. */
  closed?: number
}

export interface LobbyActions {
  send: (message: ClientMessage) => void
  answer: (digits: string) => void
  checkTime: () => void
  quitRace: () => void
}

/** Stays connected to a lobby for as long as the component is shown. */
export function useLobby(membership: Membership): LobbyState & LobbyActions {
  const [{ id, ...state }, setState] = useState<Omit<LobbyState, 'you'> & { id?: string }>({ isLost: false })
  const connection = useRef<Connection>(undefined)
  const player = useRef<RacePlayer>(undefined)
  /** The newest race, for answers that come before the next render. */
  const clock = useRef<{ number: number; zeroAt: number }>(undefined)

  /** Shows the player's own game after something may have changed it. */
  function showGame() {
    const current = player.current
    if (!current) return
    const { game, number, wasOver } = current
    setState((state) => ({
      ...state,
      game,
      finished:
        game.finishedAt === undefined || wasOver || state.finished?.number === number
          ? state.finished
          : { number, game },
    }))
  }

  useEffect(() => {
    let ownId: string | undefined
    /** Of the newest race. */
    let deckId = ''
    const send = (message: ClientMessage) => connection.current?.send(message)

    function endedByServer({ id, finishedAt, quit }: Standing) {
      if (id !== ownId || finishedAt === undefined) return
      player.current?.end(finishedAt, quit)
      showGame()
    }

    function onRace(race: PublicRace) {
      const isNew = clock.current?.number !== race.number
      if (isNew) {
        clock.current = { number: race.number, zeroAt: performance.now() - race.elapsed }
        player.current = undefined
      }
      const { zeroAt } = clock.current!
      setState((state) => ({
        ...state,
        race: { ...race, zeroAt, wasSeen: !race.isOver || (!isNew && state.race?.wasSeen === true) },
        game: isNew ? undefined : state.game,
      }))
      if (!isNew) race.standings.forEach(endedByServer)
    }

    function onMessage(message: ServerMessage) {
      switch (message.type) {
        case 'welcome':
          ownId = message.id
          saveMembership({ ...membership, key: message.key })
          setState((state) => ({ ...state, id: message.id }))
          break
        case 'lobby':
          setState((state) => ({ ...state, lobby: message.lobby, isLost: false, fullRole: undefined }))
          break
        case 'roleFull':
          setState((state) => ({ ...state, fullRole: message.role }))
          break
        case 'race':
          deckId = message.race.deckId
          onRace(message.race)
          break
        case 'yourGame':
          if (player.current?.number === message.number) player.current.catchUp(message.progress)
          else player.current = new RacePlayer(message.number, deckId, message.progress, send)
          showGame()
          break
        case 'standing':
          setState((state) => {
            const { race } = state
            if (race?.number !== message.number) return state
            const standings = race.standings.map((other) =>
              other.id === message.standing.id ? message.standing : other,
            )
            return { ...state, race: { ...race, standings } }
          })
          endedByServer(message.standing)
      }
    }
    const current = connectToLobby(membership, {
      onMessage,
      onLost: () => setState((state) => ({ ...state, isLost: true })),
      onClosed: (closed) => setState((state) => ({ ...state, closed })),
    })
    connection.current = current
    return () => current.close()
  }, [membership])

  /** Changes the player's own game, at the current time on the race's clock. */
  function play(change: (player: RacePlayer, at: number) => void) {
    if (!player.current || !clock.current) return
    change(player.current, Math.max(0, Math.round(performance.now() - clock.current.zeroAt)))
    showGame()
  }

  return {
    ...state,
    you: state.lobby?.members.find((member) => member.id === id),
    send: (message) => connection.current?.send(message),
    answer: (digits) => play((player, at) => player.answer(digits, at)),
    checkTime: () => play((player, at) => player.checkTime(at)),
    quitRace: () => play((player, at) => player.quit(at)),
  }
}
