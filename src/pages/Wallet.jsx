import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { getCustomerWallet, getWallet, topUp, withdraw } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { Button, Card, Empty, Field, Loading, Page, Status } from '../components/ui'
import { moneyStop } from '../components/MoneyTracker'
import { money } from '../config'

const PRESETS = [500, 1000, 2000, 5000]
const KIND = { topup: 'Added', payment: 'Paid', refund: 'Refunded' }

function CustomerWallet() {
  const { user, run } = useApp()
  const { data, loading, reload } = useData(getCustomerWallet)
  const [adding, setAdding] = useState(false)
  const [amount, setAmount] = useState('1000')
  const [mpesa, setMpesa] = useState(user.phone)
  const [qr, setQr] = useState(false)
  const [svg, setSvg] = useState('')
  useEffect(() => {
    if (qr) QRCode.toString(`jirani:pay:${user.id}`, { type: 'svg', margin: 1, color: { dark: '#1f4d3a', light: '#ffffff' } }).then(setSvg)
  }, [qr, user.id])
  if (loading) return <Loading />
  const add = async (e) => {
    e.preventDefault()
    if (await run(topUp({ amount, mpesa }), 'Demo top-up received')) { setAdding(false); reload() }
  }
  return (
    <Page image="shield3d" tint="sage" eyebrow="Wallet" title="Your wallet">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-2xl bg-brand p-6 text-white">
          <span className="text-sm">Balance</span>
          <span className="text-4xl font-bold">{money(data.balance)}</span>
          <div className="flex flex-wrap gap-2">
            <Button variant="accent" aria-expanded={adding} onClick={() => setAdding(!adding)}>Add money</Button>
            <Button variant="secondary" aria-expanded={qr} onClick={() => setQr(!qr)}>{qr ? 'Hide pay code' : 'Show pay code'}</Button>
          </div>
        </div>
        <Card className="text-sm text-muted">
          <p className="font-semibold text-ink">How your wallet works</p>
          <p className="mt-1">Add money with M-Pesa, then pay for orders and rides in one tap. Sellers and drivers are paid only after you confirm. If an order is cancelled or refunded, the money returns here.</p>
        </Card>
      </div>

      {adding && (
        <form onSubmit={add} aria-label="Add money" className="slide-up flex flex-col gap-3 rounded-3xl bg-white p-5">
          <h2 className="text-lg font-bold">Add money</h2>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((n) => <button key={n} type="button" aria-pressed={Number(amount) === n} onClick={() => setAmount(String(n))} className={`min-h-10 rounded-full px-4 text-sm font-semibold ${Number(amount) === n ? 'bg-brand text-white' : 'bg-field'}`}>{money(n)}</button>)}
          </div>
          <Field label="Amount (KSh)" type="number" inputMode="numeric" min="10" max="150000" required value={amount} onChange={(e) => setAmount(e.target.value)} />
          <Field label="M-Pesa number" type="tel" required pattern="0[17][0-9]{8}" placeholder="07XXXXXXXX" value={mpesa} onChange={(e) => setMpesa(e.target.value)} />
          <Button type="submit" variant="accent">Add {money(Number(amount) || 0)} (demo)</Button>
        </form>
      )}

      {qr && (
        <Card className="slide-up flex flex-col items-center gap-2 text-center">
          <div role="img" aria-label="Your wallet pay code" className="size-48 rounded-2xl bg-white p-2 ring-1 ring-line" dangerouslySetInnerHTML={{ __html: svg }} />
          <p className="font-semibold">{user.name}</p>
          <p className="max-w-sm text-sm text-muted">Show this code to a Jirani shop to pay from your wallet. Demo only: shops cannot scan it yet.</p>
        </Card>
      )}

      <h2 className="text-xl font-bold">Activity</h2>
      {!data.history.length && <Empty text="Nothing yet. Add money to get started." />}
      {data.history.map((t) => (
        <Card key={t.id} className="flex items-center justify-between gap-3 ring-1 ring-line">
          <span className="min-w-0">
            <span className="block truncate font-semibold">{t.label}</span>
            <span className="block text-sm text-muted">{KIND[t.kind]} · {new Date(t.at).toLocaleString('en-KE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
          </span>
          <strong className={t.amount > 0 ? 'text-ok' : ''}>{t.amount > 0 ? '+' : '-'}{money(Math.abs(t.amount))}</strong>
        </Card>
      ))}
    </Page>
  )
}

export default function Wallet() {
  const { user, mode } = useApp()
  return user.sellerId && mode !== 'customer' ? <SellerWallet /> : <CustomerWallet />
}

function SellerWallet() {
  const { user, run } = useApp()
  const { data, loading, reload } = useData(getWallet)
  if (loading) return <Loading />
  return (
    <Page image="money" tint="sage" eyebrow="Wallet" title="Wallet">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-2xl bg-brand p-6 text-white">
          <span className="text-sm">Available to withdraw</span>
          <span className="text-4xl font-bold">{money(data.available)}</span>
          <Button disabled={data.available <= 0} onClick={async () => { if (await run(withdraw(), 'Demo withdrawal done')) reload() }}>Withdraw to M-Pesa</Button>
        </div>
        <div className="flex flex-col gap-2 rounded-2xl bg-held-bg p-6 text-held ring-1 ring-line">
          <span className="text-sm">Held until customers confirm</span>
          <span className="text-4xl font-bold">{money(data.held)}</span>
          <span className="text-sm">You cannot withdraw this yet.</span>
        </div>
      </div>
      {data.held + data.available > 0 && (
        <Card>
          <div role="img" aria-label={`${money(data.available)} available and ${money(data.held)} held`} className="flex h-3 gap-0.5 overflow-hidden rounded-full">
            <div className="bg-ink transition-all duration-700" style={{ flexGrow: Math.max(0, data.available) }} />
            <div className="bg-held transition-all duration-700" style={{ flexGrow: data.held }} />
          </div>
          <div className="mt-2 flex justify-between text-sm"><span>● Available</span><span className="text-held">● Held</span></div>
        </Card>
      )}
      <h2 className="text-xl font-bold">Payments</h2>
      {!data.entries.length && <Empty text="No payments yet." />}
      {data.entries.map((e) => (
        <Card key={e.id} className="flex flex-col gap-3 ring-1 ring-line">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{e.name}</span>
            <span className="flex items-center gap-3"><Status value={e.status} /><strong>{money(e.amount)}</strong></span>
          </div>
          <ol className="grid grid-cols-3 gap-1 text-xs">
            {['Customer paid', e.status === 'disputed' ? 'Frozen' : 'Held', 'Released to you'].map((label, i) => (
              <li key={label} className={i <= moneyStop(e.status) ? 'font-semibold' : 'text-muted'}>
                <span aria-hidden="true" className={`mb-1 block h-1.5 rounded-full ${i > moneyStop(e.status) ? 'bg-field' : e.status === 'released' ? 'bg-ok' : e.status === 'disputed' ? 'bg-bad' : 'bg-held'}`} />
                {label}
              </li>
            ))}
          </ol>
        </Card>
      ))}
    </Page>
  )
}
