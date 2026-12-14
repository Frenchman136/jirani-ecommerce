import { Link } from 'react-router-dom'
import { closeVacancy, getMyVacancies } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { ago } from '../components/JobCard'
import { Button, Card, Empty, Loading, Page, Status } from '../components/ui'

export default function MyVacancies() {
  const { run } = useApp()
  const { data, loading, reload } = useData(getMyVacancies)
  return (
    <Page image="jobman" tint="clay" eyebrow="Jobs" title="Your vacancies" subtitle="People who apply share their name and phone number with you." narrow>
      <Button to="/post-vacancy">Post a vacancy</Button>
      {loading && <Loading />}
      {data && !data.length && <Empty text="You have not posted a vacancy yet." />}
      {data?.map((v) => (
        <Card key={v.id} className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div><Link to={`/jobs/${v.id}`} className="text-lg font-bold">{v.title}</Link><p className="text-sm text-muted">{v.kind} · {v.area} · posted {ago(v.postedAt).toLowerCase()}</p></div>
            <Status value={v.status === 'open' ? 'open' : 'filled'} />
          </div>
          <h2 className="font-semibold">Applicants ({v.applications.length})</h2>
          {!v.applications.length && <p className="text-sm text-muted">No applications yet.</p>}
          {v.applications.map((a) => (
            <div key={a.id} className="rounded-2xl bg-field p-3 text-sm">
              <p className="font-semibold">{a.name} · <a className="text-brand" href={`tel:${a.phone}`}>{a.phone}</a></p>
              {a.message && <p>{a.message}</p>}
              <p className="text-muted">{ago(a.at)}</p>
            </div>
          ))}
          {v.status === 'open' && <Button variant="secondary" onClick={async () => { if (window.confirm('Mark this job as filled? It will stop showing in the list.') && await run(closeVacancy(v.id), 'Marked as filled')) reload() }}>Mark as filled</Button>}
        </Card>
      ))}
    </Page>
  )
}
