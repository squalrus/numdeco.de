import { parseIntroduction, type Introduction } from './protocol'

/** This tab's place in a lobby. */
export interface Membership extends Introduction {
  code: string
  /** Gives the place back after a reload. Missing until the server has sent it. */
  key?: string
}

const MEMBERSHIP_KEY = 'lobby'

/*
 * Kept for this tab only, so it survives a reload but another tab can join as someone else.
 */
export function readMembership(code: string): Membership | undefined {
  try {
    const saved = JSON.parse(sessionStorage.getItem(MEMBERSHIP_KEY) ?? 'null') as Partial<Membership> | null
    const introduction = parseIntroduction(saved)
    if (!saved || !introduction || saved.code !== code) return undefined
    return { ...introduction, code, key: typeof saved.key === 'string' ? saved.key : undefined }
  } catch {
    return undefined
  }
}

export function saveMembership(membership: Membership): void {
  try {
    sessionStorage.setItem(MEMBERSHIP_KEY, JSON.stringify(membership))
  } catch {
    // Without storage, a reload means joining again.
  }
}

export function forgetMembership(): void {
  try {
    sessionStorage.removeItem(MEMBERSHIP_KEY)
  } catch {
    // Then there is nothing to forget.
  }
}
