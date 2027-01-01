import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/barlow/latin-400.css'
import '@fontsource/barlow/latin-500.css'
import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow/latin-700.css'
import './index.css'
// After the shared styles, so each screen's own styles win.
import { App } from './App'
import { forgetPickedDecks } from './decks/publishedDecks'
import { prepareSound } from './sound/sounds'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

// Screens focus their main button, so Enter works at once. Its ring only appears once keys are used: see index.css.
window.addEventListener('keydown', () => (document.documentElement.dataset.keys = ''), { capture: true, once: true })

window.addEventListener('click', prepareSound, { capture: true })

forgetPickedDecks()

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
