import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createProductOrder, getListings } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import PayMethod, { useBalance } from '../components/PayMethod'
import Quantity from '../components/Quantity'
import Row from '../components/Row'
import PageHero from '../components/PageHero'
import { Button, Card, Empty, Field, Picture } from '../components/ui'
import { AUTO_RELEASE_HOURS, DELIVERY_FEE, money } from '../config'

export default function Cart() {
  const { cart, setCart, changeQty, removeFromCart, user, run, location } = useApp()
  const [form, setForm] = useState({ address: '', mpesa: '' })
  const [payWith, setPayWith] = useState('mpesa')
  const balance = useBalance()
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const total = subtotal + DELIVERY_FEE
  const count = cart.reduce((s, i) => s + i.qty, 0)

  // Current listing details, for photos and more from the same seller.
  const catalogue = useData(() => getListings({ type: 'product', near: location, pageSize: 200 }), [location])
  const listings = catalogue.data?.items || []
  const more = listings.filter((l) => l.sellerId === cart[0]?.sellerId && !cart.some((c) => c.id === l.id)).slice(0, 12)

  if (!cart.length) {
    return (
      <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 md:px-4">
        <PageHero eyebrow="Cart" title="Your cart" text="Nothing here yet. Add something from a shop near you." image="cart" tint="apricot" />
        <Empty text="Your cart is empty." to="/" action="Browse" />
        <Row title="Near you" items={listings.slice(0, 12)} />
      </div>
    )
  }

  const pay = async (e) => {
    e.preventDefault()
    if (!user) return navigate('/sign-in', { state: { from: '/cart' } })
    setBusy(true)
    if (await run(createProductOrder({ items: cart, ...form, payWith, area: location }), 'Demo payment received and held')) {
      setCart([])
      navigate('/orders')
    }
    setBusy(false)
  }

  return (
    <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 pb-24 md:px-4 md:pb-4">
      <PageHero eyebrow="Checkout" title="Your cart" text={`${count} ${count === 1 ? 'item' : 'items'} · your payment is held until you are happy`} image="shield3d" tint="apricot" />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Card>
          <h2 className="hidden border-b border-line pb-3 text-xl font-bold tracking-tight md:block">Items ({count})</h2>
          {cart.map((i) => (
            <div key={i.key} className="flex gap-3 border-b border-line py-3 last:border-0 md:gap-5 md:py-4">
              <Link to={`/listing/${i.id}`} aria-label={i.name} className="shrink-0">
                <Picture item={{ ...i, photo: listings.find((l) => l.id === i.id)?.photo }} className="size-16 rounded-2xl md:size-32" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap justify-between gap-x-3">
                  <Link to={`/listing/${i.id}`} className="line-clamp-2 text-sm font-semibold md:text-base">{i.name}</Link>
                  <span className="font-bold">{money(i.price * i.qty)}</span>
                </div>
                <p className="text-sm text-muted">{money(i.price)} each{i.option && ` · ${i.optionLabel}: ${i.option}`}</p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                  <Quantity label={i.name} value={i.qty} onStep={(step) => changeQty(i.key, step)}
                    max={i.stock == null ? null : i.stock - cart.filter((x) => x.id === i.id && x.key !== i.key).reduce((s, x) => s + x.qty, 0)} />
                  <button className="min-h-9 text-xs text-bad md:min-h-11 md:text-sm" onClick={() => removeFromCart(i.key)}>Remove</button>
                </div>
              </div>
            </div>
          ))}
        </Card>

        <aside aria-label="Order summary" className="lg:sticky lg:top-36">
          <Card className="flex flex-col gap-3 md:bg-gradient-to-br md:from-[#f3f3f5] md:to-[#dcdee3]">
            <h2 className="text-lg font-bold">Order summary</h2>
            <div className="flex justify-between"><span>Items ({count})</span><span>{money(subtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery by verified rider</span><span>{money(DELIVERY_FEE)}</span></div>
            <div className="flex justify-between border-t border-line pt-3 text-xl font-bold"><span>Total</span><span>{money(total)}</span></div>
            <form onSubmit={pay} className="flex flex-col gap-3">
              <Field label="Delivery address" required placeholder="Estate, building or gate, house number" autoComplete="street-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              {user && <PayMethod value={payWith} onChange={setPayWith} total={total} balance={balance} />}
              {payWith === 'mpesa' && <Field label="M-Pesa number" type="tel" required pattern="0[17][0-9]{8}" placeholder="07XXXXXXXX" value={form.mpesa} onChange={(e) => setForm({ ...form, mpesa: e.target.value })} />}
              <Button type="submit" variant="accent" disabled={busy || (user && payWith === 'wallet' && balance < total)}>{user ? `Pay ${money(total)} (demo)` : 'Sign in to pay'}</Button>
            </form>
            <p className="rounded-xl bg-held-bg p-3 text-sm text-held">Your payment is safe: money is held until you confirm, or {AUTO_RELEASE_HOURS} hours pass after delivery with no report.</p>
          </Card>
        </aside>
      </div>
      <Row title="More from this seller" items={more} />
    </div>
  )
}
