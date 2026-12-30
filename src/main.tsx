import '@fontsource-variable/dm-sans'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/bodoni-moda' // the journal's initials only
import './styles/tokens.css'
import './styles/base.css'
import './styles/pages.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
/** After an update, a tab left open may ask for a file that has been replaced. One reload brings it up to date. */
addEventListener('vite:preloadError', (e) => { try { if (Date.now() - Number(sessionStorage.getItem('tle:reloaded') ?? 0) < 30_000) return; sessionStorage.setItem('tle:reloaded', String(Date.now())) } catch { return } e.preventDefault(); location.reload() })
/** Files dropped on the page are ignored; without this the browser would leave the planner to open them. */
for (const t of ['dragover', 'drop'] as const) addEventListener(t, (e) => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); e.dataTransfer.dropEffect = 'none' } })
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
