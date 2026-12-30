import { useMemo, useSyncExternalStore } from 'react'
import { parseIntroduction, parseLobbyCode, type Introduction } from './protocol'

/** This tab's place in a lobby. */
export interface Membership extends Introduction {
  code: string
  /** Gives the place back after a reload. Missing until the server has sent it. */
  key?: string
}

const MEMBERSHIP_KEY = 'lobby'

const listeners = new Set<() => void>()

/*
 * Kept for this tab only, so it survives a reload but another tab can join as someone else.
 */
export function readMembership(code: string): Membership | undefined {
  const membership = parseMembership(readSaved())
  return membership?.code === code ? membership : undefined
}

/** The lobby this tab has a place in, if any. The lobby may have ended without us hearing of it. */
export function useMembership(): Membership | undefined {
  const saved = useSyncExternalStore(subscribe, readSaved)
  return useMemo(() => parseMembership(saved), [saved])
}

export function saveMembership(membership: Membership): void {
  try {
    sessionStorage.setItem(MEMBERSHIP_KEY, JSON.stringify(membership))
  } catch {
    // Without storage, a reload means joining again.
  }
  tellListeners()
}

export function forgetMembership(): void {
  try {
    sessionStorage.removeItem(MEMBERSHIP_KEY)
  } catch {
    // Then there is nothing to forget.
  }
  tellListeners()
}

function readSaved(): string | null {
  try {
    return sessionStorage.getItem(MEMBERSHIP_KEY)
  } catch {
    return null
  }
}

function parseMembership(text: string | null): Membership | undefined {
  try {
    const saved = JSON.parse(text ?? 'null') as Partial<Membership> | null
    const introduction = parseIntroduction(saved)
    const code = typeof saved?.code === 'string' ? parseLobbyCode(saved.code) : undefined
    if (!saved || !introduction || code === undefined) return undefined
    return { ...introduction, code, key: typeof saved.key === 'string' ? saved.key : undefined }
  } catch {
    return undefined
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function tellListeners() {
  for (const listener of listeners) listener()
}
