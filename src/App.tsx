import AppErrorBoundary from './components/AppErrorBoundary'
import HomePage from './pages/HomePage'
import PersonDetailsPage from './pages/PersonDetailsPage'
import MovieDetailsPage from './pages/MovieDetailsPage'
import ShowDetailsPage from './pages/ShowDetailsPage'

function App() {
  const [, route, titleId] = /^\/(film|serie)\/(tt\d+)\/?$/.exec(window.location.pathname) ?? []
  let page = <HomePage />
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
