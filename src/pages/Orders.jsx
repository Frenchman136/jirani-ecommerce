import { Link } from 'react-router-dom'
import { getOrders } from '../api'
import { useData } from '../components/useData'
import { Card, Empty, Loading, Page, Status } from '../components/ui'
import { money } from '../config'

export default function Orders() {
  const { data, loading } = useData(getOrders)
  return (
    <Page image="boxes" tint="sage" eyebrow="Your orders" title="Orders and bookings" narrow>
      {loading && <Loading />}
      {data && !data.length && <Empty text="No orders yet. When you buy or book, your payment is held safely and you can follow it here." to="/" action="Start browsing" />}
      {data?.map((o) => (
        <Link key={o.id} to={`/orders/${o.id}`}>
          <Card className="flex items-center justify-between gap-3 ring-1 ring-line transition hover:ring-brand/40">
            <div>
              <p className="font-semibold text-ink">{o.lines.map((l) => l.name).join(', ')}</p>
              <p className="text-sm text-muted">{o.seller.name} · {o.total ? money(o.total) : 'Price not set'}</p>
            </div>
            <Status value={o.status} />
          </Card>
        </Link>
      ))}
    </Page>
  )
}
