import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

const toggles = [['open', '1', 'Open now'], ['rating', '4', '4 stars and up'], ['within', '1', 'Within 1 km']]
const choice = (on) => `flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition ${on ? 'bg-brand text-white' : 'bg-field text-ink'}`

// Phones only: one Filters button that opens a bottom sheet, instead of a long row of chips. Every tap applies at once.
export default function FilterSheet({ params, set, groupFilters = [], count }) {
  const [open, setOpen] = useState(false)
  const [min, setMin] = useState(params.get('min') || '')
  const [max, setMax] = useState(params.get('max') || '')
  const [error, setError] = useState('')
  useEffect(() => {
    if (!open) return
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = '' }
  }, [open])
  const price = params.get('min') || params.get('max')
  const active = count + 0
  const applyPrice = () => {
    if (min && max && Number(min) > Number(max)) return setError('The lowest price is above the highest price.')
    setError(''); set({ min, max })
  }
  const clear = () => { setMin(''); setMax(''); setError(''); set(Object.fromEntries([...['min', 'max', 'rating', 'within', 'open'], ...groupFilters.map((f) => `a_${f.key}`)].map((k) => [k, '']))) }

  return (
    <div className="lg:hidden">
      <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} className="flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
        Filters{active > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-brand text-xs text-white">{active}</span>}
      </button>
      {open && createPortal(
        <div className="fixed inset-0 z-50 flex items-end bg-black/40" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Filters" className="slide-up max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Filters</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close filters" className="flex size-11 items-center justify-center text-2xl">×</button>
            </div>
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap gap-2">
                {toggles.map(([key, value, label]) => { const on = params.get(key) === value; return <button key={key} type="button" aria-pressed={on} onClick={() => set({ [key]: on ? '' : value })} className={choice(on)}>{label}</button> })}
              </div>
              <fieldset>
                <legend className="mb-2 text-sm font-bold">Price (KSh)</legend>
                <div className="flex items-center gap-2">
                  <input aria-label="Lowest price" type="number" min="0" inputMode="numeric" placeholder="Lowest" value={min} onChange={(e) => setMin(e.target.value)} onBlur={applyPrice} className="min-h-11 w-full min-w-0 rounded-xl bg-field px-3" />
                  <span aria-hidden="true">to</span>
                  <input aria-label="Highest price" type="number" min="0" inputMode="numeric" placeholder="Highest" value={max} onChange={(e) => setMax(e.target.value)} onBlur={applyPrice} className="min-h-11 w-full min-w-0 rounded-xl bg-field px-3" />
                </div>
                {error && <p role="alert" className="mt-1 text-sm text-bad">{error}</p>}
                {price && !error && <p className="mt-1 text-xs text-muted">Showing KSh {params.get('min') || 0} to {params.get('max') || 'any'}</p>}
              </fieldset>
              {groupFilters.map((f) => {
                const current = params.get(`a_${f.key}`) || ''
                return (
                  <fieldset key={f.key}>
                    <legend className="mb-2 text-sm font-bold">{f.label}</legend>
                    <div className="flex flex-wrap gap-2">
                      {['', ...f.values].map((v) => <button key={v || 'any'} type="button" aria-pressed={current === v} onClick={() => set({ [`a_${f.key}`]: v })} className={choice(current === v)}>{v || 'Any'}</button>)}
                    </div>
                  </fieldset>
                )
              })}
            </div>
            <div className="mt-6 flex gap-2">
              <button type="button" onClick={clear} className="min-h-12 rounded-xl bg-field px-5 text-sm font-semibold">Clear all</button>
              <button type="button" onClick={() => { applyPrice(); setOpen(false) }} className="min-h-12 flex-1 rounded-xl bg-brand text-sm font-semibold text-white">Show results</button>
            </div>
          </div>
        </div>, document.body)}
    </div>
  )
}
