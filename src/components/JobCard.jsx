import { Link } from 'react-router-dom'
import VerifiedBadge from './VerifiedBadge'

export const ago = (iso) => {
  const d = Math.floor((Date.now() - new Date(iso)) / 864e5)
  return d < 1 ? 'Today' : d === 1 ? 'Yesterday' : `${d} days ago`
}

export const FEE_WARNING = 'Never pay to get a job. Employers on this site may not ask applicants for any fee. Report anyone who does.'

const colours = ['bg-[#1554c8]', 'bg-[#ff7900]', 'bg-[#b8872b]', 'bg-[#3f7d6b]', 'bg-[#8a4b5c]']
export const Logo = ({ name, big }) => <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-2xl font-bold text-white ${big ? 'size-16 text-3xl' : 'size-12 text-xl'} ${colours[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % colours.length]}`}>{name[0]}</span>

export const Pill = ({ children, tone = 'bg-field' }) => <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{children}</span>

export default function JobCard({ job, selected, onSelect }) {
  const fresh = Date.now() - new Date(job.postedAt) < 864e5 * 1.5
  const inner = (
    <>
      <Logo name={job.employer} />
      <div className="min-w-0 flex-1 text-left">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-display text-lg leading-snug font-bold">{job.title}</h2>
          {fresh && <Pill tone="bg-ok-bg text-ok">New</Pill>}
        </div>
        <p className="truncate text-sm text-muted">{job.employer}{job.sellerId && <VerifiedBadge seller={job} size={14} className="ml-1" />}</p>
        <p className="mt-1 text-sm text-muted">{job.kind} · {job.area}{job.distanceKm != null && ` · ${job.distanceKm} km`}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="font-bold text-brand">{job.pay || 'Pay to be discussed'}</p>
          <p className="text-xs text-muted">{job.applied ? <span className="font-semibold text-ok">You applied</span> : ago(job.postedAt)}</p>
        </div>
      </div>
    </>
  )
  const cls = `group flex w-full gap-3 rounded-2xl p-4 ring-1 transition ${selected ? 'bg-white ring-2 ring-brand' : 'bg-white ring-line hover:shadow-md'}`
  return onSelect
    ? <button type="button" aria-current={selected} onClick={() => onSelect(job.id)} className={cls}>{inner}</button>
    : <Link to={`/jobs/${job.id}`} className={cls}>{inner}</Link>
}
