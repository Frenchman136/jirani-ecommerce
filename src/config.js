// Change these in one place. "Jirani" is a working name.
export const APP_NAME = 'Jirani'
export const DELIVERY_FEE = 150
export const AUTO_RELEASE_HOURS = 48
// Cities and the estates inside them (approximate centres). Backend: serve these from the database.
export const AREAS = {
  'Dandora, Nairobi': { 'Dandora Phase 1': [-1.254, 36.904], 'Dandora Phase 2': [-1.256, 36.897], 'Dandora Phase 3': [-1.26, 36.893], 'Dandora Phase 4': [-1.249, 36.897], Kariobangi: [-1.245, 36.89] },
  Eldoret: { Langas: [0.49, 35.3], Pioneer: [0.52, 35.28], Kapsoya: [0.55, 35.3] },
  Nakuru: { Lanet: [-0.27, 36.17], 'Free Area': [-0.28, 36.07], Section58: [-0.29, 36.06] },
}
export const PLACES = { 'Dandora, Nairobi': [-1.252, 36.9], Eldoret: [0.514, 35.27], Nakuru: [-0.303, 36.08], ...Object.assign({}, ...Object.values(AREAS)) }
export const LOCATIONS = Object.keys(AREAS)
export const ESTATES = Object.values(AREAS).flatMap((a) => Object.keys(a))
// Trust levels. Each is earned by passing the checks listed. The backend records which checks a business passed.
export const BADGES = [
  { key: 'phone', label: 'Phone verified', text: 'We confirmed their phone number.', checks: ['Phone'] },
  { key: 'id', label: 'ID verified', text: 'We checked their national ID.', checks: ['National ID'] },
  { key: 'business', label: 'Business checked', text: 'We checked their business location or trade certificate.', checks: ['Business location', 'Trade certificate'] },
  { key: 'visited', label: 'Visited by our team', text: 'Someone from our team has been to the business.', checks: ['Visited by our team'] },
]
export const badgesOf = (seller) => BADGES.map((b) => ({ ...b, earned: b.checks.some((c) => seller?.checks?.includes(c)) }))
export const trustLabel = (seller) => [...badgesOf(seller)].reverse().find((b) => b.earned)?.label || 'Verified'
export const PAGE_SIZE = 8

// The category tree: groups hold categories, and categories hold listings.
// Backend: serve this from the database (GET /categories) so new ones need no code change.
// `filters` are extra choices shown for that group, stored on listings as attrs { key: value }.
export const GROUPS = [
  { id: 'food', short: 'Food', name: 'Food and groceries', type: 'product', art: 'veggies', categories: ['Groceries', 'Meat and fish', 'Dairy and eggs', 'Bakery', 'Drinks'], filters: [{ key: 'kind', label: 'Kind', values: ['Fruit', 'Vegetables'], sub: true }] },
  { id: 'home', short: 'Home', name: 'Home and living', type: 'product', art: 'appliances', categories: ['Household', 'Kitchen', 'Bedding', 'Cleaning supplies', 'Furniture'], filters: [] },
  { id: 'fashion', short: 'Fashion', name: 'Fashion', type: 'product', art: 'ph-women', categories: ["Men's wear", "Women's wear", "Kids' wear", 'Shoes', 'Bags and accessories'], filters: [{ key: 'for', label: 'For', values: ['Kids', 'Adults', 'Everyone'], sub: true }] },
  { id: 'tech', short: 'Phones', name: 'Phones and electronics', type: 'product', art: 'ph-phones', categories: ['Smartphones', 'Feature phones', 'Smartwatches', 'Headphones', 'Airbuds', 'Earphones', 'Screen protectors', 'Powerbanks', 'Cases and sleeves', 'Chargers', 'Batteries', 'Tablets'], filters: [{ key: 'kind', label: 'Kind', values: ['Handset', 'Accessory'], sub: true }] },
  { id: 'suppliers', short: 'Suppliers', name: 'Suppliers', type: 'product', art: 'cement', categories: ['Building materials', 'Hardware', 'Farm inputs'], filters: [{ key: 'kind', label: 'Kind', values: ['Cement', 'Iron sheets', 'Timber', 'Pipes', 'Paint', 'Tools', 'Seeds', 'Fertiliser'], sub: true }] },
  { id: 'repairs', short: 'Repairs', name: 'Home repairs', type: 'service', art: 'pipes', categories: ['Plumbing', 'Electrical', 'Painting', 'Installation'], filters: [{ key: 'sameDay', label: 'Same day', values: ['Yes', 'No'] }] },
  { id: 'cleaning', short: 'Cleaning', name: 'Cleaning and laundry', type: 'service', art: 'cleaning-bucket', categories: ['Cleaning', 'Laundry'], filters: [{ key: 'sameDay', label: 'Same day', values: ['Yes', 'No'] }] },
]
export const subFilter = (group) => group?.filters.find((f) => f.sub)
export const groupOf = (category) => GROUPS.find((g) => g.categories.includes(category))
export const categoriesOf = (type) => GROUPS.filter((g) => g.type === type).flatMap((g) => g.categories)
export const SERVICE_CATEGORIES = categoriesOf('service')
export const MAX_PHOTOS = 4
// OpenStreetMap's public tiles are for light use only. Switch to a tile provider before launch.
// Transport is a service too: the customer books a ride or a haul, pays into escrow, a verified partner with a matching vehicle takes it.
// Rates are demo numbers. Backend: keep them in settings and compute the fare on the server.
export const RIDE_TYPES = [
  { id: 'boda', art: 'veh-boda', label: 'Boda', vehicles: ['Motorbike'], base: 50, perKm: 30, min: 80, hint: 'One passenger or a small parcel' },
  { id: 'taxi', art: 'veh-taxi', label: 'Taxi', vehicles: ['Car'], base: 150, perKm: 60, min: 200, hint: 'Up to 4 passengers' },
  { id: 'pickup', art: 'veh-pickup', label: 'Pickup', vehicles: ['Pickup', 'Van'], base: 400, perKm: 90, min: 500, hint: 'Furniture, sacks, small moves' },
  { id: 'truck', art: 'veh-truck', label: 'Truck', vehicles: ['Truck'], base: 1500, perKm: 150, min: 1800, hint: 'Heavy loads and house moves' },
]
// Every driver sets their own rate; `rate` is theirs, and the type's numbers are only the starting point.
export const rateOf = (type, scale = 1) => { const t = RIDE_TYPES.find((r) => r.id === type); return { base: Math.round(t.base * scale / 10) * 10, perKm: Math.round(t.perKm * scale), min: Math.round(t.min * scale / 10) * 10 } }
export const fareFor = (type, distance, rate) => { const r = rate || rateOf(type); return Math.max(r.min, Math.round((r.base + r.perKm * distance) / 10) * 10) }
// Virtual malls: every shop, provider and job within this radius of a place. Backend: store malls in the database.
export const MALL_RADIUS_KM = 1.5
export const MALL_DISTANCES = [1, 3, 5, 10, 20]
export const MAP_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const money = (n) => `KSh ${Number(n).toLocaleString('en-KE')}`
