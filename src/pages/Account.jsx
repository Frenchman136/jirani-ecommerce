import PageHero from '../components/PageHero'
import { Link, useNavigate } from 'react-router-dom'
import { getListings, getOrders, resetDemo, signOut } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import Icon from '../components/Icon'
import RoleSwitcher, { MODES } from '../components/RoleSwitcher'
import Row from '../components/Row'
import { Button, Card, Status } from '../components/ui'
import { money } from '../config'

function Tile({ to, icon, title, text }) {
  return (
    <Link to={to} className="flex items-center gap-4 rounded-3xl bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#eef3e2] text-brand"><Icon name={icon} /></span>
      <span className="min-w-0">
        <span className="block font-bold">{title}</span>
        <span className="block text-sm text-muted">{text}</span>
      </span>
    </Link>
  )
}

export default function Account() {
  const { user, mode, refreshUser, setCart, setSaved, setRecent, saved, recent, location } = useApp()
  const navigate = useNavigate()
  const orders = useData(getOrders)
  const catalogue = useData(() => getListings({ ids: recent, near: location, pageSize: 50 }), [recent, location])
  const viewed = recent.map((id) => catalogue.data?.items.find((i) => i.id === id)).filter(Boolean)

  const leave = async (action) => {
    navigate('/')
    await action()
    setCart([])
    setSaved([])
    setRecent([])
    await refreshUser()
  }

  return (
    <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 md:px-4">
      <PageHero eyebrow="Your account" title={user.name} text={`${user.phone} · ${user.roles.join(', ')}`} image="handshake" tint="sage" />

      {user.roles.length > 1 && (
        <Card>
          <h2 className="text-lg font-bold">Switch role</h2>
          <p className="mb-3 text-sm text-muted">One account, several roles. Now: {MODES[mode].work}.</p>
          <RoleSwitcher />
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Tile to="/orders" icon="Orders" title="Your orders" text="Track, confirm or report" />
        <Tile to="/requests" icon="Repairs" title="Your service requests" text="Compare quotes and book" />
        {mode === 'provider' && <Tile to="/open-jobs" icon="Repairs" title="Open requests" text="Send quotes to customers" />}
        <Tile to="/my-vacancies" icon="Orders" title="Your vacancies" text="Jobs you posted and who applied" />
        <Tile to="/saved" icon="Heart" title="Saved items" text={`${saved.length} saved`} />
        {(mode === 'seller' || mode === 'provider') && <Tile to="/dashboard" icon="Sell" title="Seller dashboard" text="Listings and incoming orders" />}
        <Tile to="/wallet" icon="Wallet" title="Wallet" text={mode === 'customer' ? 'Add money and pay in one tap' : 'Held and available money'} />
        {mode === 'transporter' && <Tile to="/transport" icon="Orders" title="Deliveries" text="Jobs you can carry" />}
        <Tile to="/join" icon="Account" title="Add a role" text="Sell, offer services or deliver" />
        <Tile to="/help" icon="Help" title="Help and contact" text="Payments, delivery and disputes" />
      </div>

      <Card>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent orders</h2>
          <Link to="/orders" className="text-sm font-semibold text-brand">See all</Link>
        </div>
        {orders.data && !orders.data.length && <p className="text-muted">No orders yet.</p>}
        {orders.data?.slice(0, 3).map((o) => (
          <Link key={o.id} to={`/orders/${o.id}`} className="flex items-center justify-between gap-3 border-t border-line py-3">
            <span className="min-w-0">
              <span className="block truncate font-semibold">{o.lines.map((l) => l.name).join(', ')}</span>
              <span className="block text-sm text-muted">{o.total ? money(o.total) : 'Price not set'}</span>
            </span>
            <Status value={o.status} />
          </Link>
        ))}
      </Card>

      <Row title="Recently viewed" items={viewed} />

      <div className="flex flex-wrap gap-2">
        <Button to="/admin" variant="secondary">Demo: admin panel</Button>
        <Button variant="secondary" onClick={() => leave(signOut)}>Sign out</Button>
        <Button variant="danger" onClick={() => leave(resetDemo)}>Reset demo data</Button>
      </div>
    </div>
  )
}
