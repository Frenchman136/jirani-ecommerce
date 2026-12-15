import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getListing, getListingReviews, getListings, requestService } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { Button, Card, ErrorNote, Field, Loading } from '../components/ui'
import SaveButton from '../components/SaveButton'
import Gallery from '../components/Gallery'
import Quantity from '../components/Quantity'
import { ReviewList, Stars } from '../components/Reviews'
import Row from '../components/Row'
import { AUTO_RELEASE_HOURS, DELIVERY_FEE, money } from '../config'
import VerifiedBadge from '../components/VerifiedBadge'
import { openStatus } from '../hours'

export default function Listing() {
  const { id } = useParams()
  const { location } = useApp()
  const { data: item, loading, error } = useData(() => getListing(id, location), [id, location])
  const more = useData(() => getListings({ type: item?.type, exclude: id, near: location, pageSize: 12 }), [item?.type, id, location])
  const { user, addToCart, run, viewed } = useApp()
  const navigate = useNavigate()
  const [booking, setBooking] = useState({ date: '', address: '', details: '' })
  const set = (k) => (e) => setBooking({ ...booking, [k]: e.target.value })
  const reviews = useData(() => getListingReviews(id), [id])
  // Choices are remembered per listing, so moving to another product starts fresh.
  const [pick, setPick] = useState({ id, option: null, qty: 1 })
  const { option, qty } = pick.id === id ? pick : { option: null, qty: 1 }
  const choose = (changes) => setPick({ id, option, qty, ...changes })

  useEffect(() => { if (item?.id === id) viewed(id) }, [item?.id, id, viewed])

  if (loading) return <Loading variant="product" />
  if (error) return <div className="p-4"><ErrorNote text={error} /></div>

  const product = item.type === 'product'
  const hours = openStatus(item.seller.hours)
  const price = <p className="text-2xl font-bold md:text-3xl">{!product && <span className="text-base font-normal text-muted">From </span>}{money(item.price)}{item.wasPrice && <> <s className="text-lg font-normal text-muted">{money(item.wasPrice)}</s> <span className="rounded-full bg-[#e6f4ea] px-2.5 py-0.5 align-middle text-sm font-semibold text-[#17673a]">-{item.off}%</span></>}</p>

  const book = async (e) => {
    e.preventDefault()
    if (!user) return navigate('/sign-in', { state: { from: `/listing/${id}` } })
    if (await run(requestService({ listingId: id, ...booking }), 'Request sent. Wait for a quote.')) navigate('/orders')
  }

  return (
    <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 pb-28 md:px-4 md:pb-4">
      <p className="hidden text-sm text-muted md:block"><Link to="/" className="text-ink">Home</Link> / <Link to={`/browse?type=${item.type}&category=${item.category}`} className="text-ink">{item.category}</Link> / {item.name}</p>

      {/* Phone: one column. Tablet: two. Desktop: photos, details, buy box. */}
      <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)]">
        <div className="-mx-3 -mt-4 min-w-0 bg-white p-0 md:mx-0 md:mt-0 md:rounded-3xl md:p-3"><Gallery key={item.id} item={item} /></div>

        <div className="flex min-w-0 flex-col gap-4 max-md:contents">
          <Card className="flex flex-col gap-2">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-xl font-bold tracking-tight md:text-3xl">{item.name}</h1>
              <SaveButton item={item} />
            </div>
            <div className="flex items-center gap-1.5"><Link to={`/business/${item.sellerId}`} className="text-sm font-semibold text-ink">{item.seller.name}</Link><VerifiedBadge seller={item.seller} size={18} /></div>
            <p className="text-sm text-muted">{item.rating ? <><Stars value={item.rating.average} /> {item.rating.average} ({item.rating.count})</> : 'No ratings yet'}</p>
            <div className={`border-t border-line pt-3 ${product ? 'lg:hidden' : ''}`}>{price}</div>
            {item.options && (
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">{item.options.label}{option && `: ${option}`}</legend>
                <div className="flex flex-wrap gap-2">
                  {item.options.values.map((v) => (
                    <button key={v} type="button" aria-pressed={option === v} onClick={() => choose({ option: v })} className={`min-h-11 min-w-11 rounded-full px-4 font-semibold ${option === v ? 'bg-ink text-white' : 'bg-field'}`}>{v}</button>
                  ))}
                </div>
              </fieldset>
            )}
            <h2 className="mt-2 font-bold">About this {product ? 'item' : 'service'}</h2>
            <p className="text-muted">{item.description}</p>
          </Card>
          <Card className="max-md:order-last md:bg-gradient-to-br md:from-[#f3f3f5] md:to-[#dcdee3]">
            <p className="font-bold">{item.seller.name}</p>
            <p className="text-sm text-muted">{item.seller.area}{item.seller.area === location && ' · Your estate'}</p>
            <p className={`text-sm font-semibold ${hours ? (hours.open ? 'text-ok' : 'text-held') : 'text-muted'}`}>{hours ? hours.label : 'By appointment'}</p>
            <p className="text-sm text-muted">Checked: {item.seller.checks.join(', ')}</p>
            <Link to={`/business/${item.sellerId}`} className="mt-2 inline-block text-sm font-semibold text-ink">View business and location{item.km != null && ` · ${item.km} km away`} ›</Link>
          </Card>
        </div>

        <aside aria-label={product ? 'Buy' : 'Book'} className="md:col-span-2 lg:sticky lg:top-36 lg:col-span-1">
          <Card className="flex flex-col gap-3 border border-line">
            {product ? (
              <>
                <div className="hidden lg:block">{price}</div>
                <p className="text-sm">Delivery {money(DELIVERY_FEE)} per order, by a verified rider</p>
                {hours && !hours.open && <p className="rounded-xl bg-field p-3 text-sm">{item.seller.name} is closed now. You can still order. They will see it when they open.</p>}
                <p className={`font-semibold ${item.stock > 3 ? 'text-ok' : 'text-held'}`}>{item.stock === 0 ? 'Out of stock' : item.stock <= 3 ? `Only ${item.stock} left` : `${item.stock} in stock`}</p>
                {item.stock > 0 && <Quantity value={qty} max={item.stock} onStep={(step) => choose({ qty: qty + step })} />}
                <div className="hidden flex-col gap-3 md:flex">
                  <Button disabled={item.stock === 0 || (item.options && !option)} onClick={() => addToCart(item, option, qty)}>
                    {item.options && !option ? `Choose a ${item.options.label.toLowerCase()}` : 'Add to cart'}
                  </Button>
                  <Button to="/cart" variant="secondary">View cart</Button>
                </div>
              </>
            ) : (
              <form onSubmit={book} className="flex flex-col gap-3">
                <h2 className="text-xl font-bold">Request a booking</h2>
                <Field label="Date" type="date" required min={new Date().toLocaleDateString('en-CA')} value={booking.date} onChange={set('date')} />
                <Field label="Where" required placeholder={location} value={booking.address} onChange={set('address')} />
                <Field label="What do you need?" as="textarea" required rows="3" value={booking.details} onChange={set('details')} />
                <p className="text-sm text-muted">You pay only after you accept the provider's quote.</p>
                <Button type="submit">Ask for a quote</Button>
              </form>
            )}
            <p className="rounded-xl bg-held-bg p-3 text-sm text-held">Money is held until you confirm, or {AUTO_RELEASE_HOURS} hours pass after {product ? 'delivery' : 'the job is done'} with no report. <Link to="/help" className="underline">How it works</Link></p>
          </Card>
        </aside>
      </div>

      {product && (
        <div className="fixed inset-x-0 bottom-[3.6rem] z-20 flex items-center gap-3 border-t border-line bg-white px-4 py-2 md:hidden">
          <div className="min-w-0">
            <p className="text-xl leading-tight font-bold">{money(item.price)}</p>
            <Link to="/cart" className="text-sm font-semibold text-ink">View cart</Link>
          </div>
          <Button className="flex-1" disabled={item.stock === 0 || (item.options && !option)} onClick={() => addToCart(item, option, qty)}>
            {item.options && !option ? `Choose a ${item.options.label.toLowerCase()}` : 'Add to cart'}
          </Button>
        </div>
      )}

      <section aria-label="Ratings and reviews">
        <h2 className="mb-3 text-xl font-bold tracking-tight">Ratings and reviews</h2>
        <ReviewList reviews={reviews.data} />
      </section>
      <Row title="You may also like" items={more.data?.items} />
    </div>
  )
}
