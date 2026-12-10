import { useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Container from 'react-bootstrap/Container'
import ListGroup from 'react-bootstrap/ListGroup'
import { listTitles } from '../api/movies'
import type { TitleDTO } from '../api/types'

export default function HomePage() {
  const [titles, setTitles] = useState<TitleDTO[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    listTitles({ pageSize: 10 }, { signal: controller.signal })
      .then(({ items }) => {
        if (!Array.isArray(items) || !items.every(item =>
          typeof item?.uri === 'string' && typeof item.primaryTitle === 'string',
        )) {
          throw new Error('Ugyldigt titelsvar')
        }
        setTitles(items)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })

    return () => controller.abort()
  }, [])

  return (
    <Container as="main" fluid className="p-4">
      <h1 className="h4 fw-semibold mb-4">CIT31</h1>
      <h2 className="h5">Titler</h2>
      {error && <Alert variant="danger">Titlerne kunne ikke hentes.</Alert>}
      {!error && titles === null && <p role="status">Henter titler…</p>}
      {titles?.length === 0 && <p>Der er ingen titler at vise.</p>}
      {!!titles?.length && (
        <ListGroup as="ul">
          {titles.map(title => (
            <ListGroup.Item as="li" key={title.uri}>{title.primaryTitle}</ListGroup.Item>
          ))}
        </ListGroup>
      )}
    </Container>
  )
}
