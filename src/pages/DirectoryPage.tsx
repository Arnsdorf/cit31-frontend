import { Link, useSearchParams } from 'react-router'
import { useContext, useEffect, useState } from 'react'
import { getPersonId, listPeople } from '../api/people'
import { searchDirectory, type Group } from '../api/directorySearch'
import PaginationControls from '../components/PaginationControls'
import { TokenContext } from '../TokenContext'

async function people(page: number, signal: AbortSignal) {
  const data = await listPeople(
      { page, pageSize: 20 },
      { signal }
  )

  const links = data.items.flatMap(person => {
    const id = getPersonId(person.uri)

    return id
        ? [{ name: person.name ?? id, href: `/people/${id}` }]
        : []
  })

  return {
    groups: [{ heading: 'People', links }],
    next: data.hasNextPage,
    failed: false
  }
}

export default function DirectoryPage({ query }: { query?: string }) {

  // Get the authenticated user's token
  const token = useContext(TokenContext)

  const [params, setParams] = useSearchParams()
  const page = Math.max(
      1,
      Number.parseInt(
          params.get('page') ?? '1',
          10
      ) || 1
  )

  const [data, setData] = useState<{
    groups: Group[];
    next: boolean;
    failed: boolean;
  }>()

  useEffect(() => {
    if (query === '') return

    const controller = new AbortController()
    const { signal } = controller

    // Include the token when submitting a search
    const request = query === undefined
        ? people(page, signal)
        : searchDirectory(query, signal, token ?? undefined)

    request.then(result => {
      if (!signal.aborted) setData(result)
    }).catch(() => {
      if (!signal.aborted) {
        setData({
          groups: [],
          next: false,
          failed: true
        })
      }
    })

    return () => controller.abort()

  }, [page, query, token])

  return (
      <main className="container py-4">

        <h1 className="h4">
          {query === undefined ? 'Actors' : 'Search results'}
        </h1>

        {query === ''
            ? <p>Enter a search term.</p>
            : !data && <p role="status">Loading…</p>
        }

        {data?.failed && (
            <p role="alert">
              Some results could not be loaded.
            </p>
        )}

        {data && !data.failed && !data.groups.length && (
            <p>No matches found.</p>
        )}

        {data?.groups.map(group => (
            <section key={group.heading} className="my-4">

              <h2 className="h5">{group.heading}</h2>

              <div className="list-group">
                {group.links.map(link => (
                    <Link
                        className="list-group-item list-group-item-action"
                        key={link.href}
                        to={link.href}
                    >
                      {link.name}
                    </Link>
                ))}
              </div>

            </section>
        ))}

        {query === undefined && (
            <PaginationControls
                page={page}
                hasNextPage={data?.next ?? false}
                loading={!data}
                onPageChange={nextPage => setParams({ page: String(nextPage) })}
            />
        )}
      </main>
  )
}