import { useEffect, useState } from 'react'
import { readSetting, saveSetting } from '../settings/storage'

const API = 'https://api.github.com/repos/squalrus/numdeco.de'
const STARS_KEY = 'stars'
/** GitHub allows few requests per hour, so a count is reused for a while. */
const MAX_AGE_MS = 60 * 60 * 1000

/** The repository's star count, or undefined while it's unknown. */
export function useStars(): number | undefined {
  const [stars, setStars] = useState(savedStars)

  useEffect(() => {
    if (stars !== undefined) return
    const controller = new AbortController()
    fetch(API, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : undefined))
      .then((repo: { stargazers_count?: unknown } | undefined) => {
        const count = repo?.stargazers_count
        if (typeof count !== 'number') return
        saveSetting(STARS_KEY, JSON.stringify({ count, at: Date.now() }))
        setStars(count)
      })
      .catch(() => {
        // The menu works without a count.
      })
    return () => controller.abort()
  }, [stars])

  return stars
}

/** The count from the last hour, if there is one. */
export function savedStars(): number | undefined {
  try {
    const saved = JSON.parse(readSetting(STARS_KEY) ?? 'null') as { count?: unknown; at?: unknown } | null
    const fresh = typeof saved?.at === 'number' && Date.now() - saved.at < MAX_AGE_MS
    return fresh && typeof saved.count === 'number' ? saved.count : undefined
  } catch {
    return undefined
  }
}
