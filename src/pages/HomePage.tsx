import { useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Container from 'react-bootstrap/Container'
import ListGroup from 'react-bootstrap/ListGroup'
import { listTitles } from '../api/movies'
import { getTitleHref } from '../api/titleKind'
import type { TitleDTO } from '../api/types'

export default function HomePage() {
  const [titles, setTitles] = useState<TitleDTO[] | null>(null)
  const [error, setError] = useState(false)
  const [page, setPage] = useState(1)
  const [retry, setRetry] = useState(0)
  const [hasPrevious, setHasPrevious] = useState(false)
  const [hasNext, setHasNext] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    listTitles({ page, pageSize: 10 }, { signal: controller.signal })
      .then(({ items, prevPageUri, nextPageUri }) => {
        // så et gammelt svar ikke overskriver den nye side
        if (controller.signal.aborted) return
        if (!Array.isArray(items) || !items.every(item =>
          typeof item?.uri === 'string' && typeof item.primaryTitle === 'string',
        )) {
          throw new Error('Ugyldigt titelsvar')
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
      <h1 className="h4 fw-semibold mb-4">CIT31</h1>
      <nav className="d-flex gap-3 mb-4">
        <a href="/genrer">Genrer</a>
        <a href="/profil">Log ind på din profil</a>
        <a href="/opret">Opret bruger</a>
      </nav>
      <h2 className="h5">Titler</h2>
      {error && <Alert variant="danger">
        Titlerne kunne ikke hentes.
        <button type="button" onClick={() => {
          setTitles(null)
          setError(false)
          setRetry(retry + 1)
        }}>Prøv igen</button>
      </Alert>}
      {!error && titles === null && <p role="status">Henter titler…</p>}
      {titles?.length === 0 && <p>Der er ingen titler at vise.</p>}
      {!!titles?.length && (
        <ListGroup as="ul">
          {titles.map(title => {
            const href = getTitleHref(title.uri, title.titleType)
            return (
              <ListGroup.Item as="li" key={title.uri}>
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
