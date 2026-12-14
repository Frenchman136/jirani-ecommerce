import RoleSwitcher, { MODES } from './RoleSwitcher'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getCategoryTree } from '../api'
import { art } from '../art'
import { GROUPS } from '../config'
import { useApp } from '../context/AppContext'
import Icon from './Icon'

// Closes on outside click, Escape, or moving to another page.
export function usePopup() {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const { pathname, search } = useLocation()
  useEffect(() => { setOpen(false) }, [pathname, search])
  useEffect(() => {
    if (!open) return
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc) }
  }, [open])
  return { open, setOpen, box }
}

const item = 'flex min-h-11 items-center rounded-xl px-3 text-sm hover:bg-field'

export function CategoryMenu() {
  const { open, setOpen, box } = usePopup()
  const [tree, setTree] = useState([])
  const [active, setActive] = useState(null)
  useEffect(() => { getCategoryTree().then(setTree) }, [])
  const shown = tree.find((g) => g.id === active) || tree[0]
  const groupLink = (g) => <Link to={`/c/${g.id}`} className={`${item} font-semibold text-brand`}>All in {g.name}</Link>
  return (
    <div ref={box} className="relative">
      <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)} className="flex min-h-9 items-center gap-1 rounded-full bg-field px-3 text-sm font-semibold">
        <span aria-hidden="true">☰</span> All categories
      </button>
      {open && (
        <div role="menu" className="slide-up fixed inset-x-0 top-0 bottom-0 z-40 overflow-y-auto bg-white p-4 pb-24 lg:absolute lg:inset-auto lg:top-full lg:left-0 lg:mt-2 lg:w-[40rem] lg:rounded-3xl lg:p-3 lg:shadow-2xl lg:ring-1 lg:ring-line">
          <div className="mb-2 flex items-center justify-between lg:hidden">
            <p className="text-xl font-bold">All categories</p>
            <button type="button" onClick={() => setOpen(false)} className="min-h-11 px-2 text-sm font-semibold text-brand">Close</button>
          </div>
          {/* Phone: groups open in place. Computer: groups on the left, their categories on the right. */}
          <div className="lg:grid lg:grid-cols-[15rem_1fr] lg:gap-2">
            <div className="flex flex-col lg:border-r lg:border-line lg:pr-2">
              {tree.map((g) => {
                const on = shown?.id === g.id
                return (
                  <div key={g.id}>
                    <button type="button" aria-expanded={on} onMouseEnter={() => window.matchMedia('(min-width: 1024px)').matches && setActive(g.id)} onFocus={() => window.matchMedia('(min-width: 1024px)').matches && setActive(g.id)} onClick={() => setActive(g.id)} className={`${item} w-full justify-between font-semibold ${on ? 'lg:bg-field' : ''}`}>
                      {g.name}<span aria-hidden="true" className="text-muted">{on ? '⌄' : '›'}</span>
                    </button>
                    {on && (
                      <div className="mb-2 flex flex-col pl-3 lg:hidden">
                        {g.categories.map((c) => <Link key={c.name} to={`/browse?category=${encodeURIComponent(c.name)}`} className={item}>{c.name}</Link>)}
                        {groupLink(g)}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            {shown && (
              <div className="hidden flex-col lg:flex">
                <p className="px-3 py-2 text-xs font-semibold tracking-wide text-muted uppercase">{shown.type === 'service' ? 'Services' : 'Products'}</p>
                {shown.categories.map((c) => <Link key={c.name} to={`/browse?category=${encodeURIComponent(c.name)}`} className={`${item} justify-between`}>{c.name}<span className="text-muted">{c.count}</span></Link>)}
                {groupLink(shown)}
              </div>
            )}
          </div>
          <Link to="/browse" className={`${item} mt-2 border-t border-line font-semibold text-brand`}>See everything</Link>
        </div>
      )}
    </div>
  )
}

// The second row: main groups. On a computer each opens a wide panel under the whole header (like a department store):
// every category in columns, and a side area that shows the sub-types of the category you point at, or the department's picture.
// On a phone it is plain links plus the full-screen list.
export function GroupNav() {
  const [tree, setTree] = useState([])
  const [group, setGroup] = useState(null)
  const [cat, setCat] = useState(null)
  const timer = useRef(null)
  const { pathname, search } = useLocation()
  useEffect(() => { getCategoryTree().then(setTree) }, [])
  useEffect(() => { setGroup(null); setCat(null) }, [pathname, search])
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setGroup(null)
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [])
  const open = (id) => { clearTimeout(timer.current); setGroup(id); setCat(null) }
  const later = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setGroup(null), 150) }
  const pill = 'flex min-h-9 items-center rounded-full px-3 hover:bg-field'
  return (
    <>
      <div className="lg:hidden"><CategoryMenu /></div>
      {tree.map((g) => {
        const meta = GROUPS.find((x) => x.id === g.id)
        const shown = g.categories.find((c) => c.name === cat)
        const cols = Math.max(1, Math.min(3, Math.ceil(g.categories.length / 6)))
        const per = Math.ceil(g.categories.length / cols)
        return (
          <div key={g.id} onMouseEnter={() => open(g.id)} onMouseLeave={later}>
            <Link to={`/c/${g.id}`} aria-haspopup="true" aria-expanded={group === g.id} onFocus={() => open(g.id)} className={`${pill} ${group === g.id ? 'bg-field font-semibold' : ''}`}>{g.short}</Link>
            {group === g.id && (
              <div role="menu" aria-label={g.name} className="slide-up absolute inset-x-0 top-full z-40 hidden border-t border-line bg-white shadow-2xl lg:block">
                <div className="mx-auto grid max-w-7xl gap-8 px-4 py-6" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr)) 18rem` }}>
                  {Array.from({ length: cols }, (_, i) => g.categories.slice(i * per, (i + 1) * per)).map((chunk, i) => (
                    <div key={i}>
                      {i === 0 && <Link to={`/c/${g.id}`} className="mb-1 block px-3 text-xs font-bold tracking-wider text-brand uppercase hover:underline">{g.name}</Link>}
                      {i > 0 && <p aria-hidden="true" className="mb-1 px-3 text-xs">&nbsp;</p>}
                      {chunk.map((c) => (
                        <Link key={c.name} to={`/browse?category=${encodeURIComponent(c.name)}`} onMouseEnter={() => setCat(c.name)} onFocus={() => setCat(c.name)}
                          className={`flex min-h-11 items-center justify-between border-b border-line px-3 text-sm transition hover:bg-field hover:text-brand ${cat === c.name ? 'bg-field text-brand' : ''}`}>
                          {c.name}<span className="text-xs text-muted">{c.subs.length > 0 ? '›' : c.count}</span>
                        </Link>
                      ))}
                    </div>
                  ))}
                  <aside aria-label={shown ? shown.name : g.name} className="rounded-2xl bg-field p-4">
                    {shown?.subs.length > 0 ? (
                      <>
                        <p className="mb-1 text-xs font-bold tracking-wider text-brand uppercase">{shown.name}</p>
                        {shown.subs.map((x) => <Link key={x.name} to={`/browse?category=${encodeURIComponent(shown.name)}&a_${g.subKey}=${encodeURIComponent(x.name)}`} className="flex min-h-10 items-center justify-between border-b border-line/70 text-sm hover:text-brand">{x.name}<span className="text-xs text-muted">{x.count}</span></Link>)}
                      </>
                    ) : (
                      <Link to={`/c/${g.id}`} className="flex h-full flex-col items-center justify-center gap-3 text-center">
                        {meta && <img src={art(meta.art)} alt="" className={`h-32 w-full drop-shadow-xl ${meta.art.startsWith('ph-') ? 'rounded-xl object-cover' : 'object-contain'}`} />}
                        <span className="font-display text-lg font-bold">Shop all {g.short.toLowerCase()}</span>
                        <span className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white">See everything</span>
                      </Link>
                    )}
                  </aside>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </>
  )
}

export function AccountMenu() {
  const { user, mode } = useApp()
  const { open, setOpen, box } = usePopup()
  if (!user) return <Link to="/sign-in" className="hidden min-h-11 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-[#173a2b] lg:flex">Sign in</Link>
  const links = [
    ['/orders', 'Orders'], ['/notifications', 'Notifications'], ['/requests', 'Service requests'], ['/saved', 'Saved items'], ['/my-vacancies', 'Your vacancies'],
    ['/wallet', 'Wallet'], (mode === 'seller' || mode === 'provider') && ['/dashboard', mode === 'seller' ? 'Seller dashboard' : 'Your services'],
    mode === 'provider' && ['/open-jobs', 'Open requests'], mode === 'transporter' && ['/transport', 'Deliveries'],
    ['/account', 'Your account'],
  ].filter(Boolean)
  return (
    <div ref={box} className="relative hidden lg:block">
      <button type="button" aria-label="Account menu" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)} className="flex min-h-11 items-center gap-2 text-sm font-semibold">
        <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full bg-brand text-white">{user.name.trim().charAt(0).toUpperCase()}</span>
        <span aria-hidden="true" className="max-w-28 truncate">Hi, {user.name.trim().split(' ')[0]}</span>
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && (
        <div role="menu" className="slide-up absolute top-full right-0 z-40 mt-2 w-56 rounded-3xl bg-white p-2 shadow-2xl ring-1 ring-line">
          <p className="truncate px-3 pt-2 text-sm font-bold">{user.name}</p>
          <p className="px-3 pb-2 text-xs text-muted">Now: {MODES[mode].work}</p>
          <RoleSwitcher className="px-2 pb-2" onPick={() => setOpen(false)} />
          {links.map(([to, label]) => <Link key={to} to={to} className={item}>{label}</Link>)}
        </div>
      )}
    </div>
  )
}
