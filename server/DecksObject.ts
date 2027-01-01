import { DurableObject } from 'cloudflare:workers'
import type { CountedDay, DayCounts, DayRequest } from '../src/daily/dayCounts'

/** How long a message's code is remembered. Browsers give up sending one after the same time. */
const REMEMBER_MS = 30 * 86_400_000

/**
 * Each daily deck's public totals of finished first tries and likes, and nothing about who caused
 * them. There is one of these, named "all". Its name is from when it also kept other decks.
 */
export class DecksObject extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    setUpTables(ctx.storage.sql)
  }

  /** A message that arrives again changes nothing. */
  changeDay({ action, day, once }: DayRequest): void {
    const { sql } = this.ctx.storage
    if (this.#hasReceived(once)) return
    this.#remember(once)
    if (action === 'completed') {
      sql.exec(
        'INSERT INTO days (day, likes, completed) VALUES (?, 0, 1) ON CONFLICT (day) DO UPDATE SET completed = completed + 1',
        day,
      )
    } else if (action === 'liked') {
      sql.exec('INSERT INTO days (day, likes) VALUES (?, 1) ON CONFLICT (day) DO UPDATE SET likes = likes + 1', day)
    } else {
      sql.exec('UPDATE days SET likes = likes - 1 WHERE day = ? AND likes > 0', day)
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

  #hasReceived(once: string | undefined): boolean {
    return once !== undefined && this.ctx.storage.sql.exec('SELECT 1 FROM received WHERE once = ?', once).toArray().length > 0
  }

  /** Keeps only the code and when it came, not what it was for. Also forgets old ones. */
  #remember(once: string | undefined): void {
    if (once === undefined) return
    this.ctx.storage.sql.exec('DELETE FROM received WHERE at < ?', Date.now() - REMEMBER_MS)
    this.ctx.storage.sql.exec('INSERT INTO received (once, at) VALUES (?, ?)', once, Date.now())
  }
}

/** Creates the tables, or updates older ones. */
export function setUpTables(sql: SqlStorage): void {
  // Other decks could be published until 1.1.3, and liked until 1.2.0. Nothing shows them any more.
  sql.exec('DROP TABLE IF EXISTS decks')
  sql.exec('DROP TABLE IF EXISTS recent_likes')
  sql.exec('CREATE TABLE IF NOT EXISTS days (day TEXT PRIMARY KEY, likes INTEGER NOT NULL)')
  // Until 0.23.0 days had only likes.
  const dayColumns = sql.exec<{ name: string }>('PRAGMA table_info(days)').toArray()
  if (!dayColumns.some(({ name }) => name === 'completed')) {
    sql.exec('ALTER TABLE days ADD COLUMN completed INTEGER NOT NULL DEFAULT 0')
  }
  sql.exec('CREATE TABLE IF NOT EXISTS received (once TEXT PRIMARY KEY, at INTEGER NOT NULL) WITHOUT ROWID')
  sql.exec('CREATE INDEX IF NOT EXISTS received_at ON received (at)')
}
