import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getCategoryTree, getListings } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { Button, Empty, ErrorNote, Grid, List, Loading } from '../components/ui'
import FilterChips from '../components/FilterChips'
import FilterSheet from '../components/FilterSheet'
const FILTER_KEYS = ['min', 'max', 'rating', 'within', 'open']
import { GROUPS, PAGE_SIZE, groupOf } from '../config'


export default function Browse() {
  const [params, setParams] = useSearchParams()
  const { location } = useApp()
  const [sort, setSort] = useState('near')
  const type = params.get('type')
  const category = params.get('category')
  const q = params.get('q') || ''
  // Choices that belong to the current group (such as "Same day" for repairs) are kept as a_name in the address.
  const active = groupOf(category) || GROUPS.find((g) => g.id === params.get('group'))
  const group = active?.id
  const attrs = Object.fromEntries((active?.filters || []).map((f) => [f.key, params.get(`a_${f.key}`) || '']))
  const extra = Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || '']))
  const count = FILTER_KEYS.filter((k) => extra[k]).length + Object.values(attrs).filter(Boolean).length
  // "Load more" grows the page count, and any filter change starts again at page 1.
  const filters = [type, category, group, q, sort, location, ...Object.values(extra), ...Object.values(attrs)].join('|')
  const [paging, setPaging] = useState({ filters, pages: 1 })
  const pages = paging.filters === filters ? paging.pages : 1

  const { data, loading, error, stale } = useData(
    () => getListings({ type: type || active?.type, category, group, attrs, q, sort, ...extra, near: location, pageSize: PAGE_SIZE * pages }),
    [filters, pages],
  ) // A real API should fetch only the next page and append it (see API.md).
  const tree = useData(getCategoryTree)
  const sk = tree.data?.find((g) => g.id === active?.id)?.subKey

  const set = (changes) => {
    const next = new URLSearchParams(params)
    // Moving to another group or category drops the choices that belonged to the old one.
    if (['type', 'group', 'category'].some((k) => k in changes)) [...next.keys()].filter((k) => k.startsWith('a_')).forEach((k) => next.delete(k))
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next)
  }
  const title = category || active?.name || (type === 'service' ? 'Services' : type === 'product' ? 'Products' : 'Everything')
  const pill = (on) => `min-h-9 shrink-0 rounded-full px-3 text-left text-sm font-semibold md:min-h-11 md:px-4 lg:rounded-xl ${on ? 'bg-ink text-white' : 'bg-white lg:bg-transparent lg:hover:bg-field'}`

  return (
    <div className="fade-in mx-auto max-w-7xl px-3 py-4 md:px-4">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-4xl">{q ? `Results for "${q}"` : title}</h1>
          {data?.total > 0 && <p className="text-sm text-muted">Showing {data.items.length} of {data.total}</p>}
        </div>
        <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} className="min-h-10 rounded-full bg-white px-4 text-sm">
          <option value="near">Nearest first</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
        </select>
      </div>

      {/* Left: the category tree, with room for sub-categories. Right: tabs, filters, results. */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
        <nav aria-label="Categories" className="no-bar flex gap-2 overflow-x-auto lg:sticky lg:top-[calc(var(--hdr,0px)+1rem)] lg:max-h-[calc(100vh-var(--hdr,0px)-2rem)] lg:flex-col lg:gap-1 lg:overflow-y-auto lg:rounded-3xl lg:bg-white lg:p-3">
          {active ? (
            // Inside a department only that department is listed, so the menu filters what you are looking at.
            <>
              <button onClick={() => set({ group: null, category: null, type: null })} className="min-h-9 shrink-0 rounded-full px-3 text-left text-sm font-semibold text-brand md:min-h-11 md:px-4 lg:rounded-xl lg:hover:bg-field">‹ All departments</button>
              <p className="hidden px-4 pt-1 font-display text-lg font-bold lg:block">{active.short}</p>
              <button aria-pressed={!category && !attrs[sk]} onClick={() => set({ category: null, [`a_${sk}`]: null })} className={pill(!category && !attrs[sk])}>All {active.short.toLowerCase()}</button>
              {(tree.data?.find((g) => g.id === active.id)?.categories || []).map((c) => (
                <div key={c.name} className="flex shrink-0 gap-2 lg:flex-col lg:gap-1">
                  <button aria-pressed={category === c.name && !attrs[sk]} onClick={() => set({ group: active.id, category: category === c.name && !attrs[sk] ? null : c.name })} className={pill(category === c.name && !attrs[sk])}>{c.name}</button>
                  {category === c.name && c.subs.map((x) => (
                    <button key={x.name} aria-pressed={attrs[sk] === x.name} onClick={() => set({ [`a_${sk}`]: attrs[sk] === x.name ? null : x.name })} className={`${pill(attrs[sk] === x.name)} lg:ml-4`}>{x.name}</button>
                  ))}
                </div>
              ))}
            </>
          ) : (
            tree.data?.filter((g) => !type || g.type === type).map((g) => (
              <button key={g.id} onClick={() => set({ group: g.id, category: null })} className={pill(false)}>{g.name}</button>
            ))
          )}
        </nav>

        <div className="flex min-w-0 flex-col gap-3">
          <div className="no-bar sticky top-[var(--hdr,0px)] z-20 -mx-3 flex items-center gap-2 overflow-x-auto bg-page px-3 py-2 md:-mx-4 md:px-4" role="presentation">
            <FilterSheet params={params} set={set} groupFilters={active?.filters || []} count={count} />
            <div className="hidden lg:block">
              <FilterChips params={params} set={set} showType={!!q || (!group && !category)} type={type} groupFilters={active?.filters || []} count={count} />
            </div>
          </div>
          <div aria-busy={stale} className={`min-w-0 transition-opacity ${stale ? 'opacity-50' : ''}`}>
            {loading && <Loading variant="grid" />}
            {error && <ErrorNote text={error} />}
            {data && (data.total ? (
              <>
                {active?.id === 'suppliers' ? <List items={data.items} /> : <Grid items={data.items} />}
                {data.items.length < data.total && (
                  <div className="mt-6 text-center"><Button variant="secondary" onClick={() => setPaging({ filters, pages: pages + 1 })}>Load more</Button></div>
                )}
              </>
            ) : <Empty text="Nothing matches your search." to="/browse" action="Clear filters" />)}
          </div>
        </div>
      </div>

    </div>
  )
}
