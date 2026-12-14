import { Link } from 'react-router-dom'
import { art } from '../art'
import { GROUPS } from '../config'

// Phone-first list of every department. Each row opens that department.
export default function Categories() {
  return (
    <div className="fade-in mx-auto max-w-3xl px-4 py-4 md:py-8">
      <h1 className="mb-4 text-3xl font-bold tracking-tight">Categories</h1>
      <ul className="overflow-hidden rounded-3xl bg-white">
        {GROUPS.map((g) => (
          <li key={g.id} className="border-b border-line last:border-0">
            <Link to={`/c/${g.id}`} className="flex items-center gap-4 p-3 transition active:bg-field">
              <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-field">
                <img src={art(g.art)} alt="" loading="lazy" className={g.art.startsWith('ph-') ? 'size-full object-cover' : 'size-4/5 object-contain'} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{g.name}</span>
                <span className="block truncate text-sm text-muted">{g.categories.join(', ')}</span>
              </span>
              <span aria-hidden="true" className="text-2xl text-muted">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
