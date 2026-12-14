import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ListingCard } from './ui'

// A sideways row of listings: swipe on phones, arrows on desktop.
export default function Row({ title, items, to }) {
  const track = useRef(null)
  if (!items?.length) return null
  const move = (dir) => track.current.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: 'smooth' })
  const arrow = 'hidden size-11 rounded-full bg-field text-xl md:block'
  return (
    <section aria-label={title} className="rounded-3xl bg-white p-4">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        {to && <Link to={to} className="text-sm font-semibold text-brand">See all</Link>}
        <button type="button" aria-label={`Scroll ${title} back`} onClick={() => move(-1)} className={`ml-auto ${arrow}`}>‹</button>
        <button type="button" aria-label={`Scroll ${title} forward`} onClick={() => move(1)} className={arrow}>›</button>
      </div>
      <div ref={track} className="no-bar flex snap-x gap-3 overflow-x-auto pb-2">
        {items.map((item) => (
          <div key={item.id} className="flex w-52 shrink-0 snap-start rounded-3xl border border-line md:w-72 [&>article]:w-full">
            <ListingCard item={item} />
          </div>
        ))}
      </div>
    </section>
  )
}
