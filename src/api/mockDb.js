// Sample data only. Delete this folder's mock files once the real backend is connected.
import { week } from '../hours'
const KEY = 'jirani-demo-v17'

const listing = (id, type, name, price, category, sellerId, art, description) =>
  ({ id, type, name, price, category, sellerId, art, description, active: true })

// Sample stock levels and choices. One choice group per product, all at the same price.
const stock = { l1: 15, l2: 20, l3: 12, l4: 40, l5: 25, l6: 20, l11: 30, l12: 3, l15: 30, l16: 18, l27: 200, l28: 120, l29: 300, l30: 60, l31: 25, l32: 18, l33: 80, l34: 40, l17: 25, l18: 8, l19: 40, l20: 14, l21: 50, l22: 6, l35: 20, l36: 15, l37: 60, l38: 25, l39: 40, l40: 18, l41: 9, l42: 30, l43: 12, l44: 35, l45: 20, l46: 16, l47: 22, l48: 14, l49: 8, l50: 17, l51: 21, l52: 45, l53: 12, l54: 40, l55: 6, l56: 50, l57: 10, l58: 30, l59: 45, l60: 14, l61: 7, l62: 28, l63: 12, l64: 60, l65: 80, l66: 5 }
const options = {
  l20: { label: 'Size', values: ['S', 'M', 'L', 'XL'] },
  l3: { label: 'Size', values: ['36', '37', '38', '39', '40'] },
  l6: { label: 'Colour', values: ['Black', 'White'] },
  l12: { label: 'Size', values: ['39', '40', '41', '42', '43'] },
  l41: { label: 'Size', values: ['S', 'M', 'L'] }, l43: { label: 'Size', values: ['30', '32', '34', '36'] }, l44: { label: 'Size', values: ['6', '8', '10', '12'] }, l45: { label: 'Size', values: ['6', '8', '10', '12'] }, l47: { label: 'Size', values: ['38', '40', '42', '44'] },
}

// Sample category choices (attrs) for the per-category filters.
const attrs = {
  l2: { kind: 'Vegetables' }, l5: { kind: 'Fruit' }, l11: { kind: 'Fruit' }, l15: { kind: 'Vegetables' }, l16: { kind: 'Fruit' },
  l3: { for: 'Kids' }, l12: { for: 'Adults' }, l20: { for: 'Everyone' }, l21: { for: 'Everyone' },
  l27: { kind: 'Cement' }, l28: { kind: 'Iron sheets' }, l29: { kind: 'Timber' }, l30: { kind: 'Pipes' }, l31: { kind: 'Paint' }, l32: { kind: 'Tools' }, l33: { kind: 'Seeds' }, l34: { kind: 'Fertiliser' },
  l6: { kind: 'Accessory' }, l22: { kind: 'Handset' }, l41: {for: 'Adults'}, l42: {for: 'Adults'}, l43: {for: 'Adults'}, l44: {for: 'Kids'}, l45: {for: 'Kids'}, l47: {for: 'Everyone'}, l55: {kind: 'Handset'},
  l7: { sameDay: 'Yes' }, l10: { sameDay: 'No' }, l13: { sameDay: 'No' }, l23: { sameDay: 'No' }, l24: { sameDay: 'Yes' },
  l8: { sameDay: 'No' }, l9: { sameDay: 'Yes' }, l14: { sameDay: 'No' }, l25: { sameDay: 'No' }, l26: { sameDay: 'Yes' },
}
const recategorised = { l7: 'Plumbing', l10: 'Installation', l13: 'Installation', l23: 'Painting', l24: 'Electrical' }

const seed = () => addStock({
  user: null,
  users: {},
  sellers: [
    { id: 's1', premises: 'shop', position: [-1.2495, 36.8975], landmark: 'Sample landmark: next to the blue gate', name: 'Mama Njeri Supplies', since: '2024-02', completedBase: 128, bio: 'Family shop serving Phase 4 since 2024. Gas, water, school items and household basics, delivered fast.', area: 'Dandora Phase 4', hours: week('07:00', '21:00', ['09:00', '18:00']), checks: ['Phone', 'National ID', 'Business location', 'Visited by our team'] },
    { id: 's2', premises: 'shop', position: [-1.2580, 36.9065], landmark: 'Sample landmark: opposite the market', name: 'Soko Fresh', since: '2024-09', completedBase: 342, bio: 'Fresh fruit and vegetables from the morning market.', area: 'Dandora Phase 1', hours: week('05:30', '19:00', ['06:00', '14:00']), checks: ['Phone', 'National ID'] },
    { id: 's3', premises: 'mobile', position: [-1.2450, 36.8940], radiusKm: 5, name: 'Baraka Plumbing', since: '2025-03', completedBase: 57, bio: 'Plumbing and installations. We come to you.', area: 'Kariobangi', hours: null, checks: ['Phone', 'National ID', 'Trade certificate'] },
    { id: 's4', premises: 'home', position: [-1.2610, 36.8920], name: 'Safi Home', since: '2025-06', completedBase: 89, area: 'Dandora Phase 3', hours: week('08:00', '17:00'), checks: ['Phone', 'National ID'] },
    { id: 's5', premises: 'shop', position: [-1.2565, 36.8975], name: 'Dandora Building Supplies', since: '2023-11', completedBase: 214, bio: 'Cement, iron sheets, timber and hardware for builders and fundis. Bulk orders welcome.', area: 'Dandora Phase 2', hours: week('07:00', '18:00', ['08:00', '13:00']), checks: ['Phone', 'National ID', 'Business location', 'Trade certificate'] },
  ],
  listings: [
    listing('l1', 'product', 'Gas refill 6 kg', 1200, 'Household', 's1', 'fire', 'Refill for a standard 6 kg cylinder.'),
    listing('l2', 'product', 'Vegetable basket', 450, 'Groceries', 's2', 'greens', 'Mixed fresh vegetables for a few days.'),
    listing('l3', 'product', 'School shoes', 1500, 'Shoes', 's1', 'shoe', 'Black school shoes. Choose your size.'),
    listing('l4', 'product', 'Water 20 L', 200, 'Household', 's1', 'drop', 'Drinking water refill.'),
    listing('l5', 'product', 'Mango pack', 300, 'Groceries', 's2', 'mango', 'Ripe seasonal mangoes.'),
    listing('l6', 'product', 'Phone charger', 350, 'Chargers', 's1', 'plug', 'USB-C charger.'),
    listing('l11', 'product', 'Avocados (6)', 180, 'Groceries', 's2', 'avocado', 'Six medium avocados.'),
    listing('l12', 'product', 'Sports sneakers', 2200, 'Shoes', 's1', 'ph-sneakers', 'Choose your size.'),
    listing('l7', 'service', 'Plumbing repair', 800, 'Repairs', 's3', 'pipes', 'Leaks, taps, blocked drains.'),
    listing('l8', 'service', 'House cleaning', 1000, 'Cleaning', 's4', 'cleaning-bucket', 'General house cleaning.'),
    listing('l9', 'service', 'Laundry', 300, 'Laundry', 's4', 'washer', 'Wash, dry and fold.'),
    listing('l10', 'service', 'Water tank installation', 2500, 'Repairs', 's3', 'toolbox', 'Fitting and connection.'),
    listing('l13', 'service', 'Shower installation', 700, 'Repairs', 's3', 'shower', 'Fitting and testing.'),
    listing('l14', 'service', 'Deep cleaning', 1800, 'Cleaning', 's4', 'cleaning-bucket', 'Kitchen, bathroom and floors.'),
    listing('l15', 'product', 'Tomatoes 1 kg', 120, 'Groceries', 's2', 'tomato', 'Fresh tomatoes.'),
    listing('l16', 'product', 'Bananas (bunch)', 150, 'Groceries', 's2', 'banana', 'Ripe sweet bananas.'),
    listing('l17', 'product', 'LED bulb', 180, 'Household', 's1', 'bulb', 'Energy saving bulb.'),
    listing('l18', 'product', 'Laundry basket', 650, 'Household', 's1', 'basket', 'Large woven basket.'),
    listing('l19', 'product', 'Bar soap (3)', 210, 'Household', 's1', 'soap', 'Pack of three bars.'),
    listing('l20', 'product', 'Cotton T-shirt', 600, "Men's wear", 's1', 'shirt', 'Choose your size.'),
    listing('l21', 'product', 'Shopping bag', 150, 'Bags and accessories', 's1', 'bags', 'Reusable carry bag.'),
    listing('l22', 'product', 'Basic phone', 1900, 'Feature phones', 's1', 'phone', 'Calls and SMS.'),
    listing('l23', 'service', 'Interior painting', 1500, 'Repairs', 's3', 'paint-cans', 'Price depends on room size.'),
    listing('l24', 'service', 'Home electrical check', 900, 'Repairs', 's3', 'electrical', 'Sockets, switches and lights.'),
    listing('l25', 'service', 'Move-in cleaning', 2200, 'Cleaning', 's4', 'house', 'Full clean before you move in.'),
    listing('l27', 'product', 'Cement 50 kg bag', 780, 'Building materials', 's5', 'cement', 'Portland cement, 50 kg bag.'),
    listing('l28', 'product', 'Iron sheet, gauge 30', 950, 'Building materials', 's5', 'house', 'Box profile roofing sheet, 3 m.'),
    listing('l29', 'product', 'Timber 2x4, 12 ft', 320, 'Building materials', 's5', 'parcel', 'Treated cypress timber.'),
    listing('l30', 'product', 'PVC pipe, 4 inch', 640, 'Hardware', 's5', 'pipes', 'Pressure pipe, 6 m length.'),
    listing('l31', 'product', 'Wall paint 20 L', 4200, 'Hardware', 's5', 'paint-cans', 'Emulsion paint, white.'),
    listing('l32', 'product', 'Hammer and chisel set', 850, 'Hardware', 's5', 'tools', 'Steel hammer with three chisels.'),
    listing('l33', 'product', 'Maize seed 2 kg', 450, 'Farm inputs', 's5', 'greens', 'Certified hybrid maize seed.'),
    listing('l34', 'product', 'Fertiliser 50 kg', 3200, 'Farm inputs', 's5', 'bags', 'Planting fertiliser, 50 kg bag.'),
    listing('l35', 'product', 'Beef, 1 kg', 650, 'Meat and fish', 's2', 'beef', 'Fresh beef from the local butcher.'),
    listing('l36', 'product', 'Tilapia (2 fish)', 500, 'Meat and fish', 's2', 'drop', 'Cleaned whole tilapia.'),
    listing('l37', 'product', 'Fresh milk 500 ml', 65, 'Dairy and eggs', 's2', 'drop', 'Packet milk, chilled.'),
    listing('l38', 'product', 'Eggs, tray of 30', 480, 'Dairy and eggs', 's2', 'eggs', 'Farm eggs.'),
    listing('l39', 'product', 'Bread loaf 400 g', 65, 'Bakery', 's1', 'bread-loaf', 'Soft sliced bread.'),
    listing('l40', 'product', 'Soda 2 L, pack of 6', 780, 'Drinks', 's1', 'drop', 'Assorted sodas.'),
    listing('l41', 'product', 'Kitenge dress', 1800, "Women's wear", 's1', 'ph-women', 'Tailored kitenge dress. Choose your size.'),
    listing('l42', 'product', 'Leso wrap', 350, "Women's wear", 's1', 'bags', 'Cotton leso.'),
    listing('l43', 'product', 'Jeans', 1400, "Men's wear", 's1', 'ph-men', 'Straight-cut jeans. Choose your size.'),
    listing('l44', 'product', 'School uniform shirt', 450, "Kids' wear", 's1', 'shirt', 'Sky blue school shirt. Choose your size.'),
    listing('l45', 'product', 'Kids sweater', 800, "Kids' wear", 's1', 'ph-kids', 'Warm school sweater. Choose your size.'),
    listing('l46', 'product', 'Backpack', 1200, 'Bags and accessories', 's1', 'bag-black', 'Strong school backpack.'),
    listing('l47', 'product', 'Sandals', 700, 'Shoes', 's1', 'shoe', 'Everyday sandals. Choose your size.'),
    listing('l48', 'product', 'Sufuria set (3)', 1600, 'Kitchen', 's1', 'kitchen-set', 'Aluminium cooking pots with lids.'),
    listing('l49', 'product', 'Two-plate gas stove', 2400, 'Kitchen', 's1', 'fire', 'Table-top gas cooker.'),
    listing('l50', 'product', 'Blanket', 1100, 'Bedding', 's1', 'quilts', 'Warm double blanket.'),
    listing('l51', 'product', 'Bed sheets (set)', 900, 'Bedding', 's1', 'quilts', 'Cotton sheets, double bed.'),
    listing('l52', 'product', 'Washing powder 1 kg', 260, 'Cleaning supplies', 's1', 'cleaners', 'Hand-wash detergent.'),
    listing('l53', 'product', 'Mop and bucket', 750, 'Cleaning supplies', 's1', 'broom', 'Mop with a strong bucket.'),
    listing('l54', 'product', 'Plastic chair', 550, 'Furniture', 's5', 'house', 'Stackable plastic chair.'),
    listing('l55', 'product', 'Smartphone 64 GB', 9800, 'Smartphones', 's1', 'ph-phones', 'Android smartphone, dual SIM.'),
    listing('l56', 'product', 'Wired earphones', 250, 'Earphones', 's1', 'earphones-blue', 'Earphones with microphone.'),
    listing('l57', 'product', 'Bluetooth headphones', 1900, 'Headphones', 's1', 'headphones-jbl', 'Wireless over-ear headphones.'),
    listing('l58', 'product', 'Phone charger (fast)', 700, 'Chargers', 's1', 'charger-set', '20 W fast charger.'),
    listing('l59', 'product', 'USB-C cable', 300, 'Chargers', 's1', 'plug', '1 m braided cable.'),
    listing('l60', 'product', 'Power bank 10,000 mAh', 1800, 'Powerbanks', 's1', 'powerbank', 'Slim power bank with two ports.'),
    listing('l61', 'product', 'Smartwatch', 2600, 'Smartwatches', 's1', 'smartwatch', 'Fitness watch with heart rate.'),
    listing('l62', 'product', 'Phone case', 350, 'Cases and sleeves', 's1', 'ph-cases', 'Shock-proof case. Ask for your model.'),
    listing('l63', 'product', 'Wireless earbuds', 2200, 'Airbuds', 's1', 'plug', 'Bluetooth earbuds with a charging case.'),
    listing('l64', 'product', 'Screen protector', 250, 'Screen protectors', 's1', 'ph-screen', 'Tempered glass. Ask for your phone model.'),
    listing('l65', 'product', 'AAA batteries, pack of 4', 180, 'Batteries', 's1', 'plug', 'Long-life AAA batteries.'),
    listing('l66', 'product', 'Tablet 8 inch', 14500, 'Tablets', 's1', 'tablet', '8 inch Android tablet, 32 GB.'),
    listing('l26', 'service', 'Ironing', 250, 'Laundry', 's4', 'shirt', 'Collected and returned.'),
  ],
  orders: [],
  notifications: [],
  // Vacancies: employers post, people apply. No money moves through the site.
  vacancies: [
    { id: 'v1', ownerId: null, sellerId: 's1', employer: 'Mama Njeri Supplies', title: 'Shop assistant', kind: 'Full-time', area: 'Dandora Phase 4', pay: 'KSh 15,000 per month', description: 'Serve customers, keep the shelves stocked and help with deliveries. Some shop experience helps. Hours 7 am to 6 pm, Monday to Saturday.', status: 'open', days: 2, applications: [] },
    { id: 'v2', ownerId: null, sellerId: 's2', employer: 'Soko Fresh', title: 'Delivery rider with a motorbike', kind: 'Part-time', area: 'Dandora Phase 1', pay: 'KSh 700 per day', description: 'Deliver fruit and vegetable orders within Dandora in the morning. You need your own motorbike, a licence and a phone.', status: 'open', days: 1, applications: [] },
    { id: 'v3', ownerId: null, sellerId: 's5', employer: 'Dandora Building Supplies', title: 'Casual labourers for loading and offloading', kind: 'Casual', area: 'Dandora Phase 2', pay: 'KSh 800 per day', description: 'Loading and offloading building materials. Start Monday at 7 am. Work gloves provided.', status: 'open', days: 0, applications: [] },
    { id: 'v4', ownerId: null, sellerId: null, employer: 'Wanjiru K.', title: 'House help, live out', kind: 'Part-time', area: 'Kariobangi', pay: 'KSh 6,000 per month', description: 'Cleaning, laundry and simple cooking, three days a week. References needed.', status: 'open', days: 5, applications: [] },
    { id: 'v5', ownerId: null, sellerId: 's5', employer: 'Dandora Building Supplies', title: 'Hardware store attendant', kind: 'Full-time', area: 'Dandora Phase 2', pay: 'KSh 18,000 per month', description: 'Help builders find the right materials and tools. Knowledge of hardware is a strong plus.', status: 'open', days: 9, applications: [] },
  ],
  reviews: [],
  applications: [],
  withdrawals: [],
})

function addStock(data) {
  data.listings.forEach((l) => Object.assign(l, { category: recategorised[l.id] || l.category, attrs: attrs[l.id] || {}, stock: stock[l.id] ?? null, options: options[l.id] ?? null, photos: [] }))
  return data
}

const PROMOS = { l12: 15, l27: 10, l55: 12, l60: 18 }

function addSamplePromos(data) {
  const until = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  data.listings.forEach((l) => {
    if (PROMOS[l.id]) l.promo = { percent: PROMOS[l.id], until }
  })
  return data
}

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return saved ? addSamplePromos(saved) : addSamplePromos(seed())
  } catch { return addSamplePromos(seed()) }
}
let db = load()
export const getDb = () => db
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); return true } catch { return false } // blocked or full
}
export function resetDb() { db = addSamplePromos(seed()); save() }
