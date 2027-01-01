import { DurableObject } from 'cloudflare:workers'
import {
  LIKE_WEIGHT,
  type CountedDay,
  type DayCounts,
  type DayRequest,
  type DeckCounts,
  type DeckEvent,
  type ListableDeck,
  type Period,
  type PopularDay,
  type PopularDeck,
  type PopularType,
} from '../src/decks/publishing'
import type { Language } from '../src/numbers/numberToWords'

const MAX_POPULAR = 50
const DAY_MS = 86_400_000
/** How many days each period covers, including today. */
const DAYS_IN = { today: 1, week: 7 }
/** How long a message's code is remembered. Browsers give up sending one after the same time. */
const REMEMBER_MS = 30 * DAY_MS

/** Fixed, because column names can't be filled in like values. */
const CHANGES: Record<DeckEvent, string> = {
  started: 'started = started + 1',
  completed: 'completed = completed + 1',
  liked: 'likes = likes + 1',
  unliked: 'likes = MAX(likes - 1, 0)',
}

/** The column is left from when players could publish decks they built, and take them down with a key. */
const NO_KEY = ''

/** Decks could be saved until 0.26.1. A site from then, still open in a browser, breaks without this count. */
const NO_SAVES = '0 AS saves'

/**
 * The listed decks, with public totals, and nothing about who caused them: generated decks someone
 * likes. There is one of these, named "all". Other decks are never stored here. For daily decks, it
 * has each day's totals.
 */
export class DecksObject extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    setUpTables(ctx.storage.sql)
  }

  isListed(id: string): boolean {
    return this.ctx.storage.sql.exec('SELECT 1 FROM decks WHERE id = ?', id).toArray().length > 0
  }

  /**
   * Returns false if the deck isn't listed. A like lists it, and taking back the last one
   * removes it. A message that arrives again changes nothing.
   */
  count(deck: ListableDeck, event: DeckEvent, once?: string): boolean {
    if (this.#hasReceived(once)) return true
    const { id } = deck
    if (event === 'liked') this.#add(deck)
    const before = this.countsOf(id)
    if (!before) return false
    this.#remember(once)
    this.ctx.storage.sql.exec(`UPDATE decks SET ${CHANGES[event]} WHERE id = ?`, id)
    if (event === 'liked') this.#addRecent(id)
    if (event === 'unliked' && before.likes > 0) this.#takeRecent(id)
    if (event === 'unliked' && before.likes <= 1) this.#remove(id)
    return true
  }

  countsOf(id: string): DeckCounts | undefined {
    return this.ctx.storage.sql
      .exec<DeckCounts>(`SELECT started, completed, ${NO_SAVES}, likes FROM decks WHERE id = ?`, id)
      .toArray()[0]
  }

  /** A message that arrives again changes nothing. */
  changeDay({ action, day, once }: DayRequest): void {
    if (this.#hasReceived(once)) return
    this.#remember(once)
    if (action === 'completed') {
      this.ctx.storage.sql.exec(
        'INSERT INTO days (day, likes, completed) VALUES (?, 0, 1) ON CONFLICT (day) DO UPDATE SET completed = completed + 1',
        day,
      )
    } else if (action === 'liked') {
      this.ctx.storage.sql.exec(
        'INSERT INTO days (day, likes) VALUES (?, 1) ON CONFLICT (day) DO UPDATE SET likes = likes + 1',
        day,
      )
      this.#addRecent(day)
    } else if (this.countsOfDay(day).likes > 0) {
      this.ctx.storage.sql.exec('UPDATE days SET likes = likes - 1 WHERE day = ?', day)
      this.#takeRecent(day)
    }
  }

  countsOfDay(day: string): DayCounts {
    const counts = this.ctx.storage.sql.exec<DayCounts>('SELECT completed, likes FROM days WHERE day = ?', day).toArray()[0]
    return counts ?? { completed: 0, likes: 0 }
  }

  /** The days of a month, such as "2026-12", that someone has finished or liked. */
  countsOfMonth(month: string): CountedDay[] {
    return this.ctx.storage.sql
      .exec<CountedDay>(
        'SELECT day, completed, likes FROM days WHERE day BETWEEN ? AND ? AND (completed > 0 OR likes > 0) ORDER BY day',
        `${month}-01`,
        `${month}-31`,
      )
      .toArray()
  }

  /**
   * For all time, by first tries finished and likes, which weigh more. For a shorter period, only
   * decks liked in it, by those likes. Of equally popular decks, the newest comes first, so a new
   * one gets a chance. Daily decks are the same in every language, and listed once someone has
   * finished or liked them. Among all types, they get at most half the places, or there would soon
   * be enough of them to keep out every other deck.
   */
  popular(language: Language, type: PopularType, period: Period): (PopularDeck | PopularDay)[] {
    const isAllTime = period === 'all'
    const order = `${isAllTime ? '' : 'recent DESC,'} completed + ${LIKE_WEIGHT} * likes DESC, since DESC`
    const rows = this.ctx.storage.sql
      .exec<DeckCounts & { id: string; type: string; recent: number }>(
        `WITH
           listed AS (
             SELECT id, type, started, completed, likes, published_at AS since FROM decks WHERE language = ?
             UNION ALL
             SELECT day, 'daily', 0, completed, likes, unixepoch(day) * 1000 FROM days WHERE completed > 0 OR likes > 0
           ),
           lately AS (SELECT id, SUM(likes) AS recent FROM recent_likes WHERE day >= ? GROUP BY id),
           found AS (
             SELECT id, type, started, completed, likes, since, COALESCE(recent, 0) AS recent
             FROM listed LEFT JOIN lately USING (id)
             WHERE ? IN ('all', type) AND (? OR recent > 0)
           ),
           placed AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY type = 'daily' ORDER BY ${order}) AS place FROM found)
         SELECT id, type, started, completed, ${NO_SAVES}, likes, recent
         FROM placed
         WHERE type <> 'daily' OR place <= ?
         ORDER BY ${order}
         LIMIT ?`,
        language,
        firstDayOf(isAllTime ? 'today' : period),
        type,
        isAllTime ? 1 : 0,
        type === 'all' ? MAX_POPULAR / 2 : MAX_POPULAR,
        MAX_POPULAR,
      )
      .toArray()
    return rows.map(({ id, type, recent, ...counts }) => {
      const lately = isAllTime ? {} : { recent }
      return type === 'daily' ? { day: id, completed: counts.completed, likes: counts.likes, ...lately } : { id, ...counts, ...lately }
    })
  }

  #hasReceived(once: string | undefined): boolean {
    return once !== undefined && this.ctx.storage.sql.exec('SELECT 1 FROM received WHERE once = ?', once).toArray().length > 0
  }

  /** Keeps only the code and when it came, not what it was for. Also forgets old ones. */
  #remember(once: string | undefined): void {
    if (once === undefined) return
    this.ctx.storage.sql.exec('DELETE FROM received WHERE at < ?', Date.now() - REMEMBER_MS)
    this.ctx.storage.sql.exec('INSERT INTO received (once, at) VALUES (?, ?)', once, Date.now())
  }

  /** Does nothing if it's there already. */
  #add({ id, language, type }: ListableDeck): void {
    this.ctx.storage.sql.exec(
      'INSERT INTO decks (id, language, type, key, published_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
      id,
      language,
      type,
      NO_KEY,
      Date.now(),
    )
  }

  #remove(id: string): void {
    this.ctx.storage.sql.exec('DELETE FROM decks WHERE id = ?', id)
    this.ctx.storage.sql.exec('DELETE FROM recent_likes WHERE id = ?', id)
  }

  /** Also forgets days that no period covers any more. */
  #addRecent(id: string): void {
    this.ctx.storage.sql.exec('DELETE FROM recent_likes WHERE day < ?', firstDayOf('week'))
    this.ctx.storage.sql.exec(
      'INSERT INTO recent_likes (id, day, likes) VALUES (?, ?, 1) ON CONFLICT (id, day) DO UPDATE SET likes = likes + 1',
      id,
      firstDayOf('today'),
    )
  }

  /** Nobody says when they gave the like, so it comes off the latest day that has one. Most are taken back at once. */
  #takeRecent(id: string): void {
    this.ctx.storage.sql.exec(
      `UPDATE recent_likes SET likes = likes - 1
       WHERE id = ? AND day = (SELECT MAX(day) FROM recent_likes WHERE id = ? AND likes > 0)`,
      id,
      id,
    )
  }
}

/** Creates the tables, or updates older ones. */
export function setUpTables(sql: SqlStorage): void {
  sql.exec(`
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
  // Until 0.22.0 there were only hand-picked decks.
  const columns = sql.exec<{ name: string }>('PRAGMA table_info(decks)').toArray()
  if (!columns.some(({ name }) => name === 'type')) {
    sql.exec(`ALTER TABLE decks ADD COLUMN type TEXT NOT NULL DEFAULT 'picked'`)
  }
  sql.exec('CREATE TABLE IF NOT EXISTS days (day TEXT PRIMARY KEY, likes INTEGER NOT NULL)')
  // Until 0.23.0 days had only likes.
  const dayColumns = sql.exec<{ name: string }>('PRAGMA table_info(days)').toArray()
  if (!dayColumns.some(({ name }) => name === 'completed')) {
    sql.exec('ALTER TABLE days ADD COLUMN completed INTEGER NOT NULL DEFAULT 0')
  }
  // The ID is a deck's, or a daily deck's day. The day is when the likes were given.
  sql.exec(`
    CREATE TABLE IF NOT EXISTS recent_likes (
      id TEXT NOT NULL,
      day TEXT NOT NULL,
      likes INTEGER NOT NULL,
      PRIMARY KEY (id, day)
    )
  `)
  // Until 1.1.3, players could publish decks they built. Nobody can take those down any more, so they're deleted.
  sql.exec(`DELETE FROM recent_likes WHERE id IN (SELECT id FROM decks WHERE type = 'picked')`)
  sql.exec(`DELETE FROM decks WHERE type = 'picked'`)
  sql.exec('CREATE TABLE IF NOT EXISTS received (once TEXT PRIMARY KEY, at INTEGER NOT NULL) WITHOUT ROWID')
  sql.exec('CREATE INDEX IF NOT EXISTS received_at ON received (at)')
}

/** The first day of a period that ends today, in UTC. */
function firstDayOf(period: keyof typeof DAYS_IN): string {
  return new Date(Date.now() - (DAYS_IN[period] - 1) * DAY_MS).toISOString().slice(0, 10)
}
