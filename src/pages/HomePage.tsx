import { useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Container from 'react-bootstrap/Container'
import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'
import Row from 'react-bootstrap/Row'
import Button from 'react-bootstrap/Button'
import { listTitles } from '../api/movies'
import type { TitleDTO } from '../api/types'

export default function HomePage() {
  const [titles, setTitles] = useState<TitleDTO[] | null>(null)
  const [error, setError] = useState(false)
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [hasPrevious, setHasPrevious] = useState(false)
  const [hasNext, setHasNext] = useState(false)
  const [topMovies, setTopMovies] = useState<TitleDTO[] | null>(null)
  const [topShows, setTopShows] = useState<TitleDTO[] | null>(null)
  const [topError, setTopError] = useState(false)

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

    getTopTitles()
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
    <Container as="main" fluid className="p-4">
      <h1>citgruppe31</h1>
      {topError && <Alert variant="danger">Top Rated kunne ikke hentes.</Alert>}
      {!topError && topMovies === null && <p role="status">Henter Top Rated…</p>}
      {topMovies !== null && <>
        <h2 className="h5">Top Rated Movies</h2>
        {topMovies.length === 0 && <p>Ingen titler at vise.</p>}
        <Row className="g-3 mb-3">
          {topMovies.map(title => (
            <Col xs={12} sm={6} md={4} lg={2} key={title.uri}>
              <Card className="h-100">
                {title.poster && <Card.Img variant="top" src={title.poster} alt={`Plakat for ${title.primaryTitle}`} />}
                <Card.Body>
                  <Card.Title>{title.primaryTitle}</Card.Title>
                  {title.averageRating != null && <Card.Text>Rating: {title.averageRating}</Card.Text>}
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </>}
      {topShows !== null && <>
        <h2 className="h5">Top Rated TV Shows</h2>
        {topShows.length === 0 && <p>Ingen titler at vise.</p>}
        <Row className="g-3 mb-3">
          {topShows.map(title => (
            <Col xs={12} sm={6} md={4} lg={2} key={title.uri}>
              <Card className="h-100">
                {title.poster && <Card.Img variant="top" src={title.poster} alt={`Plakat for ${title.primaryTitle}`} />}
                <Card.Body>
                  <Card.Title>{title.primaryTitle}</Card.Title>
                  {title.averageRating != null && <Card.Text>Rating: {title.averageRating}</Card.Text>}
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </>}
      <h2 className="h5">Titler</h2>
      {error && <Alert variant="danger">
        Titlerne kunne ikke hentes.
        <Button type="button" onClick={() => {
          setTitles(null)
          setError(false)
          setRetry(retry + 1)
        }}>Prøv igen</Button>
      </Alert>}
      {!error && titles === null && <p role="status">Henter titler…</p>}
      {titles?.length === 0 && <p>Der er ingen titler at vise.</p>}
      {titles !== null && titles.length > 0 && (
        <Row className="g-3 mb-3">
          {titles.map(title => (
            <Col xs={12} sm={6} md={4} lg={2} key={title.uri}>
              <Card className="h-100">
                {title.poster && <Card.Img variant="top" src={title.poster} alt={`Plakat for ${title.primaryTitle}`} />}
                <Card.Body>
                  <Card.Title>{title.primaryTitle}</Card.Title>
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
        <Button disabled={titles === null || error || !hasPrevious} onClick={() => {
          setTitles(null)
          setPage(page - 1)
        }}>Forrige</Button>
        <Button disabled={titles === null || error || !hasNext} onClick={() => {
          setTitles(null)
          setPage(page + 1)
        }}>Næste</Button>
      </div>
    </Container>
  )
}
