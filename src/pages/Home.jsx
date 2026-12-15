import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getBusinesses, getMalls, getListings, getOrders } from '../api'
import { art } from '../art'
import Icon from '../components/Icon'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import Banner from '../components/Banner'
import Row from '../components/Row'
import { Button, Grid, Loading, Picture } from '../components/ui'
import CategoryTile from '../components/CategoryTile'
import VerifiedBadge from '../components/VerifiedBadge'
import { MallCard } from './Malls'
import { ESTATES, GROUPS, PAGE_SIZE } from '../config'

// A box of four listings from one category.
function Box({ title, items, to }) {
  return (
    <section className="flex flex-col rounded-3xl bg-white p-4">
      <h2 className="mb-3 text-lg font-bold tracking-tight">{title}</h2>
      <div className="grid grid-cols-2 gap-3">
        {items.slice(0, 4).map((item) => (
          <Link key={item.id} to={`/listing/${item.id}`} className="group min-w-0">
            <Picture item={item} className="aspect-square rounded-2xl" />
            <p className="mt-1 truncate text-xs">{item.name}</p>
          </Link>
        ))}
      </div>
      <Link to={to} className="mt-3 text-sm font-semibold text-ink">See all</Link>
    </section>
  )
}

const boxes = [['Groceries near you', 'food'], ['For your home', 'home'], ['Home repairs', 'repairs'], ['Fashion picks', 'fashion']]

const steps = [['', 'Find it nearby', 'Browse verified shops, providers and jobs close to you.'], ['', 'Pay safely', 'Your payment is held. The seller can see it but cannot withdraw it yet.'], ['', 'Release when happy', 'A rider brings it, you confirm, and the seller is paid.']]
function HowItWorks() {
  return (
    <section aria-label="How it works" className="hidden rounded-[2rem] bg-ink px-6 py-8 text-white md:block md:px-10">
      <h2 className="mb-6 text-2xl font-bold tracking-tight md:text-3xl">How Jirani works</h2>
      <ol className="grid gap-6 md:grid-cols-3 md:gap-10">
        {steps.map(([, title, text], i) => (
          <li key={title}>
            <p className="font-display text-4xl font-bold text-[#ffbf80]">{i + 1}</p>
            <p className="mt-1 text-lg font-bold">{title}</p>
            <p className="text-sm text-white/80">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Promo({ to, tint, label, title, text, action, icon, image }) {
  return (
    <Link to={to} className={`group relative flex min-h-44 items-center justify-between gap-4 overflow-hidden rounded-3xl p-6 transition hover:shadow-lg ${tint}`}>
      <div className="flex flex-col items-start gap-1">
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p>
        <h2 className="max-w-xs text-xl font-bold tracking-tight md:text-2xl">{title}</h2>
        <p className="max-w-xs text-sm text-muted">{text}</p>
        <span className="mt-3 flex min-h-11 items-center rounded-xl bg-brand px-6 text-sm font-semibold text-white shadow-sm transition group-hover:bg-[#0f43a3]">{action}</span>
      </div>
      {image ? <img src={art(image)} alt="" loading="lazy" className="tilt h-32 w-auto max-w-[45%] shrink-0 object-contain drop-shadow-xl" /> : <span aria-hidden="true" className="hidden size-28 shrink-0 items-center justify-center rounded-full bg-white/60 text-ink sm:flex"><Icon name={icon} size={52} /></span>}
    </Link>
  )
}


function NearbyMalls() {
  const { location } = useApp()
  const { data } = useData(() => getMalls({ near: location, within: 10 }), [location])
  if (!data?.length) return null
  return (
    <section aria-label="Markets near you" className="rounded-3xl bg-white p-4">
      <div className="mb-1 flex flex-wrap items-center gap-x-3">
        <h2 className="text-xl font-bold tracking-tight">Markets near you</h2>
        <Link to="/markets" className="text-sm font-semibold text-ink">Change distance or see map</Link>
      </div>
      <p className="mb-3 hidden text-sm text-muted md:block">A market gathers every shop, provider and job within a few kilometres of a place.</p>
      <div className="no-bar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {data.slice(0, 3).map((m, i) => (
          <div key={m.id} className="w-64 shrink-0 snap-start sm:w-auto"><MallCard mall={m} index={i} /></div>
        ))}
      </div>
    </section>
  )
}

function Businesses() {
  const { data } = useData(getBusinesses)
  if (!data?.length) return null
  return (
    <section aria-label="Local businesses" className="rounded-3xl bg-white p-4">
      <h2 className="mb-3 text-xl font-bold tracking-tight">Local businesses</h2>
      <div className="no-bar flex snap-x gap-3 overflow-x-auto pb-2">
        {data.map((b) => (
          <Link key={b.id} to={`/business/${b.id}`} className="flex w-28 shrink-0 snap-start flex-col items-center rounded-2xl bg-field p-3 text-center transition hover:-translate-y-0.5 hover:shadow-md md:w-56 md:flex-row md:items-center md:gap-3 md:text-left">
            <span className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-ink text-lg font-bold text-white">
              {b.name[0]}
              <span className="absolute -right-1 -bottom-1 md:hidden"><VerifiedBadge seller={b} size={15} /></span>
            </span>
            <span className="min-w-0"><span className="flex items-start justify-center gap-1 font-semibold md:justify-start"><span className="line-clamp-2 md:truncate">{b.name}</span><span className="hidden md:inline-flex"><VerifiedBadge seller={b} size={15} /></span></span><span className="block text-xs text-muted md:truncate">{b.area}</span></span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  const { location, recent, user } = useApp()
  const [pages, setPages] = useState(1)
  const all = useData(() => getListings({ near: location, pageSize: 200 }), [location])
  const orders = useData(() => (user ? getOrders() : Promise.resolve([])), [user?.id])

  if (!all.data) return <Loading variant="home" />
  const items = all.data.items // nearest first
  const of = (test) => items.filter(test).slice(0, 12)
  const bought = new Set((orders.data || []).filter((o) => o.status === 'released').flatMap((o) => o.lines.map((l) => l.id)))
  const recentItems = recent.map((id) => items.find((i) => i.id === id)).filter(Boolean)
  const topRated = items.filter((i) => i.rating?.average >= 4).sort((a, b) => b.rating.average - a.rating.average).slice(0, 12)

  // A real backend should return these sections ready made, instead of the whole list.
  return (
    <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 md:px-4">
      <Banner />
      <section aria-label="Shop by category" className="rounded-3xl bg-white p-4 md:p-5">
        <h2 className="mb-3 font-display text-2xl font-bold">Shop by category</h2>
        <div className="grid grid-cols-4 gap-x-3 gap-y-4 sm:grid-cols-7">
          {GROUPS.map((g, i) => <CategoryTile round key={g.id} index={i} to={`/c/${g.id}`} name={g.short} art={g.art} />)}
        </div>
      </section>
      <NearbyMalls />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {boxes.map(([title, id]) => (
          <Box key={title} title={title} items={items.filter((i) => GROUPS.find((g) => g.id === id).categories.includes(i.category))} to={`/c/${id}`} />
        ))}
      </div>
      <div className="hidden gap-4 md:grid md:grid-cols-3">
        <Promo to="/ride" tint="bg-[#f5f1ea]" label="Transport" title="Need a ride or a haul?" text="Boda, taxi, pickup or truck from a verified driver near you." action="Book a ride" icon="Ride" image="scooterphone" />
        <Promo to="/post-job" tint="bg-[#f3f3f5]" label="Services" title="Need something fixed or cleaned?" text="Send a photo and compare prices from verified providers." action="Get quotes" icon="Repairs" />
        <Promo to="/jobs" tint="bg-[#fff1e3]" label="Jobs" title="Looking for work, or workers?" text="See jobs from businesses and neighbours near you." action="See jobs" icon="Briefcase" image="jobman" />
      </div>
      {ESTATES.includes(location) && <Row title={`In ${location}`} items={of((i) => i.seller.area === location)} />}
      <Row title="Near you" items={of((i) => i.type === 'product')} to="/browse?type=product" />
      <Row title="Services near you" items={of((i) => i.type === 'service')} to="/browse?type=service" />
      <Businesses />
      <Row title="Top rated" items={topRated} />
      <Row title="Buy or book again" items={of((i) => bought.has(i.id))} />
      <Row title="Recently viewed" items={recentItems} />
      <HowItWorks />
      <section aria-label="More to explore">
        <h2 className="mb-3 text-xl font-bold tracking-tight">More to explore</h2>
        <Grid wide items={items.slice(0, pages * PAGE_SIZE)} />
        {pages * PAGE_SIZE < items.length && <div className="mt-6 text-center"><Button variant="secondary" onClick={() => setPages(pages + 1)}>Load more</Button></div>}
      </section>
    </div>
  )
}
