import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { demoAdvance, getOrder, sendMessage, updateOrder } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { Button, Card, ErrorNote, Field, Loading, Page, Status } from '../components/ui'
import Chat from '../components/Chat'
import { OrderReviews } from '../components/Reviews'
import MoneyTracker from '../components/MoneyTracker'
import RiderCard from '../components/RiderCard'
import { RIDE_TYPES, money } from '../config'

const STEPS = {
  product: [['paid', 'Paid'], ['accepted', 'Seller accepted'], ['assigned', 'Rider assigned'], ['in_transit', 'On the way'], ['delivered', 'Delivered'], ['released', 'Payment released']],
  service: [['requested', 'Quote requested'], ['quoted', 'Quote sent'], ['booked', 'Paid and booked'], ['in_progress', 'Job started'], ['done', 'Job done'], ['released', 'Payment released']],
  ride: [['paid', 'Paid, finding a driver'], ['assigned', 'Driver on the way'], ['in_transit', 'Trip started'], ['delivered', 'Arrived'], ['released', 'Payment released']],
}

const when = (o, status) => {
  const h = o.history?.find((x) => x.status === status)
  return h ? new Date(h.at).toLocaleString('en-KE', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : ''
}

export default function OrderDetail() {
  const { id } = useParams()
  const { data: o, loading, error, reload } = useData(() => getOrder(id), [id])
  const { run } = useApp()
  const [reporting, setReporting] = useState(false)
  const [problem, setProblem] = useState('')

  if (loading) return <Loading />
  if (error) return <div className="p-4"><ErrorNote text={error} /></div>

  const act = async (action, payload, msg) => {
    if (await run(updateOrder(id, action, payload), msg)) { setReporting(false); reload() }
  }
  const ride = o.type === 'ride' ? RIDE_TYPES.find((t) => t.id === o.rideType) : null
  const steps = STEPS[o.type]
  const current = steps.findIndex(([s]) => s === o.status)
  const held = !['requested', 'quoted', 'released', 'refunded', 'cancelled'].includes(o.status)

  return (
    <Page image={ride ? ride.art : 'boxes'} tint={ride ? 'apricot' : 'mint'} eyebrow={ride ? 'Trip' : 'Order'} title={ride ? `Your ${ride.label.toLowerCase()} ${['pickup', 'truck'].includes(ride.id) ? 'haul' : 'ride'}` : o.lines.map((l) => l.name).join(', ')} subtitle={ride ? `${o.route.from} to ${o.route.to} · about ${o.route.km} km` : o.seller.name} narrow>
      <Card className="flex items-center justify-between">
        <span className="text-2xl font-bold">{o.total ? money(o.total) : 'Awaiting quote'}</span>
        <Status value={o.status} />
      </Card>
      <MoneyTracker order={o} />
      <RiderCard order={o} />
      {!['requested', 'quoted', 'cancelled'].includes(o.status) && <Button to={`/orders/${o.id}/receipt`} variant="secondary">View receipt</Button>}
      {o.problem && <ErrorNote text={`Reported: ${o.problem}. The payment stays held while we review it.`} />}

      {current >= 0 && (
        <Card>
          <ol className="flex flex-col gap-3">
            {steps.map(([key, label], i) => (
              <li key={key} className="flex items-center gap-3">
                <span className={`flex size-7 items-center justify-center rounded-full text-xs font-bold ${i <= current ? 'bg-brand text-white' : 'bg-field text-muted'}`}>{i + 1}</span>
                <span className={`flex-1 ${i <= current ? 'font-semibold' : 'text-muted'}`}>{label}</span>
                {i <= current && when(o, key) && <span className="text-xs text-muted">{when(o, key)}</span>}
              </li>
            ))}
          </ol>
        </Card>
      )}

      {o.code && ['paid', 'accepted', 'assigned', 'in_transit'].includes(o.status) && (
        <Card className="flex items-center justify-between gap-3">
          <span className="text-sm text-muted">{o.type === 'ride' ? 'Give this trip PIN to the driver when you get in or hand over your load.' : 'Give this code to the rider only when you have your items.'}</span>
          <span className="text-3xl font-bold tracking-widest">{o.code}</span>
        </Card>
      )}

      {o.status === 'quoted' && <Button onClick={() => act('payQuote', {}, 'Demo payment received and held')}>Accept quote and pay {money(o.total)} (demo)</Button>}

      {['delivered', 'done'].includes(o.status) && (
        <Button onClick={() => act('confirm', {}, 'Payment released. Thank you.')}>I am satisfied, release payment</Button>
      )}

      {held && o.status !== 'disputed' && (reporting ? (
        <Card className="flex flex-col gap-3">
          <Field label="What went wrong?" as="textarea" rows="3" value={problem} onChange={(e) => setProblem(e.target.value)} />
          <Field label="Photo (optional, not uploaded in demo)" type="file" accept="image/*" />
          <Button variant="danger" onClick={() => act('report', { problem }, 'Problem reported')}>Submit report</Button>
        </Card>
      ) : <Button variant="danger" onClick={() => setReporting(true)}>Report a problem</Button>)}

      {['requested', 'paid', 'accepted', 'assigned', 'in_transit', 'booked', 'in_progress'].includes(o.status) && (
        <Button variant="secondary" onClick={async () => { if (await run(demoAdvance(id), 'Demo: next step done')) reload() }}>Demo: do the seller or rider's next step</Button>
      )}

      {['requested', 'quoted', 'paid', 'booked'].includes(o.status) && (
        <Button variant="danger" onClick={() => window.confirm('Cancel this?') && act('cancel', {}, 'Cancelled')}>
          {['paid', 'booked'].includes(o.status) ? 'Cancel and get a full refund' : 'Cancel request'}
        </Button>
      )}

      {o.status === 'released' && <OrderReviews order={o} />}

      <Chat messages={o.messages} me="customer" onSend={async (text) => { await sendMessage(id, 'customer', text); reload() }} />
    </Page>
  )
}
