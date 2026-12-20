import { Link, useSearchParams } from 'react-router'
import { useContext, useEffect, useState } from 'react'
import { TokenContext } from '../TokenContext'
import { ApiError } from '../api/client'
import { getTitle, getTitleCredits } from '../api/movies'
import { getCoPlayers, getPerson, getPersonId, getPersonWords } from '../api/people'
import { getProfile, type Portrait } from '../api/portraits'
import { getTitleHref } from '../api/titleKind'
import type { CoPlayerDto, PersonDto, TitleDTO } from '../api/types'
import './PersonDetailsPage.css'
import PersonCredits from '../components/PersonCredits'
import MovieBookmark from '../components/MovieBookmark'

export default function PersonDetailsPage({ personId }: { personId: string }) {
  const [person, setPerson] = useState<PersonDto>()
  const [error, setError] = useState('')
  const [params] = useSearchParams()
  const titleId = params.get('title')

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    getPerson(personId, { signal })
      .then(data => {
        if (!signal.aborted) setPerson(data)
      })
      .catch(error => {
        if (!signal.aborted) setError(error instanceof ApiError && error.status === 404
          ? 'Person not found.' : 'Could not load person.')
      })
    return () => controller.abort()
  }, [personId])

  return (
    <div className="person-page">
      <main className="font-monospace">
        {error && <p role="alert">{error}</p>}
        {!error && !person && <p role="status">Loading person…</p>}
        {person && <Profile key={personId} person={person} personId={personId} titleId={titleId} />}
      </main>
    </div>
  )
}

type Words = Awaited<ReturnType<typeof getPersonWords>>

function Profile({ person, personId, titleId }: { person: PersonDto; personId: string; titleId: string | null }) {
  const [portrait, setPortrait] = useState<Portrait>()
  const [biography, setBiography] = useState<string>()
  const [words, setWords] = useState<Words | null>()
  const [stars, setStars] = useState<CoPlayerDto[] | null>()

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    getProfile(personId, signal).then(profile => {
      if (signal.aborted) return
      setPortrait(profile?.portrait)
      setBiography(profile?.biography)
    })
    getPersonWords(personId, { signal })
      .then(data => { if (!signal.aborted) setWords(data) })
      .catch(() => { if (!signal.aborted) setWords(null) })
    getCoPlayers(personId, { page: 1, pageSize: 10 }, { signal })
      .then(data => { if (!signal.aborted) setStars(data.items) })
      .catch(() => { if (!signal.aborted) setStars(null) })
    return () => controller.abort()
  }, [personId])

  const name = person.name || 'Unknown name'
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('')
  return (
    <>
      <div className="person-profile">
        {portrait ? (
          <a href={portrait.source} aria-label={`Photo source for ${name}`}>
            <img className="person-portrait" alt={name} onError={() => setPortrait(undefined)}
              src={portrait.src} />
          </a>
        ) : <div className="person-portrait" aria-hidden="true">{initials}</div>}
        <div>
          <h1 className="fw-bold text-break mb-3">{name}</h1>
          <p className="small mb-4">
            {person.birthYear != null && <>Born {person.birthYear}</>}
            {person.birthYear != null && person.deathYear != null && ' · '}
            {person.deathYear != null && <>Died {person.deathYear}</>}
          </p>

          <div className="mb-4"><MovieBookmark kind="people" id={personId} /></div>
          {biography ? (
              <section className="mb-4">
                <h2>Biography</h2>
                <p className="font-sans-serif text-break" style={{ whiteSpace: 'pre-line' }}>
                  {biography}
                </p>
              </section>
          ) : (
              <p role="status">This actor has no registered bio.</p>
          )}
          <h2>Related keywords</h2>
          {words === undefined && <p role="status">Loading keywords…</p>}
          {words === null && <p role="alert">Could not load keywords.</p>}
          {words?.length === 0 && <p>No keywords available.</p>}
          <ul className="list-unstyled d-flex gap-2 flex-wrap">
            {words?.map(({ word, frequency }) => (
              <li key={word} className="border rounded px-2 py-1 small">{word} ({frequency})</li>
            ))}
          </ul>
        </div>
      </div>
      <PersonCredits personId={personId}>
        {titleId && /^tt\d+$/.test(titleId) && <TitleCredit titleId={titleId} personId={personId} />}
      </PersonCredits>
      <section>
        <h2>Top co-stars</h2>
        {stars === undefined && <p role="status">Loading co-stars…</p>}
        {stars === null && <p role="alert">Could not load co-stars.</p>}
        {stars?.length === 0 && <p>No co-stars available.</p>}
        <ul className="list-unstyled">
          {stars?.map(star => {
            const id = getPersonId(star.personUri)
            const label = star.name || 'Unknown name'
            return (
              <li key={star.personUri} className="border rounded-3 mb-3 p-3">
                {id ? <Link to={`/people/${id}`} className="fw-bold link-body-emphasis">{label}</Link> : label}
                <div className="small text-body-secondary">{star.frequency} shared {star.frequency === 1 ? 'title' : 'titles'}</div>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}

function TitleCredit({ titleId, personId }: { titleId: string; personId: string }) {
  const token = useContext(TokenContext)
  const [credit, setCredit] = useState<{ title: TitleDTO; roles: string } | null>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const options = { signal, token: token ?? undefined }
    Promise.all([getTitle(titleId, options), getTitleCredits(titleId, options)])
      .then(([title, credits]) => {
        if (signal.aborted) return
        const matches = credits.filter(row => getPersonId(row.personUri) === personId)
        const roles = matches.map(row => {
          const job = row.job || row.category?.replaceAll('_', ' ')
          const character = row.character?.replace(/^\[['"]|['"]\]$/g, '').replace(/['"],\s*['"]/g, ', ')
          return [job, character].filter(Boolean).join(' · ')
        })
        setCredit(matches.length ? { title, roles: [...new Set(roles)].join(', ') } : null)
      })
      .catch(error => {
        if (signal.aborted) return
        if (error instanceof ApiError && error.status === 403) setCredit(null)
        else setFailed(true)
      })
    return () => controller.abort()
  }, [personId, titleId, token])

  if (failed) return <p role="alert">Could not load title credit.</p>
  if (credit === undefined) return <p role="status">Loading credit…</p>
  if (!credit) return null
  const { title, roles } = credit
  const href = getTitleHref(title.uri, title.titleType)
  return (
    <div>
      <div className="d-flex align-items-center gap-3">
        {title.poster && title.poster !== 'N/A' && <img width="70" height="105" className="object-fit-cover" src={title.poster} alt="" />}
        <div>
          {href
            ? <Link className="fw-bold link-body-emphasis" to={href}>{title.primaryTitle}</Link>
            : title.primaryTitle}
          <div className="small">{roles}</div>
        </div>
        <span className="ms-auto">{title.startYear}</span>
      </div>
    </div>
  )
}
