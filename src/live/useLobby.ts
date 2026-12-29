import { useEffect, useRef, useState } from 'react'
import { connectToLobby, type Connection } from './connection'
import { saveMembership, type Membership } from './membership'
import type { ClientMessage, PublicLobby, PublicMember, Role } from './protocol'

export interface LobbyState {
  /** Missing until the server has answered. */
  lobby?: PublicLobby
  you?: PublicMember
  /** Whether the connection was lost and is being made again. The lobby may be out of date meanwhile. */
  isLost: boolean
  /** Set if the server just refused a change of role, because too many people have that one. */
  fullRole?: Role
  /** One of the CLOSED codes, once the connection has ended for good. */
  closed?: number
}

/** Stays connected to a lobby for as long as the component is shown. */
export function useLobby(membership: Membership): LobbyState & { send: (message: ClientMessage) => void } {
  const [{ id, ...state }, setState] = useState<Omit<LobbyState, 'you'> & { id?: string }>({ isLost: false })
  const connection = useRef<Connection>(undefined)

  useEffect(() => {
    const current = connectToLobby(membership, {
      onMessage(message) {
        switch (message.type) {
          case 'welcome':
            saveMembership({ ...membership, key: message.key })
            setState((state) => ({ ...state, id: message.id }))
            break
          case 'lobby':
            setState(({ id }) => ({ id, lobby: message.lobby, isLost: false }))
            break
          case 'roleFull':
            setState((state) => ({ ...state, fullRole: message.role }))
        }
      },
      onLost: () => setState((state) => ({ ...state, isLost: true })),
      onClosed: (closed) => setState((state) => ({ ...state, closed })),
    })
    connection.current = current
    return () => current.close()
  }, [membership])

  return {
    ...state,
    you: state.lobby?.members.find((member) => member.id === id),
    send: (message) => connection.current?.send(message),
  }
}
