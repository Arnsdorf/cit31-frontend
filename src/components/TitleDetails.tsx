import { Link } from 'react-router'
import { useContext, useEffect, useState } from 'react'
import { TokenContext } from '../TokenContext'
import { ApiError } from '../api/client'
import { getTitle } from '../api/movies'
import { getTitleKind } from '../api/titleKind'
import type { TitleDTO } from '../api/types'
import MovieBookmark from './MovieBookmark'
import MovieCredits from './MovieCredits'
import MoviePoster from './MoviePoster'
import MovieRating from './MovieRating'
import ShowEpisodes from './ShowEpisodes'
import './MovieDetails.css'

export default function TitleDetails({ titleId, kind }: { titleId: string; kind?: 'movie' | 'show' }) {
  const [title, setTitle] = useState<TitleDTO | null>()
  const token = useContext(TokenContext)
  const [error, setError] = useState<'hidden' | 'failed'>()

  useEffect(() => {
    const controller = new AbortController()

    getTitle(titleId, { signal: controller.signal, token: token ?? undefined })
      .then(item => {
        if (!controller.signal.aborted) setTitle(!kind || getTitleKind(item.titleType) === kind ? item : null)
      })
      .catch(error => {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 404) setTitle(null)
        else setError(error instanceof ApiError && error.status === 403 ? 'hidden' : 'failed')
      })

    return () => controller.abort()
  }, [titleId, kind, token])

  if (title) return <TitleDetailsContent title={title} titleId={titleId} />
  const label = kind ?? 'title'

  return (
    <main className="container-fluid min-vh-100 bg-body-tertiary px-3 px-md-5 py-5 font-monospace">
      <Link to="/" className="btn btn-outline-secondary mb-4">‹ Go back</Link>
      {error === 'hidden' ? (
        <p role="status">This title is hidden by your adult content preference. <Link to="/profile#preferences-heading">Change your preference</Link></p>
      ) : error ? <p role="alert" className="text-danger">The {label} could not be loaded.</p> : (
        <p role="status" className="text-body-secondary">
          {title === null ? `The ${label} was not found.` : `Loading ${label}…`}
        </p>
      )}
    </main>
  )
}

function TitleDetailsContent({ title, titleId }: { title: TitleDTO; titleId: string }) {
  const years = title.startYear != null && title.endYear != null && title.startYear !== title.endYear
    ? `${title.startYear}–${title.endYear}`
    : title.startYear
  const details = [
    years,
    title.genres.join(', '),
    title.runtimeMinutes != null ? `${title.runtimeMinutes} min.` : null,
  ].filter(Boolean).join(' · ')

  return (
    <main className="container-fluid min-vh-100 bg-body-tertiary px-3 px-md-5 py-5 font-monospace">
      <div className="row g-4 g-lg-5">
        <div className="col-7 col-sm-4 col-lg-3 col-xxl-auto">
          <MoviePoster key={title.uri} titleId={titleId} src={title.poster} />
        </div>
        <div className="col-12 col-sm">
          <h1 className="fw-bold text-uppercase text-break mb-3">{title.primaryTitle}</h1>
          {details && <p className="small text-body-secondary">{details}</p>}
          <div><MovieBookmark key={titleId} kind="titles" id={titleId} /></div>
          <MovieRating key={`rating-${titleId}`} titleId={titleId} averageRating={title.averageRating} />
          {title.plot && (
            <section>
              <h2 className="small fw-bold text-uppercase border-bottom pb-2 mb-3">Synopsis</h2>
              <p className="movie-synopsis mb-0">{title.plot}</p>
            </section>
          )}
        </div>
      </div>
      {import.meta.env.VITE_ENABLE_EPISODES === 'true' &&
        (title.titleType === 'tvSeries' || title.titleType === 'tvMiniSeries') && (
        <ShowEpisodes key={`episodes-${titleId}`} showId={titleId} />
      )}
      <MovieCredits key={`credits-${titleId}`} movieId={titleId} />
    </main>
  )
}
