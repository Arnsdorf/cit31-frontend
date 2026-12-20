import { Link } from 'react-router'
import { useContext, useEffect, useState } from 'react'
import { TokenContext } from '../TokenContext'
import { getTitleRating, getUserIdFromToken, saveRating } from '../api/account'

const scores = Array.from({ length: 10 }, (_, index) => index + 1)

export default function MovieRating({ titleId, averageRating }: { titleId: string; averageRating: number | null }) {
  const token = useContext(TokenContext)
  const [rating, setRating] = useState<number>()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    const { signal } = controller
    getTitleRating(titleId, token, signal)
      .then(score => { if (!signal.aborted) setRating(score) })
      .catch(() => { if (!signal.aborted) setError('Could not load your rating.') })
    return () => controller.abort()
  }, [titleId, token, attempt])

  async function rate(score: number) {
    if (!token || saving || rating === undefined) return
    setSaving(true)
    setError('')
    try {
      await saveRating(getUserIdFromToken(token), titleId, score, token)
      setRating(score)
    } catch {
      setError('Could not save your rating. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="d-inline-flex flex-wrap gap-3 my-4 px-3 py-2 border rounded-3 bg-body-secondary">
      <div className="border-end pe-3">
        <small className="d-block text-uppercase text-body-secondary">Rating</small>
        <strong className="fs-5">{averageRating == null ? '—' : `${averageRating} ★`}</strong>
      </div>
      <div>
        <small className="d-block text-uppercase text-body-secondary">Your rating</small>
        {!token ? <Link to="/profile">Sign in to rate</Link> : rating === undefined ? (
          error ? <button className="btn btn-link p-0" onClick={() => {
            setError('')
            setAttempt(n => n + 1)
          }}>Retry</button> : <span role="status">Loading…</span>
        ) : (
        <div className="d-flex flex-wrap" role="group" aria-label="Your rating" aria-busy={saving}>
          {scores.map(score => (
            <button
              key={score}
              type="button"
              className="btn px-1 py-0 border-0 fs-5 lh-sm"
              aria-label={`${score} out of 10`}
              aria-pressed={rating === score}
              disabled={saving}
              onClick={() => rate(score)}
            >
              {score <= rating ? '★' : '☆'}
            </button>
          ))}
        </div>
        )}
        {error && <div role="alert" className="small text-danger">{error}</div>}
      </div>
    </div>
  )
}
