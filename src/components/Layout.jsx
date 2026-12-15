import { Suspense, useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import Icon from './Icon'
import Footer from './Footer'
import SearchBox from './SearchBox'
import { AccountMenu, GroupNav } from './NavMenus'
import LocationMenu from './LocationMenu'
import Bell, { useUnread } from './Bell'
import { MODES } from './RoleSwitcher'
import PromoStrip from './PromoStrip'
import { Loading } from './ui'
import { useApp } from '../context/AppContext'
import { APP_NAME } from '../config'

const tabs = [['/', 'Home'], ['/categories', 'Categories'], ['/cart', 'Cart'], ['/saved', 'Wishlist'], ['/account', 'Account']]

export default function Layout() {
  const { cart, toast, mode, user } = useApp()
  const { pathname } = useLocation()
  const unread = useUnread()
  // Pages that pin their own filters need to know how tall the pinned header is.
  const bar = useRef(null)
  useEffect(() => {
    const el = bar.current
    if (!el) return
    const put = () => document.documentElement.style.setProperty('--hdr', `${el.offsetHeight}px`)
    put()
    if (!('ResizeObserver' in window)) return
    const ro = new ResizeObserver(put); ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  // Sections below the fold ease in once as they are scrolled to. Anything already on screen stays put.
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })
    const scan = () => document.querySelectorAll('main section:not(.rv)').forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('rv'); io.observe(el) }
    })
    const timers = [150, 700, 1500].map((ms) => setTimeout(scan, ms))
    return () => { timers.forEach(clearTimeout); io.disconnect() }
  }, [pathname])
  // The placeholder shown while a page's code downloads matches that page.
  const shape = pathname.startsWith('/listing/') ? 'product' : /^\/(business|saved)/.test(pathname) ? 'grid' : 'list'
  const count = cart.reduce((s, i) => s + i.qty, 0)

  return (
    <div className="min-h-screen pb-20 lg:pb-0 print:pb-0">
      <div className="hidden md:block"><PromoStrip /></div>
      <div className="print:hidden hidden border-b border-line bg-field/60 text-xs lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5">
          <Link to="/vendor" className="flex items-center gap-1.5 font-semibold text-ink hover:underline">
            <Icon name="Sell" size={14} />Sell on {APP_NAME}
          </Link>
          <nav aria-label="More from Jirani" className="flex items-center gap-6 font-semibold text-muted">
            {[['/markets', 'Markets'], ['/ride', 'Rides'], ['/jobs', 'Jobs'], ['/post-job', 'Get quotes']].map(([to, label]) => <Link key={to} to={to} className="transition hover:text-ink">{label}</Link>)}
          </nav>
          <Link to="/help" className="font-semibold text-muted transition hover:text-ink">Help</Link>
        </div>
      </div>
      <header ref={bar} className="print:hidden sticky top-0 z-30 border-b border-line bg-white lg:bg-white/90 lg:backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 lg:gap-x-5">
          <Link to="/" className="font-display text-xl font-bold tracking-tight text-brand lg:text-3xl">{APP_NAME}</Link>
          <LocationMenu />
          <SearchBox className="order-last w-full min-w-0 lg:order-none lg:w-auto lg:flex-1" />
          <div className="ml-auto flex items-center gap-1 lg:ml-0 lg:gap-3">
            <AccountMenu />
            <Bell />
            <Link to="/cart" aria-label={`Cart (${count})`} className="relative hidden min-h-11 items-center gap-2 px-1 text-sm font-semibold lg:flex">
              <span key={count} className={`relative ${count > 0 ? 'bump' : ''}`}><Icon name="Cart" size={26} />
                {count > 0 && <span key={count} aria-hidden="true" className="pop absolute -top-1.5 -right-2 flex min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-[#16181d]">{count}</span>}
              </span>
              <span className="hidden lg:inline">Cart</span>
            </Link>
          </div>
        </div>
        <nav aria-label="Shop by category" className="no-bar mx-auto hidden lg:flex max-w-7xl items-center gap-1 overflow-x-auto px-4 pb-2 text-sm whitespace-nowrap lg:overflow-visible">
          <GroupNav />
        </nav>
      </header>
      {pathname === '/' && (
        <div className="print:hidden border-b border-line bg-white lg:hidden">
          <nav aria-label="More from Jirani" className="mx-auto grid max-w-7xl grid-cols-4 border-t border-line text-center lg:hidden">
            {[['/markets', 'Markets'], ['/ride', 'Rides'], ['/jobs', 'Jobs'], ['/post-job', 'Get quotes']].map(([to, label]) => <Link key={to} to={to} className="flex min-h-10 items-center justify-center px-2 text-sm font-semibold text-ink whitespace-nowrap">{label}</Link>)}
          </nav>
        </div>
      )}

      <main className="min-h-[70vh]"><Suspense fallback={<Loading variant={shape} />}><div key={pathname} className="fade-in"><Outlet /></div></Suspense></main>
      <div className="print:hidden hidden lg:block"><Footer /></div>
      <div className="mx-auto flex flex-col items-center px-4 pb-4 pt-2 text-center text-xs text-muted lg:hidden">
        <nav aria-label="Footer links" className="flex items-center gap-3">
          <Link to="/help" className="font-semibold">Help</Link>
          <Link to="/terms" className="font-semibold">Terms</Link>
          <Link to="/privacy" className="font-semibold">Privacy</Link>
        </nav>
        <p className="mt-1">Demo website with sample data. No real payments are taken.</p>
      </div>

      {toast && <div role="status" className="slide-up fixed inset-x-4 bottom-24 z-30 mx-auto max-w-sm rounded-2xl bg-ink p-4 text-center text-sm text-white lg:bottom-6">{toast}</div>}

      <nav className="print:hidden fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-white lg:hidden">
        {tabs.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2.5 text-xs ${isActive ? 'font-semibold text-brand' : 'text-muted'}`}>
            <span className="relative">
              <Icon name={label === 'Wishlist' ? 'Heart' : label === 'Cart' ? 'Cart' : label} size={22} />
              {label === 'Cart' && count > 0 && <span aria-hidden="true" className="absolute -top-2 -right-3 flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-ink">{count}</span>}
              {label === 'Account' && unread > 0 && <span aria-hidden="true" className="absolute -top-1 -right-1 size-2.5 animate-pulse rounded-full bg-bad ring-2 ring-white" />}
            </span>
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
