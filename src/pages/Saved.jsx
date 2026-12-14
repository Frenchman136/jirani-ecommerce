import { getListings } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { Empty, Grid, Loading } from '../components/ui'

export default function Saved() {
  const { saved, location } = useApp()
  const { data } = useData(() => getListings({ ids: saved, near: location, pageSize: 200 }), [saved, location])
  // Filter here too, so a removed item disappears straight away.
  const items = data?.items.filter((i) => saved.includes(i.id))
  return (
    <div className="fade-in mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-5 text-4xl font-bold tracking-tight">Saved items</h1>
      {!data && <Loading variant="grid" />}
      {items && (items.length ? <Grid wide items={items} /> : <Empty text="Nothing saved yet. Tap the heart on any listing." to="/browse" action="Browse" />)}
    </div>
  )
}
