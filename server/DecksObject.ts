import { DurableObject } from 'cloudflare:workers'
import type { DayCounts, DayRequest, DeckCounts, DeckEvent, PopularDeck } from '../src/decks/publishing'
import type { Language } from '../src/numbers/numberToWords'

const MAX_POPULAR = 50

/** Fixed, because column names can't be filled in like values. */
const CHANGES: Record<DeckEvent, string> = {
  started: 'started = started + 1',
  completed: 'completed = completed + 1',
  saved: 'saves = saves + 1',
  unsaved: 'saves = MAX(saves - 1, 0)',
  liked: 'likes = likes + 1',
  unliked: 'likes = MAX(likes - 1, 0)',
}

/**
 * The decks their makers published, with public totals, and nothing about who caused them. There is
 * one of these, named "all". Decks that aren't published are never stored here. For daily decks,
 * it has each day's likes.
 */
export class DecksObject extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS decks (
        id TEXT PRIMARY KEY,
        language TEXT NOT NULL,
        key TEXT NOT NULL,
        published_at INTEGER NOT NULL,
        started INTEGER NOT NULL DEFAULT 0,
        completed INTEGER NOT NULL DEFAULT 0,
        saves INTEGER NOT NULL DEFAULT 0,
        likes INTEGER NOT NULL DEFAULT 0
      )
    `)
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS days (day TEXT PRIMARY KEY, likes INTEGER NOT NULL)')
  }

  /** Returns false if someone else has published it. The same key can try again, in case an answer got lost. */
  publish(id: string, language: Language, key: string): boolean {
    this.ctx.storage.sql.exec(
      'INSERT INTO decks (id, language, key, published_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING',
      id,
      language,
      key,
      Date.now(),
    )
    return this.#keyOf(id) === key
  }

  /** Deletes a deck and its counts. Returns false if the key is wrong. */
  takeDown(id: string, key: string): boolean {
    const known = this.#keyOf(id)
    if (known !== undefined && known !== key) return false
    this.ctx.storage.sql.exec('DELETE FROM decks WHERE id = ?', id)
    return true
  }

  /** Returns false if the deck isn't published. */
  count(id: string, event: DeckEvent): boolean {
    return this.ctx.storage.sql.exec(`UPDATE decks SET ${CHANGES[event]} WHERE id = ? RETURNING id`, id).toArray().length > 0
  }

  countsOf(id: string): DeckCounts | undefined {
    return this.ctx.storage.sql
      .exec<DeckCounts>('SELECT started, completed, saves, likes FROM decks WHERE id = ?', id)
      .toArray()[0]
  }

  likeDay({ action, day }: DayRequest): void {
    if (action === 'unliked') this.ctx.storage.sql.exec('UPDATE days SET likes = MAX(likes - 1, 0) WHERE day = ?', day)
    else {
      this.ctx.storage.sql.exec(
        'INSERT INTO days (day, likes) VALUES (?, 1) ON CONFLICT (day) DO UPDATE SET likes = likes + 1',
        day,
      )
    }
  }

  countsOfDay(day: string): DayCounts {
    return this.ctx.storage.sql.exec<DayCounts>('SELECT likes FROM days WHERE day = ?', day).toArray()[0] ?? { likes: 0 }
  }

  /** Of equally popular decks, the newest comes first, so a new one gets a chance. */
  popular(language: Language): PopularDeck[] {
    return this.ctx.storage.sql
      .exec<PopularDeck>(
        `SELECT id, started, completed, saves, likes FROM decks WHERE language = ?
         ORDER BY completed + saves + likes DESC, published_at DESC LIMIT ?`,
        language,
        MAX_POPULAR,
      )
      .toArray()
  }

  #keyOf(id: string): string | undefined {
    return this.ctx.storage.sql.exec<{ key: string }>('SELECT key FROM decks WHERE id = ?', id).toArray()[0]?.key
  }
}
