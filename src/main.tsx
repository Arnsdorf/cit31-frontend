import { BrowserRouter } from 'react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import App from './App.tsx'

// Keep existing bookmarks, query parameters and anchors working.
const legacyRoutes = new Map([
  ['film', 'movies'],
  ['serie', 'shows'],
  ['person', 'people'],
  ['genrer', 'genres'],
  ['profil', 'profile'],
  ['opret', 'signup'],
])
const url = new URL(window.location.href)
const route = legacyRoutes.get(url.pathname.split('/')[1])
if (route) {
  url.pathname = url.pathname.replace(/^\/[^/]+/, '/' + route)
  window.history.replaceState(window.history.state, '', url)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
