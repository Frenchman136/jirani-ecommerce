import { useState } from 'react'
import { getOpenRequests, sendQuote } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { Button, Card, Empty, Field, Loading, Page } from '../components/ui'
import { money } from '../config'

function Job({ job, reload }) {
  const { run } = useApp()
  const [form, setForm] = useState({ amount: job.myQuote?.amount ?? '', note: job.myQuote?.note ?? '' })
  const submit = async (e) => {
    e.preventDefault()
    if (await run(sendQuote(job.id, form), 'Quote sent')) reload()
  }
  return (
    <Card className="flex flex-col gap-3">
      <div>
        <h2 className="text-lg font-bold">{job.title}</h2>
        <p className="text-sm text-muted">{job.category} · {job.area} · {job.date}{job.budget ? ` · Budget ${money(job.budget)}` : ''}</p>
      </div>
      {job.photos.length > 0 && <div className="flex gap-2 overflow-x-auto">{job.photos.map((p, i) => <img key={i} src={p} alt={`Job photo ${i + 1}`} className="h-32 rounded-2xl object-cover" />)}</div>}
      <p>{job.details}</p>
      <form onSubmit={submit} className="flex flex-col gap-3 border-t border-line pt-3">
        {job.myQuote && <p className="text-sm font-semibold text-ok">You quoted {money(job.myQuote.amount)}. You can change it until the customer chooses.</p>}
        <Field label="Your price (KSh)" type="number" min="1" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        <Field label="Message to customer (optional)" maxLength="200" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        <Button type="submit">{job.myQuote ? 'Update quote' : 'Send quote'}</Button>
      </form>
    </Card>
  )
}

export default function OpenJobs() {
  const { user } = useApp()
  const provider = user.roles.includes('provider')
  const { data, loading, reload } = useData(() => (provider ? getOpenRequests() : Promise.resolve([])), [provider])
  if (!provider) return <Page image="wrench" tint="sand" eyebrow="Services" title="Open requests" narrow><Empty text="Only verified service providers can quote for jobs." to="/join?role=provider" action="Apply" /></Page>
  return (
    <Page image="toolbox" tint="apricot" eyebrow="Providers" title="Open requests" subtitle="The customer's exact address is shared only if they choose you." narrow>
      {loading && <Loading />}
      {data && !data.length && <Empty text="No open jobs right now." />}
      {data?.map((j) => <Job key={j.id} job={j} reload={reload} />)}
    </Page>
  )
}
