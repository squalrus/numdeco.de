// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import changelog from '../../CHANGELOG.md?raw'
import packageJson from '../../package.json'
import { App } from '../App'
import { VERSION } from '../shell/version'
import { CHANGELOG_ENTRIES } from './entries'

afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '/')
})

// If this fails, add the release's line to entries.ts.
test('every release in CHANGELOG.md has its line', () => {
  const releases = [...changelog.matchAll(/^## \[(.+?)\] — (\S+)/gm)].map(([, version, date]) => ({
    version,
    date,
  }))
  expect(releases.length).toBeGreaterThan(0)
  expect(CHANGELOG_ENTRIES.map(({ version, date }) => ({ version, date }))).toEqual(releases)
})

// If this fails, run: npm version X.Y.Z --no-git-tag-version
test('package.json has the latest version', () => {
  expect(packageJson.version).toBe(VERSION)
})

test('lines are short', () => {
  for (const { summary } of CHANGELOG_ENTRIES) expect(summary.length).toBeLessThan(75)
})

test('the version in the menu leads to the changelog', () => {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Menu' }))
  const link = screen.getByRole<HTMLAnchorElement>('link', { name: /^What’s new v\d/ })
  cleanup()
  window.history.replaceState(null, '', link.getAttribute('href'))
  render(<App />)
  screen.getByRole('heading', { name: 'What’s new' })
  screen.getByText(CHANGELOG_ENTRIES.at(-1)!.summary)
})
