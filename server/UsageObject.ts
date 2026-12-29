import { DurableObject } from 'cloudflare:workers'
import type { UsageEvent } from '../src/usage/events'

/**
 * How often each event happened in each hour, and nothing about who caused it. There is one of
 * these, named "all". Read it in Cloudflare's Data Studio: see the README.
 */
export class UsageObject extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    // Columns that don't apply to an event are empty, not NULL, because NULLs never count as equal.
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS usage (
        hour TEXT NOT NULL,
        event TEXT NOT NULL,
        page TEXT NOT NULL,
        language TEXT NOT NULL,
        game TEXT NOT NULL,
        ruleset TEXT NOT NULL,
        play TEXT NOT NULL,
        count INTEGER NOT NULL,
        PRIMARY KEY (hour, event, page, language, game, ruleset, play)
      ) WITHOUT ROWID
    `)
  }

  add(event: UsageEvent): void {
    const { page = '', language = '', game = '', ruleset = '', play = '' } = event as Partial<Record<string, string>>
    this.ctx.storage.sql.exec(
      `INSERT INTO usage VALUES (?, ?, ?, ?, ?, ?, ?, 1)
       ON CONFLICT DO UPDATE SET count = count + 1`,
      hourOf(new Date()),
      event.event,
      page,
      language,
      game,
      ruleset,
      play,
    )
  }
}

/** The start of the hour in UTC, as SQLite writes times, such as "2026-12-29 14:00:00". */
export function hourOf(date: Date): string {
  return `${date.toISOString().slice(0, 13).replace('T', ' ')}:00:00`
}
