import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { pageHtml } from './scripts/pageHtml.ts'

// The latest changelog heading is the version, so the footer can't drift from the release.
const changelog = readFileSync(new URL('./CHANGELOG.md', import.meta.url), 'utf8')
const version = /^## \[(\d+\.\d+\.\d+)\]/m.exec(changelog)?.[1]
if (!version) throw new Error('CHANGELOG.md has no version heading')

export default defineConfig({
  plugins: [react(), pageHtml()],
  define: { __VERSION__: JSON.stringify(version) },
  test: {
    projects: [
      { extends: true, test: { name: 'site', include: ['src/**/*.test.{ts,tsx}'], css: { include: [/\.css\?raw/] }, setupFiles: ['scripts/testSetup.ts'] } },
      './server/vitest.config.ts',
    ],
  },
})
