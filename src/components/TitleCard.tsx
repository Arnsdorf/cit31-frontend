import { Link } from 'react-router'
import MoviePoster from './MoviePoster'
import Card from 'react-bootstrap/Card'
import { getTitleHref, getTitleId } from '../api/titleKind'
import type { TitleDTO } from '../api/types'

export default function TitleCard({ title }: { title: TitleDTO }) {
  const titleId = getTitleId(title.uri) ?? ''
  const href = getTitleHref(title.uri, title.titleType)

  return (
    <Card className="h-100 border-0 rounded-0">
      <MoviePoster
        className="w-100"
        titleId={titleId}
        src={title.poster}
        alt={`Poster for ${title.primaryTitle}`}
      />
      <Card.Body className="pt-2 px-0 pb-0">
        <Card.Text className="small d-flex justify-content-between mb-1">
          <span>{title.averageRating != null ? `Rating: ${title.averageRating}` : ''}</span>
          <span>{title.startYear ?? ''}</span>
        </Card.Text>
        <Card.Title className="fs-6 mb-1">
          {href ? <Link className="stretched-link text-black" to={href}>{title.primaryTitle}</Link> : title.primaryTitle}
        </Card.Title>
        {title.genres?.length > 0 && <Card.Text className="small">{title.genres[0]}</Card.Text>}
      </Card.Body>
    </Card>
  )
}
