import { useEffect, useRef, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Container from 'react-bootstrap/Container'
import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Row from 'react-bootstrap/Row'
import Button from 'react-bootstrap/Button'
import { listTitles } from '../api/movies'
import { getTitleHref } from '../api/titleKind'
import type { TitleDTO } from '../api/types'

const trailers = [
  '/assets/trailers/ScreenRecording_12-15-2026 12-06-14_1.mp4',
  '/assets/trailers/ScreenRecording_12-15-2026 12-09-04_1.mp4',
  '/assets/trailers/ScreenRecording_12-15-2026 12-13-29_1.mp4',
  '/assets/trailers/ScreenRecording_12-15-2026 12-16-35_1.mp4',
  '/assets/trailers/ScreenRecording_12-15-2026 12-20-50_1.mp4',
]

export default function HomePage() {
  const [trailer, setTrailer] = useState(0)
  const [paused, setPaused] = useState(true)
  const [muted, setMuted] = useState(true)
  const video = useRef<HTMLVideoElement>(null)
  const [titles, setTitles] = useState<TitleDTO[] | null>(null)
  const [error, setError] = useState(false)
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [hasPrevious, setHasPrevious] = useState(false)
  const [hasNext, setHasNext] = useState(false)
  const [topMovies, setTopMovies] = useState<TitleDTO[] | null>(null)
  const [topShows, setTopShows] = useState<TitleDTO[] | null>(null)
  const [topError, setTopError] = useState(false)
  const [trending, setTrending] = useState<TitleDTO[] | null>(null)
  const [trendingError, setTrendingError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function getTopTitles() {
      try {
        const movies = await listTitles({ ranking: 'movie', pageSize: 10 }, { signal: controller.signal })
        const shows = await listTitles({ ranking: 'tv', pageSize: 10 }, { signal: controller.signal })
        // en gammel backend skal ikke vise almindelige titler som Top Rated
        if (movies.ranking !== 'movie' || shows.ranking !== 'tv') {
          throw new Error('Backend understøtter ikke rangering')
        }
        if (!Array.isArray(movies.items) || !Array.isArray(shows.items)) {
          throw new Error('Ugyldigt titelsvar')
        }
        for (const title of [...movies.items, ...shows.items]) {
          if (typeof title?.uri !== 'string' || typeof title.primaryTitle !== 'string') {
            throw new Error('Ugyldigt titelsvar')
          }
        }
        if (!controller.signal.aborted) {
          setTopMovies(movies.items)
          setTopShows(shows.items)
        }
      } catch {
        if (!controller.signal.aborted) setTopError(true)
      }
    }

    async function getTrending() {
      try {
        const result = await listTitles({ ranking: 'trending', pageSize: 10 }, { signal: controller.signal })
        if (result.ranking !== 'trending' || !Array.isArray(result.items)) throw new Error('Invalid response')
        for (const title of result.items) {
          if (typeof title?.uri !== 'string' || typeof title.primaryTitle !== 'string') throw new Error('Invalid response')
        }
        if (!controller.signal.aborted) setTrending(result.items)
      } catch {
        if (!controller.signal.aborted) setTrendingError(true)
      }
    }

    getTopTitles()
    getTrending()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    // stopper hentningen når siden skifter
    const controller = new AbortController()

    listTitles({ page, pageSize: 10 }, { signal: controller.signal })
      .then(({ items, prevPageUri, nextPageUri }) => {
        // så et gammelt svar ikke overskriver den nye side
        if (controller.signal.aborted) return
        if (!Array.isArray(items)) {
          throw new Error('Ugyldigt titelsvar')
        }
        for (const item of items) {
          if (typeof item?.uri !== 'string' || typeof item.primaryTitle !== 'string') {
            throw new Error('Ugyldigt titelsvar')
          }
        }
        setTitles(items)
        setHasPrevious(prevPageUri !== null)
        setHasNext(nextPageUri !== null)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })

    return () => controller.abort()
  }, [page, retry])

  return (
    <div style={{ backgroundColor: '#FFF7FA', minHeight: '100vh' }}>
    <Container as="main" className="py-4 text-black">
      <h1 className="h4 mb-4">citgruppe31</h1>
      <section className="mb-4 p-3 p-md-4" style={{ backgroundColor: '#FCE4EC' }}>
        <h2 className="h4 mb-3">Trailers</h2>
        <div className="ratio ratio-16x9 bg-black">
          <div>
            <video
              ref={video}
              key={trailer}
              className="w-100 h-100"
              src={trailers[trailer]}
              autoPlay
              muted={muted}
              playsInline
              style={{ objectFit: 'contain' }}
              onPlay={() => setPaused(false)}
              onPause={() => setPaused(true)}
              onEnded={() => {
                // starter forfra efter den sidste trailer
                if (trailer === trailers.length - 1) setTrailer(0)
                else setTrailer(trailer + 1)
              }}
            />
            <div className="position-absolute bottom-0 end-0 d-flex gap-2 p-2">
              <Button size="sm" variant="dark" className="bg-black border-black" onClick={() => {
                if (video.current?.paused) video.current.play().catch(() => {})
                else video.current?.pause()
              }}>{paused ? 'Play' : 'Pause'}</Button>
              <Button size="sm" variant="dark" className="bg-black border-black" onClick={() => setMuted(!muted)}>
                {muted ? 'Sound on' : 'Sound off'}
              </Button>
            </div>
          </div>
        </div>
      </section>
      <h2 className="h5">Trending</h2>
      {trendingError && <Alert variant="danger" className="text-black">Trending titles could not be loaded.</Alert>}
      {!trendingError && trending === null && <p role="status">Loading trending titles…</p>}
      {trending?.length === 0 && <p>No recent ratings.</p>}
      {trending !== null && <Row className="g-3 mb-4 flex-nowrap overflow-auto">
        {trending.map(title => (
          <Col xs={6} sm={4} md={3} lg={2} key={title.uri}>
            <Card className="h-100 rounded-0">
              {title.poster && <Card.Img variant="top" style={{ aspectRatio: '2 / 3', objectFit: 'cover' }} src={title.poster} alt={`Poster for ${title.primaryTitle}`} />}
              <Card.Body className="p-2">
                <Card.Title className="fs-6">
                    {getTitleHref(title.uri, title.titleType)
                      ? <a className="stretched-link text-black" href={getTitleHref(title.uri, title.titleType)}>{title.primaryTitle}</a>
                      : title.primaryTitle}
                  </Card.Title>
                {title.startYear != null && <Card.Text>{title.startYear}</Card.Text>}
                {title.averageRating != null && <Card.Text>Rating: {title.averageRating}</Card.Text>}
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>}
      {topError && <Alert variant="danger" className="text-black">Top rated titles could not be loaded.</Alert>}
      {!topError && topMovies === null && <p role="status">Loading top rated titles…</p>}
      {topMovies !== null && <>
        <h2 className="h5">Top Rated Movies</h2>
        {topMovies.length === 0 && <p>No titles to show.</p>}
        <Row className="g-3 mb-4 flex-nowrap overflow-auto">
          {topMovies.map(title => (
            <Col xs={6} sm={4} md={3} lg={2} key={title.uri}>
              <Card className="h-100 rounded-0">
                {title.poster && <Card.Img variant="top" style={{ aspectRatio: '2 / 3', objectFit: 'cover' }} src={title.poster} alt={`Poster for ${title.primaryTitle}`} />}
                <Card.Body className="p-2">
                  <Card.Title className="fs-6">
                    {getTitleHref(title.uri, title.titleType)
                      ? <a className="stretched-link text-black" href={getTitleHref(title.uri, title.titleType)}>{title.primaryTitle}</a>
                      : title.primaryTitle}
                  </Card.Title>
                  {title.startYear != null && <Card.Text>{title.startYear}</Card.Text>}
                  {title.averageRating != null && <Card.Text>Rating: {title.averageRating}</Card.Text>}
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </>}
      {topShows !== null && <>
        <h2 className="h5">Top Rated TV Shows</h2>
        {topShows.length === 0 && <p>No titles to show.</p>}
        <Row className="g-3 mb-4 flex-nowrap overflow-auto">
          {topShows.map(title => (
            <Col xs={6} sm={4} md={3} lg={2} key={title.uri}>
              <Card className="h-100 rounded-0">
                {title.poster && <Card.Img variant="top" style={{ aspectRatio: '2 / 3', objectFit: 'cover' }} src={title.poster} alt={`Poster for ${title.primaryTitle}`} />}
                <Card.Body className="p-2">
                  <Card.Title className="fs-6">
                    {getTitleHref(title.uri, title.titleType)
                      ? <a className="stretched-link text-black" href={getTitleHref(title.uri, title.titleType)}>{title.primaryTitle}</a>
                      : title.primaryTitle}
                  </Card.Title>
                  {title.startYear != null && <Card.Text>{title.startYear}</Card.Text>}
                  {title.averageRating != null && <Card.Text>Rating: {title.averageRating}</Card.Text>}
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </>}
      <h2 className="h5">Titles</h2>
      {error && <Alert variant="danger" className="text-black">
        Titles could not be loaded.
        <Button variant="dark" className="bg-black border-black" type="button" onClick={() => {
          setTitles(null)
          setError(false)
          setRetry(retry + 1)
        }}>Try again</Button>
      </Alert>}
      {!error && titles === null && <p role="status">Loading titles…</p>}
      {titles?.length === 0 && <p>No titles to show.</p>}
      {titles !== null && titles.length > 0 && (
        <Row className="g-3 mb-4 flex-nowrap overflow-auto">
          {titles.map(title => (
            <Col xs={6} sm={4} md={3} lg={2} key={title.uri}>
              <Card className="h-100 rounded-0">
                {title.poster && <Card.Img variant="top" style={{ aspectRatio: '2 / 3', objectFit: 'cover' }} src={title.poster} alt={`Poster for ${title.primaryTitle}`} />}
                <Card.Body className="p-2">
                  <Card.Title className="fs-6">
                    {getTitleHref(title.uri, title.titleType)
                      ? <a className="stretched-link text-black" href={getTitleHref(title.uri, title.titleType)}>{title.primaryTitle}</a>
                      : title.primaryTitle}
                  </Card.Title>
                  <Card.Text>{title.titleType}</Card.Text>
                  {title.startYear != null && <Card.Text>{title.startYear}</Card.Text>}
                  {title.averageRating != null && <Card.Text>Rating: {title.averageRating}</Card.Text>}
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
      <div className="d-flex justify-content-center gap-2">
        <Button variant="dark" className="bg-black border-black" disabled={titles === null || error || !hasPrevious} onClick={() => {
          setTitles(null)
          setPage(page - 1)
        }}>Previous</Button>
        <Button variant="dark" className="bg-black border-black" disabled={titles === null || error || !hasNext} onClick={() => {
          setTitles(null)
          setPage(page + 1)
        }}>Next</Button>
      </div>
    </Container>
    </div>
  )
}
