import { Link } from 'react-router'
import { useContext, useEffect, useState } from 'react'
import { TokenContext } from '../TokenContext'
import { getTitleEpisodes } from '../api/movies'
import { getTitleHref } from '../api/titleKind'
import type { EpisodeDTO } from '../api/types'

export default function ShowEpisodes({ showId }: { showId: string }) {
  const token = useContext(TokenContext)
  const [result, setResult] = useState<EpisodeDTO[]>()
  const [error, setError] = useState(false)
  const [season, setSeason] = useState<string>()

  useEffect(() => {
    const controller = new AbortController()

    getTitleEpisodes(showId, { signal: controller.signal, token: token ?? undefined })
      .then(data => {
        if (!controller.signal.aborted) setResult(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })

    return () => controller.abort()
  }, [showId, token])

  const episodes = result ?? []
  const seasons = [...new Set(episodes.map(episode => episode.seasonNumber))]
  const seasonCount = seasons.filter(number => number !== null).length
  const activeSeason = season ?? String(seasons[0])

  return (
    <section className="mt-5" aria-labelledby="episodes-heading">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 border-bottom pb-2 mb-3">
        <div className="d-flex align-items-baseline gap-2">
          <h2 id="episodes-heading" className="small fw-bold text-uppercase mb-0">Episodes</h2>
          {episodes.length > 0 && (
            <span className="small text-body-secondary">
              {episodes.length}{seasonCount > 0 && ` · ${seasonCount} ${seasonCount === 1 ? 'season' : 'seasons'}`}
            </span>
          )}
        </div>
        {seasons.length > 1 && (
          <select
            aria-label="Season"
            className="form-select form-select-sm w-auto"
            value={activeSeason}
            onChange={event => setSeason(event.target.value)}
          >
            {seasons.map(number => (
              <option key={String(number)} value={String(number)}>
                {number === null ? 'Unknown season' : `Season ${number}`}
              </option>
            ))}
          </select>
        )}
      </div>
      {error && <p role="alert" className="text-danger">Episodes could not be loaded.</p>}
      {!error && result === undefined && <p role="status">Loading episodes…</p>}
      {!error && result !== undefined && episodes.length === 0 && (
        <p className="text-body-secondary">No episodes available.</p>
      )}
      {episodes.length > 0 && (
        <ul className="row row-cols-2 row-cols-md-3 row-cols-xl-6 g-3 list-unstyled mb-3">
          {episodes.filter(episode => String(episode.seasonNumber) === activeSeason).map(episode => (
            <li key={episode.uri} className="col position-relative"><EpisodeCard episode={episode} /></li>
          ))}
        </ul>
      )}
    </section>
  )
}

function EpisodeCard({ episode }: { episode: EpisodeDTO }) {
  const [imageFailed, setImageFailed] = useState(false)
  const href = getTitleHref(episode.uri, 'tvEpisode')

  return (
    <>
      <div className="ratio ratio-16x9 border bg-body-secondary rounded overflow-hidden mb-2">
        {episode.poster && episode.poster !== 'N/A' && !imageFailed ? (
          <img
            src={episode.poster}
            alt=""
            loading="lazy"
            className="object-fit-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="d-flex align-items-center justify-content-center small text-body-secondary">
            No image
          </span>
        )}
      </div>
      {episode.episodeNumber != null && (
        <p className="small text-body-secondary mb-1">Episode {episode.episodeNumber}</p>
      )}
      <h3 className="small fw-semibold mb-1">
        {href
          ? <Link to={href} className="link-body-emphasis stretched-link">{episode.primaryTitle}</Link>
          : episode.primaryTitle}
      </h3>
      {episode.runtimeMinutes != null && (
        <p className="small text-body-secondary mb-0">{episode.runtimeMinutes} min.</p>
      )}
    </>
  )
}
