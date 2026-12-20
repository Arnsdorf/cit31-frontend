import { Link } from 'react-router'
import { useEffect, useState } from 'react'
import { searchTitles } from '../api/search'
import type { SearchResultRow } from '../api/types'

export default function SearchPage({ query }: { query: string }) {
  const [results, setResults] = useState<SearchResultRow[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    searchTitles(query, { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) setResults(data) })
      .catch(() => { if (!controller.signal.aborted) setError(true) })
    return () => controller.abort()
  }, [query])

  return <main className="container py-4">
    <h1 className="h4">Search results</h1>
    {error && <p role="alert">Search results could not be loaded.</p>}
    {!error && results === null && <p role="status">Loading titles…</p>}
    {results?.length === 0 && <p>No titles found.</p>}
    {results && <ul>{results.map(title => <li key={title.tconst}>
      <Link className="text-black" to={`/title/${title.tconst}`}>{title.primaryTitle}</Link>
    </li>)}</ul>}
  </main>
}
