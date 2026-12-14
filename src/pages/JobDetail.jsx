import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { applyToVacancy, getVacancy } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { ago, FEE_WARNING, Logo, Pill } from '../components/JobCard'
import { Button, ErrorNote, Field, Loading } from '../components/ui'
import VerifiedBadge from '../components/VerifiedBadge'

// The whole job: used as a page on phones and as the side panel on computers.
export function JobBody({ id, panel }) {
  const { user, run, location } = useApp()
  const { data: j, loading, error, reload } = useData(() => getVacancy(id, location), [id, location])
  const [message, setMessage] = useState('')
  if (loading && !j) return <Loading />
  if (error) return <ErrorNote text={error} />
  if (!j) return null

  const apply = async (e) => {
    e.preventDefault()
    if (await run(applyToVacancy(id, { message }), 'Application sent')) { setMessage(''); reload() }
  }
  const Title = panel ? 'h2' : 'h1' // inside the jobs list the page already has its own h1
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <Logo name={j.employer} big />
        <div className="min-w-0">
          <Title className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">{j.title}</Title>
          <p className="text-muted">{j.employer}{j.sellerId && <VerifiedBadge seller={j} size={16} className="ml-1.5" />}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2"><Pill>{j.kind}</Pill><Pill>{j.area}{j.distanceKm != null && ` · ${j.distanceKm} km`}</Pill><Pill>Posted {ago(j.postedAt).toLowerCase()}</Pill></div>
      <div className="rounded-2xl bg-brand/10 p-4"><p className="text-xs font-semibold text-muted">Pay</p><p className="text-2xl font-bold text-brand">{j.pay || 'To be discussed'}</p></div>
      <div><h2 className="mb-1 font-bold">About the job</h2><p className="whitespace-pre-line">{j.description}</p></div>
      {j.sellerId && <Link to={`/business/${j.sellerId}`} className="font-semibold text-brand">See {j.employer} ›</Link>}
      <p role="note" className="rounded-2xl bg-held-bg p-3 text-sm text-held">{FEE_WARNING}</p>

      {j.status !== 'open' && <ErrorNote text="This job has been filled." />}
      {j.status === 'open' && j.mine && <Button to="/my-vacancies">See who applied</Button>}
      {j.status === 'open' && !j.mine && j.applied && <p className="rounded-2xl bg-ok-bg p-4 font-semibold text-ok">You applied. The employer can see your name and phone number.</p>}
      {j.status === 'open' && !j.mine && !j.applied && (user ? (
        <form onSubmit={apply} className="flex flex-col gap-3 rounded-2xl bg-field p-4">
          <h2 className="text-xl font-bold">Apply for this job</h2>
          <p className="text-sm text-muted">The employer will see your name ({user.name}) and phone number ({user.phone}).</p>
          <Field label="Short message (optional)" as="textarea" rows="3" maxLength="300" placeholder="Tell them about your experience" value={message} onChange={(e) => setMessage(e.target.value)} />
          <Button type="submit">Send application</Button>
        </form>
      ) : <Button to="/sign-in" state={{ from: panel ? '/jobs' : `/jobs/${id}` }}>Sign in to apply</Button>)}
    </div>
  )
}

export default function JobDetail() {
  const { id } = useParams()
  return (
    <div className="fade-in mx-auto flex max-w-2xl flex-col gap-3 px-3 py-4 md:px-4">
      <Link to="/jobs" className="text-sm font-semibold text-brand">‹ All jobs</Link>
      <div className="rounded-3xl bg-white p-5"><JobBody id={id} /></div>
    </div>
  )
}
