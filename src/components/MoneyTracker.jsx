import { useEffect, useState } from 'react'
import { APP_NAME, AUTO_RELEASE_HOURS, DELIVERY_FEE, money } from '../config'

// Which stop the money is at: 0 customer, 1 held, 2 seller.
export function moneyStop(status) {
  if (['requested', 'quoted', 'cancelled', 'refunded'].includes(status)) return 0
  return status === 'released' ? 2 : 1
}

function headline(o, seller) {
  const total = o.total ? money(o.total) : ''
  const delivery = o.type === 'product' ? DELIVERY_FEE : 0
  if (o.status === 'requested') return ['Nothing paid yet', 'You pay only after you accept a quote.']
  if (o.status === 'quoted') return [`${total} to pay`, 'Your money has not moved yet.']
  if (o.status === 'cancelled') return ['Nothing was paid', 'This request was cancelled.']
  if (o.status === 'refunded') return [`${total} returned to you`, 'Refunded in full (demo).']
  if (o.status === 'released') return [`${money(o.total - delivery)} released to the ${seller}`, delivery ? `${money(delivery)} of your ${total} is the delivery fee.` : 'This payment is complete.']
  if (o.status === 'disputed') return [`${total} frozen`, 'Nobody can take this money while the problem is reviewed.']
  return [`${total} held safely`, `The ${seller} can see it but cannot withdraw it yet.`]
}

// Money events, worked out from the order's status history.
const EVENTS = { paid: 'You paid. Money is now held.', booked: 'You paid. Money is now held.', delivered: 'Delivered. Waiting for you to confirm.', done: 'Job done. Waiting for you to confirm.', disputed: 'You reported a problem. Money frozen.', released: 'Money released. Payment complete.', refunded: 'Money returned to you.' }

function Countdown({ until }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30e3); return () => clearInterval(t) }, [])
  const left = Math.max(0, new Date(until) - now)
  const hours = Math.floor(left / 3600e3)
  const minutes = Math.floor((left % 3600e3) / 60e3)
  const gone = Math.min(100, Math.max(0, 100 - (left / (AUTO_RELEASE_HOURS * 3600e3)) * 100))
  return (
    <div className="rounded-2xl bg-held-bg p-3 text-sm text-held">
      <p className="font-semibold">{left ? `Releases by itself in ${hours}h ${minutes}m` : 'Release is due'}</p>
      <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-held" style={{ width: `${gone}%` }} /></div>
      <p className="mt-2">Unless you report a problem first.</p>
    </div>
  )
}

export default function MoneyTracker({ order: o }) {
  const seller = o.type === 'service' ? 'provider' : o.type === 'ride' ? 'driver' : 'seller'
  const stop = moneyStop(o.status)
  // Starts at the customer, then slides to where the money is.
  const [shown, setShown] = useState(0)
  useEffect(() => { const t = setTimeout(() => setShown(stop), 80); return () => clearTimeout(t) }, [stop])
  const [title, text] = headline(o, seller)
  const tone = o.status === 'disputed' ? 'bg-bad' : ['released', 'refunded'].includes(o.status) ? 'bg-ok' : stop === 1 ? 'bg-held' : 'bg-muted'
  const stops = ['You', `Held by ${APP_NAME}`, seller[0].toUpperCase() + seller.slice(1)]
  const events = (o.history || []).filter((h) => EVENTS[h.status])

  return (
    <section aria-label="Where your money is" className="flex flex-col gap-4 rounded-3xl bg-white p-5">
      <div>
        <p className="text-sm text-muted">Where your money is</p>
        <p className="text-2xl font-bold tracking-tight">{title}</p>
        <p className="text-sm text-muted">{text}</p>
      </div>

      <div>
        <div aria-hidden="true" className="relative mx-[16.666%] h-8">
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-field" />
          <div className={`absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-full transition-all duration-700 motion-reduce:transition-none ${tone}`} style={{ width: `${shown * 50}%` }} />
          <div className={`absolute top-0 flex size-8 -translate-x-1/2 items-center justify-center rounded-full text-[10px] font-bold text-white shadow-lg ring-4 ring-white transition-all duration-700 motion-reduce:transition-none ${tone}`} style={{ left: `${shown * 50}%` }}>KSh</div>
        </div>
        <ol className="mt-2 grid grid-cols-3 text-center text-xs">
          {stops.map((label, i) => <li key={label} aria-current={i === stop ? 'step' : undefined} className={i === stop ? 'font-bold' : 'text-muted'}>{label}</li>)}
        </ol>
      </div>

      {['delivered', 'done'].includes(o.status) && o.releaseAt && <Countdown until={o.releaseAt} />}

      {events.length > 0 && (
        <ul aria-label="Money history" className="flex flex-col gap-2 border-t border-line pt-3 text-sm">
          {events.map((h) => (
            <li key={h.status + h.at} className="flex justify-between gap-3">
              <span>{EVENTS[h.status]}</span>
              <time dateTime={h.at} className="shrink-0 text-muted">{new Date(h.at).toLocaleString('en-KE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
