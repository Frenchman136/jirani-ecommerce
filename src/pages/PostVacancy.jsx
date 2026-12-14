import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { postVacancy, VACANCY_KINDS } from '../api'
import { useApp } from '../context/AppContext'
import { FEE_WARNING } from '../components/JobCard'
import { Button, Card, Field, Page } from '../components/ui'
import { AREAS, ESTATES } from '../config'

export default function PostVacancy() {
  const { user, location, run } = useApp()
  const navigate = useNavigate()
  const [f, setF] = useState({ title: '', employer: '', kind: 'Full-time', area: ESTATES.includes(location) ? location : '', pay: '', description: '', noFees: false })
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    let id
    if (await run(postVacancy(f).then((v) => { id = v.id }), 'Vacancy posted')) navigate(`/jobs/${id}`)
    else setBusy(false)
  }
  return (
    <Page image="jobman" tint="clay" eyebrow="Jobs" title="Post a vacancy" subtitle="Find workers near you. It is free." narrow>
      <p role="note" className="rounded-2xl bg-held-bg p-3 text-sm text-held">{FEE_WARNING}</p>
      <Card>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <Field label="Job title" required maxLength="60" placeholder="Shop assistant" value={f.title} onChange={set('title')} />
          <Field label="Employer or business name" required maxLength="60" value={f.employer} placeholder={user?.name} onChange={set('employer')} />
          <Field label="Type of job" as="select" value={f.kind} onChange={set('kind')}>{VACANCY_KINDS.map((k) => <option key={k}>{k}</option>)}</Field>
          <Field label="Where is the work?" as="select" required value={f.area} onChange={set('area')}>
            <option value="">Choose an estate</option>
            {Object.entries(AREAS).map(([city, estates]) => <optgroup key={city} label={city}>{Object.keys(estates).map((e) => <option key={e}>{e}</option>)}</optgroup>)}
          </Field>
          <Field label="Pay (optional)" maxLength="60" placeholder="KSh 800 per day" value={f.pay} onChange={set('pay')} />
          <Field label="About the job" as="textarea" rows="4" required maxLength="600" value={f.description} onChange={set('description')} />
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" required className="mt-1" checked={f.noFees} onChange={set('noFees')} /> I will not charge applicants any fee, and I will treat them respectfully.</label>
          <Button type="submit" disabled={busy}>Post vacancy</Button>
        </form>
      </Card>
    </Page>
  )
}
