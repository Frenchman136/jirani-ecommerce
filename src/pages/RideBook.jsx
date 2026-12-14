import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { getDrivers, requestRide } from '../api'
import { Logo } from '../components/JobCard'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import PayMethod, { useBalance } from '../components/PayMethod'
import { Panel } from '../components/PageHero'
import { Button, Field } from '../components/ui'
import { AUTO_RELEASE_HOURS, ESTATES, RIDE_TYPES, money } from '../config'

// Step three: book one driver. Where to, how to pay, done.
export default function RideBook() {
  const { type: typeId, driverId } = useParams()
  const { location, run, user } = useApp()
  const navigate = useNavigate()
  const start = ESTATES.includes(location) ? location : ESTATES[0]
  const [f, setF] = useState({ from: start, to: ESTATES.find((e) => e !== start), details: '', mpesa: user?.phone || '' })
  const [payWith, setPayWith] = useState('mpesa')
  const balance = useBalance()
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const type = RIDE_TYPES.find((t) => t.id === typeId)
  const drivers = useData(() => getDrivers({ type: typeId, from: f.from, to: f.to }), [typeId, f.from, f.to])
  if (!type) return <Navigate to="/ride" replace />
  const d = drivers.data?.find((x) => x.id === driverId)
  if (drivers.data && !d) return <Navigate to={`/ride/${typeId}`} replace />
  const moving = ['pickup', 'truck'].includes(typeId)
  const first = d?.name.split(' ')[0]
  const submit = async (e) => {
    e.preventDefault()
    let order
    if (await run(requestRide({ type: typeId, driverId, ...f, payWith }).then((o) => { order = o }), `Paid. ${first} will accept shortly`)) navigate(`/orders/${order.id}`)
  }
  return (
    <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 md:px-4">
      <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link to="/ride" className="font-semibold text-brand hover:underline">Transport</Link> / <Link to={`/ride/${typeId}`} className="font-semibold text-brand hover:underline">{type.label}</Link> / {d?.name || '…'}</nav>
      <h1 className="text-2xl font-bold tracking-tight md:text-4xl">{d ? `Book ${d.name}` : 'Book a driver'}</h1>
      {!d ? <p className="text-muted">Loading…</p> : (
        <form onSubmit={submit} aria-label="Book a ride" className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 rounded-3xl bg-white p-4 ring-1 ring-line">
              <Logo name={d.name} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-lg font-bold">{d.name}<span className="size-2 rounded-full bg-ok" title="Online" /></p>
                <p className="text-sm text-muted">{d.rating ? `★ ${d.rating} · ` : 'New driver · '}{d.trips} {d.trips === 1 ? 'trip' : 'trips'} · {d.vehicle} {d.plate}</p>
                <p className="text-sm text-muted">{d.etaMin} min from {f.from} · KSh {d.rate.perKm} per km</p>
              </div>
            </div>
            <Panel title="Where to?">
              <div className="flex flex-col gap-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Pickup" as="select" value={f.from} onChange={set('from')}>{ESTATES.map((e) => <option key={e}>{e}</option>)}</Field>
                  <Field label="Drop-off" as="select" value={f.to} onChange={set('to')}>{ESTATES.map((e) => <option key={e}>{e}</option>)}</Field>
                </div>
                <Field label={moving ? 'What are you moving, and exact spots' : 'Landmark or house (optional)'} as="textarea" rows="2" placeholder={moving ? 'e.g. Sofa and two beds, from Gate 4 to Plot 12' : 'e.g. Next to the water kiosk'} value={f.details} onChange={set('details')} />
              </div>
            </Panel>
          </div>
          <div className="flex flex-col gap-4 lg:sticky lg:top-[calc(var(--hdr,0px)+1rem)]">
            <Panel tint="mint">
              <p className="text-sm text-ink/70" aria-live="polite">{f.from} to {f.to} · about {d.km} km</p>
              <p className="font-display text-4xl font-bold">{money(d.fare)}</p>
              <p className="text-xs text-ink/70">{first}&rsquo;s price for this trip. Held safely until you confirm.</p>
            </Panel>
            <PayMethod value={payWith} onChange={setPayWith} total={d.fare} balance={balance} />
            {payWith === 'mpesa' && <Field label="M-Pesa number" type="tel" required pattern="0[17][0-9]{8}" placeholder="07XXXXXXXX" value={f.mpesa} onChange={set('mpesa')} />}
            <Button type="submit" variant="accent" disabled={payWith === 'wallet' && balance < d.fare}>Pay {money(d.fare)} and request {first}</Button>
            <p className="rounded-xl bg-held-bg p-3 text-sm text-held">Your payment is safe: the fare is held until you confirm the trip. You can cancel for a full refund before {first} accepts, and if they decline you get your money back. If you do nothing, it releases after {AUTO_RELEASE_HOURS} hours unless you report a problem.</p>
          </div>
        </form>
      )}
    </div>
  )
}
