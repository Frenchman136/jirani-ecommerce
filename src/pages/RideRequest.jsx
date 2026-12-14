import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getDrivers } from '../api'
import { Logo } from '../components/JobCard'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { art } from '../art'
import { ESTATES, RIDE_TYPES, money } from '../config'

const SORTS = [['near', 'Nearest'], ['cheap', 'Cheapest'], ['rated', 'Best rated']]

// Step two: the drivers of one vehicle type. Just a list. Tap a driver to open their booking page.
export default function RideRequest() {
  const { type: typeId } = useParams()
  const { location } = useApp()
  const [sort, setSort] = useState('near')
  const type = RIDE_TYPES.find((t) => t.id === typeId)
  const from = ESTATES.includes(location) ? location : ESTATES[0]
  const drivers = useData(() => getDrivers({ type: typeId, from }), [typeId, from])
  if (!type) return <Navigate to="/ride" replace />
  const list = [...(drivers.data || [])].sort((a, b) => (sort === 'cheap' ? a.minFare - b.minFare || a.rate.perKm - b.rate.perKm : sort === 'rated' ? (b.rating || 0) - (a.rating || 0) : a.kmAway - b.kmAway))
  const cheapest = list.length > 1 ? Math.min(...list.map((d) => d.minFare)) : null
  return (
    <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 md:px-4">
      <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link to="/ride" className="font-semibold text-brand hover:underline">Transport</Link> / {type.label}</nav>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-4xl">Available {type.label.toLowerCase()} drivers</h1>
          <p className="text-sm text-muted md:text-base">{type.hint}. Pick a driver to book. Each driver sets their own price.</p>
        </div>
        <img src={art(type.art)} alt="" className="hidden h-20 w-32 shrink-0 object-contain sm:block" />
      </div>
      <div role="group" aria-label="Sort drivers" className="flex gap-2">
        {SORTS.map(([k, label]) => <button key={k} type="button" aria-pressed={sort === k} onClick={() => setSort(k)} className={`min-h-11 rounded-full px-4 text-sm font-semibold ${sort === k ? 'bg-ink text-white' : 'bg-white'}`}>{label}</button>)}
      </div>
      {drivers.loading && !drivers.data ? <p className="text-muted">Looking for drivers…</p> : !list.length ? (
        <p className="rounded-3xl bg-white p-6 text-muted">No {type.label.toLowerCase()} drivers are online near {from} right now. Try another vehicle.</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {list.map((d) => (
            <li key={d.id}>
              <Link to={`/ride/${type.id}/${d.id}`} className="flex h-full items-center gap-3 rounded-3xl bg-white p-4 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-lg">
                <Logo name={d.name} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-lg font-bold"><span className="truncate">{d.name}</span><span className="size-2 shrink-0 rounded-full bg-ok" title="Online" /></span>
                  <span className="block text-sm text-muted">{d.rating ? `★ ${d.rating} · ` : 'New driver · '}{d.trips} {d.trips === 1 ? 'trip' : 'trips'}</span>
                  <span className="block text-sm text-muted">{d.etaMin} min away</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-xs text-muted">From</span>
                  <span className="block font-display text-2xl font-bold">{money(d.minFare)}</span>
                  {d.minFare === cheapest && <span className="text-xs font-semibold text-ok">Cheapest</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
