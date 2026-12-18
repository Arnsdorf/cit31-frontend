import { useEffect, useRef, useState } from 'react'
import Col from 'react-bootstrap/Col'
import Row from 'react-bootstrap/Row'
import type { TitleDTO } from '../api/types'
import TitleCard from './TitleCard'
import './TitleCarousel.css'

export default function TitleCarousel({ titles, label }: { titles: TitleDTO[]; label: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [canGoBack, setCanGoBack] = useState(false)
  const [canGoForward, setCanGoForward] = useState(false)

  useEffect(() => {
    const row = track.current
    if (!row) return

    function updateArrows() {
      if (!row) return
      setCanGoBack(row.scrollLeft > 1)
      setCanGoForward(row.scrollLeft + row.clientWidth < row.scrollWidth - 1)
    }

    const observer = new ResizeObserver(updateArrows)
    observer.observe(row)
    if (row.firstElementChild) observer.observe(row.firstElementChild)
    row.addEventListener('scroll', updateArrows)
    return () => {
      observer.disconnect()
      row.removeEventListener('scroll', updateArrows)
    }
  }, [titles])

  function move(direction: number) {
    const row = track.current
    if (row) row.scrollBy({ left: direction * row.clientWidth })
  }

  return (
    <div className="title-carousel position-relative mb-4">
      <Row ref={track} className="title-track gx-3 flex-nowrap">
        {titles.map(title => (
          <Col xs={6} sm={4} md={3} lg={2} key={title.uri}>
            <TitleCard title={title} />
          </Col>
        ))}
      </Row>
      {(canGoBack || canGoForward) && (
        <>
          <button type="button" className="title-arrow previous" disabled={!canGoBack}
            aria-label={`Previous titles in ${label}`} onClick={() => move(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" className="title-arrow next" disabled={!canGoForward}
            aria-label={`Next titles in ${label}`} onClick={() => move(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </>
      )}
    </div>
  )
}
