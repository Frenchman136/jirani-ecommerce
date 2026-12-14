import VerifiedBadge, { LevelDots, levelOf } from '../components/VerifiedBadge'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { getBusiness, getListings, getReviews } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { ReviewList, Stars } from '../components/Reviews'
import { art } from '../art'
import MapView from '../components/MapView'
import { Button, Card, ErrorNote, Grid, Loading } from '../components/ui'
import { BADGES, badgesOf } from '../config'
import { DAYS, clock, openStatus } from '../hours'

const Stat = ({ value, label }) => (
  <div className="flex-1 basis-28 rounded-2xl bg-field p-3 text-center">
    <p className="text-lg font-bold">{value}</p>
    <p className="text-xs text-muted">{label}</p>
  </div>
)

export default function Business() {
  const { id } = useParams()
  const { location, setToast } = useApp()
  const { data: b, loading, error } = useData(() => getBusiness(id), [id])
  const listings = useData(() => getListings({ sellerId: id, near: location, pageSize: 50 }), [id, location])
  const reviews = useData(() => getReviews(id), [id])
  const [kind, setKind] = useState('')
  if (loading) return <Loading variant="grid" />
  if (error) return <div className="p-4"><ErrorNote text={error} /></div>

  const shop = b.premises === 'shop'
  const status = openStatus(b.hours)
  const badges = badgesOf(b)
  const area = { shop: 'Shop with a fixed location', home: 'Home business. Approximate area only.', mobile: `Travels to customers, within about ${b.radiusKm} km` }[b.premises]
  const all = listings.data?.items || []
  const kinds = ['product', 'service'].filter((t) => all.some((l) => l.type === t))
  const shown = all.filter((l) => !kind || l.type === kind)
  const since = b.since && new Date(`${b.since}-01`).toLocaleDateString('en-KE', { month: 'short', year: 'numeric' })

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: b.name, url })
      else { await navigator.clipboard.writeText(url); setToast('Link copied') }
    } catch { setToast('Copy the link from your address bar') }
  }

  return (
    <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 md:px-4">
      <Card className="overflow-hidden !p-0">
        <div className="flex h-28 items-center justify-end bg-gradient-to-r from-[#e8f4f3] to-[#bfe0de] px-8 md:h-40"><img src={art(shop ? 'shop' : 'toolbox')} alt="" className="h-20 object-contain drop-shadow-xl md:h-28" /></div>
        <div className="flex flex-col gap-3 p-5 pt-0">
          <div className="-mt-10 flex items-end justify-between gap-3">
            {b.logo
              ? <img src={b.logo} alt={`${b.name} logo`} className="size-20 rounded-3xl border-4 border-white object-cover" />
              : <span aria-hidden="true" className="flex size-20 items-center justify-center rounded-3xl border-4 border-white bg-brand text-3xl font-bold text-white">{b.name.charAt(0)}</span>}
            <Button variant="secondary" onClick={share}>Share</Button>
          </div>
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">{b.name}<VerifiedBadge seller={b} size={26} /></h1>
            <p className="text-sm text-muted">{b.rating ? <><Stars value={b.rating.average} /> {b.rating.average} from {b.rating.count} review{b.rating.count > 1 && 's'}</> : 'No reviews yet'}{b.area && ` · ${b.area}`}</p>
          </div>
          <div aria-label="Verification" role="group" className="flex items-center gap-2 text-sm font-semibold"><LevelDots seller={b} /><span>Verification level {levelOf(b)} of 4</span><span className="font-normal text-muted">· {badges.filter((x) => x.earned).map((x) => x.label).join(', ')}</span></div>
          {b.bio && <p>{b.bio}</p>}
          <div className="flex flex-wrap gap-2">
            <Stat value={b.completed} label="orders completed" />
            <Stat value={all.length} label="listings" />
            {since && <Stat value={since} label="on the platform since" />}
            <Stat value={status ? (status.open ? 'Open' : 'Closed') : 'By appointment'} label={status ? status.label.replace(/^(Open now|Closed|Closing soon), ?/, '') || 'now' : 'send a request'} />
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-gradient-to-br from-[#e8f4f3] to-[#bfe0de]">
          <h2 className="text-xl font-bold">What was checked</h2>
          <ul className="mt-3 flex flex-col gap-3">
            {badges.map((x) => (
              <li key={x.key} className="flex gap-3">
                <span aria-hidden="true" className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${x.earned ? 'bg-ok-bg text-ok' : 'bg-field text-muted'}`}>{x.earned ? '✓' : '–'}</span>
                <span><span className={`block font-semibold ${x.earned ? '' : 'text-muted'}`}>{x.label}{!x.earned && ' (not yet)'}</span><span className="block text-sm text-muted">{x.text}</span></span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="flex flex-col gap-2 bg-gradient-to-br from-[#efeee6] to-[#d8d6c4]">
          <h2 className="text-xl font-bold">Opening hours</h2>
          {status ? (
            <>
              <p className={`font-semibold ${status.open ? 'text-ok' : 'text-held'}`}>{status.label}</p>
              <ul className="text-sm">
                {[1, 2, 3, 4, 5, 6, 0].map((d) => <li key={d} className="flex justify-between border-b border-line py-1"><span>{DAYS[d]}</span><span className="text-muted">{b.hours[d] ? `${clock(b.hours[d][0])} to ${clock(b.hours[d][1])}` : 'Closed'}</span></li>)}
              </ul>
            </>
          ) : <p className="text-sm text-muted">By appointment. Request a booking and the provider replies with a time.</p>}
        </Card>
        <Card className="flex flex-col gap-2 md:col-span-2">
          <h2 className="text-xl font-bold">Location</h2>
          <p className="text-sm text-muted">{area}</p>
          {b.area && <p className="text-sm font-semibold">{b.area}</p>}
          {b.landmark && <p className="text-sm">{b.landmark}</p>}
          {b.position
            ? <MapView position={b.position} radiusKm={shop ? undefined : b.premises === 'home' ? 1 : b.radiusKm} />
            : <p className="text-sm text-muted">No location added.</p>}
          {shop && b.position && <a className="font-semibold text-brand" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/directions?to=${b.position.join(',')}`}>Get directions ›</a>}
        </Card>
      </div>

      <section aria-label="From this business" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold tracking-tight">From this business</h2>
          {kinds.length > 1 && (
            <div className="flex gap-2">
              {[['', 'All'], ['product', 'Products'], ['service', 'Services']].map(([v, label]) => (
                <button key={label} type="button" aria-pressed={kind === v} onClick={() => setKind(v)} className={`min-h-11 rounded-full px-4 text-sm font-semibold ${kind === v ? 'bg-ink text-white' : 'bg-white'}`}>{label}</button>
              ))}
            </div>
          )}
        </div>
        <Grid wide items={shown} />
      </section>
      <section aria-label="Reviews">
        <h2 className="mb-3 text-2xl font-bold tracking-tight">Reviews</h2>
        <ReviewList reviews={reviews.data} />
      </section>
    </div>
  )
}
