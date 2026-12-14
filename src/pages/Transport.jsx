import { useState } from 'react'
import { getJobs, getRides, setOnline, setRates, updateOrder } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { Button, Card, Empty, Field, Loading, Page, Status } from '../components/ui'
import { fareFor, money } from '../config'

const RIDE_NEXT = {
  assigned: ['Step 2 of 3', 'Go to the pickup point and ask the passenger for their 4-digit trip PIN.'],
  in_transit: ['Step 3 of 3', 'Take them to the drop-off, then complete the trip.'],
}

const NEXT = {
  assigned: ['Step 2 of 3', 'Go to the shop and collect the items.'],
  in_transit: ['Step 3 of 3', 'Take the items to the customer and ask for their 4-digit code.'],
}

function Route({ job }) {
  if (job.type === 'ride') return (
    <div className="grid gap-2 text-sm sm:grid-cols-2">
      <div className="rounded-2xl bg-field p-3"><p className="text-xs font-semibold text-muted">Pick up</p><p className="font-semibold">{job.route.from}</p>{job.address && <p className="text-muted">{job.address}</p>}</div>
      <div className="rounded-2xl bg-field p-3"><p className="text-xs font-semibold text-muted">Drop off</p><p className="font-semibold">{job.route.to}</p><p className="text-muted">about {job.route.km} km</p></div>
    </div>
  )
  return (
    <div className="grid gap-2 text-sm sm:grid-cols-2">
      <div className="rounded-2xl bg-field p-3"><p className="text-xs font-semibold text-muted">Pick up</p><p className="font-semibold">{job.seller.name}</p><p className="text-muted">{job.route.from}</p></div>
      <div className="rounded-2xl bg-field p-3"><p className="text-xs font-semibold text-muted">Drop off</p><p className="font-semibold">{job.address}</p><p className="text-muted">{job.route.to}{job.route.km != null && ` · about ${job.route.km} km`}</p></div>
    </div>
  )
}

function Job({ job, reload, goTo }) {
  const { run } = useApp()
  const [code, setCode] = useState('')
  const act = async (action, payload, msg = 'Updated', next) => { if (await run(updateOrder(job.id, action, payload), msg)) { reload(); if (next) goTo(next) } }
  const ride = job.type === 'ride'
  const items = job.lines.reduce((s, l) => s + l.qty, 0)
  const done = ['delivered', 'released'].includes(job.status)
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-xl font-bold">{money(job.fee)}</p><p className="text-sm text-muted">{ride ? job.lines[0].name : `${items} ${items === 1 ? 'item' : 'items'} · order value ${money(job.total)}`}</p></div>
        <Status value={job.status} />
      </div>
      {ride && job.driverId && job.status === 'paid' && <p className="text-sm font-semibold text-[#b34f00]">The passenger chose you. Please answer soon.</p>}
      <Route job={job} />
      {(ride ? RIDE_NEXT : NEXT)[job.status] && <p className="rounded-2xl bg-brand/10 p-3 text-sm"><span className="font-semibold text-brand">{(ride ? RIDE_NEXT : NEXT)[job.status][0]}. </span>{(ride ? RIDE_NEXT : NEXT)[job.status][1]}</p>}
      {ride ? (
        <>
          {job.status === 'paid' && (
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => act('takeRide', {}, 'Ride accepted. Go to the pickup point.', 'active')}>Accept this ride</Button>
              {job.driverId && <Button variant="secondary" onClick={() => window.confirm('Decline this ride? The passenger gets their money back and can choose another driver.') && act('declineRide', {}, 'Ride declined. The passenger was refunded.')}>Decline</Button>}
            </div>
          )}
          {job.status === 'assigned' && (
            <div className="flex items-end gap-2">
              <div className="flex-1"><Field label="Passenger's trip PIN" inputMode="numeric" maxLength="4" value={code} onChange={(e) => setCode(e.target.value)} /></div>
              <Button onClick={() => act('pickup', { code }, 'Trip started')}>Start trip</Button>
            </div>
          )}
          {job.status === 'in_transit' && <Button onClick={() => act('deliver', {}, 'Trip complete. Well done.', 'done')}>Complete trip</Button>}
        </>
      ) : (
        <>
          {job.status === 'accepted' && <Button onClick={() => act('claim', {}, 'Job taken. Go to the shop.', 'active')}>Take this job</Button>}
          {job.status === 'assigned' && <Button onClick={() => act('pickup')}>I have picked up the items</Button>}
          {job.status === 'in_transit' && (
            <div className="flex items-end gap-2">
              <div className="flex-1"><Field label="Customer's code" inputMode="numeric" maxLength="4" value={code} onChange={(e) => setCode(e.target.value)} /></div>
              <Button onClick={() => act('deliver', { code }, 'Delivered. Well done.', 'done')}>Confirm delivery</Button>
            </div>
          )}
        </>
      )}
      {done && <p className="text-sm font-semibold text-ok">You earned {money(job.fee)} for this {ride ? 'trip' : 'delivery'}.</p>}
    </Card>
  )
}

const TABS = [['available', 'Available'], ['active', 'My jobs'], ['done', 'Completed']]

// A driver sets their own prices. Passengers see the resulting fare on the driver's card and pick whoever suits them.
function Prices({ rate, type, reload }) {
  const { run } = useApp()
  const [f, setF] = useState({ base: rate.base, perKm: rate.perKm, min: rate.min })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const sample = (km) => fareFor(type, km, { base: Number(f.base) || 0, perKm: Number(f.perKm) || 0, min: Number(f.min) || 0 })
  const save = async (e) => { e.preventDefault(); if (await run(setRates(f), 'Prices saved')) reload() }
  return (
    <form onSubmit={save} aria-label="Your prices" className="flex flex-col gap-3 rounded-3xl bg-white p-4 ring-1 ring-line">
      <div><h2 className="text-lg font-bold">Your prices</h2><p className="text-sm text-muted">You set what you charge. Passengers see your price next to your name and choose the driver they like.</p></div>
      <div className="grid grid-cols-3 gap-2">
        <Field label="Starting fare (KSh)" type="number" min="0" inputMode="numeric" value={f.base} onChange={set('base')} />
        <Field label="Per km (KSh)" type="number" min="5" inputMode="numeric" value={f.perKm} onChange={set('perKm')} />
        <Field label="Minimum (KSh)" type="number" min="20" inputMode="numeric" value={f.min} onChange={set('min')} />
      </div>
      <p className="rounded-2xl bg-field p-3 text-sm">A 2 km trip costs <strong>{money(sample(2))}</strong>, 5 km costs <strong>{money(sample(5))}</strong>, 10 km costs <strong>{money(sample(10))}</strong>.</p>
      <Button type="submit" variant="secondary">Save prices</Button>
    </form>
  )
}

export default function Transport() {
  const { user } = useApp()
  const { data: deliveries, loading, reload } = useData(getJobs)
  const { data: rideData, reload: reloadRides } = useData(getRides)
  const data = deliveries && rideData ? [...rideData.rides, ...deliveries] : null
  const refresh = () => { reload(); reloadRides() }
  const [tab, setTab] = useState('available')
  if (!user.roles.includes('transporter')) return <Page image="scooterphone" tint="apricot" eyebrow="Transport" title="Rides and deliveries" narrow><Empty text="Only verified transporters can take jobs." to="/join?role=transporter" action="Apply" /></Page>
  const groups = {
    available: data?.filter((j) => ['accepted', 'paid'].includes(j.status) && (j.type === 'ride' || j.status === 'accepted')) || [],
    active: data?.filter((j) => ['assigned', 'in_transit'].includes(j.status)) || [],
    done: data?.filter((j) => ['delivered', 'released'].includes(j.status)) || [],
  }
  const earned = groups.done.reduce((s, j) => s + j.fee, 0)
  return (
    <Page image="scooterphone" tint="apricot" eyebrow="Drivers and riders" title="Rides and deliveries" subtitle="Take a ride or delivery near you, get paid when it is confirmed." narrow>
      {rideData && (
        <div className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-white p-3 ring-1 ring-line">
          <div>
            <p className={`font-semibold ${rideData.online ? 'text-ok' : 'text-muted'}`}>{rideData.online ? 'You are online' : 'You are offline'}</p>
            <p className="text-xs text-muted">Ride requests for your {rideData.vehicle.toLowerCase()} {rideData.online ? 'appear below' : 'are hidden'}.</p>
          </div>
          <button type="button" role="switch" aria-checked={rideData.online} aria-label="Online" onClick={async () => { await setOnline(!rideData.online); reloadRides() }} className={`relative h-8 w-14 shrink-0 rounded-full transition ${rideData.online ? 'bg-brand' : 'bg-line'}`}>
            <span className={`absolute top-1 left-1 size-6 rounded-full bg-white shadow transition-transform ${rideData.online ? 'translate-x-6' : ''}`} />
          </button>
        </div>
      )}
      {rideData && <Prices key={`${rideData.rate.base}-${rideData.rate.perKm}-${rideData.rate.min}`} rate={rideData.rate} type={rideData.type} reload={reloadRides} />}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-brand p-4 text-white"><p className="text-xs font-semibold opacity-80">Earned so far</p><p className="font-display text-3xl font-bold">{money(earned)}</p></div>
        <div className="rounded-3xl bg-white p-4"><p className="text-xs font-semibold text-muted">Completed</p><p className="font-display text-3xl font-bold">{groups.done.length}</p></div>
      </div>
      <div className="no-bar flex gap-2 overflow-x-auto" role="group" aria-label="Deliveries">
        {TABS.map(([key, label]) => <button key={key} aria-pressed={tab === key} onClick={() => setTab(key)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${tab === key ? 'bg-ink text-white' : 'bg-white'}`}>{label}{groups[key].length > 0 && ` (${groups[key].length})`}</button>)}
      </div>
      {loading && <Loading />}
      {data && !groups[tab].length && <Empty text={tab === 'available' ? 'No jobs near you right now. New ones appear here.' : tab === 'active' ? 'You have no delivery in progress.' : 'Completed deliveries will show here.'} />}
      {groups[tab].map((j) => <Job key={j.id} job={j} reload={refresh} goTo={setTab} />)}
    </Page>
  )
}
