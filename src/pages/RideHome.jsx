import { Link } from 'react-router-dom'
import { getDrivers } from '../api'
import { useData } from '../components/useData'
import { art } from '../art'
import PageHero from '../components/PageHero'
import { useApp } from '../context/AppContext'
import { ESTATES, RIDE_TYPES, money } from '../config'

function VehicleCard({ t }) {
  const { location } = useApp()
  const from = ESTATES.includes(location) ? location : ESTATES[0]
  const { data } = useData(() => getDrivers({ type: t.id, from }), [t.id, from])
  const low = data?.length ? Math.min(...data.map((d) => d.minFare)) : null
  return (
    <Link to={`/ride/${t.id}`} className="group flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <span className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-gradient-to-br from-[#fbefe0] to-[#f2d3a8] p-4">
        <img src={art(t.art)} alt="" loading="lazy" className="size-full object-contain drop-shadow-xl transition duration-500 group-hover:scale-105" />
      </span>
      <span className="flex flex-col gap-1 p-4">
        <span className="font-display text-2xl font-bold">{t.label}</span>
        <span className="text-sm text-muted">{t.hint}</span>
        <span className="text-sm">{low != null ? <>From <strong>{money(low)}</strong>, set by each driver</> : 'Prices set by each driver'}</span>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ok"><span className="size-2 rounded-full bg-ok" />{data ? `${data.length} online now` : 'Checking…'}</span>
      </span>
    </Link>
  )
}

// Step one: pick the kind of vehicle. Each one opens its own list of available drivers.
export default function RideHome() {
  return (
    <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 md:px-4">
      <PageHero eyebrow="Transport" title="Book a ride or haul" text="Pick a vehicle to see the drivers online near you. You choose the driver, and they are paid only when you confirm the trip." image="scooterphone" tint="apricot" />
      <section aria-label="Vehicles" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {RIDE_TYPES.map((t) => <VehicleCard key={t.id} t={t} />)}
      </section>
    </div>
  )
}
