// The ONLY file the pages use to read or change data.
// Backend team: replace each function body with a fetch() call. See API.md.
// The rules below exist so the demo behaves correctly. The server must enforce them itself.
import { getDb, save, resetDb } from './mockDb'
import { openStatus, validHours } from '../hours'
import { km } from '../geo'
import { AUTO_RELEASE_HOURS, DELIVERY_FEE, MAX_PHOTOS, MALL_RADIUS_KM, RIDE_TYPES, fareFor, rateOf, PAGE_SIZE, PLACES, SERVICE_CATEGORIES, GROUPS, ESTATES, money } from '../config'

const wait = (value) => new Promise((r) => setTimeout(() => r(structuredClone(value)), 120))
const uid = (p) => p + Math.random().toString(36).slice(2, 8)
const fail = (msg) => Promise.reject(new Error(msg))
const me = () => { const db = getDb(); return db.user && db.users[db.user.phone] }
const find = (list, id) => getDb()[list].find((x) => x.id === id)
// Home and mobile businesses only ever expose a rounded position (about 1 km).
const publicSeller = (s) => {
  if (!s || s.premises === 'shop' || !s.position) return s
  const { landmark, ...rest } = s
  return { ...rest, position: s.position.map((n) => Math.round(n * 100) / 100) }
}
const distanceKm = ([a, b], [c, d]) => {
  const rad = (n) => (n * Math.PI) / 180
  const h = Math.sin(rad(c - a) / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(rad(d - b) / 2) ** 2
  return Math.round(12742 * Math.asin(Math.sqrt(h)) * 10) / 10
}
const average = (list) => (list.length ? { average: Math.round((list.reduce((s, r) => s + r.stars, 0) / list.length) * 10) / 10, count: list.length } : null)
const ratingOf = (sellerId) => average(getDb().reviews.filter((r) => r.sellerId === sellerId))
const withSeller = (l) => ({ ...l, seller: l.type === 'ride' ? { name: 'Jirani Rides', rating: null } : { ...publicSeller(find('sellers', l.sellerId)), rating: ratingOf(l.sellerId) } })
// ---- Promotions. The seller sets a percentage off for a few days; buyers see the lower price with the old one crossed out. ----
const todayStr = () => new Date().toISOString().slice(0, 10)
const promoActive = (l) => !!l.promo && l.promo.until >= todayStr()
const salePrice = (l) => (promoActive(l) ? Math.round(l.price * (100 - l.promo.percent) / 100) : l.price)
const LOW_STOCK = 3
const priced = (l) => (promoActive(l) ? { ...l, price: salePrice(l), wasPrice: l.price, off: l.promo.percent, promoUntil: l.promo.until } : l)
const withDistance = (l, near) => {
  const item = withSeller(priced(l))
  const from = PLACES[near]
  return { ...item, rating: average(getDb().reviews.filter((r) => r.listingId === l.id)), km: from && item.seller.position ? distanceKm(from, item.seller.position) : null }
}
const commit = (value) => { save(); return wait(value) }
// Every status change is dated, for the money tracker.
const setStatus = (o, status) => { o.status = status; if (status === 'refunded') walletRefund(o); (o.history ||= []).push({ status, at: new Date().toISOString() }); announce(o, status) }

// ---- Customer wallet. A ledger of top-ups, payments and refunds; the balance is the sum. ----
const ledger = () => (getDb().walletTx ||= [])
const balanceOf = (userId) => ledger().filter((t) => t.userId === userId).reduce((s, t) => s + t.amount, 0)
const addTx = (userId, kind, amount, label, orderId = null) => ledger().unshift({ id: uid('w'), userId, kind, amount, label, orderId, at: new Date().toISOString() })
const walletRefund = (o) => { if (o.paidWith === 'wallet' && !o.refunded) { o.refunded = true; addTx(o.customerId, 'refund', o.total, `Refund: ${o.lines[0].name}`, o.id) } }
const payFromWallet = (total, label) => {
  if (balanceOf(me().id) < total) return false
  addTx(me().id, 'payment', -total, label)
  return true
}
export function getCustomerWallet() {
  if (!me()) return fail('Sign in first')
  return wait({ balance: balanceOf(me().id), history: ledger().filter((t) => t.userId === me().id).slice(0, 50) })
}
export function topUp({ amount, mpesa }) {
  if (!me()) return fail('Sign in first')
  const n = Number(amount)
  if (!Number.isInteger(n) || n < 10 || n > 150000) return fail('Enter an amount from KSh 10 to KSh 150,000')
  if (!/^0[17]\d{8}$/.test(String(mpesa).replace(/\s/g, ''))) return fail('Enter your M-Pesa number, like 0712345678')
  // Simulated. The real version starts an M-Pesa prompt and credits the wallet when the callback arrives.
  addTx(me().id, 'topup', n, `Added from M-Pesa ${String(mpesa).replace(/\s/g, '')}`)
  return commit(null)
}

// ---- Notifications. A real backend creates these on the server and also sends SMS or push. ----
const notifications = () => (getDb().notifications ||= [])
const notify = (userId, text, to) => { if (userId) notifications().unshift({ id: uid('n'), userId, text, to, at: new Date().toISOString(), read: false }) }
const userOfSeller = (sellerId) => Object.values(getDb().users).find((u) => u.sellerId === sellerId)?.id
function announce(o, status) {
  const name = o.lines[0]?.name || 'your order'
  const total = money(o.total || 0)
  const link = `/orders/${o.id}`
  const buyer = (text) => notify(o.customerId, text, link)
  const seller = (text, to = '/dashboard') => notify(userOfSeller(o.sellerId), text, to)
  if (o.type === 'ride') {
    const ride = { paid: () => {}, assigned: () => buyer(`A driver is coming for your ${o.lines[0].name}. Keep your trip PIN ready.`), in_transit: () => buyer('Your trip has started.'), delivered: () => buyer(`You have arrived. Confirm the trip, or report a problem. The money releases by itself in ${AUTO_RELEASE_HOURS} hours.`), released: () => notify(o.riderId, `${money(o.total)} for your trip was released.`, '/transport'), refunded: () => buyer(`${total} is being returned to you for your ride.`), disputed: () => buyer(`Your report was received. ${total} is frozen while we review it.`) }
    return ride[status]?.()
  }
  const said = {
    paid: () => seller(`New paid order: ${name}. ${total} is held for you. Accept it to start.`),
    requested: () => seller(`New request for ${name}. Send a quote.`),
    quoted: () => buyer(`You received a quote of ${total} for ${name}.`),
    booked: () => seller(`${name} is booked and paid. ${total} is held for you.`),
    accepted: () => buyer(`${o.type === 'product' ? 'The seller accepted' : 'Your booking is accepted:'} ${name}. A rider will be assigned.`),
    assigned: () => { buyer(`A rider is assigned to ${name}.`); seller(`A rider will pick up ${name}.`) },
    in_transit: () => buyer(`${name} is on the way. Keep your delivery code ready.`),
    in_progress: () => buyer(`Work has started on ${name}.`),
    delivered: () => buyer(`${name} was delivered. Confirm you are satisfied, or report a problem. The money releases by itself in ${AUTO_RELEASE_HOURS} hours.`),
    done: () => buyer(`The job ${name} is done. Confirm you are satisfied, or report a problem. The money releases by itself in ${AUTO_RELEASE_HOURS} hours.`),
    released: () => seller(`${money(o.total - (o.type === 'product' ? DELIVERY_FEE : 0))} was released to your wallet for ${name}.`, '/wallet'),
    refunded: () => { buyer(`${total} is being returned to you for ${name}.`); seller(`The order for ${name} was refunded.`) },
    cancelled: () => seller(`The request for ${name} was cancelled.`),
    disputed: () => { buyer(`Your report was received. ${total} is frozen while we review it.`); seller(`A problem was reported on ${name}. The payment is frozen.`) },
  }
  said[status]?.()
}
export function getNotifications() {
  return wait(notifications().filter((n) => n.userId === me()?.id).slice(0, 50))
}
export function markNotificationsRead(id) {
  notifications().forEach((n) => { if (n.userId === me()?.id && (!id || n.id === id)) n.read = true })
  window.dispatchEvent(new Event('jirani-notifications')) // lets the bell update at once
  return commit(null)
}
const releaseTime = () => new Date(Date.now() + AUTO_RELEASE_HOURS * 3600e3).toISOString()

// ---- Auth and roles ----
export const getMe = () => wait(me())
export function signIn({ name, phone }) {
  const db = getDb()
  db.users[phone] ||= { id: 'u-' + phone, name, phone, roles: ['customer'], sellerId: null }
  db.user = db.users[phone]
  return commit(db.user)
}
export function signOut() { getDb().user = null; return commit(null) }
export const resetDemo = () => { resetDb(); return wait(null) }

// ---- Verification ----
export function apply({ role, businessName, documents, location, vehicle, plate }) {
  if (!me()) return fail('Sign in first')
  const db = getDb()
  if (db.applications.some((a) => a.userId === me().id && a.role === role && a.status !== 'rejected')) return fail('You already applied for this role')
  if (role !== 'transporter' && !location?.position) return fail('Add your business location')
  if (role !== 'transporter' && !ESTATES.includes(location.area)) return fail('Choose your estate')
  if (role === 'transporter' && (!vehicle || !plate?.trim())) return fail('Add your vehicle and number plate')
  const app = { id: uid('a'), userId: me().id, role, businessName, documents, location, vehicle, plate: plate?.trim().toUpperCase(), status: 'pending' }
  db.applications.push(app)
  return commit(app)
}
export const getApplications = () => wait(getDb().applications) // admin
export const getMyApplications = () => wait(getDb().applications.filter((a) => a.userId === me()?.id))
export function reviewApplication(id, approve) {
  const db = getDb()
  const app = find('applications', id)
  app.status = approve ? 'approved' : 'rejected'
  notify(app.userId, approve ? `Your ${app.role} application was approved. You can start now.` : `Your ${app.role} application was not approved.`, approve ? '/account' : '/join')
  const user = Object.values(db.users).find((u) => u.id === app.userId)
  if (approve && user) {
    if (!user.roles.includes(app.role)) user.roles.push(app.role)
    if (app.role === 'transporter') user.rider = { vehicle: app.vehicle, plate: app.plate, area: ESTATES.includes(app.location) ? app.location : 'Dandora Phase 1' }
    if (app.role !== 'transporter' && !user.sellerId) {
      user.sellerId = uid('s')
      db.sellers.push({ id: user.sellerId, ...app.location, radiusKm: 5, name: app.businessName, checks: ['Phone', 'National ID'] })
    }
  }
  return commit(app)
}

// ---- Listings ----
const sorts = { near: (a, b) => (a.km ?? 1e9) - (b.km ?? 1e9), low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price }
const activeListings = () => getDb().listings.filter((l) => l.active)

// The server should do this filtering, sorting and paging.
export function getListings({ type, category, group, attrs, open, q = '', sort = 'near', near, sellerId, exclude, ids, min, max, rating, within, page = 1, pageSize = PAGE_SIZE } = {}) {
  const text = q.toLowerCase()
  const all = activeListings()
    .filter((l) => (!type || l.type === type) && (!category || l.category === category) && (!group || GROUPS.find((g) => g.id === group)?.categories.includes(l.category)) && Object.entries(attrs || {}).every(([k, v]) => !v || l.attrs?.[k] === v) && (!sellerId || l.sellerId === sellerId) && l.id !== exclude && (!ids || ids.includes(l.id)))
    .filter((l) => (!min || l.price >= Number(min)) && (!max || l.price <= Number(max)))
    .map((l) => withDistance(l, near))
    .filter((l) => `${l.name} ${l.category} ${l.seller.name}`.toLowerCase().includes(text))
    .filter((l) => !open || openStatus(l.seller.hours)?.open)
    .filter((l) => (!rating || (l.rating?.average ?? 0) >= Number(rating)) && (!within || (l.km != null && l.km <= Number(within))))
    .sort(sorts[sort])
  return wait({ items: all.slice((page - 1) * pageSize, page * pageSize), total: all.length })
}
// Groups with their categories and how many listings each has. Empty categories are left out.
export function getCategoryTree() {
  const items = activeListings()
  return wait(GROUPS.map((g) => ({ ...g, count: items.filter((l) => g.categories.includes(l.category)).length, categories: g.categories.map((name) => {
    const inCategory = items.filter((l) => l.category === name)
    const sub = g.filters.find((f) => f.sub)
    // Third level: the values of the group's "sub" filter that this category really has.
    const subs = sub ? sub.values.map((v) => ({ name: v, count: inCategory.filter((l) => l.attrs?.[sub.key] === v).length })).filter((s) => s.count) : []
    return { name, count: inCategory.length, subs }
  }).filter((c) => c.count), subKey: g.filters.find((f) => f.sub)?.key || null })).filter((g) => g.count))
}
export const getCategories = (type) => wait([...new Set(activeListings().filter((l) => !type || l.type === type).map((l) => l.category))])
export function getSuggestions(q) {
  const text = q.trim().toLowerCase()
  if (text.length < 2) return wait([])
  const items = activeListings()
  const matches = (value) => value.toLowerCase().includes(text)
  const categories = [...new Map(items.filter((l) => matches(l.category)).map((l) => [l.category, l])).values()]
    .map((l) => ({ kind: 'Category', label: l.category, to: `/browse?type=${l.type}&category=${encodeURIComponent(l.category)}` }))
  const listings = items.filter((l) => matches(l.name)).map((l) => ({ kind: l.type === 'service' ? 'Service' : 'Product', label: l.name, to: `/listing/${l.id}` }))
  const businesses = getDb().sellers.filter((s) => matches(s.name)).map((s) => ({ kind: 'Business', label: s.name, to: `/business/${s.id}` }))
  return wait([...categories, ...listings, ...businesses].slice(0, 7))
}
export function getListing(id, near) {
  const l = find('listings', id)
  return l?.active && !l.deleted ? wait(withDistance(l, near)) : fail('This listing is no longer available')
}
export function getBusiness(id) {
  const s = find('sellers', id)
  if (!s) return fail('Business not found')
  const completed = (s.completedBase || 0) + getDb().orders.filter((o) => o.sellerId === id && o.status === 'released').length
  return wait({ ...publicSeller(s), rating: ratingOf(id), completed })
}
export function updateHours(hours) {
  if (!me()?.sellerId) return fail('Only verified businesses have opening hours')
  if (!validHours(hours)) return fail('Closing time must be after opening time')
  find('sellers', me().sellerId).hours = hours
  return commit(null)
}
export function updateStorefront({ bio = '', logo }) {
  if (!me()?.sellerId) return fail('Only verified businesses have a storefront')
  const s = find('sellers', me().sellerId)
  const before = { bio: s.bio, logo: s.logo }
  s.bio = bio.trim().slice(0, 300)
  if (logo !== undefined) s.logo = logo
  if (!save()) { Object.assign(s, before); return fail(NO_SPACE) }
  return wait(null)
}
// DEMO ONLY (admin): our team visited a business.
export const getBusinesses = () => wait(getDb().sellers.map(({ id, name, checks, area }) => ({ id, name, checks, area })))
export function setVisited(id, visited) {
  const s = find('sellers', id)
  s.checks = s.checks.filter((c) => c !== 'Visited by our team')
  if (visited) s.checks.push('Visited by our team')
  return commit(null)
}
// ---- Jobs (vacancies). People apply; the site never holds wages. ----
export const VACANCY_KINDS = ['Full-time', 'Part-time', 'Casual', 'Contract']
const vacancies = () => (getDb().vacancies ||= [])
const publicVacancy = (v, near) => {
  const { applications, ownerId, days, ...rest } = v
  const seller = v.sellerId && find('sellers', v.sellerId)
  return {
    ...rest,
    postedAt: v.postedAt || new Date(Date.now() - (days || 0) * 864e5).toISOString(),
    checks: seller?.checks || [],
    distanceKm: near && PLACES[near] && PLACES[v.area] ? Math.round(km(PLACES[near], PLACES[v.area]) * 10) / 10 : null,
    applied: applications.some((a) => a.userId === me()?.id),
    mine: !!ownerId && ownerId === me()?.id,
  }
}
export function getVacancies({ q = '', kind, near } = {}) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const list = vacancies().filter((v) => v.status === 'open' && (!kind || v.kind === kind) && words.every((w) => `${v.title} ${v.employer} ${v.area} ${v.description}`.toLowerCase().includes(w)))
    .map((v) => publicVacancy(v, near))
  return wait(list.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999) || new Date(b.postedAt) - new Date(a.postedAt)))
}

// ---- Virtual malls ----
// A mall is a place (here: each estate) plus a radius. Everything inside the radius belongs to it.
// The backend should store malls and their members instead of working them out on every request.
const mallId = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const mallOf = (estate) => ({ id: mallId(estate), name: `${estate} Market`, estate, centre: PLACES[estate], radiusKm: MALL_RADIUS_KM })
const inMall = (m, position) => !!position && km(m.centre, position) <= m.radiusKm
const mallSellers = (m) => getDb().sellers.filter((s) => inMall(m, s.position))
function mallSummary(m, near) {
  const sellers = mallSellers(m)
  const ids = new Set(sellers.map((s) => s.id))
  const listings = activeListings().filter((l) => ids.has(l.sellerId))
  const ratings = getDb().reviews.filter((r) => ids.has(r.sellerId))
  return {
    ...m,
    km: near && PLACES[near] ? Math.round(km(PLACES[near], m.centre) * 10) / 10 : null,
    stores: sellers.length,
    eventCount: (getDb().events || SEED_EVENTS.map((e) => ({ ...e, date: new Date(Date.now() + e.inDays * DAY).toISOString().slice(0, 10) }))).filter((e) => e.date >= new Date().toISOString().slice(0, 10) && PLACES[e.area] && km(m.centre, PLACES[e.area]) <= m.radiusKm).length,
    preview: [...new Set(listings.map((l) => l.art))].slice(0, 3),
    products: listings.filter((l) => l.type === 'product').length,
    services: listings.filter((l) => l.type === 'service').length,
    openNow: sellers.filter((s) => openStatus(s.hours)?.open).length,
    jobs: vacancies().filter((v) => v.status === 'open' && (ids.has(v.sellerId) || (PLACES[v.area] && km(m.centre, PLACES[v.area]) <= m.radiusKm))).length,
    rating: average(ratings),
  }
}
export function getMalls({ near, within } = {}) {
  const list = ESTATES.map((e) => mallSummary(mallOf(e), near)).filter((m) => m.stores > 0 && (!within || (m.km != null && m.km <= Number(within))))
  return wait(list.sort((a, b) => (a.km ?? 999) - (b.km ?? 999)))
}
export function getMall(id, near) {
  const estate = ESTATES.find((e) => mallId(e) === id)
  if (!estate) return fail('This market was not found')
  const m = mallOf(estate)
  const sellers = mallSellers(m)
  const ids = new Set(sellers.map((s) => s.id))
  const listings = activeListings().filter((l) => ids.has(l.sellerId)).map((l) => withDistance(l, near))
  const shops = sellers.map((s) => ({ ...publicSeller(s), rating: ratingOf(s.id), open: openStatus(s.hours), items: listings.filter((l) => l.sellerId === s.id).length, km: near && PLACES[near] && s.position ? distanceKm(PLACES[near], s.position) : null })).sort((a, b) => (a.km ?? 999) - (b.km ?? 999))
  const jobList = vacancies().filter((v) => v.status === 'open' && (ids.has(v.sellerId) || (PLACES[v.area] && km(m.centre, PLACES[v.area]) <= m.radiusKm))).map((v) => publicVacancy(v, near))
  const today = new Date().toISOString().slice(0, 10)
  const eventList = events().filter((e) => e.date >= today && PLACES[e.area] && km(m.centre, PLACES[e.area]) <= m.radiusKm).sort((a, b) => a.date.localeCompare(b.date)).map(publicEvent)
  return wait({ ...mallSummary(m, near), shops, listings, jobList, eventList })
}
// ---- Events and community. Open to any signed-in person. A real backend should moderate (report, remove). ----
const DAY = 86400000
const SEED_EVENTS = [
  { id: 'e1', area: 'Dandora Phase 2', title: 'Saturday farmers market', inDays: 6, time: '08:00', place: 'Phase 2 market ground', host: 'Soko Fresh', description: 'Fresh fruit, vegetables and eggs straight from local farmers. Come early for the best prices.', going: 48 },
  { id: 'e2', area: 'Dandora Phase 1', title: 'Free plumbing and wiring clinic', inDays: 9, time: '10:00', place: 'Community hall', host: 'Baraka Plumbing', description: 'Learn to spot leaks and unsafe wiring at home. Ask a verified technician your questions.', going: 21 },
  { id: 'e3', area: 'Kariobangi', title: 'Estate clean-up morning', inDays: 3, time: '07:30', place: 'Kariobangi North gate', host: 'Residents group', description: 'Bring gloves if you have them. Bags and tea provided.', going: 34 },
  { id: 'e4', area: 'Dandora Phase 3', title: 'Small business meet-up', inDays: 13, time: '15:00', place: 'Phase 3 social hall', host: 'Mama Njeri Supplies', description: 'Sellers, riders and service providers meet, swap contacts and share what works.', going: 17 },
  { id: 'e5', area: 'Langas', title: 'Back-to-school bazaar', inDays: 20, time: '09:00', place: 'Langas stage', host: 'Langas traders', description: 'Uniforms, shoes and stationery from local sellers.', going: 52 },
]
const events = () => (getDb().events ||= SEED_EVENTS.map((e) => ({ ...e, going: [], baseGoing: e.going, date: new Date(Date.now() + e.inDays * DAY).toISOString().slice(0, 10), ownerId: null })))
const publicEvent = (e) => ({ ...e, going: undefined, goingCount: e.baseGoing + e.going.length, imGoing: !!me() && e.going.includes(me().id), mine: !!me() && e.ownerId === me().id })
export function getEvents({ area } = {}) {
  const today = new Date().toISOString().slice(0, 10)
  return wait(events().filter((e) => e.date >= today && (!area || e.area === area)).sort((a, b) => a.date.localeCompare(b.date)).map(publicEvent))
}
export function postEvent({ title, date, time, area, place, description }) {
  if (!me()) return fail('Sign in first')
  if (!title?.trim() || !place?.trim() || !description?.trim()) return fail('Fill in the title, place and description')
  if (!ESTATES.includes(area)) return fail('Choose where it takes place')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < new Date().toISOString().slice(0, 10)) return fail('Choose a date that has not passed')
  if (!/^\d{2}:\d{2}$/.test(time)) return fail('Choose a start time')
  events().unshift({ id: uid('e'), area, title: title.trim(), date, time, place: place.trim(), host: me().name, description: description.trim(), going: [me().id], baseGoing: 0, ownerId: me().id })
  return commit(null)
}
export function toggleGoing(id) {
  if (!me()) return fail('Sign in first')
  const e = events().find((x) => x.id === id)
  if (!e) return fail('This event was not found')
  e.going = e.going.includes(me().id) ? e.going.filter((u) => u !== me().id) : [...e.going, me().id]
  return commit(null)
}
export function removeEvent(id) {
  const list = events()
  const i = list.findIndex((e) => e.id === id && e.ownerId === me()?.id)
  if (i < 0) return fail('You can only remove your own events')
  list.splice(i, 1)
  return commit(null)
}
export function getVacancy(id, near) {
  const v = find('vacancies', id)
  return v ? wait(publicVacancy(v, near)) : fail('This job was not found')
}
export function postVacancy({ title, kind, area, pay = '', description, employer, noFees }) {
  if (!me()) return fail('Sign in first')
  if (!title?.trim() || !description?.trim() || !employer?.trim()) return fail('Fill in the job title, employer and description')
  if (!VACANCY_KINDS.includes(kind)) return fail('Choose the type of job')
  if (!ESTATES.includes(area)) return fail('Choose where the work is')
  if (!noFees) return fail('Confirm that you will not charge applicants any fee')
  const v = { id: uid('v'), ownerId: me().id, sellerId: me().sellerId, employer: employer.trim(), title: title.trim(), kind, area, pay: pay.trim(), description: description.trim(), status: 'open', postedAt: new Date().toISOString(), applications: [] }
  vacancies().unshift(v)
  return commit(publicVacancy(v))
}
export function applyToVacancy(id, { message = '' }) {
  if (!me()) return fail('Sign in first')
  const v = find('vacancies', id)
  if (!v || v.status !== 'open') return fail('This job is closed')
  if (v.ownerId === me().id) return fail('You cannot apply to your own job')
  if (v.applications.some((a) => a.userId === me().id)) return fail('You already applied')
  v.applications.push({ id: uid('ap'), userId: me().id, name: me().name, phone: me().phone, message: message.trim().slice(0, 300), at: new Date().toISOString() })
  notify(v.ownerId, `${me().name} applied for ${v.title}.`, '/my-vacancies')
  return commit(null)
}
export const getMyVacancies = () => wait(vacancies().filter((v) => v.ownerId === me()?.id).map((v) => ({ ...publicVacancy(v), applications: v.applications })))
export function closeVacancy(id) {
  const v = vacancies().find((x) => x.id === id && x.ownerId === me()?.id)
  if (!v) return fail('Job not found')
  v.status = 'filled'
  return commit(null)
}

export function restock(id, qty) {
  const l = find('listings', id)
  if (!l || l.sellerId !== me()?.sellerId || l.stock == null) return fail('This listing was not found')
  if (!Number.isInteger(qty) || qty < 1 || qty > 10000) return fail('Enter how many to add')
  l.stock += qty
  return commit(null)
}
export function setPromo(id, { percent, days }) {
  const l = find('listings', id)
  if (!l || l.sellerId !== me()?.sellerId) return fail('This listing was not found')
  if (l.type !== 'product') return fail('Promotions are for products')
  if (percent === null) { delete l.promo; return commit(null) }
  if (![5, 10, 15, 20, 25, 30, 40, 50].includes(percent)) return fail('Choose a discount from 5% to 50%')
  if (![1, 3, 7, 14, 30].includes(days)) return fail('Choose how long it runs')
  l.promo = { percent, until: new Date(Date.now() + (days - 1) * 86400000).toISOString().slice(0, 10) }
  return commit(null)
}
export const getMyListings = () => wait(getDb().listings.filter((l) => l.sellerId === me()?.sellerId && !l.deleted))
const myListing = (id) => {
  const item = find('listings', id)
  return item && !item.deleted && item.sellerId === me()?.sellerId ? item : null
}
// Checks and tidies what the seller typed.
function clean(data, type) {
  const name = data.name?.trim()
  if (!name || !(Number(data.price) > 0)) return { error: 'Enter a name and a price above zero' }
  const product = type === 'product'
  const stock = product ? Number(data.stock) : null
  if (product && (data.stock === '' || !Number.isInteger(stock) || stock < 0)) return { error: 'Enter how many you have in stock' }
  const values = [...new Set(String(data.choices || '').split(',').map((v) => v.trim()).filter(Boolean))]
  const options = product && values.length ? { label: data.choiceLabel?.trim() || 'Option', values } : null
  const photos = (data.photos || []).slice(0, MAX_PHOTOS)
  const allowed = GROUPS.find((g) => g.categories.includes(data.category))
  if (!allowed || allowed.type !== type) return { error: 'Choose a category' }
  const attrs = Object.fromEntries(allowed.filters.map((f) => [f.key, f.values.includes(data.attrs?.[f.key]) ? data.attrs[f.key] : null]).filter(([, v]) => v))
  return { fields: { name, price: Number(data.price), category: data.category, attrs, description: data.description, stock, options, photos, photo: photos[0] || null } }
}
const NO_SPACE = 'Browser storage is full. Use fewer photos or reset the demo.'
export function updateListing(id, data) {
  const item = myListing(id)
  if (!item) return fail('You can only change your own listings')
  const { fields, error } = clean(data, item.type)
  if (error) return fail(error)
  const before = { ...item }
  Object.assign(item, fields)
  if (!save()) { Object.assign(item, before); return fail(NO_SPACE) }
  return wait(item)
}
export function setListingAvailable(id, active) {
  const item = myListing(id)
  if (!item) return fail('You can only change your own listings')
  item.active = active
  return commit(item)
}
// Kept in the database, hidden everywhere, so past orders and reviews stay intact.
export function deleteListing(id) {
  const item = myListing(id)
  if (!item) return fail('You can only delete your own listings')
  item.active = false
  item.deleted = true
  return commit(null)
}
export function createListing(data) {
  if (!me()?.sellerId) return fail('Only verified sellers and providers can list')
  const { fields, error } = clean(data, data.type)
  if (error) return fail(error)
  const item = { id: uid('l'), type: data.type, art: data.type === 'service' ? 'toolbox' : 'parcel', ...fields, sellerId: me().sellerId, active: true }
  getDb().listings.push(item)
  if (!save()) { getDb().listings.pop(); return fail(NO_SPACE) }
  return wait(item)
}

// ---- Orders and bookings ----
const newOrder = (extra) => {
  const order = { id: uid('o'), customerId: me().id, createdAt: new Date().toISOString(), messages: [], releaseAt: null, problem: null, ...extra }
  order.history = [{ status: order.status, at: order.createdAt }]
  getDb().orders.unshift(order)
  announce(order, order.status)
  return order
}
export function createProductOrder({ items, address, mpesa, area = null, payWith = 'mpesa' }) {
  if (!me()) return fail('Sign in first')
  if (items.some(({ id }) => !find('listings', id)?.active)) return fail('An item in your cart is no longer available. Remove it to continue.')
  if (items.some(({ id, price }) => salePrice(find('listings', id)) !== price)) return fail('A price has changed. Remove that item and add it again.')
  for (const { id, qty, option } of items) {
    const l = find('listings', id)
    if (!Number.isInteger(qty) || qty < 1) return fail('Check your quantities')
    if (l.options && !l.options.values.includes(option)) return fail(`Choose a ${l.options.label.toLowerCase()} for ${l.name} again`)
    const wanted = items.filter((i) => i.id === id).reduce((s, i) => s + i.qty, 0)
    if (l.stock != null && wanted > l.stock) return fail(`Only ${l.stock} of ${l.name} left`)
  }
  const lines = items.map(({ id, qty, option }) => {
    const l = find('listings', id)
    return { id, name: option ? `${l.name} (${l.options.label} ${option})` : l.name, price: salePrice(l), qty, sellerId: l.sellerId }
  })
  if (new Set(lines.map((l) => l.sellerId)).size !== 1) return fail('One seller per order')
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0) + DELIVERY_FEE
  if (payWith === 'wallet' && !payFromWallet(total, `Order: ${lines[0].name}`)) return fail('Not enough money in your wallet. Add money first.')
  // Simulated payment. The real version starts an M-Pesa prompt on the server.
  lines.forEach(({ id, qty }) => {
    const l = find('listings', id)
    if (l.stock == null) return
    l.stock -= qty
    const owner = userOfSeller(l.sellerId)
    if (l.stock === 0) notify(owner, `${l.name} is sold out. Add stock to sell it again.`, '/dashboard')
    else if (l.stock <= LOW_STOCK && l.stock + qty > LOW_STOCK) notify(owner, `Only ${l.stock} of ${l.name} left. Restock soon.`, '/dashboard')
  })
  return commit(newOrder({ type: 'product', sellerId: lines[0].sellerId, lines, total, address, mpesa, paidWith: payWith, status: 'paid', area: ESTATES.includes(area) ? area : null, code: String(Math.floor(1000 + Math.random() * 9000)), riderId: null }))
}
export function requestService({ listingId, date, address, details }) {
  if (!me()) return fail('Sign in first')
  const l = find('listings', listingId)
  if (!l?.active) return fail('This service is no longer available')
  return commit(newOrder({ type: 'service', sellerId: l.sellerId, lines: [{ id: l.id, name: l.name, price: l.price, qty: 1 }], total: null, date, address, details, status: 'requested' }))
}
export const getOrders = () => wait(getDb().orders.filter((o) => o.customerId === me()?.id).map(withSeller))
export const getSellerOrders = () => wait(getDb().orders.filter((o) => me()?.sellerId && o.sellerId === me().sellerId)
  // Sellers never see the delivery code. Bookings from posted jobs carry the job's photos.
  .map(({ code, ...o }) => ({ ...o, photos: o.requestId ? find('requests', o.requestId)?.photos : undefined })))
// ---- Riders. A real rider's vehicle and plate come from the application; the demo uses these. ----
const DEMO_RIDERS = [
  { name: 'Peter Otieno', vehicle: 'Motorbike', plate: 'KMGH 482X', phone: '0722 000 111', rating: 4.9, trips: 312 },
  { name: 'Hassan Abdi', vehicle: 'Motorbike', plate: 'KMFZ 117T', phone: '0733 000 222', rating: 4.8, trips: 187 },
  { name: 'Mercy Wambui', vehicle: 'Motorbike', plate: 'KMEA 905B', phone: '0711 000 333', rating: 4.9, trips: 244 },
]
export function riderOf(o) {
  if (!o.riderId) return null
  if (o.driver && DEMO_DRIVERS.some((d) => d.id === o.driverId)) return o.driver
  const user = Object.values(getDb().users).find((u) => u.id === o.riderId)
  const demo = DEMO_RIDERS[[...o.riderId].reduce((s, c) => s + c.charCodeAt(0), 0) % DEMO_RIDERS.length]
  const mine = getDb().orders.filter((x) => x.riderId === o.riderId && ['delivered', 'released'].includes(x.status)).length
  return user?.rider
    ? { name: user.name, phone: user.phone, vehicle: user.rider.vehicle, plate: user.rider.plate, rating: null, trips: mine }
    : { ...demo, name: user?.name && user.roles?.includes('transporter') ? user.name : demo.name }
}
// Straight-line distance from the shop to the customer's estate, when both are known.
const routeOf = (o) => {
  if (o.type === 'ride') return o.route
  const from = find('sellers', o.sellerId)
  const a = from?.position, b = o.area && PLACES[o.area]
  return { from: from?.area || null, to: o.area || null, km: a && b ? Math.round(km(a, b) * 10) / 10 : null }
}
const withDelivery = (o) => ({ ...withSeller(o), pendingDriver: o.type === 'ride' && o.status === 'paid' && o.driver ? { name: o.driver.name, vehicle: o.driver.vehicle, plate: o.driver.plate, rating: o.driver.rating, trips: o.driver.trips } : null, rider: riderOf(o), route: routeOf(o), fee: o.type === 'ride' ? o.total : DELIVERY_FEE })

export function getOrder(id) {
  const o = find('orders', id)
  return o ? wait(withDelivery(o)) : fail('Order not found')
}

// ---- Rides (boda, taxi, pickup, truck) ----
const roadKm = (a, b) => (PLACES[a] && PLACES[b] ? Math.max(0.5, Math.round(km(PLACES[a], PLACES[b]) * 1.3 * 10) / 10) : 1)
export function quoteRide({ type, from, to }) {
  if (!RIDE_TYPES.some((t) => t.id === type) || !ESTATES.includes(from) || !ESTATES.includes(to)) return fail('Choose a vehicle, pickup and drop-off')
  const distance = roadKm(from, to)
  return wait({ km: distance, fare: fareFor(type, distance) })
}
// Drivers a passenger can pick from. Demo drivers are always online; real transporters appear while their Online switch is on.
const DEMO_DRIVERS = [
  { id: 'd1', m: 1.0, name: 'Peter Otieno', vehicle: 'Motorbike', plate: 'KMGH 482X', phone: '0722 000 111', rating: 4.9, trips: 312, area: 'Dandora Phase 2' },
  { id: 'd2', m: 0.9, name: 'Hassan Abdi', vehicle: 'Motorbike', plate: 'KMFZ 117T', phone: '0733 000 222', rating: 4.8, trips: 187, area: 'Dandora Phase 1' },
  { id: 'd3', m: 1.1, name: 'Mercy Wambui', vehicle: 'Motorbike', plate: 'KMEA 905B', phone: '0711 000 333', rating: 4.9, trips: 244, area: 'Kariobangi' },
  { id: 'd4', m: 1.0, name: 'John Kamau', vehicle: 'Car', plate: 'KDB 214C', phone: '0722 000 444', rating: 4.8, trips: 540, area: 'Dandora Phase 3' },
  { id: 'd5', m: 1.2, name: 'Grace Achieng', vehicle: 'Car', plate: 'KDD 903F', phone: '0733 000 555', rating: 4.9, trips: 221, area: 'Kariobangi' },
  { id: 'd6', m: 1.0, name: 'Samuel Mutua', vehicle: 'Pickup', plate: 'KCZ 556M', phone: '0711 000 666', rating: 4.7, trips: 98, area: 'Dandora Phase 2' },
  { id: 'd7', m: 1.1, name: 'Joseph Kiprop', vehicle: 'Truck', plate: 'KDA 340T', phone: '0722 000 777', rating: 4.6, trips: 64, area: 'Dandora Phase 4' },
  { id: 'd8', m: 0.85, name: 'Brian Odhiambo', vehicle: 'Motorbike', plate: 'KMGT 220D', phone: '0711 000 888', rating: 4.7, trips: 129, area: 'Dandora Phase 3' },
  { id: 'd9', m: 0.9, name: 'Lucy Njoki', vehicle: 'Car', plate: 'KDC 671H', phone: '0733 000 999', rating: 4.8, trips: 305, area: 'Dandora Phase 1' },
  { id: 'd10', m: 1.15, name: 'Daniel Mwangi', vehicle: 'Pickup', plate: 'KDE 118P', phone: '0722 000 101', rating: 4.8, trips: 142, area: 'Kariobangi' },
  { id: 'd11', m: 0.95, name: 'Abdi Hussein', vehicle: 'Truck', plate: 'KDD 452K', phone: '0733 000 202', rating: 4.7, trips: 88, area: 'Dandora Phase 2' },
]
const driverList = (type, from) => {
  const t = RIDE_TYPES.find((r) => r.id === type)
  if (!t || !ESTATES.includes(from)) return []
  const real = Object.values(getDb().users).filter((u) => u.rider && u.online !== false && u.id !== me()?.id && t.vehicles.includes(u.rider.vehicle))
    .map((u) => ({ id: u.id, name: u.name, vehicle: u.rider.vehicle, plate: u.rider.plate, phone: u.phone, rating: null, trips: getDb().orders.filter((x) => x.riderId === u.id && x.status === 'released').length, area: u.rider.area || 'Dandora Phase 1', rate: u.rider.rate, real: true }))
  return [...DEMO_DRIVERS.filter((d) => t.vehicles.includes(d.vehicle)), ...real]
    .map((d) => { const away = d.area === from ? 0.3 : roadKm(d.area, from); return { ...d, rate: d.rate || rateOf(type, d.m || 1), kmAway: away, etaMin: Math.max(2, Math.round(away * 4) + 2) } })
    .sort((a, b) => a.kmAway - b.kmAway)
}
// With `to`, each driver comes back with their own fare for that trip. Without it, only their minimum.
export const getDrivers = ({ type, from, to }) => {
  const dist = ESTATES.includes(to) ? roadKm(from, to) : null
  return wait(driverList(type, from).map(({ phone, m, ...d }) => ({ ...d, minFare: d.rate.min, ...(dist != null ? { km: dist, fare: fareFor(type, dist, d.rate) } : {}) })))
}
// A driver sets the prices they charge. Backend: validate and store on the driver profile; the server always recomputes the fare.
export function setRates({ base, perKm, min }) {
  const u = me()
  if (!u?.rider) return fail('Only drivers set prices')
  const b = Number(base), k = Number(perKm), m = Number(min)
  if (![b, k, m].every(Number.isFinite)) return fail('Enter numbers for all three prices')
  if (b < 0 || b > 5000) return fail('Starting fare must be between 0 and 5,000')
  if (k < 5 || k > 1000) return fail('Price per km must be between 5 and 1,000')
  if (m < 20 || m > 20000) return fail('Minimum fare must be between 20 and 20,000')
  u.rider.rate = { base: Math.round(b), perKm: Math.round(k), min: Math.round(m) }
  return commit(u.rider.rate)
}

export function requestRide({ type, from, to, details = '', mpesa, driverId, payWith = 'mpesa' }) {
  if (!me()) return fail('Sign in first')
  if (payWith === 'mpesa' && !/^0[17]\d{8}$/.test(String(mpesa).replace(/\s/g, ''))) return fail('Enter your M-Pesa number, like 0712345678')
  if (from === to && !details.trim()) return fail('Add a landmark so the driver can tell the two places apart')
  const t = RIDE_TYPES.find((r) => r.id === type)
  if (!t || !ESTATES.includes(from) || !ESTATES.includes(to)) return fail('Choose a vehicle, pickup and drop-off')
  const distance = roadKm(from, to)
  const driver = driverList(type, from).find((d) => d.id === driverId)
  if (!driver) return fail('Choose an available driver')
  const fare = fareFor(type, distance, driver.rate)
  if (payWith === 'wallet' && !payFromWallet(fare, `Ride: ${t.label}`)) return fail('Not enough money in your wallet. Add money first.')
  // Simulated payment: the fare is held until the passenger confirms the trip.
  if (driver.real) notify(driver.id, `New ride request: ${from} to ${to}. Accept or decline.`, '/transport')
  return commit(newOrder({ type: 'ride', rideType: type, sellerId: null, lines: [{ id: type, name: `${t.label}: ${from} to ${to}`, price: fare, qty: 1 }], total: fare, address: details.trim(), route: { from, to, km: distance }, mpesa, paidWith: payWith, driverId: driver.id, driver: { name: driver.name, vehicle: driver.vehicle, plate: driver.plate, phone: driver.phone, rating: driver.rating, trips: driver.trips }, status: 'paid', code: String(Math.floor(1000 + Math.random() * 9000)), riderId: null }))
}
export const setOnline = (on) => { me().online = !!on; return commit(null) }
export function getRides() {
  const u = me()
  const mine = u?.rider?.vehicle || 'Motorbike'
  const open = u?.online === false ? [] : getDb().orders.filter((o) => o.type === 'ride' && o.status === 'paid' && (!o.driverId || o.driverId === u?.id) && RIDE_TYPES.find((t) => t.id === o.rideType)?.vehicles.includes(mine))
  const taken = getDb().orders.filter((o) => o.type === 'ride' && o.riderId === u?.id && ['assigned', 'in_transit', 'delivered', 'released'].includes(o.status))
  const myType = RIDE_TYPES.find((t) => t.vehicles.includes(mine))?.id || 'boda'
  return wait({ online: u?.online !== false, vehicle: mine, rate: u?.rider?.rate || rateOf(myType), type: myType, rides: [...open, ...taken].map(({ code, ...o }) => withDelivery(o)) })
}

// Allowed status changes: action -> [required status, next status]
const moves = {
  quote: ['requested', 'quoted'], payQuote: ['quoted', 'booked'], start: ['booked', 'in_progress'], finish: ['in_progress', 'done'],
  accept: ['paid', 'accepted'], takeRide: ['paid', 'assigned'], declineRide: ['paid', 'refunded'], claim: ['accepted', 'assigned'], pickup: ['assigned', 'in_transit'], deliver: ['in_transit', 'delivered'],
}
export function updateOrder(id, action, payload = {}) {
  const o = find('orders', id)
  if (action === 'cancel') {
    // Customer cancels, or the seller declines. Rules to confirm with the client.
    const unpaid = ['requested', 'quoted'].includes(o.status)
    if (!unpaid && !['paid', 'booked'].includes(o.status)) return fail('This can no longer be cancelled. Report a problem instead.')
    setStatus(o, unpaid ? 'cancelled' : 'refunded')
    // Goods never left the shop, so they go back into stock.
    if (o.type === 'product') o.lines.forEach(({ id, qty }) => { const l = find('listings', id); if (l?.stock != null) l.stock += qty })
  } else if (action === 'confirm') {
    if (!['delivered', 'done'].includes(o.status)) return fail('Nothing to confirm yet')
    setStatus(o, 'released'); o.releaseAt = null
  } else if (action === 'report') {
    if (['requested', 'quoted', 'released', 'refunded', 'cancelled'].includes(o.status)) return fail('There is no held payment to dispute')
    if (!payload.problem?.trim()) return fail('Describe the problem')
    setStatus(o, 'disputed'); o.problem = payload.problem; o.releaseAt = null // pauses auto-release
  } else {
    const [from, to] = moves[action]
    if (o.status !== from) return fail('This step is not available')
    if (action === 'quote') { if (!(Number(payload.amount) > 0)) return fail('Enter an amount'); o.total = Number(payload.amount) }
    if ((action === 'takeRide' || action === 'declineRide') && o.driverId && o.driverId !== me().id) {
      // The passenger chose this driver. Only they can answer. The demo button acts for a demo driver.
      if (!(DEMO_DRIVERS.some((d) => d.id === o.driverId) && payload.demo)) return fail('This ride was sent to another driver')
    }
    if (action === 'claim' || action === 'takeRide') o.riderId = me().id
    if (action === 'pickup' && o.type === 'ride' && payload.code !== o.code) return fail('Wrong trip PIN. Ask the passenger.')
    if (action === 'deliver' && o.type !== 'ride' && payload.code !== o.code) return fail('Wrong delivery code')
    setStatus(o, to)
    if (action === 'declineRide') notify(o.customerId, `${o.driver?.name || 'The driver'} could not take your ride. Your money is back. Please choose another driver.`, '/ride')
    if (to === 'delivered' || to === 'done') o.releaseAt = releaseTime()
  }
  return commit(o)
}
export function sendMessage(id, from, text) {
  const o = find('orders', id)
  o.messages.push({ from, text, at: new Date().toISOString() })
  if (from === 'seller') notify(o.customerId, `New message about ${o.lines[0].name}.`, `/orders/${o.id}`)
  else notify(userOfSeller(o.sellerId), `New message about ${o.lines[0].name}.`, '/dashboard')
  return commit(null)
}

// ---- DEMO ONLY: acts as the seller or rider so one person can show the whole journey ----
export function demoAdvance(id) {
  const o = find('orders', id)
  const next = { requested: 'quote', paid: o.type === 'ride' ? 'takeRide' : 'accept', accepted: 'claim', assigned: 'pickup', in_transit: 'deliver', booked: 'start', in_progress: 'finish' }[o.status]
  return updateOrder(id, next, { amount: o.lines[0].price, code: o.code, demo: true })
}

// ---- Posted jobs: a customer describes work, providers quote, the customer picks one ----
const requests = () => (getDb().requests ||= [])
const myRequest = (id) => requests().find((r) => r.id === id && r.customerId === me()?.id)
const withQuotes = (r) => ({ ...r, quotes: r.quotes.map((q) => ({ ...q, seller: { ...publicSeller(find('sellers', q.sellerId)), rating: ratingOf(q.sellerId) } })).sort((a, b) => a.amount - b.amount) })

export function postRequest({ title, category, details, area, address, date, budget, photos = [] }) {
  if (!me()) return fail('Sign in first')
  if (!title?.trim() || !details?.trim() || !address?.trim() || !date) return fail('Fill in the title, description, address and date')
  if (!SERVICE_CATEGORIES.includes(category)) return fail('Choose a type of work')
  if (date < new Date().toLocaleDateString('en-CA')) return fail('Choose today or a later date')
  const request = { id: uid('q'), customerId: me().id, title: title.trim(), category, details: details.trim(), area, address: address.trim(), date, budget: Number(budget) > 0 ? Number(budget) : null, photos: photos.slice(0, MAX_PHOTOS), status: 'open', quotes: [], orderId: null, createdAt: new Date().toISOString() }
  requests().unshift(request)
  if (!save()) { requests().shift(); return fail(NO_SPACE) }
  return wait(request)
}
export const getMyRequests = () => wait(requests().filter((r) => r.customerId === me()?.id).map(withQuotes))
export function getRequest(id) {
  const r = myRequest(id)
  return r ? wait(withQuotes(r)) : fail('Job not found')
}
// Providers never see the exact address, who posted, or each other's quotes.
export function getOpenRequests() {
  if (!me()?.roles.includes('provider')) return fail('Only verified providers can see open jobs')
  return wait(requests().filter((r) => r.status === 'open' && r.customerId !== me().id)
    .map(({ address, customerId, quotes, ...r }) => ({ ...r, myQuote: quotes.find((q) => q.sellerId === me().sellerId) || null })))
}
export function sendQuote(requestId, { amount, note = '' }) {
  if (!me()?.roles.includes('provider')) return fail('Only verified providers can quote')
  const r = requests().find((x) => x.id === requestId)
  if (!r || r.status !== 'open') return fail('This job is no longer open')
  if (r.customerId === me().id) return fail('You cannot quote for your own job')
  if (!(Number(amount) > 0)) return fail('Enter an amount')
  const quote = { amount: Number(amount), note: note.trim().slice(0, 200), at: new Date().toISOString() }
  notify(r.customerId, `New quote of ${money(quote.amount)} for ${r.title}.`, `/requests/${r.id}`)
  const mine = r.quotes.find((q) => q.sellerId === me().sellerId)
  if (mine) Object.assign(mine, quote)
  else r.quotes.push({ id: uid('qt'), sellerId: me().sellerId, ...quote })
  return commit(null)
}
// Choosing a quote pays it (simulated) and creates a normal booking with the money held.
export function acceptQuote(requestId, quoteId, amount) {
  const r = myRequest(requestId)
  const quote = r?.quotes.find((q) => q.id === quoteId)
  if (!quote || r.status !== 'open') return fail('This quote is no longer available')
  if (quote.amount !== amount) return fail('This price has changed. Check it again.')
  const order = newOrder({ type: 'service', sellerId: quote.sellerId, requestId: r.id, lines: [{ id: r.id, name: r.title, price: quote.amount, qty: 1 }], total: quote.amount, date: r.date, address: r.address, details: r.details, status: 'booked' })
  r.status = 'taken'
  r.orderId = order.id
  return commit(order)
}
export function closeRequest(id) {
  const r = myRequest(id)
  if (!r || r.status !== 'open') return fail('This job is not open')
  r.status = 'closed'
  return commit(null)
}
// DEMO ONLY: sample providers send quotes so one person can show the journey.
const demoProviders = [
  { id: 'd1', premises: 'mobile', position: [-1.2520, 36.9010], radiusKm: 4, name: 'Juma Handyworks (sample)', checks: ['Phone', 'National ID'], factor: 1, note: 'I can come in the morning.' },
  { id: 'd2', premises: 'mobile', position: [-1.2470, 36.8990], radiusKm: 6, name: 'Wanjiku Services (sample)', checks: ['Phone', 'National ID'], factor: 0.85, note: 'Price covers labour only.' },
  { id: 'd3', premises: 'mobile', position: [-1.2560, 36.8960], radiusKm: 3, name: 'Otieno Fix-It (sample)', checks: ['Phone', 'National ID'], factor: 1.25, note: 'Includes materials.' },
]
export function demoQuotes(requestId) {
  const r = myRequest(requestId)
  if (!r || r.status !== 'open') return fail('This job is not open')
  const base = r.budget || 1000
  demoProviders.forEach(({ factor, note, ...seller }) => {
    if (!find('sellers', seller.id)) getDb().sellers.push(seller)
    if (!r.quotes.some((q) => q.sellerId === seller.id)) r.quotes.push({ id: uid('qt'), sellerId: seller.id, amount: Math.round((base * factor) / 50) * 50 || 50, note, at: new Date().toISOString() })
  })
  return commit(null)
}

// ---- Reviews: only the buyer, only after payment is released, once per item in an order ----
export const getReviews = (sellerId) => wait(getDb().reviews.filter((r) => r.sellerId === sellerId))
export const getListingReviews = (listingId) => wait(getDb().reviews.filter((r) => r.listingId === listingId))
export const getOrderReviews = (orderId) => wait(getDb().reviews.filter((r) => r.orderId === orderId))
export function addReview(orderId, listingId, { stars, comment = '' }) {
  const o = find('orders', orderId)
  if (!o || o.customerId !== me()?.id) return fail('Only the buyer can review this order')
  if (o.status !== 'released') return fail('You can review after the order is completed')
  if (o.sellerId === me().sellerId) return fail('You cannot review your own business')
  const line = o.lines.find((l) => l.id === listingId)
  if (!line) return fail('That item is not in this order')
  if (getDb().reviews.some((r) => r.orderId === orderId && r.listingId === listingId)) return fail('You already reviewed this item')
  if (![1, 2, 3, 4, 5].includes(stars)) return fail('Choose 1 to 5 stars')
  const review = { id: uid('r'), orderId, listingId, sellerId: o.sellerId, author: me().name.split(' ')[0], item: line.name, stars, comment: comment.trim().slice(0, 500), at: new Date().toISOString() }
  getDb().reviews.unshift(review)
  return commit(review)
}

// ---- Transporter ----
export const getJobs = () => wait(getDb().orders.filter((o) => o.type === 'product' && (o.status === 'accepted' || (o.riderId === me()?.id && ['assigned', 'in_transit', 'delivered', 'released'].includes(o.status)))).map(({ code, ...o }) => withDelivery(o)))

// ---- Wallet ----
export function getWallet() {
  const db = getDb()
  const mine = db.orders.filter((o) => o.sellerId === me()?.sellerId && !['requested', 'quoted', 'refunded', 'cancelled'].includes(o.status))
  const amount = (o) => o.total - (o.type === 'product' ? DELIVERY_FEE : 0)
  const sum = (list) => list.reduce((s, o) => s + amount(o), 0)
  const withdrawn = db.withdrawals.filter((w) => w.sellerId === me()?.sellerId).reduce((s, w) => s + w.amount, 0)
  return wait({
    held: sum(mine.filter((o) => o.status !== 'released')),
    available: sum(mine.filter((o) => o.status === 'released')) - withdrawn,
    entries: mine.map((o) => ({ id: o.id, name: o.lines[0].name, amount: amount(o), status: o.status })),
  })
}
export async function withdraw() {
  const { available } = await getWallet()
  if (available <= 0) return fail('Nothing available to withdraw')
  getDb().withdrawals.push({ sellerId: me().sellerId, amount: available, at: new Date().toISOString() })
  return commit(null)
}

// ---- Admin ----
export const getDisputes = () => wait(getDb().orders.filter((o) => o.status === 'disputed'))
export function resolveDispute(id, release) {
  setStatus(find('orders', id), release ? 'released' : 'refunded')
  return commit(null)
}
