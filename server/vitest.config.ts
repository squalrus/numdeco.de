import { cloudflareTest } from '@cloudflare/vitest-plugin'
import { defineConfig } from 'vitest/config'

// These tests run in Cloudflare's own runtime, with real lobbies and connections.
export default defineConfig({
  plugins: [cloudflareTest({ wrangler: { configPath: '../wrangler.jsonc' } })],
  test: { name: 'server' },
})
