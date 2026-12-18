import { useContext, useEffect, useState, type ReactNode } from 'react'
import { ContentPreferencesContext } from '../ContentPreferencesContext'

type Credit = {
  id: number
  adult?: boolean
  media_type: 'movie' | 'tv'
  title?: string
  name?: string
  character?: string
  job?: string
  release_date?: string
  first_air_date?: string
  poster_path: string | null
  vote_average: number
  vote_count: number
}

async function getCredits(personId: string, signal: AbortSignal) {
  const response = await fetch('/tmdb/credits/' + encodeURIComponent(personId), { signal })
  if (!response.ok) throw new Error('Credits unavailable')
  const data: { cast: Credit[]; crew: Credit[] } | null = await response.json()
  if (data === null) return null

  const titles = new Map<string, { credit: Credit; roles: Set<string>; date: string }>()
  for (const credit of [...data.cast, ...data.crew]) {
    const key = credit.media_type + '/' + credit.id
    const date = credit.release_date || credit.first_air_date || ''
    const item = titles.get(key) ?? { credit, roles: new Set<string>(), date }
    item.roles.add(credit.job || credit.character?.trim() || 'Cast')
    titles.set(key, item)
  }
  return [...titles].sort(([, a], [, b]) => b.date.localeCompare(a.date))
}

function Poster({ path }: { path: string | null }) {
  const [failed, setFailed] = useState(false)
  return path && !failed ? (
    <img width={70} height={105} loading="lazy" alt="" className="object-fit-cover rounded"
      src={'https://image.tmdb.org/t/p/w185' + path} onError={() => setFailed(true)} />
  ) : (
    <span className="bg-body-secondary border rounded" style={{ width: 70, height: 105 }} />
  )
}

export default function PersonCredits({ personId, children }: { personId: string; children?: ReactNode }) {
  const preferences = useContext(ContentPreferencesContext)
  const [credits, setCredits] = useState<Awaited<ReturnType<typeof getCredits>> | 'error'>()
  const [limit, setLimit] = useState(10)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    getCredits(personId, signal)
      .then(data => { if (!signal.aborted) setCredits(data) })
      .catch(() => { if (!signal.aborted) setCredits('error') })
    return () => controller.abort()
  }, [personId])

  if (credits === null && !children) return null
  // TMDB supplies its own flag. Wait for the account preference before showing external titles.
  const hideAdult = preferences === null ? false : preferences.profile?.hideAdultContent
  const items = Array.isArray(credits) && hideAdult !== undefined
    ? credits.filter(([, item]) => !hideAdult || item.credit.adult === false)
    : []

  return (
    <section className="mb-5">
      <h2>Credits</h2>
      {(credits === undefined || preferences?.status === 'loading') && <p role="status">Loading credits…</p>}
      {preferences?.status === 'loadError' && (
        <p role="alert">Could not load preferences. <button className="btn btn-link p-0" onClick={preferences.retry}>Try again</button></p>
      )}
      {credits === 'error' && <p role="alert">Could not load TMDB credits.</p>}
      {Array.isArray(credits) && hideAdult !== undefined && !items.length && !children && <p>No visible credits.</p>}
      {credits !== undefined && items.length === 0 && children}
      <ul className="list-unstyled">
        {items.slice(0, limit).map(([key, { credit, roles, date }]) => (
          <li key={key} className="person-credit">
            <Poster path={credit.poster_path} />
            <div className="text-break">
              <a className="fw-bold link-body-emphasis" href={'https://www.themoviedb.org/' + key}>
                {credit.title || credit.name || 'Unknown title'}
              </a>
              <div className="small text-body-secondary">{credit.media_type === 'tv' ? 'TV series' : 'Movie'}</div>
              <div className="small">{[...roles].join(', ')}</div>
            </div>
            <div className="text-end small">
              <div className="fw-bold">{date.slice(0, 4)}</div>
              {credit.vote_count > 0 && <span>★ {credit.vote_average.toFixed(1)}/10</span>}
            </div>
          </li>
        ))}
      </ul>
      {items.length > limit && (
        <button type="button" className="btn btn-outline-secondary" onClick={() => setLimit(n => n + 10)}>
          Show more credits
        </button>
      )}
    </section>
  )
}
