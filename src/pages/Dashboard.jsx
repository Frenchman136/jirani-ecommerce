import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getBusiness, updateHours, updateStorefront, createListing, deleteListing, getMyListings, getSellerOrders, restock as addStock, setPromo, sendMessage, setListingAvailable, updateListing, updateOrder } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import Chat from '../components/Chat'
import PhotoInput from '../components/PhotoInput'
import ListingFields from '../components/ListingFields'
import { Button, Card, Empty, Field, Loading, Page, Picture, Status } from '../components/ui'
import { categoriesOf, money } from '../config'
import { openStatus, week } from '../hours'

// Fast path for a common case: a seller with a phone photo posts one product in under a minute.
const LOW = 3
const sum = (o) => o.lines.reduce((t, l) => t + l.price * l.qty, 0)
const DONE = ['released']
const DEAD = ['refunded', 'cancelled', 'requested', 'quoted']

// A plain look at how the shop is doing, worked out from the orders already on this page.
function Overview({ orders, listings, reload }) {
  const { run } = useApp()
  const [adding, setAdding] = useState({})
  const real = (orders || []).filter((o) => !DEAD.includes(o.status))
  const days = [...Array(7)].map((_, i) => { const d = new Date(Date.now() - (6 - i) * 86400000); return { key: d.toISOString().slice(0, 10), label: d.toLocaleDateString('en-KE', { weekday: 'short' }).slice(0, 2), n: 0 } })
  real.forEach((o) => { const d = days.find((x) => x.key === o.createdAt.slice(0, 10)); if (d) d.n++ })
  const max = Math.max(1, ...days.map((d) => d.n))
  const week = days.reduce((t, d) => t + d.n, 0)
  const earned = real.filter((o) => DONE.includes(o.status)).reduce((t, o) => t + sum(o), 0)
  const held = real.filter((o) => !DONE.includes(o.status)).reduce((t, o) => t + sum(o), 0)
  const tally = {}
  real.forEach((o) => o.lines.forEach((l) => { tally[l.name] = (tally[l.name] || 0) + l.qty }))
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 3)
  const low = (listings || []).filter((l) => l.active && l.stock != null && l.stock <= LOW)
  const restock = async (l) => { const n = Number(adding[l.id]); if (n > 0 && await run(addStock(l.id, n), 'Stock updated')) { setAdding({ ...adding, [l.id]: '' }); reload() } }
  return (
    <section aria-label="Shop overview" className="flex flex-col gap-3">
      {!!low.length && (
        <div className="rounded-3xl bg-held-bg p-4" role="region" aria-label="Low stock">
          <h2 className="text-lg font-bold text-held">Running low</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {low.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3">
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{l.name}</span><span className="text-sm text-held">{l.stock === 0 ? 'Sold out' : `${l.stock} left`}</span></span>
                <input aria-label={`Add stock for ${l.name}`} type="number" inputMode="numeric" min="1" placeholder="+ qty" value={adding[l.id] || ''} onChange={(e) => setAdding({ ...adding, [l.id]: e.target.value })} className="min-h-10 w-20 rounded-xl bg-field px-3" />
                <Button size="sm" variant="secondary" onClick={() => restock(l)}>Add</Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        {[['Orders this week', week], ['Earned so far', money(earned)], ['Waiting for buyers', money(held)]].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white p-4 ring-1 ring-line"><p className="text-sm text-muted">{k}</p><p className="text-2xl font-bold">{v}</p></div>
        ))}
      </div>
      <div className="rounded-2xl bg-white p-4 ring-1 ring-line">
        <h2 className="font-bold">Orders in the last 7 days</h2>
        <div role="img" aria-label={`Orders per day: ${days.map((d) => `${d.label} ${d.n}`).join(', ')}`} className="mt-3 flex h-24 items-end gap-2">
          {days.map((d) => (
            <div key={d.key} className="flex flex-1 flex-col items-center gap-1">
              <div className="w-full rounded-t-lg bg-brand/80" style={{ height: `${Math.max(4, (d.n / max) * 72)}px`, opacity: d.n ? 1 : 0.2 }} />
              <span className="text-xs text-muted">{d.label}</span>
            </div>
          ))}
        </div>
        {top.length > 0 && <p className="mt-3 text-sm text-muted">Best sellers: {top.map(([n, q]) => `${n} (${q})`).join(', ')}</p>}
        {!real.length && <p className="mt-3 text-sm text-muted">Numbers appear here after your first order.</p>}
      </div>
    </section>
  )
}

const PROMO_OFF = [10, 20, 30, 50]
const PROMO_DAYS = [[1, '1 day'], [3, '3 days'], [7, '1 week'], [14, '2 weeks']]
function Promo({ item: l, done }) {
  const [open, setOpen] = useState(false)
  const [off, setOff] = useState(10)
  const [days, setDays] = useState(7)
  const on = l.promo && l.promo.until >= new Date().toISOString().slice(0, 10)
  if (l.type !== 'product') return null
  if (on) return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-ok-bg p-3 text-sm text-ok">
      <span className="flex-1 font-semibold">{l.promo.percent}% off until {new Date(l.promo.until).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })}</span>
      <Button size="sm" variant="secondary" onClick={() => done(setPromo(l.id, { percent: null }), 'Promotion ended')}>End promotion</Button>
    </div>
  )
  if (!open) return <div><Button size="sm" variant="secondary" onClick={() => setOpen(true)}>Run a promotion</Button></div>
  const chip = (active, onClick, text) => <button type="button" aria-pressed={active} onClick={onClick} className={`min-h-9 rounded-full px-3 text-sm font-semibold ${active ? 'bg-brand text-white' : 'bg-field'}`}>{text}</button>
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-field p-3">
      <p className="text-sm font-semibold">Discount</p>
      <div className="flex flex-wrap gap-2">{PROMO_OFF.map((n) => chip(off === n, () => setOff(n), `${n}% off`))}</div>
      <p className="text-sm font-semibold">For how long</p>
      <div className="flex flex-wrap gap-2">{PROMO_DAYS.map(([n, t]) => chip(days === n, () => setDays(n), t))}</div>
      <p className="text-sm text-muted">Buyers will pay {money(Math.round(l.price * (100 - off) / 100))} instead of {money(l.price)}.</p>
      <div className="flex gap-2"><Button size="sm" onClick={async () => { if (await done(setPromo(l.id, { percent: off, days }), 'Promotion started')) setOpen(false) }}>Start promotion</Button><Button size="sm" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button></div>
    </div>
  )
}

function QuickPost({ reload }) {
  const { run } = useApp()
  const empty = { name: '', price: '', stock: '', category: CATEGORIES.product[0], photos: [] }
  const [f, setF] = useState(empty)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const post = async (e) => {
    e.preventDefault()
    if (await run(createListing({ ...f, type: 'product', attrs: {}, description: f.name.trim() }), 'Posted. Buyers near you can see it now')) { setF(empty); reload() }
  }
  return (
    <Card className="ring-1 ring-line">
      <form onSubmit={post} aria-label="Quick post" className="flex flex-col gap-3">
        <div><h2 className="text-lg font-bold">Quick post</h2><p className="text-sm text-muted">Photo, name, price, how many. Add details later from Your listings.</p></div>
        {f.photos[0]
          ? <div className="flex items-center gap-3"><img src={f.photos[0]} alt="Your photo" className="size-20 rounded-2xl object-cover" /><button type="button" className="min-h-11 text-sm text-bad" onClick={() => setF({ ...f, photos: [] })}>Remove photo</button></div>
          : <PhotoInput label="Photo" onPhoto={(p) => setF({ ...f, photos: [p] })} />}
        <Field label="What are you selling?" required placeholder="e.g. Sukuma wiki bunch" value={f.name} onChange={set('name')} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Price (KSh)" type="number" min="1" required value={f.price} onChange={set('price')} />
          <Field label="How many" type="number" min="0" step="1" required value={f.stock} onChange={set('stock')} />
        </div>
        <Field label="Category" as="select" value={f.category} onChange={set('category')}>{CATEGORIES.product.map((c) => <option key={c}>{c}</option>)}</Field>
        <Button type="submit">Post</Button>
      </form>
    </Card>
  )
}

const blank = { type: 'product', name: '', price: '', category: 'Groceries', attrs: {}, description: '', stock: '', choiceLabel: '', choices: '', photos: [] }
const CATEGORIES = { product: categoriesOf('product'), service: categoriesOf('service') }

function Incoming({ order: o, reload }) {
  const { run } = useApp()
  const [amount, setAmount] = useState('')
  const act = async (action, payload) => { if (await run(updateOrder(o.id, action, payload), 'Updated')) reload() }
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex justify-between gap-3">
        <p className="font-semibold">{o.lines.map((l) => `${l.name} × ${l.qty}`).join(', ')}</p>
        <Status value={o.status} />
      </div>
      <p className="text-sm text-muted">{o.address}{o.date && ` · ${o.date}`}{o.details && ` · ${o.details}`}</p>
      {o.photos?.length > 0 && <div className="flex gap-2 overflow-x-auto">{o.photos.map((p, i) => <img key={i} src={p} alt={`Job photo ${i + 1}`} className="h-24 rounded-xl object-cover" />)}</div>}
      {o.total && <p className="text-sm">Customer total: {money(o.total)}</p>}
      {o.status === 'requested' && (
        <div className="flex items-end gap-2">
          <Field label="Your quote (KSh)" type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <Button onClick={() => act('quote', { amount })}>Send quote</Button>
        </div>
      )}
      {o.status === 'paid' && <Button onClick={() => act('accept')}>Accept order</Button>}
      {o.status === 'booked' && <Button onClick={() => act('start')}>Start job</Button>}
      {o.status === 'in_progress' && <Button onClick={() => act('finish')}>Mark job done</Button>}
      {['requested', 'paid', 'booked'].includes(o.status) && (
        <Button variant="danger" onClick={() => window.confirm('Decline this order? Any payment goes back to the customer.') && act('cancel')}>Decline</Button>
      )}
      <details>
        <summary className="cursor-pointer text-sm text-brand">Chat ({o.messages.length})</summary>
        <Chat messages={o.messages} me="seller" onSend={async (t) => { await sendMessage(o.id, 'seller', t); reload() }} />
      </details>
    </Card>
  )
}

function MyListing({ item: l, reload }) {
  const { run } = useApp()
  const [edit, setEdit] = useState(null)
  const done = async (promise, message) => { const ok = await run(promise, message); if (ok) reload(); return ok }
  const save = async (e) => {
    e.preventDefault()
    if (await done(updateListing(l.id, edit), 'Changes saved')) setEdit(null)
  }
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Picture item={l} className="size-16 shrink-0 rounded-2xl" />
        <span className="flex-1">{l.name}{!l.active && <span className="block text-sm text-held">Hidden from buyers</span>}{l.stock != null && <span className={`block text-sm ${l.stock <= 3 ? 'text-held' : 'text-muted'}`}>{l.stock === 0 ? 'Out of stock' : l.stock <= 3 ? `Low stock: ${l.stock}` : `${l.stock} in stock`}</span>}</span>
        <span className="font-semibold">{money(l.price)}</span>
      </div>
      {edit ? (
        <form onSubmit={save} className="flex flex-col gap-3">
          <ListingFields type={l.type} categories={CATEGORIES[l.type]} values={edit} setValues={setEdit} />
          <div className="flex gap-2"><Button type="submit">Save</Button><Button variant="secondary" onClick={() => setEdit(null)}>Close</Button></div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setEdit({ name: l.name, price: l.price, category: l.category, description: l.description, attrs: l.attrs || {}, stock: l.stock ?? '', choiceLabel: l.options?.label || '', choices: l.options?.values.join(', ') || '', photos: l.photos || [] })}>Edit</Button>
          <Button variant="secondary" onClick={() => done(setListingAvailable(l.id, !l.active), l.active ? 'Hidden from buyers' : 'Visible again')}>
            {l.active ? 'Hide from buyers' : 'Show to buyers'}
          </Button>
          <Button variant="danger" onClick={() => window.confirm(`Delete ${l.name}?`) && done(deleteListing(l.id), 'Listing deleted')}>Delete</Button>
        </div>
      )}
      {!edit && <Promo item={l} done={done} />}
    </Card>
  )
}

function Hours({ sellerId }) {
  const { run } = useApp()
  const { data: b, reload } = useData(() => getBusiness(sellerId), [sellerId])
  const [edit, setEdit] = useState(null)
  if (!b) return null
  const f = edit || { fixed: !!b.hours, open: b.hours?.[1]?.[0] || '08:00', close: b.hours?.[1]?.[1] || '18:00', sunday: !!b.hours?.[0] }
  const set = (k) => (e) => setEdit({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const save = async (e) => {
    e.preventDefault()
    if (await run(updateHours(f.fixed ? week(f.open, f.close, f.sunday ? [f.open, f.close] : null) : null), 'Opening hours saved')) reload()
  }
  const status = openStatus(b.hours)
  return (
    <Card>
      <form onSubmit={save} className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Opening hours</h2>
        <p className="text-sm text-muted">{status ? `Customers see: ${status.label}` : 'Customers see: By appointment'}</p>
        <Field label="Hours" as="select" value={f.fixed ? 'fixed' : 'appointment'} onChange={(e) => setEdit({ ...f, fixed: e.target.value === 'fixed' })}>
          <option value="fixed">Fixed opening hours</option><option value="appointment">By appointment</option>
        </Field>
        {f.fixed && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Opens" type="time" required value={f.open} onChange={set('open')} />
              <Field label="Closes" type="time" required value={f.close} onChange={set('close')} />
            </div>
            <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={f.sunday} onChange={set('sunday')} /> Open on Sundays too</label>
          </>
        )}
        <Button type="submit">Save hours</Button>
      </form>
    </Card>
  )
}

function Storefront({ sellerId }) {
  const { run } = useApp()
  const { data: b, reload } = useData(() => getBusiness(sellerId), [sellerId])
  const [edit, setEdit] = useState(null)
  if (!b) return null
  const f = edit || { bio: b.bio || '', logo: b.logo || null }
  const save = async (e) => {
    e.preventDefault()
    if (await run(updateStorefront(f), 'Storefront saved')) reload()
  }
  return (
    <Card>
      <form onSubmit={save} className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Your storefront</h2>
        <p className="text-sm text-muted">This is what customers see when they open your business page.</p>
        <div className="flex items-center gap-3">
          {f.logo ? <img src={f.logo} alt="Your logo" className="size-16 rounded-2xl object-cover" /> : <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-2xl bg-brand text-2xl font-bold text-white">{b.name.charAt(0)}</span>}
          {f.logo && <Button variant="secondary" onClick={() => setEdit({ ...f, logo: null })}>Remove logo</Button>}
        </div>
        <PhotoInput label="Logo or shop photo" onPhoto={(p) => setEdit({ ...f, logo: p })} />
        <Field label="About your business (up to 300 characters)" as="textarea" rows="3" maxLength="300" value={f.bio} onChange={(e) => setEdit({ ...f, bio: e.target.value })} />
        <div className="flex flex-wrap gap-2"><Button type="submit">Save storefront</Button><Button to={`/business/${sellerId}`} variant="secondary">View my storefront</Button></div>
      </form>
    </Card>
  )
}

export default function Dashboard() {
  const { user, run } = useApp()
  const orders = useData(getSellerOrders)
  const listings = useData(getMyListings)
  const [form, setForm] = useState(null)

  if (!user.sellerId) return <Page image="shop" tint="sage" eyebrow="Sell" title="Seller dashboard"><Empty text="Get verified to start selling." to="/join" action="Apply" /></Page>

  const types = [user.roles.includes('seller') && 'product', user.roles.includes('provider') && 'service'].filter(Boolean)
  const open = () => setForm({ ...blank, type: types[0], category: CATEGORIES[types[0]][0] })
  const submit = async (e) => {
    e.preventDefault()
    if (await run(createListing(form), 'Listing published')) { setForm(null); listings.reload() }
  }

  return (
    <Page image="shop" tint="sage" eyebrow="Sell" title="Seller dashboard">
      <div className="flex gap-2"><Button onClick={open}>New listing</Button><Button to="/wallet" variant="secondary">Wallet</Button>{user.roles.includes('provider') && <Button to="/open-jobs" variant="secondary">Open requests</Button>}</div>
      <Overview orders={orders.data} listings={listings.data} reload={listings.reload} />
      {types.includes('product') && <QuickPost reload={listings.reload} />}
      <Storefront sellerId={user.sellerId} />
      <Hours sellerId={user.sellerId} />
      {form && (
        <Card>
          <form onSubmit={submit} className="flex flex-col gap-3">
            <Field label="Type" as="select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, category: CATEGORIES[e.target.value][0], attrs: {} })}>
              {types.map((t) => <option key={t}>{t}</option>)}
            </Field>
            <ListingFields type={form.type} categories={CATEGORIES[form.type]} values={form} setValues={setForm} />
            <Button type="submit">Publish</Button>
          </form>
        </Card>
      )}
      <h2 className="text-xl font-bold">Incoming orders</h2>
      {orders.loading && <Loading />}
      {orders.data && !orders.data.length && <Empty text="No orders yet. Orders for your listings appear here." />}
      {orders.data?.map((o) => <Incoming key={o.id} order={o} reload={orders.reload} />)}
      <h2 className="text-xl font-bold">Your listings</h2>
      {listings.data && !listings.data.length && <Empty text="No listings yet." />}
      {listings.data?.map((l) => <MyListing key={l.id} item={l} reload={listings.reload} />)}
    </Page>
  )
}
