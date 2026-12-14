import { getApplications, getBusinesses, getDisputes, resolveDispute, reviewApplication, setVisited } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { Button, Card, Empty, Page, Status } from '../components/ui'
import { money } from '../config'

export default function Admin() {
  const { refreshUser } = useApp()
  const apps = useData(getApplications)
  const disputes = useData(getDisputes)
  const businesses = useData(getBusinesses)
  const visit = async (id, on) => { await setVisited(id, on); businesses.reload() }
  const review = async (id, ok) => { await reviewApplication(id, ok); await refreshUser(); apps.reload() }
  const resolve = async (id, release) => { await resolveDispute(id, release); disputes.reload() }
  const pending = apps.data?.filter((a) => a.status === 'pending')

  return (
    <Page title="Admin" subtitle="Demo screen. Real access must be restricted by the backend." narrow>
      <h2 className="text-xl font-bold">Applications</h2>
      {pending && !pending.length && <Empty text="Nothing to review." />}
      {pending?.map((a) => (
        <Card key={a.id} className="flex flex-col gap-3">
          <div className="flex justify-between"><p className="font-semibold">{a.businessName} · {a.role}</p><Status value={a.status} /></div>
          <p className="text-sm text-muted">{a.documents.join(', ')}</p>
          <div className="flex gap-2"><Button onClick={() => review(a.id, true)}>Approve</Button><Button variant="danger" onClick={() => review(a.id, false)}>Reject</Button></div>
        </Card>
      ))}
      <h2 className="text-xl font-bold">Businesses</h2>
      {businesses.data?.map((b) => {
        const visited = b.checks.includes('Visited by our team')
        return (
          <Card key={b.id} className="flex items-center justify-between gap-3">
            <span className="min-w-0"><span className="block truncate font-semibold">{b.name}</span><span className="block text-sm text-muted">{visited ? 'Visited by our team' : 'Not visited yet'}</span></span>
            <Button variant="secondary" onClick={() => visit(b.id, !visited)}>{visited ? 'Remove visit' : 'Mark visited'}</Button>
          </Card>
        )
      })}
      <h2 className="text-xl font-bold">Disputes</h2>
      {disputes.data && !disputes.data.length && <Empty text="No open disputes." />}
      {disputes.data?.map((o) => (
        <Card key={o.id} className="flex flex-col gap-3">
          <p className="font-semibold">{o.lines[0].name} · {money(o.total)}</p>
          <p className="text-sm text-muted">{o.problem}</p>
          <div className="flex gap-2"><Button onClick={() => resolve(o.id, false)}>Refund customer</Button><Button variant="secondary" onClick={() => resolve(o.id, true)}>Release to seller</Button></div>
        </Card>
      ))}
    </Page>
  )
}
