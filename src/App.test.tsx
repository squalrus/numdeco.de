import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { App } from './App'

test('renders the site name', () => {
  expect(renderToStaticMarkup(<App />)).toContain('<h1>numdeco.de</h1>')
})
