import { useState } from 'react'

const scores = Array.from({ length: 10 }, (_, index) => index + 1)

export default function MovieRating({ averageRating }: { averageRating: number | null }) {
  const [rating, setRating] = useState(0)

  return (
    <div className="d-inline-flex flex-wrap gap-3 my-4 px-3 py-2 border rounded-3 bg-body-secondary">
      <div className="border-end pe-3">
        <small className="d-block text-uppercase text-body-secondary">Rating</small>
        <strong className="fs-5">{averageRating == null ? '—' : `${averageRating} ★`}</strong>
      </div>
      <div>
        <small className="d-block text-uppercase text-body-secondary">Your rating</small>
        <div className="d-flex flex-wrap" role="group" aria-label="Your rating">
          {scores.map(score => (
            <button
              key={score}
              type="button"
              className="btn px-1 py-0 border-0 fs-5 lh-sm"
              aria-label={`${score} out of 10`}
              aria-pressed={rating === score}
              onClick={() => setRating(score)}
            >
              {score <= rating ? '★' : '☆'}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
