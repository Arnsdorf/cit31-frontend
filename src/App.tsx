import AppErrorBoundary from './components/AppErrorBoundary'
import HomePage from './pages/HomePage'
import PersonDetailsPage from './pages/PersonDetailsPage'
import MovieDetailsPage from './pages/MovieDetailsPage'
import ShowDetailsPage from './pages/ShowDetailsPage'
import { useState } from 'react'
import GenresPage from './pages/GenresPage'
import SignInPage from './pages/SignInPage'
import SignUpPage from './pages/SignUpPage'
import UserProfilePage from './pages/UserProfilePage'

function App() {
  const [token, setToken] = useState<string | null>(null)
  const path = window.location.pathname.replace(/\/$/, '')
  const [, route, titleId] = /^\/(film|serie)\/(tt\d+)\/?$/.exec(window.location.pathname) ?? []
  let page = <HomePage />
  if (path === '/genrer') page = <GenresPage />
  if (path === '/opret') page = <SignUpPage />
  if (path === '/profil') {
    page = token ? <UserProfilePage token={token} /> : <SignInPage onLogin={setToken} />
  }
  const personId = /^\/person\/(nm\d+)\/?$/.exec(window.location.pathname)?.[1]
  if (personId) page = <PersonDetailsPage key={personId} personId={personId} />
  if (/^\/person\/demo\/?$/.test(window.location.pathname)) page = <PersonDetailsPage personId="nm0000158" />

  if (titleId && route === 'film') page = <MovieDetailsPage key={titleId} movieId={titleId} />
  if (titleId && route === 'serie') page = <ShowDetailsPage key={titleId} showId={titleId} />

  return (
    <AppErrorBoundary>
      {page}
    </AppErrorBoundary>
  )
}

export default App
