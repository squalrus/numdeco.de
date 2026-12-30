/** What wrangler.jsonc gives the server. Keep the two in step. */
interface Env {
  LOBBIES: DurableObjectNamespace<import('./LobbyObject').LobbyObject>
  USAGE: DurableObjectNamespace<import('./UsageObject').UsageObject>
  DECKS: DurableObjectNamespace<import('./DecksObject').DecksObject>
  CREATE_LIMIT: RateLimit
  CONNECT_LIMIT: RateLimit
  USAGE_LIMIT: RateLimit
  DECKS_LIMIT: RateLimit
  DECK_REPEAT_LIMIT: RateLimit
  DECK_LIST_LIMIT: RateLimit
}

declare namespace Cloudflare {
  interface GlobalProps {
    mainModule: typeof import('./index')
  }
  interface Env extends globalThis.Env {}
}
