import { useParams } from 'react-router-dom'
import { getOrder } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { Button, ErrorNote, Loading } from '../components/ui'
import { APP_NAME, DELIVERY_FEE, money } from '../config'

const WORDS = { released: 'Paid. Released to the seller.', refunded: 'Refunded to the customer.', disputed: 'Payment frozen while a problem is reviewed.' }
const when = (iso) => new Date(iso).toLocaleString('en-KE', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export default function Receipt() {
  const { id } = useParams()
  const { user } = useApp()
  const { data: o, loading, error } = useData(() => getOrder(id), [id])
  if (loading) return <Loading />
  if (error) return <div className="p-4"><ErrorNote text={error} /></div>
  const paidAt = o.history?.find((h) => ['paid', 'booked'].includes(h.status))
  if (!paidAt && !['paid', 'booked'].includes(o.status)) return <div className="mx-auto max-w-xl p-4"><ErrorNote text="There is no receipt yet because nothing has been paid." /></div>
  const delivery = o.type === 'product' ? DELIVERY_FEE : 0
  const items = o.total - delivery
  const phone = o.mpesa ? `${o.mpesa.slice(0, 4)}•••${o.mpesa.slice(-3)}` : null

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-3 py-4 print:max-w-none print:p-0">
      <article aria-label="Receipt" className="flex flex-col gap-4 rounded-3xl bg-white p-6 print:rounded-none print:p-0">
        <header className="flex items-start justify-between gap-3 border-b border-line pb-4">
          <div><p className="text-2xl font-bold tracking-tight">{APP_NAME}</p><p className="text-sm text-muted">Payment receipt</p></div>
          <div className="text-right text-sm"><p className="font-semibold">No. {o.id.toUpperCase()}</p><p className="text-muted">{when((paidAt || { at: o.createdAt }).at)}</p></div>
        </header>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-muted">Customer</dt><dd className="font-semibold">{user.name}</dd><dd className="text-muted">{user.phone}</dd></div>
          <div><dt className="text-muted">{o.type === 'service' ? 'Provider' : o.type === 'ride' ? 'Service' : 'Seller'}</dt><dd className="font-semibold">{o.seller.name}</dd>{o.seller.area && <dd className="text-muted">{o.seller.area}</dd>}</div>
          {o.address && <div className="col-span-2"><dt className="text-muted">{o.type === 'service' ? 'Job address' : 'Delivery address'}</dt><dd>{o.address}</dd></div>}
        </dl>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 font-normal">Item</th><th className="py-2 text-right font-normal">Qty</th><th className="py-2 text-right font-normal">Amount</th></tr></thead>
          <tbody>
            {o.lines.map((l, i) => <tr key={i} className="border-b border-line"><td className="py-2">{l.name}{l.option && <span className="block text-muted">{l.optionLabel}: {l.option}</span>}</td><td className="py-2 text-right">{l.qty}</td><td className="py-2 text-right">{money(l.price * l.qty)}</td></tr>)}
            {delivery > 0 && <tr className="border-b border-line"><td className="py-2" colSpan="2">Delivery by verified rider</td><td className="py-2 text-right">{money(delivery)}</td></tr>}
          </tbody>
          <tfoot><tr><td className="pt-3 text-base font-bold" colSpan="2">Total paid</td><td className="pt-3 text-right text-base font-bold">{money(o.total)}</td></tr></tfoot>
        </table>
        <p className="rounded-2xl bg-field p-3 text-sm print:border print:border-line">Paid with M-Pesa{phone && ` (${phone})`}. {WORDS[o.status] || 'The money is held until the customer confirms.'}</p>
        <p className="text-xs text-muted">Demo receipt. It is not a tax document and no real money moved.</p>
      </article>
      <div className="flex gap-2 print:hidden">
        <Button onClick={() => window.print()}>Print or save as PDF</Button>
        <Button to={`/orders/${o.id}`} variant="secondary">Back to order</Button>
      </div>
    </div>
  )
}
