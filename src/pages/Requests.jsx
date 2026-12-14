import { Link } from 'react-router-dom'
import { getMyRequests } from '../api'
import { useData } from '../components/useData'
import { Button, Card, Empty, Loading, Page, Status } from '../components/ui'

export default function Requests() {
  const { data, loading } = useData(getMyRequests)
  return (
    <Page image="wrench" tint="apricot" eyebrow="Get quotes" title="Your service requests" narrow>
      <Button to="/post-job">Request a service</Button>
      {loading && <Loading />}
      {data && !data.length && <Empty text="You have not requested a service yet." />}
      {data?.map((r) => (
        <Link key={r.id} to={`/requests/${r.id}`}>
          <Card className="flex items-center gap-3">
            {r.photos[0] && <img src={r.photos[0]} alt="" className="size-16 shrink-0 rounded-2xl object-cover" />}
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{r.title}</span>
              <span className="block text-sm text-muted">{r.category} · {r.quotes.length} quote{r.quotes.length !== 1 && 's'}</span>
            </span>
            <Status value={r.status} />
          </Card>
        </Link>
      ))}
    </Page>
  )
}
