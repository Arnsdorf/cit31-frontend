import TitleListPage from './pages/TitleListPage'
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
import Navbar from './components/Navbar'
import DirectoryPage from './pages/DirectoryPage'
import TitleDetails from './components/TitleDetails'
import { TokenContext } from './TokenContext'
import ContentPreferencesProvider from './components/ContentPreferencesProvider'

function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem('cit31.token'))
  function login(value: string) {
    sessionStorage.setItem('cit31.token', value)
    setToken(value)
  }
  function logout() {
    sessionStorage.removeItem('cit31.token')
    setToken(null)
    window.location.assign('/')
  }
  const path = window.location.pathname.replace(/\/$/, '')
  const [, route, titleId] = /^\/(film|serie)\/(tt\d+)\/?$/.exec(window.location.pathname) ?? []
  let page = <HomePage />
  if (path === '/film' || path === '/serie') page = <TitleListPage kind={path === '/film' ? 'movie' : 'show'} />
  if (path === '/person') page = <DirectoryPage />
  if (path === '/search') page = <DirectoryPage query={new URLSearchParams(location.search).get('q')?.trim() ?? ''} />
  const id = /^\/title\/(tt\d+)$/.exec(path)?.[1]
  if (id) page = <TitleDetails titleId={id} />
  if (path === '/genrer') {
    const genre = new URLSearchParams(location.search).get('genre')?.trim()
    page = genre ? <TitleListPage genre={genre} /> : <GenresPage />
  }
  if (path === '/opret') page = <SignUpPage />
  if (path === '/profil') {
    page = token ? <UserProfilePage token={token} /> : <SignInPage onLogin={login} />
  }
  const personId = /^\/person\/(nm\d+)\/?$/.exec(window.location.pathname)?.[1]
  if (personId) page = <PersonDetailsPage key={personId} personId={personId} />
  if (/^\/person\/demo\/?$/.test(window.location.pathname)) page = <PersonDetailsPage personId="nm0000158" />

  if (titleId && route === 'film') page = <MovieDetailsPage key={titleId} movieId={titleId} />
  if (titleId && route === 'serie') page = <ShowDetailsPage key={titleId} showId={titleId} />

  const content = (
    <>
      <Navbar signedIn={!!token} onLogout={logout} />
      {page}
    </>
  )

  return (
    <AppErrorBoundary>
      <TokenContext.Provider value={token}>
        {token ? <ContentPreferencesProvider token={token}>{content}</ContentPreferencesProvider> : content}
      </TokenContext.Provider>
    </AppErrorBoundary>
  )
}

export default App
