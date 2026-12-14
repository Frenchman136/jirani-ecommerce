import { Link } from 'react-router-dom'
import { Logo } from './JobCard'
import { Card } from './ui'

const RIDE_LINE = {
  assigned: 'Your driver is on the way to your pickup point.',
  in_transit: 'Your trip is under way.',
  delivered: 'You have arrived. Confirm the trip to release the fare.',
  released: 'Trip complete and paid. Thank you.',
}

const LINE = {
  assigned: 'Your rider is on the way to the shop to collect your order.',
  in_transit: 'Your order is on the way. Give the code only when you have your items.',
  delivered: 'Delivered. Check your items, then release the payment.',
  released: 'Delivered and paid. Thank you.',
}

// Who is bringing the order, and where it is going.
export default function RiderCard({ order }) {
  const { rider, route, status, seller } = order
  const ride = order.type === 'ride'
  if (order.type !== 'product' && !ride) return null
  if (!rider) {
    if (!['paid', 'accepted'].includes(status)) return null
    if (ride && order.pendingDriver) return (
      <Card className="flex items-center gap-3">
        <Logo name={order.pendingDriver.name} big />
        <div className="min-w-0 flex-1"><p className="text-xs font-semibold tracking-wide text-muted uppercase">Waiting for your driver</p><p className="text-lg font-bold">{order.pendingDriver.name} <span className="font-normal text-muted">· {order.pendingDriver.vehicle}</span></p><p className="text-sm text-muted">They have your request and will accept shortly. If they cannot, you get your money back and can choose another driver.</p></div>
      </Card>
    )
    if (ride) return (
      <Card className="flex items-center gap-3">
        <span className="relative flex size-3"><span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" /><span className="relative inline-flex size-3 rounded-full bg-accent" /></span>
        <div><p className="font-bold">Finding a driver near {route.from}</p><p className="text-sm text-muted">Verified drivers with a matching vehicle can see your request. One will accept it.</p></div>
      </Card>
    )
    return (
      <Card className="flex items-center gap-3">
        <span className="relative flex size-3"><span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" /><span className="relative inline-flex size-3 rounded-full bg-accent" /></span>
        <div><p className="font-bold">{status === 'paid' ? 'Waiting for the shop to accept' : 'Finding a rider near the shop'}</p><p className="text-sm text-muted">Riders close to {seller.name} see your order and one will take it.</p></div>
      </Card>
    )
  }
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <Logo name={rider.name} big />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">{ride ? 'Your driver' : 'Your rider'}</p>
          <p className="text-xl font-bold">{rider.name}</p>
          <p className="text-sm text-muted">{rider.rating ? `★ ${rider.rating} · ` : ''}{rider.trips} {ride ? (rider.trips === 1 ? 'trip' : 'trips') : (rider.trips === 1 ? 'delivery' : 'deliveries')}</p>
        </div>
        <a href={`tel:${rider.phone}`} aria-label={`Call ${rider.name}`} className="flex min-h-11 items-center rounded-xl bg-white px-4 text-sm font-semibold text-brand ring-1 ring-brand/30 ring-inset hover:bg-brand/5">Call</a>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-md border-2 border-ink bg-[#fff3b0] px-3 py-1 font-mono text-sm font-bold tracking-wider" aria-label={`Number plate ${rider.plate}`}>{rider.plate}</span>
        <span className="text-sm text-muted">{rider.vehicle}</span>
      </div>
      <p className="rounded-2xl bg-brand/10 p-3 text-sm font-semibold text-brand">{(ride ? RIDE_LINE : LINE)[status] || ''}</p>
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-2xl bg-field p-3"><p className="text-xs font-semibold text-muted">Pick up</p><p className="font-semibold">{ride ? route.from : seller.name}</p>{ride ? (order.address && <p className="text-muted">{order.address}</p>) : (route.from && <p className="text-muted">{route.from}</p>)}</div>
        <div className="rounded-2xl bg-field p-3"><p className="text-xs font-semibold text-muted">Drop off</p><p className="font-semibold">{ride ? route.to : order.address}</p>{route.to && <p className="text-muted">{ride ? '' : route.to}{route.to}{route.km != null && `${ride ? '' : ' · '}about ${route.km} km`}</p>}</div>
      </div>
      <Link to="/help" className="text-sm font-semibold text-brand">How rider checks work ›</Link>
    </Card>
  )
}
