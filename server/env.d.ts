/** What wrangler.jsonc gives the server. Keep the two in step. */
interface Env {
  LOBBIES: DurableObjectNamespace<import('./LobbyObject').LobbyObject>
  USAGE: DurableObjectNamespace<import('./UsageObject').UsageObject>
  CREATE_LIMIT: RateLimit
  CONNECT_LIMIT: RateLimit
  USAGE_LIMIT: RateLimit
}

declare namespace Cloudflare {
  interface GlobalProps {
    mainModule: typeof import('./index')
  }
  interface Env extends globalThis.Env {}
}
