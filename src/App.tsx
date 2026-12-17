import { useEffect, useState, type MouseEvent } from 'react'
import AppErrorBoundary from './components/AppErrorBoundary'
import Navbar from './components/Navbar'
import TitleDetails from './components/TitleDetails'
import SearchPage from './pages/SearchPage'
import HomePage from './pages/HomePage'
import SignInPage from './pages/SignInPage'
import SignUpPage from './pages/SignUpPage'
import UserProfilePage from './pages/UserProfilePage'
import MovieDetailsPage from './pages/MovieDetailsPage'
import ShowDetailsPage from './pages/ShowDetailsPage'
import PersonDetailsPage from './pages/PersonDetailsPage'
import { TokenContext } from './TokenContext'

function App() {
  const [token, setToken] = useState<string | null>(null)
  const [path, setPath] = useState(window.location.pathname + window.location.search)

  useEffect(() => {
    function updatePath() {
      setPath(window.location.pathname + window.location.search)
    }
    window.addEventListener('popstate', updatePath)
    return () => window.removeEventListener('popstate', updatePath)
  }, [])

  function navigate(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    if (!(event.target instanceof Element)) return
    const link = event.target.closest('a')
    if (!link || link.origin !== window.location.origin || link.target || link.hasAttribute('download')) return
    event.preventDefault()
    window.history.pushState(null, '', link.href)
    setPath(window.location.pathname + window.location.search)
    if (link.hash) requestAnimationFrame(() => document.getElementById(link.hash.slice(1))?.scrollIntoView())
  }

  function search(query: string) {
    window.history.pushState(null, '', `/search?q=${encodeURIComponent(query)}`)
    setPath(window.location.pathname + window.location.search)
  }

  const pathname = path.split('?')[0]
  const movie = /^\/film\/(tt\d+)\/?$/.exec(pathname)
  const show = /^\/serie\/(tt\d+)\/?$/.exec(pathname)
  const person = /^\/person\/(nm\d+)\/?$/.exec(pathname)
  const title = /^\/title\/(tt\d+)\/?$/.exec(pathname)
  let page = <HomePage />
  if (pathname === '/search') page = <SearchPage key={path} query={new URLSearchParams(path.split('?')[1]).get('q') ?? ''} />
  if (title) page = <TitleDetails key={title[1]} titleId={title[1]} />
  if (pathname === '/opret') page = <SignUpPage />
  if (pathname === '/profil') page = token ? <UserProfilePage token={token} /> : <SignInPage onLogin={setToken} />
  if (movie) page = <MovieDetailsPage key={movie[1]} movieId={movie[1]} />
  if (show) page = <ShowDetailsPage key={show[1]} showId={show[1]} />
  if (person) page = <PersonDetailsPage key={person[1]} personId={person[1]} />

  return (
    <AppErrorBoundary>
      <TokenContext.Provider value={token}>
        <div onClick={navigate}>
          <Navbar signedIn={Boolean(token)} onLogout={() => setToken(null)} onSearch={search} />
          {page}
        </div>
      </TokenContext.Provider>
    </AppErrorBoundary>
  )
}

export default App
