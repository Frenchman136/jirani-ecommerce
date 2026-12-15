import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getListings } from '../api'
import { art } from '../art'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { GROUPS } from '../config'

export default function Categories() {
  const [activeId, setActiveId] = useState(GROUPS[0].id)
  const { location } = useApp()
  const active = GROUPS.find((g) => g.id === activeId) || GROUPS[0]
  const listings = useData(() => getListings({ group: active.id, near: location, pageSize: 200 }), [active.id, location])

  return (
    <div className="fade-in mx-auto max-w-7xl px-3 py-4 md:px-4 md:py-8">
      <h1 className="mb-4 text-2xl font-bold tracking-tight md:text-3xl">Categories</h1>
      <div className="grid min-h-[28rem] grid-cols-[8rem_minmax(0,1fr)] overflow-hidden rounded-3xl bg-white ring-1 ring-line md:grid-cols-[12rem_minmax(0,1fr)]">
        <nav aria-label="Departments" className="border-r border-line py-2">
          {GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={active.id === g.id}
              onClick={() => setActiveId(g.id)}
              className={`min-h-14 w-full border-l-4 px-3 text-left text-sm font-semibold transition ${active.id === g.id ? 'border-brand bg-field text-ink' : 'border-transparent text-muted hover:bg-field'}`}
            >
              {g.name}
            </button>
          ))}
        </nav>

        <section aria-label={active.name} className="min-w-0 p-3 md:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold md:text-2xl">{active.name}</h2>
            <Link to={`/c/${active.id}`} className="text-sm font-semibold text-ink">See all</Link>
          </div>
          <div className="grid grid-cols-3 gap-2 md:gap-4">
            {active.categories.map((name) => {
              const item = listings.data?.items.find((listing) => listing.category === name)
              const picture = item?.art || active.art
              const photo = picture.startsWith('ph-')
              return (
                <Link key={name} to={`/browse?category=${encodeURIComponent(name)}`} className="group flex min-w-0 flex-col items-center gap-2 text-center">
                  <span className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-field">
                    <img src={art(picture)} alt="" loading="lazy" className={photo ? 'size-full object-cover' : 'size-4/5 object-contain'} />
                  </span>
                  <span className="text-xs leading-tight font-semibold md:text-sm">{name}</span>
                </Link>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
