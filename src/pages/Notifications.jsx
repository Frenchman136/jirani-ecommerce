import { Link, useNavigate } from 'react-router-dom'
import { getNotifications, markNotificationsRead } from '../api'
import { useData } from '../components/useData'
import { Button, Card, Empty, Loading, Page } from '../components/ui'

function ago(iso) {
  const m = Math.round((Date.now() - new Date(iso)) / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m} min ago`
  if (m < 1440) return `${Math.round(m / 60)} h ago`
  return new Date(iso).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })
}

export default function Notifications() {
  const { data, loading, reload } = useData(getNotifications)
  const navigate = useNavigate()
  const open = async (n) => { await markNotificationsRead(n.id); navigate(n.to || '/') }
  const unread = data?.filter((n) => !n.read).length || 0
  return (
    <Page image="check" tint="mint" eyebrow="Updates" title="Notifications" subtitle={unread ? `${unread} new` : 'You are up to date'} narrow>
      {unread > 0 && <Button variant="secondary" onClick={async () => { await markNotificationsRead(); reload() }}>Mark all as read</Button>}
      {loading && <Loading />}
      {data && !data.length && <Empty text="Nothing yet. Updates about your orders, quotes and payments appear here." />}
      {data?.map((n) => (
        <button key={n.id} type="button" onClick={() => open(n)} className="text-left">
          <Card className={`flex items-start gap-3 ${n.read ? '' : 'ring-2 ring-brand/30'}`}>
            <span aria-hidden="true" className={`mt-1.5 size-2.5 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-brand'}`} />
            <span className="min-w-0 flex-1">
              <span className={`block ${n.read ? '' : 'font-semibold'}`}>{n.text}{!n.read && <span className="sr-only"> (new)</span>}</span>
              <span className="block text-sm text-muted">{ago(n.at)}</span>
            </span>
          </Card>
        </button>
      ))}
    </Page>
  )
}
