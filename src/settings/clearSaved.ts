import { forgetMembership } from '../live/membership'
import { SOUND_KEY } from '../sound/sounds'
import { THEME_KEY } from '../themes/currentTheme'

const KEPT: readonly string[] = [THEME_KEY, SOUND_KEY]

/**
 * Deletes everything the site saved in this browser, apart from the theme and sound in use. Load the
 * page again afterwards, because it may still hold some of it.
 */
export function clearSaved(): void {
  try {
    // Whatever is there, so nothing added or left over from an older version is missed.
    for (const key of Object.keys(localStorage)) if (!KEPT.includes(key)) localStorage.removeItem(key)
  } catch {
    // Browsers can block storage. Then there is nothing saved either.
  }
  forgetMembership()
}
