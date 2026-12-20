import { Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import TitleListPage from './pages/TitleListPage'
import AppErrorBoundary from './components/AppErrorBoundary'
import HomePage from './pages/HomePage'
import PersonDetailsPage from './pages/PersonDetailsPage'
import MovieDetailsPage from './pages/MovieDetailsPage'
import ShowDetailsPage from './pages/ShowDetailsPage'
import { useEffect, useState } from 'react'
import GenresPage from './pages/GenresPage'
import SignInPage from './pages/SignInPage'
import SignUpPage from './pages/SignUpPage'
import UserProfilePage from './pages/UserProfilePage'
import Navbar from './components/Navbar'
import DirectoryPage from './pages/DirectoryPage'
import TitleDetails from './components/TitleDetails'
import { TokenContext } from './TokenContext'
import ContentPreferencesProvider from './components/ContentPreferencesProvider'

function DetailsRoute({ kind }: { kind: 'movie' | 'show' | 'title' | 'person' }) {
  const { id = '' } = useParams()
  if (kind === 'person') {
    return /^nm\d+$/.test(id) ? <PersonDetailsPage personId={id} /> : <HomePage />
  }
  if (!/^tt\d+$/.test(id)) return <HomePage />
  if (kind === 'movie') return <MovieDetailsPage movieId={id} />
  if (kind === 'show') return <ShowDetailsPage showId={id} />
  return <TitleDetails titleId={id} />
}

function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const genre = params.get('genre')?.trim()
  const query = params.get('q')?.trim() ?? ''

  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [location])

  const [token, setToken] = useState(() => sessionStorage.getItem('cit31.token'))
  function login(value: string) {
    sessionStorage.setItem('cit31.token', value)
    setToken(value)
  }
  function logout() {
    sessionStorage.removeItem('cit31.token')
    setToken(null)
    navigate('/')
  }

  // Reset page-specific state on navigation while keeping the providers mounted.
  const content = (
    <>
      <Navbar key={location.key} signedIn={!!token} onLogout={logout} />
      <Routes key={location.pathname + location.search}>
        <Route path="/" element={<HomePage />} />
        <Route path="/movies" element={<TitleListPage kind="movie" />} />
        <Route path="/shows" element={<TitleListPage kind="show" />} />
        <Route path="/movies/:id" element={<DetailsRoute kind="movie" />} />
        <Route path="/shows/:id" element={<DetailsRoute kind="show" />} />
        <Route path="/title/:id" element={<DetailsRoute kind="title" />} />
        <Route path="/people" element={<DirectoryPage />} />
        <Route path="/people/demo" element={<PersonDetailsPage personId="nm0000158" />} />
        <Route path="/people/:id" element={<DetailsRoute kind="person" />} />
        <Route path="/search" element={<DirectoryPage query={query} />} />
        <Route path="/genres" element={genre ? <TitleListPage genre={genre} /> : <GenresPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/profile" element={token ? <UserProfilePage token={token} /> : <SignInPage onLogin={login} />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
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
