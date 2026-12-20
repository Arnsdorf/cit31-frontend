import { Link } from 'react-router'
import { TokenContext } from '../TokenContext'
import { useContext, useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Container from 'react-bootstrap/Container'
import Col from 'react-bootstrap/Col'
import Row from 'react-bootstrap/Row'
import PaginationControls from '../components/PaginationControls'
import TitleCard from '../components/TitleCard'
import { listTitles } from '../api/movies'
import { getTitleKind } from '../api/titleKind'
import type { TitleDTO } from '../api/types'

type TitleListProps = { kind: 'movie' | 'show'; genre?: never } | { genre: string; kind?: never }

export default function TitleListPage({ kind, genre }: TitleListProps) {
  const token = useContext(TokenContext) ?? undefined
  const [titles, setTitles] = useState<TitleDTO[] | null>(null)
  const [error, setError] = useState(false)
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [hasNext, setHasNext] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    listTitles({ page, pageSize: 50, genre }, { signal: controller.signal, token })
      .then(({ items, nextPageUri }) => {
        // så et gammelt svar ikke overskriver den nye side
        if (controller.signal.aborted) return
        if (!Array.isArray(items) || !items.every(item =>
          typeof item?.uri === 'string' && typeof item.primaryTitle === 'string',
        )) {
          throw new Error('Ugyldigt titelsvar')
        }
        setTitles(genre ? items : items.filter(item => getTitleKind(item.titleType) === kind))
        setHasNext(nextPageUri !== null)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })

    return () => controller.abort()
  }, [page, retry, kind, genre, token])

  return (
    <Container as="main" fluid className="p-4 px-lg-5" style={{ maxWidth: 1600 }}>
      {genre && <Link className="link-dark d-inline-block mb-2" to="/genres">← All genres</Link>}
      <h1 className="h4 fw-semibold mb-4">{genre ?? (kind === 'movie' ? 'Movies' : 'TV Shows')}</h1>
      {error && <Alert variant="danger">
        Titlerne kunne ikke hentes.
        <button type="button" onClick={() => {
          setTitles(null)
          setError(false)
          setRetry(retry + 1)
        }}>Prøv igen</button>
      </Alert>}
      {!error && titles === null && <p role="status">Henter titler…</p>}
      {titles?.length === 0 && <p>Ingen match på denne side.</p>}
      {!!titles?.length && (
        <Row as="ul" className="g-3 mb-4 list-unstyled">
          {titles.map(title => (
            <Col as="li" xs={6} sm={4} md={3} lg={2} key={title.uri}>
              <TitleCard title={title} />
            </Col>
          ))}
        </Row>
      )}
      <PaginationControls
        page={page}
        hasNextPage={hasNext}
        loading={titles === null}
        onPageChange={nextPage => {
          setTitles(null)
          setPage(nextPage)
        }}
      />
    </Container>
  )
}
