import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getMall, postEvent, removeEvent, toggleGoing } from '../api'
import JobCard from '../components/JobCard'
import MapView from '../components/MapView'
import Row from '../components/Row'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import VerifiedBadge from '../components/VerifiedBadge'
import PageHero, { Panel } from '../components/PageHero'
import { Button, Empty, Field, Grid, Loading, Page } from '../components/ui'
import { ESTATES, PLACES } from '../config'
import { km } from '../geo'

const COLOURS = ['bg-brand', 'bg-accent', 'bg-[#c9962b]', 'bg-[#3f7f86]', 'bg-[#7a4a6b]']

function Shop({ shop, index = 0 }) {
  return (
    <Link to={`/business/${shop.id}`} className="group flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-md">
      <span aria-hidden="true" className={`flex size-14 shrink-0 items-center justify-center rounded-2xl font-display text-2xl font-bold text-white ${COLOURS[index % COLOURS.length]}`}>{shop.name[0]}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 font-semibold"><span className="truncate">{shop.name}</span><VerifiedBadge seller={shop} size={15} /></span>
        <span className="block truncate text-sm text-muted">{shop.area}{shop.km != null && ` · ${shop.km} km`} · {shop.items} {shop.items === 1 ? 'listing' : 'listings'}</span>
        <span className="mt-1 flex items-center gap-2 text-xs">
          <span className={`rounded-full px-2.5 py-0.5 font-semibold ${shop.open?.open ? 'bg-ok-bg text-ok' : 'bg-field text-muted'}`}>{shop.open ? (shop.open.open ? 'Open' : 'Closed') : 'By appointment'}</span>
          {shop.rating && <span className="font-semibold">★ {shop.rating.average}</span>}
        </span>
      </span>
    </Link>
  )
}

const when = (d) => new Date(`${d}T00:00`)

function EventCard({ e, onChange }) {
  const { user, run } = useApp()
  const day = when(e.date)
  return (
    <article className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-line">
      <div aria-hidden="true" className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-brand text-white">
        <span className="text-xs font-semibold uppercase tracking-wide">{day.toLocaleDateString('en-KE', { month: 'short' })}</span>
        <span className="font-display text-2xl font-bold leading-none">{day.getDate()}</span>
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-bold">{e.title}</h3>
        <p className="text-sm text-muted">{day.toLocaleDateString('en-KE', { weekday: 'long' })} at {e.time} · {e.place}, {e.area}</p>
        <p className="mt-1 text-sm">{e.description}</p>
        <p className="mt-1 text-xs text-muted">Hosted by {e.host} · {e.goingCount} going</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" aria-pressed={e.imGoing} disabled={!user} title={user ? '' : 'Sign in to join'} onClick={async () => { if (await run(toggleGoing(e.id))) onChange() }}
            className={`min-h-9 rounded-full px-4 text-sm font-semibold ring-1 transition ${e.imGoing ? 'bg-brand text-white ring-brand' : 'bg-white ring-line hover:bg-field'}`}>
            {e.imGoing ? 'You are going' : "I'm going"}
          </button>
          {e.mine && <button type="button" onClick={async () => { if (window.confirm('Remove this event?') && await run(removeEvent(e.id), 'Event removed')) onChange() }} className="min-h-9 rounded-full px-4 text-sm font-semibold text-bad ring-1 ring-line">Remove</button>}
        </div>
      </div>
    </article>
  )
}

function EventForm({ mall, onDone }) {
  const { run } = useApp()
  const today = new Date().toISOString().slice(0, 10)
  const nearby = ESTATES.filter((x) => PLACES[x] && km(mall.centre, PLACES[x]) <= mall.radiusKm)
  const [f, setF] = useState({ title: '', date: today, time: '10:00', area: mall.estate, place: '', description: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  return (
    <form aria-label="Post an event" onSubmit={async (e) => { e.preventDefault(); if (await run(postEvent(f), 'Event posted')) onDone() }} className="slide-up flex flex-col gap-3 rounded-3xl bg-white p-5 ring-1 ring-line">
      <h3 className="text-lg font-bold">Post an event</h3>
      <Field label="What is happening" required maxLength={80} value={f.title} onChange={set('title')} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Date" type="date" required min={today} value={f.date} onChange={set('date')} />
        <Field label="Start time" type="time" required value={f.time} onChange={set('time')} />
      </div>
      <Field label="Estate" as="select" value={f.area} onChange={set('area')}>{nearby.map((x) => <option key={x}>{x}</option>)}</Field>
      <Field label="Place" required placeholder="Hall, stage, gate or landmark" value={f.place} onChange={set('place')} />
      <Field label="Details" as="textarea" rows={3} required maxLength={400} value={f.description} onChange={set('description')} />
      <p className="text-xs text-muted">Keep it local and friendly. Events that break the rules can be removed.</p>
      <Button type="submit" variant="accent">Post event</Button>
    </form>
  )
}

export default function Mall() {
  const { id } = useParams()
  const { location, user } = useApp()
  const [tab, setTab] = useState('overview')
  const [posting, setPosting] = useState(false)
  const { data: m, loading, error, reload } = useData(() => getMall(id, location), [id, location])
  if (loading) return <Loading />
  if (error || !m) return <Page title="Market not found"><Empty text="That market does not exist." to="/markets" action="See all markets" /></Page>
  const products = m.listings.filter((l) => l.type === 'product')
  const services = m.listings.filter((l) => l.type === 'service')
  const tabs = [['overview', 'Overview'], ['shops', `Businesses (${m.stores})`], ['products', `Products (${m.products})`], ['services', `Services (${m.services})`], ['jobs', `Jobs (${m.jobs})`], ['events', `Events (${m.eventList.length})`]]
  return (
    <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 md:px-4">
      <Link to="/markets" className="text-sm font-semibold text-brand">‹ All markets</Link>
      <PageHero eyebrow="Market" title={m.name} text={`Everything within ${m.radiusKm} km of ${m.estate}${m.km != null ? (m.km === 0 ? ' · you are here' : ` · ${m.km} km from you`) : ''}`} image="mall" tint="sage">
        <div className="flex flex-wrap gap-2 text-sm font-semibold">
          {[`${m.stores} businesses`, `${m.openNow} open now`, `${m.products + m.services} listings`, m.rating ? `★ ${m.rating.average} (${m.rating.count})` : 'No reviews yet'].map((t) => <span key={t} className="rounded-full bg-white/80 px-3 py-1.5">{t}</span>)}
        </div>
      </PageHero>
      <div role="tablist" aria-label="Inside this market" className="flex gap-2 no-bar overflow-x-auto pb-1">
        {tabs.map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold ring-1 transition ${tab === key ? 'bg-brand text-white ring-brand' : 'bg-white ring-line hover:bg-field'}`}>{label}</button>)}
      </div>
      {tab === 'overview' && (
        <>
          <Panel title="Businesses here" tint="sand" action={<button onClick={() => setTab('shops')} className="text-sm font-semibold text-brand">See all</button>}>
            <div aria-label="Businesses" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{m.shops.slice(0, 6).map((s, i) => <Shop key={s.id} shop={s} index={i} />)}</div>
          </Panel>
          <Row title="Products in this market" items={products.slice(0, 12)} />
          <Row title="Services in this market" items={services.slice(0, 12)} />
          <MapView height="h-72" position={m.centre} radiusKm={m.radiusKm} />
        </>
      )}
      {tab === 'shops' && <section aria-label="Businesses" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{m.shops.map((s, i) => <Shop key={s.id} shop={s} index={i} />)}</section>}
      {tab === 'products' && (products.length ? <Grid items={products} /> : <Empty text="No products in this market yet." />)}
      {tab === 'services' && (services.length ? <Grid items={services} /> : <Empty text="No services in this market yet." />)}
      {tab === 'events' && (
        <div className="flex flex-col gap-3">
          {user ? <div><Button variant={posting ? 'secondary' : 'primary'} aria-expanded={posting} onClick={() => setPosting(!posting)}>{posting ? 'Close' : 'Post an event'}</Button></div> : <p className="text-sm text-muted"><Link to="/sign-in" state={{ from: `/markets/${m.id}` }} className="font-semibold text-brand underline">Sign in</Link> to post an event or say you are going.</p>}
          {posting && <EventForm mall={m} onDone={() => { setPosting(false); reload() }} />}
          {m.eventList.length ? m.eventList.map((e) => <EventCard key={e.id} e={e} onChange={reload} />) : <Empty text="No events coming up in this market." />}
        </div>
      )}
      {tab === 'jobs' && (m.jobList.length ? <div className="flex flex-col gap-3">{m.jobList.map((j) => <JobCard key={j.id} job={j} />)}</div> : <Empty text="No jobs in this market right now." to="/jobs" action="See all jobs" />)}
    </div>
  )
}
