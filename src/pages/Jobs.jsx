import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getVacancies, VACANCY_KINDS } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import JobCard, { FEE_WARNING } from '../components/JobCard'
import { Empty, Loading } from '../components/ui'

// Jobs: a title, one search box, a few filters, and cards. Tap a card to read the job.
export default function Jobs() {
  const { location } = useApp()
  const [q, setQ] = useState('')
  const [kind, setKind] = useState('')
  const { data, loading, stale } = useData(() => getVacancies({ q, kind, near: location }), [q, kind, location])
  return (
    <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 md:px-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-4xl">Jobs</h1>
          <p className="text-sm text-muted md:text-base">Work from shops and businesses near {location}.</p>
        </div>
        <Link to="/post-vacancy" className="flex min-h-11 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-[#173a2b]">Post a vacancy</Link>
      </div>
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <input type="search" aria-label="Search jobs" placeholder="Search jobs, for example rider or cashier" value={q} onChange={(e) => setQ(e.target.value)} className="min-h-11 w-full rounded-full bg-white px-5 ring-1 ring-line md:max-w-sm" />
        <div className="no-bar flex min-w-0 gap-2 overflow-x-auto" role="group" aria-label="Type of job">
          {['', ...VACANCY_KINDS].map((k) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition ${kind === k ? 'bg-ink text-white' : 'bg-white'}`}>{k || 'All'}</button>)}
        </div>
      </div>
      <p role="note" className="text-sm text-muted"><span className="font-bold text-held">Stay safe. </span>{FEE_WARNING}</p>
      {loading && !data && <Loading />}
      {data && !data.length && <Empty text="No jobs match your search." />}
      <div className={`grid gap-3 sm:grid-cols-2 lg:grid-cols-3 ${stale ? 'opacity-60' : ''}`}>
        {data?.map((j) => <JobCard key={j.id} job={j} />)}
      </div>
    </div>
  )
}
