import TitleDetails from '../components/TitleDetails'

export default function ShowDetailsPage({ showId }: { showId: string }) {
  return <TitleDetails titleId={showId} kind="show" />
}
