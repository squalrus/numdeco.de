import { connectToLobby } from './connection'
import { forgetMembership, type Membership } from './membership'

/** Long enough for a slow phone. After that, the server removes someone who is away by itself. */
const GIVE_UP_MS = 10_000

/**
 * Leaves a lobby from another screen. Only a member can leave, so this connects once more to take
 * the place and give it up. The others then don't have to wait for someone who isn't coming back.
 */
export function leaveLobby(membership: Membership): void {
  forgetMembership()
  const connection = connectToLobby(membership, {
    onMessage: ({ type }) => {
      if (type === 'welcome') connection.send({ type: 'leave' })
    },
    onLost: () => undefined,
    onClosed: stop,
  })
  const timer = setTimeout(stop, GIVE_UP_MS)

  function stop() {
    clearTimeout(timer)
    connection.close()
  }
}
