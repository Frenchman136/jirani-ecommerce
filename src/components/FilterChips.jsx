import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const toggles = [['open', '1', 'Open now'], ['rating', '4', '4 stars and up'], ['within', '1', 'Within 1 km']]
const chip = (on) => `flex min-h-9 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-semibold transition active:scale-95 md:min-h-11 md:px-4 ${on ? 'bg-brand text-white' : 'bg-white hover:bg-white/70'}`

// One chip that opens a small panel next to it. The panel is fixed so a sideways-scrolling row cannot clip it.
function Pop({ label, on, children }) {
  const [at, setAt] = useState(null)
  const box = useRef(null)
  const pop = useRef(null)
  useEffect(() => {
    if (!at) return
    const away = (e) => { if (!box.current?.contains(e.target) && !pop.current?.contains(e.target)) setAt(null) }
    const esc = (e) => e.key === 'Escape' && setAt(null)
    const gone = () => setAt(null)
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc)
    // The panel is fixed, so if the page moves under it, close it instead of leaving it behind.
    window.addEventListener('scroll', gone, { passive: true }); window.addEventListener('resize', gone)
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); window.removeEventListener('scroll', gone); window.removeEventListener('resize', gone) }
  }, [at])
  const toggle = (e) => {
    if (at) return setAt(null)
    const r = e.currentTarget.getBoundingClientRect()
    setAt({ top: r.bottom + 8, left: Math.max(12, Math.min(r.left, window.innerWidth - 300)) })
  }
  return (
    <div ref={box} className="shrink-0">
      <button type="button" aria-expanded={!!at} aria-haspopup="dialog" onClick={toggle} className={chip(on)}>{label}<span aria-hidden="true" className="text-xs opacity-70">▾</span></button>
      {at && createPortal(<div ref={pop} role="dialog" aria-label={`Filter by ${label}`} style={{ top: at.top, left: at.left }} className="pop-in fixed z-40 w-72 rounded-3xl bg-white p-3 shadow-2xl ring-1 ring-line">{children(() => setAt(null))}</div>, document.body)}
    </div>
  )
}

function Price({ params, set, close }) {
  const [min, setMin] = useState(params.get('min') || '')
  const [max, setMax] = useState(params.get('max') || '')
  const [error, setError] = useState('')
  const apply = (e) => {
    e.preventDefault()
    if (min && max && Number(min) > Number(max)) return setError('The lowest price is above the highest price.')
    set({ min, max }); close()
  }
  return (
    <form onSubmit={apply} className="flex flex-col gap-2">
      <label className="text-sm font-semibold">Lowest price (KSh)<input type="number" min="0" value={min} onChange={(e) => setMin(e.target.value)} className="mt-1 min-h-11 w-full rounded-xl bg-field px-3 font-normal" /></label>
      <label className="text-sm font-semibold">Highest price (KSh)<input type="number" min="0" value={max} onChange={(e) => setMax(e.target.value)} className="mt-1 min-h-11 w-full rounded-xl bg-field px-3 font-normal" /></label>
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      <div className="flex gap-2"><button type="submit" className="min-h-11 flex-1 rounded-xl bg-brand text-sm font-semibold text-white">Apply</button><button type="button" onClick={() => { set({ min: '', max: '' }); close() }} className="min-h-11 rounded-xl bg-field px-4 text-sm font-semibold">Clear</button></div>
    </form>
  )
}

// Quick filters that sit beside the Products / Services tabs. Each choice is kept in the address, so a filtered page can be shared.
export default function FilterChips({ params, set, groupFilters = [], count, showType = false, type = null }) {
  const price = params.get('min') || params.get('max')
  const priceLabel = price ? `KSh ${params.get('min') || 0} to ${params.get('max') || 'any'}` : 'Price'
  return (
    <div role="group" aria-label="Filters" className="flex items-center gap-2">
      {showType && (
        <Pop label={type === 'product' ? 'Type: Products' : type === 'service' ? 'Type: Services' : 'Type'} on={!!type}>
          {(close) => <div className="flex flex-col">{[[null, 'All'], ['product', 'Products'], ['service', 'Services']].map(([v, l]) => <button key={l} type="button" aria-pressed={type === v} onClick={() => { set({ type: v, group: null, category: null }); close() }} className={`min-h-11 rounded-xl px-3 text-left text-sm hover:bg-field ${type === v ? 'font-bold text-brand' : ''}`}>{l}</button>)}</div>}
        </Pop>
      )}
      {toggles.map(([key, value, label]) => {
        const on = params.get(key) === value
        return <button key={key} type="button" aria-pressed={on} onClick={() => set({ [key]: on ? '' : value })} className={chip(on)}>{label}</button>
      })}
      <Pop label={priceLabel} on={!!price}>{(close) => <Price params={params} set={set} close={close} />}</Pop>
      {groupFilters.map((f) => {
        const current = params.get(`a_${f.key}`)
        return (
          <Pop key={f.key} label={current ? `${f.label}: ${current}` : f.label} on={!!current}>
            {(close) => (
              <div className="flex max-h-72 flex-col overflow-y-auto">
                {['', ...f.values].map((v) => <button key={v} type="button" aria-pressed={(current || '') === v} onClick={() => { set({ [`a_${f.key}`]: v }); close() }} className={`min-h-11 rounded-xl px-3 text-left text-sm hover:bg-field ${(current || '') === v ? 'font-bold text-brand' : ''}`}>{v || 'Any'}</button>)}
              </div>
            )}
          </Pop>
        )
      })}
      {count > 0 && <button type="button" onClick={() => set(Object.fromEntries([...['min', 'max', 'rating', 'within', 'open'], ...groupFilters.map((f) => `a_${f.key}`)].map((k) => [k, ''])))} className="min-h-11 shrink-0 px-2 text-sm font-semibold text-brand">Clear all</button>}
    </div>
  )
}
