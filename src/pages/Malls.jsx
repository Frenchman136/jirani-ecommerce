import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getMalls } from '../api'
import { art } from '../art'
import MapView from '../components/MapView'
import PageHero, { TINTS } from '../components/PageHero'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { Empty, Loading } from '../components/ui'
import { MALL_DISTANCES, PLACES } from '../config'

const CARD_TINTS = ['sage', 'apricot', 'clay', 'sand', 'mint']

export function MallCard({ mall, index = 0 }) {
  const tint = TINTS[CARD_TINTS[index % CARD_TINTS.length]]
  return (
    <Link to={`/markets/${mall.id}`} className="group flex min-w-0 flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className={`relative flex h-36 items-center justify-between bg-gradient-to-br ${tint} px-5`}>
        <div className="flex gap-1">
          {mall.preview.map((a, i) => <img key={a} src={art(a)} alt="" className={`size-12 object-contain drop-shadow-lg ${i % 2 ? 'translate-y-3' : ''}`} />)}
        </div>
        <img src={art('mall')} alt="" className="h-24 object-contain drop-shadow-xl transition duration-300 group-hover:scale-110" />
        {mall.km != null && <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold">{mall.km === 0 ? 'You are here' : `${mall.km} km away`}</span>}
      </div>
      <div className="flex flex-col gap-2 p-4">
        <h3 className="font-display text-xl leading-tight font-bold">{mall.name}</h3>
        <p className="text-sm text-muted">{mall.stores} {mall.stores === 1 ? 'business' : 'businesses'} · {mall.products + mall.services} listings{mall.jobs > 0 && ` · ${mall.jobs} ${mall.jobs === 1 ? 'job' : 'jobs'}`}</p>
        <div className="flex items-center justify-between text-sm">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${mall.openNow ? 'bg-ok-bg text-ok' : 'bg-field text-muted'}`}>{mall.openNow ? `${mall.openNow} open now` : 'Closed now'}</span>
          {mall.rating && <span className="font-semibold">★ {mall.rating.average} <span className="font-normal text-muted">({mall.rating.count})</span></span>}
        </div>
      </div>
    </Link>
  )
}

export default function Malls() {
  const { location } = useApp()
  const [params, setParams] = useSearchParams()
  const within = Number(params.get('within')) || 5
  const view = params.get('view') === 'map' ? 'map' : 'list'
  const [custom, setCustom] = useState('')
  const navigate = useNavigate()
  const { data, loading } = useData(() => getMalls({ near: location, within }), [location, within])
  const set = (patch) => setParams({ within: String(within), view, ...patch }, { replace: true })
  const chip = (on) => `min-h-9 shrink-0 whitespace-nowrap rounded-full px-3 text-sm md:min-h-10 md:px-4 font-semibold transition ${on ? 'bg-brand text-white shadow-sm' : 'bg-white/80 hover:bg-white'}`
  const applyCustom = (e) => { e.preventDefault(); const n = Number(custom); if (n >= 1 && n <= 100) { set({ within: String(Math.round(n)) }); setCustom('') } }
  return (
    <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 md:px-4">
      <PageHero eyebrow="Markets" title="Everything near you, in one market" text={`Every shop, provider and job within a few kilometres of ${location}, gathered in one place.`} image="mall" tint="sage">
        <div className="no-bar flex items-center gap-2 overflow-x-auto md:flex-wrap" role="group" aria-label="Distance">
          {MALL_DISTANCES.map((d) => <button key={d} type="button" aria-pressed={within === d} className={chip(within === d)} onClick={() => set({ within: String(d) })}>Within {d} km</button>)}
          <form onSubmit={applyCustom} className="hidden items-center gap-1.5 md:flex">
            <input aria-label="Custom distance in km" inputMode="numeric" placeholder="Other km" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, ''))} className="min-h-10 w-24 rounded-full bg-white/80 px-4 text-sm" />
            {custom && <button className={chip(false)}>Go</button>}
          </form>
          {!MALL_DISTANCES.includes(within) && <button type="button" aria-pressed="true" className={chip(true)}>Within {within} km</button>}
        </div>
      </PageHero>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted" role="status">{data ? `${data.length} ${data.length === 1 ? 'market' : 'markets'} within ${within} km` : ''}</p>
        <div className="flex gap-1 rounded-full bg-white p-1 ring-1 ring-line" role="group" aria-label="View">
          {['list', 'map'].map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => set({ view: v })} className={`min-h-8 rounded-full px-4 text-sm font-semibold capitalize ${view === v ? 'bg-brand text-white' : 'text-muted'}`}>{v}</button>)}
        </div>
      </div>
      {loading && <Loading />}
      {data && !data.length && <Empty text={`No markets within ${within} km of ${location} yet. Try a longer distance.`} to="/markets?within=20" action="Search 20 km" />}
      {data?.length > 0 && view === 'list' && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.map((m, i) => <MallCard key={m.id} mall={m} index={i} />)}</div>}
      {data?.length > 0 && view === 'map' && (
        <MapView height="h-[28rem]" position={PLACES[location]} radiusKm={within} markers={data.map((m) => ({ position: m.centre, label: m.name, id: m.id }))} onMarker={(m) => navigate(`/markets/${m.id}`)} />
      )}
    </div>
  )
}
