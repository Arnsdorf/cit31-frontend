import TitleDetails from '../components/TitleDetails'

export default function MovieDetailsPage({ movieId }: { movieId: string }) {
  return <TitleDetails titleId={movieId} kind="movie" />
}
