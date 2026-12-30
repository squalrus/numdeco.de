import { DurableObject } from 'cloudflare:workers'
import {
  CLOSED,
  parseClientMessage,
  PING,
  PONG,
  type ClientMessage,
  type Introduction,
  type ServerMessage,
} from '../src/live/protocol'
import { advanceDuel, answerInDuel, looksSame, publicDuel, quitDuel, seenInDuel, startDuel, withoutOldDuel } from './duel'
import {
  changeRole,
  createLobby,
  join,
  markAway,
  markPlayed,
  nextChangeAt,
  publicLobby,
  removeMember,
  settle,
  type Lobby,
} from './lobby'
import { advanceRace, answerInRace, isOver, publicRace, quitRace, standingOf, startRace } from './race'

/** Kept with each connection, so it's still there after the lobby has slept. */
interface Connection {
  openedAt: number
  /** Missing until they have joined. */
  memberId?: string
}

const STORED = 'lobby'
/** Someone who connects has to join within this time. */
export const JOIN_MS = 30_000
/** More than a full lobby needs, including people who are reconnecting. */
const MAX_CONNECTIONS = 100

/**
 * One lobby, with everyone's connection to it. Cloudflare runs exactly one of these per lobby code.
 * While nothing happens it sleeps, which costs nothing, so everything it knows must be in storage or
 * attached to a connection. Never use setTimeout here: it would keep the lobby awake.
 */
export class LobbyObject extends DurableObject<Env> {
  #lobby: Lobby | undefined
  /** When the alarm is set for, if known. Setting it again counts as a write to storage. */
  #alarmAt: number | undefined

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(PING, PONG))
    const stored = ctx.storage.kv.get<Lobby>(STORED)
    if (!stored) return
    const lobby = withoutOldDuel(stored)
    this.#lobby = lobby
    // A restart can cut connections without saying so.
    const connected = new Set(this.#connections().map((socket) => connectionOf(socket).memberId))
    const now = Date.now()
    const current = lobby.members
      .filter(({ id }) => !connected.has(id))
      .reduce((next, { id }) => markAway(next, id, now), lobby)
    if (current !== stored) this.#save(current)
  }

  /** Returns the host's key, or undefined if this code is already in use. */
  create(code: string, host: Introduction): string | undefined {
    if (this.#lobby) return undefined
    const lobby = createLobby(code, host, Date.now())
    this.#save(lobby)
    return lobby.members[0]?.key
  }

  /** Opens a connection. The Worker has already checked that it's a WebSocket request. */
  override fetch(): Response {
    const { 0: client, 1: server } = new WebSocketPair()
    this.ctx.acceptWebSocket(server)
    // Browsers can't read why a connection was refused, so accept it and then say why.
    if (!this.#lobby) {
      server.close(CLOSED.notFound)
    } else if (this.#connections().length > MAX_CONNECTIONS) {
      server.close(CLOSED.full)
    } else {
      attach(server, { openedAt: Date.now() })
      this.#setAlarm()
    }
    return new Response(null, { status: 101, webSocket: client })
  }

  override webSocketMessage(socket: WebSocket, data: string | ArrayBuffer): void {
    const lobby = this.#lobby
    // One that is being closed can still have messages on the way.
    if (!lobby || socket.readyState !== WebSocket.OPEN) return
    const message = typeof data === 'string' ? parseClientMessage(data) : undefined
    const { memberId } = connectionOf(socket)
    // Joining comes first, and only once.
    if (!message || (message.type === 'join') !== (memberId === undefined)) {
      this.#disconnect(socket, CLOSED.badMessage)
      return
    }
    if (message.type === 'join') this.#join(lobby, socket, message)
    else if (memberId !== undefined) this.#act(lobby, socket, memberId, message)
  }

  override webSocketClose(socket: WebSocket): void {
    this.#lost(socket)
  }

  override webSocketError(socket: WebSocket): void {
    this.#lost(socket)
  }

  override alarm(): void {
    const now = Date.now()
    this.#alarmAt = undefined
    for (const socket of this.#connections()) {
      const { memberId, openedAt } = connectionOf(socket)
      if (memberId === undefined && now >= openedAt + JOIN_MS) socket.close(CLOSED.badMessage)
    }
    if (this.#lobby) this.#update(settle(this.#lobby, now))
  }

  #join(lobby: Lobby, socket: WebSocket, { name, role, key }: ClientMessage & { type: 'join' }): void {
    const joined = join(lobby, { name, role }, key)
    if (joined === 'full') {
      socket.close(CLOSED.full)
      return
    }
    const { id } = joined.member
    this.#disconnectMember(id, CLOSED.replaced)
    attach(socket, { ...connectionOf(socket), memberId: id })
    send(socket, { type: 'welcome', id, key: joined.member.key })
    this.#update(joined.lobby)
    this.#sendGame(socket, id)
  }

  #act(
    lobby: Lobby,
    socket: WebSocket,
    memberId: string,
    message: Exclude<ClientMessage, { type: 'join' }>,
  ): void {
    const isHost = memberId === lobby.hostId
    switch (message.type) {
      case 'role': {
        const changed = changeRole(lobby, memberId, message.role)
        if (changed === 'full') send(socket, { type: 'roleFull', role: message.role })
        else this.#update(changed)
        return
      }
      case 'leave':
        this.#disconnect(socket, CLOSED.left)
        this.#update(removeMember(lobby, memberId))
        return
      case 'played':
        this.#update(markPlayed(lobby, memberId, message.deckId))
        return
      case 'answer':
        this.#update(answerInRace(lobby, memberId, message, Date.now()))
        return
      case 'quit':
        this.#update(quitDuel(quitRace(lobby, Date.now(), memberId), memberId))
        return
      case 'seen':
        this.#update(seenInDuel(lobby, memberId, message, Date.now()))
        return
      case 'guess':
        this.#update(answerInDuel(lobby, memberId, message, Date.now()))
        return
      // The host may have changed while a message was on its way, so ignoring one isn't an error.
      case 'deck':
        if (isHost) this.#update({ ...lobby, deckId: message.deckId, duelSettings: undefined })
        return
      case 'duel': {
        const { target, rulesetId } = message
        if (isHost) this.#update({ ...lobby, duelSettings: { target, rulesetId } })
        return
      }
      case 'start':
        if (isHost) this.#update((lobby.duelSettings ? startDuel : startRace)(lobby, Date.now()))
        return
      case 'end':
        if (isHost) this.#update(quitDuel(quitRace(lobby, Date.now())))
        return
      case 'remove':
        if (!isHost || message.id === memberId) return
        this.#disconnectMember(message.id, CLOSED.removed)
        this.#update(removeMember(lobby, message.id))
    }
  }

  #lost(socket: WebSocket): void {
    const { memberId } = connectionOf(socket)
    if (this.#lobby && memberId !== undefined) {
      this.#update(markAway(this.#lobby, memberId, Date.now()))
    }
  }

  /** Saves the lobby and tells everyone what changed, or ends it if there is none anymore. */
  #update(changed: Lobby | undefined): void {
    const lobby = changed && advanceDuel(advanceRace(changed, Date.now()), Date.now())
    const before = this.#lobby
    if (!lobby) {
      this.#lobby = undefined
      this.#alarmAt = undefined
      for (const socket of this.#connections()) this.#disconnect(socket, CLOSED.ended)
      void this.ctx.storage.deleteAll()
      return
    }
    if (lobby === this.#lobby) {
      this.#setAlarm()
      return
    }
    this.#save(lobby)
    const { members, hostId, deckId, duelSettings, race, duel } = lobby
    if (
      members !== before?.members ||
      hostId !== before.hostId ||
      deckId !== before.deckId ||
      duelSettings !== before.duelSettings
    ) {
      this.#broadcast({ type: 'lobby', lobby: publicLobby(lobby) })
    }
    if (duel && !looksSame(before?.duel, duel)) this.#broadcast({ type: 'duel', duel: publicDuel(duel, Date.now()) })
    if (!race || race === before?.race) return
    const last = before?.race
    if (race.number !== last?.number) {
      for (const socket of this.#connections()) this.#sendGame(socket, connectionOf(socket).memberId)
    } else if (isOver(race)) {
      this.#broadcast({ type: 'race', race: publicRace(race, Date.now()) })
    } else {
      // Only what changed, because everyone gets this after every answer.
      for (const [i, racer] of race.racers.entries()) {
        if (racer !== last.racers[i]) {
          this.#broadcast({ type: 'standing', number: race.number, standing: standingOf(racer) })
        }
      }
    }
  }

  #broadcast(message: ServerMessage): void {
    for (const socket of this.#connections()) {
      if (connectionOf(socket).memberId !== undefined) send(socket, message)
    }
  }

  /** The whole duel or race, with the member's own game if they're in a race. */
  #sendGame(socket: WebSocket, memberId: string | undefined): void {
    if (!this.#lobby || memberId === undefined) return
    const { race, duel } = this.#lobby
    if (duel) send(socket, { type: 'duel', duel: publicDuel(duel, Date.now()) })
    if (!race) return
    send(socket, { type: 'race', race: publicRace(race, Date.now()) })
    const own = race.racers.find(({ id }) => id === memberId)
    if (own) send(socket, { type: 'yourGame', number: race.number, progress: own.progress })
  }

  #save(lobby: Lobby): void {
    this.#lobby = lobby
    this.ctx.storage.kv.put(STORED, lobby)
    this.#setAlarm()
  }

  #setAlarm(): void {
    if (!this.#lobby) return
    const joinBy = this.#connections()
      .map(connectionOf)
      .filter(({ memberId }) => memberId === undefined)
      .map(({ openedAt }) => openedAt + JOIN_MS)
    const at = Math.min(nextChangeAt(this.#lobby), ...joinBy)
    if (at === this.#alarmAt) return
    this.#alarmAt = at
    void this.ctx.storage.setAlarm(at)
  }

  #connections(): WebSocket[] {
    return this.ctx.getWebSockets().filter((socket) => socket.readyState === WebSocket.OPEN)
  }

  #disconnectMember(id: string, code: number): void {
    for (const socket of this.#connections()) {
      if (connectionOf(socket).memberId === id) this.#disconnect(socket, code)
    }
  }

  /** Closes a connection on purpose, so its member isn't marked as away afterwards. */
  #disconnect(socket: WebSocket, code: number): void {
    const { memberId } = connectionOf(socket)
    attach(socket, { openedAt: connectionOf(socket).openedAt })
    socket.close(code)
    // Only a member who sent nonsense still has a place, and has to connect again to use it.
    if (code === CLOSED.badMessage && memberId !== undefined && this.#lobby) {
      this.#update(markAway(this.#lobby, memberId, Date.now()))
    }
  }
}

function connectionOf(socket: WebSocket): Connection {
  return (socket.deserializeAttachment() as Connection | null) ?? { openedAt: 0 }
}

function attach(socket: WebSocket, connection: Connection): void {
  socket.serializeAttachment(connection)
}

function send(socket: WebSocket, message: ServerMessage): void {
  socket.send(JSON.stringify(message))
}
