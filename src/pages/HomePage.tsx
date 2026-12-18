import { TokenContext } from '../TokenContext'
import { useContext, useEffect, useRef, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Container from 'react-bootstrap/Container'
import TitleCarousel from '../components/TitleCarousel'
import Col from 'react-bootstrap/Col'
import Row from 'react-bootstrap/Row'
import Button from 'react-bootstrap/Button'
import { listTitles } from '../api/movies'
import type { TitleDTO } from '../api/types'

const trailers = [
  '/assets/trailers/ScreenRecording_12-15-2026 12-06-14_1.mp4',
  '/assets/trailers/ScreenRecording_12-15-2026 12-09-04_1.mp4',
  '/assets/trailers/ScreenRecording_12-15-2026 12-13-29_1.mp4',
  '/assets/trailers/ScreenRecording_12-15-2026 12-16-35_1.mp4',
  '/assets/trailers/ScreenRecording_12-15-2026 12-20-50_1.mp4',
]

export default function HomePage() {
  const token = useContext(TokenContext) ?? undefined
  const [trailer, setTrailer] = useState(0)
  const [paused, setPaused] = useState(true)
  const [muted, setMuted] = useState(true)
  const video = useRef<HTMLVideoElement>(null)
  const [topMovies, setTopMovies] = useState<TitleDTO[] | null>(null)
  const [topShows, setTopShows] = useState<TitleDTO[] | null>(null)
  const [topError, setTopError] = useState(false)
  const [trending, setTrending] = useState<TitleDTO[] | null>(null)
  const [trendingError, setTrendingError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function getTopTitles() {
      try {
        const movies = await listTitles({ ranking: 'movie', pageSize: 10 }, { signal: controller.signal, token })
        const shows = await listTitles({ ranking: 'tv', pageSize: 10 }, { signal: controller.signal, token })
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
        const result = await listTitles({ ranking: 'trending', pageSize: 10 }, { signal: controller.signal, token })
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
  }, [token])

  return (
    <div style={{ backgroundColor: '#FFF7FA', minHeight: '100vh' }}>
    <Container as="main" className="py-4 text-black">
      <section className="mb-4 p-3 p-md-4" style={{ backgroundColor: '#FCE4EC' }}>
        <Row className="align-items-center g-4">
        <Col md={6}><h1 className="h4">Trailers Of The Year</h1></Col>
        <Col md={6}><div className="ratio ratio-16x9 bg-black">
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
        </div></Col>
        </Row>
      </section>
      <div className="bg-white p-3 p-md-4">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
        <h2 id="movies" className="h5 mb-0">Top Rated Movies</h2>
        <a href="/film" aria-label="View all movies" className="link-dark small fw-semibold text-nowrap py-2">
          View all <span aria-hidden="true">&rarr;</span>
        </a>
      </div>
      {topError && <Alert variant="danger" className="text-black">Top rated titles could not be loaded.</Alert>}
      {!topError && topMovies === null && <p role="status">Loading top rated titles…</p>}
      {topMovies !== null && <>
        {topMovies.length === 0 && <p>No titles to show.</p>}
        <TitleCarousel titles={topMovies} label="Top Rated Movies" />
      </>}
      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
        <h2 id="tv" className="h5 mb-0">Top Rated TV Series</h2>
        <a href="/serie" aria-label="View all TV shows" className="link-dark small fw-semibold text-nowrap py-2">
          View all <span aria-hidden="true">&rarr;</span>
        </a>
      </div>
      {topShows !== null && <>
        {topShows.length === 0 && <p>No titles to show.</p>}
        <TitleCarousel titles={topShows} label="Top Rated TV Series" />
      </>}
      <h2 className="h5">Trending</h2>
      {trendingError && <Alert variant="danger" className="text-black">Trending titles could not be loaded.</Alert>}
      {!trendingError && trending === null && <p role="status">Loading trending titles…</p>}
      {trending?.length === 0 && <p>No recent ratings.</p>}
      {trending !== null && <TitleCarousel titles={trending} label="Trending" />}

      </div>
    </Container>
    <footer className="border-top py-4"><Container><strong>CIT31</strong></Container></footer>
    </div>
  )
}
