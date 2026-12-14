import { Link, useParams } from 'react-router-dom'
import { getCategoryTree, getListings } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import CategoryTile from '../components/CategoryTile'
import Row from '../components/Row'
import { Empty, Loading } from '../components/ui'
import { GROUPS } from '../config'

// A group's front page: its categories as picture tiles, then popular and nearby listings.
export default function CategoryPage() {
  const { id } = useParams()
  const { location } = useApp()
  const group = GROUPS.find((g) => g.id === id)
  const tree = useData(getCategoryTree)
  const listings = useData(() => getListings({ group: id, near: location, pageSize: 30 }), [id, location])
  if (!group) return <div className="mx-auto max-w-7xl px-3 py-4"><Empty text="That category does not exist." to="/" action="Go home" /></div>
  if (!tree.data || !listings.data) return <Loading variant="grid" />

  const current = tree.data.find((g) => g.id === id)
  const items = listings.data.items
  const best = items.filter((i) => i.rating).sort((a, b) => b.rating.average - a.rating.average)
  return (
    <div className="fade-in mx-auto flex max-w-7xl flex-col gap-4 px-3 py-4 md:px-4">
      <p className="text-sm text-muted"><Link to="/" className="text-brand">Home</Link> / {group.name}</p>
      <div className="rounded-3xl bg-white p-5">
        <h1 className="text-3xl font-bold tracking-tight">{group.name}</h1>
        <p className="text-muted">{listings.data.total} listing{listings.data.total !== 1 && 's'} near you and across the city</p>
      </div>
      {current?.categories.length > 0 && (
        <section aria-label="Categories" className="rounded-3xl bg-white p-4 md:p-5">
          <div className="grid grid-cols-3 gap-x-3 gap-y-5 md:grid-cols-4 lg:grid-cols-6">
            {current.categories.map((c, i) => <CategoryTile key={c.name} index={i} to={`/browse?category=${encodeURIComponent(c.name)}`} name={c.name} sub={`${c.count} listing${c.count !== 1 ? 's' : ''}`} />)}
          </div>
        </section>
      )}
      <Row title="Nearest to you" items={items.slice(0, 12)} to={`/browse?group=${id}`} />
      <Row title="Top rated" items={best.slice(0, 12)} />
    </div>
  )
}
