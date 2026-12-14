import { useState } from 'react'

export default function MoviePoster({ src }: { src?: string | null }) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="movie-poster ratio mw-100 border bg-body-secondary">
      {src && src !== 'N/A' && !failed
        ? <img src={src} alt="" className="object-fit-cover" onError={() => setFailed(true)} />
        : (
          <div className="d-flex flex-column align-items-center justify-content-center gap-1 px-2 small text-center text-uppercase text-body-secondary">
            <span aria-hidden="true" className="fs-3">▧</span>
            Poster placeholder
          </div>
        )}
    </div>
  )
}
