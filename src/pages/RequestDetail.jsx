import { Link, useNavigate, useParams } from 'react-router-dom'
import { acceptQuote, closeRequest, demoQuotes, getRequest } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { Stars } from '../components/Reviews'
import { Button, Card, Empty, ErrorNote, Loading, Page, Status } from '../components/ui'
import { money } from '../config'
import VerifiedBadge from '../components/VerifiedBadge'

export default function RequestDetail() {
  const { id } = useParams()
  const { data: r, loading, error, reload } = useData(() => getRequest(id), [id])
  const { run } = useApp()
  const navigate = useNavigate()
  if (loading) return <Loading />
  if (error) return <div className="p-4"><ErrorNote text={error} /></div>

  const accept = async (q) => {
    if (!window.confirm(`Pay ${money(q.amount)} to book ${q.seller.name}? The money is held until you confirm the job.`)) return
    let orderId
    if (await run(acceptQuote(id, q.id, q.amount).then((o) => { orderId = o.id }), 'Demo payment received and held')) navigate(`/orders/${orderId}`)
    else reload()
  }

  return (
    <Page image="toolbox" tint="apricot" eyebrow="Your request" title={r.title} subtitle={`${r.category} · ${r.area} · ${r.date}`} narrow>
      <Card className="flex flex-col gap-3">
        <div className="flex justify-between gap-3">
          <span className="text-sm text-muted">{r.budget ? `Your budget: ${money(r.budget)}` : 'No budget given'}</span>
          <Status value={r.status} />
        </div>
        {r.photos.length > 0 && <div className="flex gap-2 overflow-x-auto">{r.photos.map((p, i) => <img key={i} src={p} alt={`Job photo ${i + 1}`} className="h-40 rounded-2xl object-cover" />)}</div>}
        <p>{r.details}</p>
      </Card>

      {r.orderId && <Button to={`/orders/${r.orderId}`}>View your booking</Button>}

      <h2 className="text-xl font-bold">Quotes ({r.quotes.length})</h2>
      {!r.quotes.length && <Empty text={r.status === 'open' ? 'No quotes yet. Check back here.' : 'This job received no quotes.'} />}
      {r.quotes.map((q, i) => (
        <Card key={q.id} className="rise flex flex-col gap-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Link to={`/business/${q.sellerId}`} className="font-semibold text-brand">{q.seller.name}</Link>
              <p className="text-sm text-muted"><VerifiedBadge seller={q.seller} size={15} /> · {q.seller.rating ? <><Stars value={q.seller.rating.average} /> ({q.seller.rating.count})</> : 'No ratings yet'}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold">{money(q.amount)}</p>
              {i === 0 && r.quotes.length > 1 && <p className="text-xs font-semibold text-ok">Lowest price</p>}
            </div>
          </div>
          {q.note && <p className="text-sm">{q.note}</p>}
          {r.status === 'open' && <Button onClick={() => accept(q)}>Accept and pay {money(q.amount)} (demo)</Button>}
        </Card>
      ))}

      {r.status === 'open' && (
        <>
          <Button variant="secondary" onClick={async () => { if (await run(demoQuotes(id), 'Demo: quotes received')) reload() }}>Demo: get quotes from providers</Button>
          <Button variant="danger" onClick={async () => { if (window.confirm('Close this job?') && await run(closeRequest(id), 'Job closed')) reload() }}>Close job</Button>
        </>
      )}
    </Page>
  )
}
