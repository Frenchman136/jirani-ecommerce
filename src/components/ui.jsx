import PageHero from './PageHero'
import { Link } from 'react-router-dom'
import { art } from '../art'
import SaveButton from './SaveButton'
import { useApp } from '../context/AppContext'
import { money } from '../config'
import { openStatus } from '../hours'
import VerifiedBadge from './VerifiedBadge'

// Buttons are rounded squares; round pills are kept for filters, tabs and tags so the two never look alike.
const styles = {
  primary: 'bg-brand text-white md:shadow-sm hover:bg-[#0f43a3]',
  accent: 'bg-accent text-[#16181d] md:shadow-sm hover:bg-[#e66d00]',
  secondary: 'bg-white text-ink ring-1 ring-inset ring-line hover:bg-field',
  danger: 'bg-white text-bad ring-1 ring-inset ring-bad/30 hover:bg-bad-bg',
}
const sizes = { md: 'min-h-9 rounded-lg px-4 md:min-h-10 md:px-5', sm: 'min-h-8 rounded-lg px-3 text-xs md:min-h-9 md:px-4 md:text-sm' }

export function Button({ to, variant = 'primary', size = 'md', className = '', ...props }) {
  const cls = `press inline-flex items-center justify-center gap-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-50 ${sizes[size]} ${styles[variant]} ${className}`
  return to ? <Link to={to} className={cls} {...props} /> : <button type="button" className={cls} {...props} />
}

export const Card = ({ className = '', ...props }) => <div className={`rounded-3xl bg-white p-5 ${className}`} {...props} />

export function Field({ label, as: Tag = 'input', children, ...props }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold">
      {label}
      <Tag className={`min-h-11 rounded-xl bg-field px-3 font-normal ${Tag === 'textarea' ? 'py-2' : ''}`} {...props}>{children}</Tag>
    </label>
  )
}

export const Page = ({ title, subtitle, narrow, image, tint, eyebrow, children }) => (
  <div className={`fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 md:px-4 md:py-6`}>
    {image
      ? <PageHero eyebrow={eyebrow} title={title} text={subtitle} image={image} tint={tint} />
      : <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="hidden text-muted md:block">{subtitle}</p>}
      </div>}
    {narrow ? <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">{children}</div> : children}
  </div>
)

export const Empty = ({ text, to, action }) => (
  <Card className="flex flex-col items-center gap-3 py-10 text-center text-muted">
    <p>{text}</p>
    {to && <Button to={to}>{action}</Button>}
  </Card>
)

export { default as Loading } from './Loading'
export const ErrorNote = ({ text }) => <p role="alert" className="rounded-xl bg-bad-bg p-4 text-bad">{text}</p>

const STATUS = {
  requested: ['Waiting for quote', 'held'], quoted: ['Quote ready', 'held'], paid: ['Paid, held', 'held'], accepted: ['Seller accepted', 'held'],
  assigned: ['Rider assigned', 'held'], in_transit: ['On the way', 'held'], delivered: ['Delivered, confirm', 'held'],
  booked: ['Booked, money held', 'held'], in_progress: ['Job in progress', 'held'], done: ['Job done, confirm', 'held'],
  released: ['Released', 'ok'], cancelled: ['Cancelled', 'bad'], refunded: ['Refunded', 'ok'], disputed: ['Problem reported', 'bad'],
  pending: ['Pending review', 'held'], open: ['Getting quotes', 'held'], filled: ['Filled', 'ok'], taken: ['Provider booked', 'ok'], closed: ['Closed', 'bad'], approved: ['Approved', 'ok'], rejected: ['Rejected', 'bad'],
}
const tones = { held: 'bg-held-bg text-held', ok: 'bg-ok-bg text-ok', bad: 'bg-bad-bg text-bad' }
export function Status({ value }) {
  const [label, tone] = STATUS[value] || [value, 'held']
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}>{label}</span>
}

const tints = ['from-[#f3f3f5] to-[#dcdee3]', 'from-[#fff1e3] to-[#ffe2c4]', 'from-[#ffe9d6] to-[#ffdcb8]', 'from-[#f3f3f5] to-[#dcdee3]']
const tintOf = (id) => tints[[...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 4]

const BIG = new Set(['cement', 'tools', 'bread-loaf', 'tablet', 'car-batteries', 'charger-set', 'powerbank', 'earphones-blue', 'veh-boda', 'veh-taxi', 'veh-pickup', 'veh-truck', 'washer', 'cleaning-bucket', 'paint-cans', 'electrical', 'pipes', 'headphones-jbl', 'smartwatch', 'bag-black', 'appliances', 'cleaners', 'wood-furniture', 'quilts', 'kitchen-set', 'eggs', 'beef']) // cut-out photos fill more of the card than the small icons
// Uses item.photo (a URL from the backend) when there is one, otherwise the stand-in artwork.
export const Picture = ({ item, className = '' }) => (
  <div className={`flex items-center justify-center overflow-hidden bg-gradient-to-br ${tintOf(item.id)} ${className}`}>
    {item.photo
      ? <img src={item.photo} alt={item.name} className="size-full object-cover" />
      : item.art?.startsWith('ph-')
        ? <img src={art(item.art)} alt="" className="size-full object-cover" />
        : <img src={art(item.art)} alt="" className={`max-h-52 object-contain drop-shadow-xl tilt ${item.art?.length > 0 && BIG.has(item.art) ? 'h-4/5' : 'h-3/5'}`} />}
  </div>
)

export function ListingCard({ item }) {
  const { addToCart, location } = useApp()
  const hours = openStatus(item.seller.hours)
  const service = item.type === 'service'
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-line transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <SaveButton item={item} className="absolute top-2 right-2 z-[1] !size-9" />
      {item.off > 0 && <span className="absolute top-2 left-2 z-[1] rounded-full bg-ok px-2 py-1 text-xs font-bold text-white">-{item.off}%</span>}
      <Link to={`/listing/${item.id}`}>
        <Picture item={item} className="aspect-[4/3]" />
        <div className="px-3 pt-2.5">
          <p className="line-clamp-2 text-sm font-semibold md:truncate md:text-base">{item.name}</p>
          <p className="flex items-center gap-1 truncate text-xs text-muted"><span className="truncate">{item.seller.name}</span><VerifiedBadge seller={item.seller} size={14} /><span className="shrink-0">{item.km != null && `· ${item.km} km`}</span></p>
          <p className="hidden truncate text-xs text-muted md:block">
            {item.seller.area}
            {item.seller.area === location && <span className="font-semibold text-ok"> · Your estate</span>}
            {hours && <span className={`font-semibold ${hours.open ? 'text-ok' : 'text-held'}`}> · {hours.open ? 'Open' : 'Closed'}</span>}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs">{item.rating && <span className="text-ink">★ {item.rating.average} ({item.rating.count})</span>}</p>
        </div>
      </Link>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 px-3 pt-1.5 pb-3">
        <span className="text-lg font-bold">{service && <span className="text-xs font-normal text-muted">From </span>}{money(item.price)}{item.wasPrice && <span className="block sm:inline sm:ml-2"><s className="text-xs font-normal text-muted">{money(item.wasPrice)}</s></span>}</span>
        {service
          ? <Button to={`/listing/${item.id}`} variant="secondary" size="sm">Book</Button>
          : item.stock === 0 ? <span className="flex min-h-11 items-center text-sm font-semibold text-held">Sold out</span>
            : item.options ? <Button to={`/listing/${item.id}`} variant="secondary" size="sm">Choose</Button>
              : <Button onClick={() => addToCart(item)} size="sm" aria-label={`Add ${item.name} to cart`}>Add</Button>}
      </div>
    </article>
  )
}

// With a side menu beside it the grid has three columns; on full-width pages it has four.
export const Grid = ({ items, wide }) => (
  <div className={`grid grid-cols-2 gap-3 md:gap-4 ${wide ? 'md:grid-cols-3 lg:grid-cols-4' : 'lg:grid-cols-3 2xl:grid-cols-4'}`}>
    {items.map((item, i) => (
      // Cards arrive one after another; the wait is capped so later ones are not slow.
      <div key={item.id} className="rise flex min-w-0 [&>article]:w-full" style={{ animationDelay: `${(i % 8) * 40}ms` }}><ListingCard item={item} /></div>
    ))}
  </div>
)

// Supplier-style listing: one row per product, built for comparing price, stock and distance.
export function ListingRow({ item }) {
  const { addToCart, location } = useApp()
  const hours = openStatus(item.seller.hours)
  const low = item.stock != null && item.stock > 0 && item.stock <= 10
  return (
    <article className="group relative flex items-center gap-3 p-3 sm:gap-4">
      <Link to={`/listing/${item.id}`} className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
        <Picture item={item} className="size-20 shrink-0 rounded-2xl sm:size-24" />
        <span className="min-w-0">
          <span className="block truncate font-semibold">{item.name}</span>
          <span className="block truncate text-sm text-muted">{[item.category, item.attrs?.kind].filter(Boolean).join(' · ')}</span>
          <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1">{item.seller.name}<VerifiedBadge seller={item.seller} size={14} />{item.km != null && ` · ${item.km} km`}</span>
            {item.seller.area === location && <span className="font-semibold text-ok">Your estate</span>}
            {hours && <span className={`font-semibold ${hours.open ? 'text-ok' : 'text-held'}`}>{hours.open ? 'Open' : 'Closed'}</span>}
          </span>
          <span className={`mt-1 block text-xs font-semibold ${item.stock === 0 ? 'text-held' : low ? 'text-held' : 'text-ok'}`}>{item.stock === 0 ? 'Sold out' : low ? `Only ${item.stock} left` : 'In stock'}</span>
        </span>
      </Link>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="text-lg font-bold">{money(item.price)}{item.wasPrice && <> <s className="text-sm font-normal text-muted">{money(item.wasPrice)}</s></>}</span>
        {item.stock === 0 ? null : item.options
          ? <Button to={`/listing/${item.id}`} variant="secondary" size="sm">Choose</Button>
          : <Button onClick={() => addToCart(item)} size="sm" aria-label={`Add ${item.name} to cart`}>Add</Button>}
      </div>
    </article>
  )
}

export const List = ({ items }) => (
  <div className="divide-y divide-line overflow-hidden rounded-3xl bg-white ring-1 ring-line">
    {items.map((item) => <ListingRow key={item.id} item={item} />)}
  </div>
)
