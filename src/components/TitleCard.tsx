import { useState } from 'react'
import Card from 'react-bootstrap/Card'
import { getTitleHref } from '../api/titleKind'
import type { TitleDTO } from '../api/types'

export default function TitleCard({ title }: { title: TitleDTO }) {
  const [failed, setFailed] = useState(false)
  const href = getTitleHref(title.uri, title.titleType)

  return (
    <Card className="h-100 border-0 rounded-0">
      <div className="bg-light" style={{ aspectRatio: '2 / 3' }}>
        {title.poster && title.poster !== 'N/A' && !failed
          ? <img className="w-100 h-100 object-fit-cover" src={title.poster} alt={`Poster for ${title.primaryTitle}`} onError={() => setFailed(true)} />
          : <div className="w-100 h-100 d-flex align-items-center justify-content-center text-center text-secondary">No poster available</div>}
      </div>
      <Card.Body className="pt-2 px-0 pb-0">
        <Card.Text className="small d-flex justify-content-between mb-1">
          <span>{title.averageRating != null ? `Rating: ${title.averageRating}` : ''}</span>
          <span>{title.startYear ?? ''}</span>
        </Card.Text>
        <Card.Title className="fs-6 mb-1">
          {href ? <a className="stretched-link text-black" href={href}>{title.primaryTitle}</a> : title.primaryTitle}
        </Card.Title>
        {title.genres?.length > 0 && <Card.Text className="small">{title.genres[0]}</Card.Text>}
      </Card.Body>
    </Card>
  )
}
