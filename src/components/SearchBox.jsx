import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { getSuggestions } from '../api'

export default function SearchBox({ className = '' }) {
  const [params] = useSearchParams()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const [text, setText] = useState(params.get('q') || '')
  const [results, setResults] = useState({ query: '', list: [] })
  // Never show suggestions that belong to earlier text.
  const items = results.query === text ? results.list : []
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  // Moving to another page closes the list and matches the box to the address.
  useEffect(() => { setText(params.get('q') || ''); setOpen(false) }, [pathname, search]) // eslint-disable-line react-hooks/exhaustive-deps

  // Waits for a short pause in typing, and ignores answers that arrive late.
  useEffect(() => {
    let current = true
    const t = setTimeout(() => getSuggestions(text).then((list) => { if (current) { setResults({ query: text, list }); setActive(-1) } }), 200)
    return () => { current = false; clearTimeout(t) }
  }, [text])

  const go = (to) => { setOpen(false); navigate(to) }
  const submit = (e) => {
    e.preventDefault()
    go(open && items[active] ? items[active].to : `/browse?q=${encodeURIComponent(text.trim())}`)
  }
  const keys = (e) => {
    if (e.key === 'Escape') setOpen(false)
    if (!items.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return
    e.preventDefault()
    setOpen(true)
    const step = e.key === 'ArrowDown' ? 1 : -1
    setActive((a) => (a < 0 && step < 0 ? items.length - 1 : (a + step + items.length) % items.length))
  }
  const shown = open && items.length > 0

  return (
    <form role="search" onSubmit={submit} className={`relative ${className}`}>
      <div className="flex min-h-10 items-center rounded-full bg-field p-1 focus-within:ring-2 focus-within:ring-brand md:min-h-12">
      <input role="combobox" aria-label="Search" aria-expanded={shown} aria-controls="suggestions" aria-autocomplete="list" aria-activedescendant={shown && active >= 0 ? `suggestion-${active}` : undefined}
        enterKeyHint="search" autoComplete="off" placeholder="Search products and services" value={text}
        onChange={(e) => { setText(e.target.value); setOpen(true) }} onKeyDown={keys} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none md:text-base" />
      <button type="submit" aria-label="Submit search" className="flex min-h-8 items-center gap-2 rounded-full bg-brand px-3.5 text-sm font-semibold text-white transition hover:bg-[#0f43a3] md:min-h-10 md:px-5"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg><span className="hidden sm:inline">Search</span></button>
      </div>
      {shown && (
        <ul id="suggestions" role="listbox" className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl bg-white py-1 shadow-2xl">
          {items.map((s, i) => (
            <li key={s.to} id={`suggestion-${i}`} role="option" aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()} onClick={() => go(s.to)}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 px-5 hover:bg-field ${i === active ? 'bg-field' : ''}`}>
              <span className="truncate">{s.label}</span><span className="text-xs text-muted">{s.kind}</span>
            </li>
          ))}
        </ul>
      )}
    </form>
  )
}
