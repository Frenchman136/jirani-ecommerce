import { Link } from 'react-router-dom'
import { art } from '../art'

// Art for each category tile, until the client provides real photos. Chosen from the icons we have; real photos will replace these.
export const CATEGORY_ART = {
  Groceries: 'ph-grains', 'Meat and fish': 'beef', 'Dairy and eggs': 'eggs', Bakery: 'bread-loaf', Drinks: 'ph-drinks',
  Household: 'appliances', Kitchen: 'kitchen-set', Bedding: 'quilts', 'Cleaning supplies': 'cleaners', Furniture: 'wood-furniture',
  "Men's wear": 'ph-men', "Women's wear": 'ph-women', "Kids' wear": 'ph-kids', Shoes: 'ph-sneakers', 'Bags and accessories': 'bag-black',
  Smartphones: 'ph-phones', 'Feature phones': 'telephone', Smartwatches: 'smartwatch', Headphones: 'headphones-jbl', Airbuds: 'note', Earphones: 'earphones-blue',
  'Screen protectors': 'ph-screen', Powerbanks: 'powerbank', 'Cases and sleeves': 'ph-cases', Chargers: 'charger-set', Batteries: 'car-batteries', Tablets: 'tablet',
  'Building materials': 'cement', Hardware: 'tools', 'Farm inputs': 'greens',
  Plumbing: 'pipes', Electrical: 'electrical', Painting: 'paint-cans', Installation: 'wrench', Cleaning: 'cleaning-bucket', Laundry: 'washer',
}

// A rounded tinted square with art, and the name underneath (the Jumia way of browsing).
export default function CategoryTile({ to, name, art: artName, sub, index = 0, round }) {
  const pic = artName || CATEGORY_ART[name]
  const photo = pic?.startsWith('ph-') // a full photo fills the tile; a cut-out sits inside it
  return (
    <Link to={to} className="group flex flex-col items-center gap-2 text-center">
      <span className={`flex aspect-square w-full items-center justify-center overflow-hidden bg-field transition group-hover:-translate-y-1 group-hover:shadow-lg ${round ? 'mx-auto max-w-32 rounded-full lg:max-w-none lg:rounded-2xl' : 'rounded-2xl'}`}>
        {photo
          ? <img src={art(pic)} alt="" loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />
          : <img src={art(pic)} alt="" loading="lazy" className="tilt size-4/5 object-contain drop-shadow-lg" />}
      </span>
      <span className="text-sm leading-tight font-medium">{name}</span>
      {sub && <span className="-mt-1.5 text-xs text-muted">{sub}</span>}
    </Link>
  )
}
