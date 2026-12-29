import ReconnectingWebSocket from 'partysocket/ws'
import type { Membership } from './membership'
import { PING, PONG, type ClientMessage, type ServerMessage } from './protocol'
import { lobbySocketUrl } from './server'

/** Phones and routers can drop a connection without saying so, so check it this often. */
const CHECK_MS = 20_000
const ANSWER_MS = 8_000

interface Handlers {
  onMessage: (message: ServerMessage) => void
  /** The connection was lost, and is being made again. */
  onLost: () => void
  /** The server ended it for good, with one of the CLOSED codes. */
  onClosed: (code: number) => void
}

export interface Connection {
  send: (message: ClientMessage) => void
  close: () => void
}

/** Connects to a lobby and joins it. Reconnects by itself, and takes the same place again. */
export function connectToLobby(membership: Membership, { onMessage, onLost, onClosed }: Handlers): Connection {
  let { key } = membership
  let hasLeft = false
  let answerTimer: ReturnType<typeof setTimeout> | undefined
  const socket = new ReconnectingWebSocket(() => lobbySocketUrl(membership.code), null, {
    // Joining must come first, and a tap from before the connection was lost may no longer make sense.
    maxEnqueuedMessages: 0,
    shouldReconnectOnClose: ({ code }) => !isFinal(code),
  })
  const isOpen = () => socket.readyState === ReconnectingWebSocket.OPEN
  const send = (message: ClientMessage) => {
    if (isOpen()) socket.send(JSON.stringify(message))
  }

  function check() {
    if (!isOpen()) return
    socket.send(PING)
    clearTimeout(answerTimer)
    answerTimer = setTimeout(() => socket.reconnect(), ANSWER_MS)
  }
  // Someone who comes back to the page shouldn't have to wait for the next check.
  function onVisible() {
    if (document.visibilityState !== 'visible') return
    if (isOpen()) check()
    else if (socket.shouldReconnect) socket.reconnect()
  }

  socket.addEventListener('open', () => {
    const { name, role } = membership
    send({ type: 'join', name, role, key })
  })
  socket.addEventListener('message', ({ data }) => {
    clearTimeout(answerTimer)
    if (data === PONG) return
    const message = JSON.parse(data as string) as ServerMessage
    if (message.type === 'welcome') key = message.key
    onMessage(message)
  })
  socket.addEventListener('close', ({ code }) => {
    clearTimeout(answerTimer)
    if (hasLeft) return
    if (isFinal(code)) onClosed(code)
    else onLost()
  })
  const checkTimer = setInterval(check, CHECK_MS)
  document.addEventListener('visibilitychange', onVisible)

  return {
    send,
    close() {
      hasLeft = true
      clearInterval(checkTimer)
      document.removeEventListener('visibilitychange', onVisible)
      socket.close()
      clearTimeout(answerTimer)
    },
  }
}

/** The codes from 4000 are ours: see CLOSED. */
function isFinal(code: number): boolean {
  return code >= 4000 && code < 5000
}
