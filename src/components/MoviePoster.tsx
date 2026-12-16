import { useEffect, useState } from 'react'

const unavailable = new Set([
  'https://m.media-amazon.com/images/M/MV5BZWJjNWVjYTktM2UwMy00ZTJkLWJlY2EtOGU4OTdjYzY1OGZmXkEyXkFqcGdeQXVyMjIxMjI2Nzk@._V1_SX300.jpg',
])

export default function MoviePoster({ src, titleId }: { src?: string | null; titleId: string }) {
  const [failed, setFailed] = useState(false)
  const [alternate, setAlternate] = useState<string | null>(null)
  const primary = src && src !== 'N/A' && !unavailable.has(src) && !failed ? src : null

  useEffect(() => {
    if (primary || !/^tt\d{1,12}$/.test(titleId)) return
    const controller = new AbortController()
    fetch('/tmdb/poster/' + titleId, { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(path => {
        if (!controller.signal.aborted && typeof path === 'string' && path.startsWith('/')) {
          setAlternate('https://image.tmdb.org/t/p/w500' + path)
        }
      })
      .catch(() => { /* Keep the placeholder when TMDB is unavailable. */ })
    return () => controller.abort()
  }, [primary, titleId])

  const poster = primary ?? alternate

  return (
    <div className="movie-poster ratio mw-100 border bg-body-secondary">
      {poster
        ? <img src={poster} alt="" className="object-fit-cover" onError={() => {
            if (primary) setFailed(true)
            else setAlternate(null)
          }} />
        : (
          <div className="d-flex flex-column align-items-center justify-content-center gap-1 px-2 small text-center text-uppercase text-body-secondary">
            <span aria-hidden="true" className="fs-3">▧</span>
            Poster placeholder
          </div>
        )}
    </div>
  )
}
