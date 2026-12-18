import { useContext, useEffect, useState } from 'react'
import { TokenContext } from '../TokenContext'
import Alert from 'react-bootstrap/Alert'
import Container from 'react-bootstrap/Container'
import ListGroup from 'react-bootstrap/ListGroup'
import { listTitles } from '../api/movies'
import { getTitleHref, getTitleKind } from '../api/titleKind'
import type { TitleDTO } from '../api/types'

export default function HomePage({ kind }: { kind?: 'movie' | 'show' }) {
  const [titles, setTitles] = useState<TitleDTO[] | null>(null)
  const token = useContext(TokenContext)
  const [error, setError] = useState(false)
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [hasPrevious, setHasPrevious] = useState(false)
  const [hasNext, setHasNext] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    listTitles({ page, pageSize: kind ? 50 : 10 }, { signal: controller.signal, token: token ?? undefined })
      .then(({ items, prevPageUri, nextPageUri }) => {
        // så et gammelt svar ikke overskriver den nye side
        if (controller.signal.aborted) return
        if (!Array.isArray(items) || !items.every(item =>
          typeof item?.uri === 'string' && typeof item.primaryTitle === 'string',
        )) {
          throw new Error('Ugyldigt titelsvar')
        }
        setTitles(kind ? items.filter(item => getTitleKind(item.titleType) === kind) : items)
        setHasPrevious(prevPageUri !== null)
        setHasNext(nextPageUri !== null)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })

    return () => controller.abort()
  }, [page, retry, kind, token])

  return (
    <Container as="main" fluid className="p-4">
      <h1 className="h4 fw-semibold mb-4">{kind === 'movie' ? 'Movies' : kind === 'show' ? 'TV Shows' : 'Titler'}</h1>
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
        <ListGroup as="ul">
          {titles.map(title => {
            const href = getTitleHref(title.uri, title.titleType)
            return (
              <ListGroup.Item  as="li" key={title.uri}>
                {href ? <a href={href} className="stretched-link">{title.primaryTitle}</a> : title.primaryTitle}
                {' — '}{title.titleType}
                {title.averageRating != null && <> — Rating: {title.averageRating}</>}
              </ListGroup.Item>
            )
          })}
        </ListGroup>
      )}
      <button disabled={titles === null || error || !hasPrevious} onClick={() => {
        setTitles(null)
        setPage(page - 1)
      }}>Forrige</button>
      <button disabled={titles === null || error || !hasNext} onClick={() => {
        setTitles(null)
        setPage(page + 1)
      }}>Næste</button>
    </Container>
  )
}
