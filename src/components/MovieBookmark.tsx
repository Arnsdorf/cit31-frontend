import { useState } from 'react'

export default function MovieBookmark() {
  const [bookmarked, setBookmarked] = useState(false)

  return (
    <button
      type="button"
      className="btn btn-outline-dark btn-sm px-3 py-2 fw-bold text-uppercase"
      aria-pressed={bookmarked}
      onClick={() => setBookmarked(current => !current)}
    >
      {bookmarked ? '✓ Bookmarked' : '+ Bookmark title'}
    </button>
  )
}
