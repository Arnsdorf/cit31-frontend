import { Link } from 'react-router'
import { useContext, useEffect, useState } from 'react'
import { TokenContext } from '../TokenContext'
import { addBookmark, deleteBookmark, findBookmarkId } from '../api/account'
import { ApiError } from '../api/client'

type Props = { kind: 'titles' | 'people'; id: string }
const buttonClass = 'btn btn-outline-dark btn-sm px-3 py-2 fw-bold text-uppercase'

export default function MovieBookmark({ kind, id }: Props) {
  const token = useContext(TokenContext)
  const [bookmarkId, setBookmarkId] = useState<number | null>()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    const { signal } = controller
    findBookmarkId(kind, id, token, signal)
      .then(value => { if (!signal.aborted) setBookmarkId(value) })
      .catch(() => { if (!signal.aborted) setError('Could not check bookmarks.') })
    return () => controller.abort()
  }, [kind, id, token, attempt])

  async function toggle() {
    if (!token || saving) return
    setError('')
    if (bookmarkId === undefined) {
      setAttempt(n => n + 1)
      return
    }
    setSaving(true)
    try {
      if (bookmarkId === null) {
        const result = await addBookmark(kind, id, token)
        setBookmarkId(result.bookmark_id)
      } else {
        await deleteBookmark(bookmarkId, token)
        setBookmarkId(null)
      }
    } catch (err) {
      if (bookmarkId !== null && err instanceof ApiError && err.status === 404) {
        setBookmarkId(null)
      } else {
        setBookmarkId(undefined)
        setError('Could not confirm bookmark changes.')
      }
    } finally {
      setSaving(false)
    }
  }

  if (!token) return <Link className={buttonClass} to="/profile">Sign in to bookmark</Link>
  const label = kind === 'titles' ? 'title' : 'person'
  return (
    <>
      <button type="button" className={buttonClass} onClick={toggle}
        disabled={saving || (bookmarkId === undefined && !error)}
        aria-pressed={bookmarkId != null}>
        {error ? 'Retry bookmark check' : bookmarkId === undefined ? 'Checking bookmarks…'
          : bookmarkId === null ? '+ Bookmark ' + label : '✓ Bookmarked'}
      </button>
      {error && <p className="text-danger small" role="alert">{error}</p>}
    </>
  )
}
