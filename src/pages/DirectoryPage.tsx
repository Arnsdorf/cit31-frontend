import { useEffect, useState } from 'react'
import { getGenres } from '../api/genres'
import { getPersonId, listPeople, searchPeople } from '../api/people'
import { searchTitles } from '../api/search'

type Link = { name: string; href: string }
type Group = { heading: string; links: Link[] }

async function search(query: string, signal: AbortSignal) {
  const results = await Promise.allSettled([
    searchTitles(query, { signal }).then(rows => rows.map(row => ({
      name: row.primaryTitle, href: `/title/${row.tconst}`,
    }))),
    searchPeople(query, { signal }).then(rows => rows.map(row => ({
      name: row.primaryName, href: `/person/${row.nconst}`,
    }))),
    getGenres().then(rows => rows
      .filter(row => row.name.toLowerCase().includes(query.toLowerCase()))
      .map(row => ({ name: row.name, href: `/genrer#genre-${row.id}` }))),
  ])
  const headings = ['Movies & TV Shows', 'People', 'Genres']
  return {
    groups: results.flatMap((result, index) => result.status === 'fulfilled' && result.value.length
      ? [{ heading: headings[index], links: result.value }] : []),
    failed: results.some(result => result.status === 'rejected'),
    next: false,
  }
}

async function people(page: number, signal: AbortSignal) {
  const data = await listPeople({ page, pageSize: 20 }, { signal })
  const links = data.items.flatMap(person => {
    const id = getPersonId(person.uri)
    return id ? [{ name: person.name ?? id, href: `/person/${id}` }] : []
  })
  return { groups: [{ heading: 'People', links }], next: data.hasNextPage, failed: false }
}

export default function DirectoryPage({ query }: { query?: string }) {
  const page = Math.max(1, Number.parseInt(new URLSearchParams(location.search).get('page') ?? '1', 10) || 1)
  const [data, setData] = useState<{ groups: Group[]; next: boolean; failed: boolean }>()
  useEffect(() => {
    if (query === '') return
    const controller = new AbortController()
    const { signal } = controller
    const request = query === undefined ? people(page, signal) : search(query, signal)
    request.then(result => {
      if (!signal.aborted) setData(result)
    }).catch(() => {
      if (!signal.aborted) setData({ groups: [], next: false, failed: true })
    })
    return () => controller.abort()
  }, [page, query])

  return (
    <main className="container py-4">
      <h1 className="h4">{query === undefined ? 'Actors' : 'Search results'}</h1>
      {query === '' ? <p>Enter a search term.</p> : !data && <p role="status">Loading…</p>}
      {data?.failed && <p role="alert">Some results could not be loaded.</p>}
      {data && !data.failed && !data.groups.length && <p>No matches found.</p>}
      {data?.groups.map(group => (
        <section key={group.heading} className="my-4">
          <h2 className="h5">{group.heading}</h2>
          <div className="list-group">
            {group.links.map(link => (
              <a className="list-group-item list-group-item-action" key={link.href} href={link.href}>{link.name}</a>
            ))}
          </div>
        </section>
      ))}
      {query === undefined && page > 1 && <a className="me-3" href={`?page=${page - 1}`}>Previous</a>}
      {data?.next && <a href={`?page=${page + 1}`}>Next</a>}
    </main>
  )
}
