import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { AREAS } from '../config'
import Icon from './Icon'
import { usePopup } from './NavMenus'

// A pin icon that opens the list of places. Backend: serve the list of cities and estates (see API.md).
export default function LocationMenu() {
  const { location, setLocation, locate, setToast } = useApp()
  const { open, setOpen, box } = usePopup()
  const [busy, setBusy] = useState(false)
  const { pathname } = useLocation()
  const seen = () => { try { localStorage.setItem('jirani-geo', '1') } catch { /* storage blocked */ } }
  // First visit: the popup opens by itself, once, so the site can ask where you are.
  useEffect(() => {
    let asked = true
    try { asked = !!localStorage.getItem('jirani-geo') } catch { /* storage blocked */ }
    if (!asked && pathname === '/') { const t = setTimeout(() => setOpen(true), 600); return () => clearTimeout(t) }
  }, [setOpen, pathname])
  useEffect(() => { if (open) seen() }, [open])
  const pick = (place) => { setLocation(place); setOpen(false) }
  const useMine = async () => {
    setBusy(true)
    try { const place = await locate(); setToast(`Showing what is near ${place}`); setOpen(false) } catch (e) { setToast(e.message) }
    setBusy(false)
  }
  return (
    <div ref={box} className="relative">
      <button type="button" aria-label={`Location: ${location}. Change`} title={location} aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)} className="flex min-h-11 items-center gap-1 text-brand">
        <Icon name="Pin" size={24} /><span className="hidden max-w-32 truncate text-sm font-semibold xl:block">{location.replace(/, Nairobi$/, '')}</span>
      </button>
      {open && (
        <div role="dialog" aria-label="Choose your location" className="slide-up fixed top-14 left-3 z-40 max-h-[75vh] w-[min(20rem,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl bg-white p-4 shadow-2xl ring-1 ring-line lg:absolute lg:top-full lg:left-0 lg:mt-2">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-lg font-bold">Where are you?<span className="block text-xs font-normal text-muted">We show what is nearest first.</span></p>
            <button type="button" onClick={() => setOpen(false)} className="min-h-11 px-2 text-sm font-semibold text-brand">Close</button>
          </div>
          <button type="button" disabled={busy} onClick={useMine} className="mb-3 flex min-h-11 w-full items-center gap-2 rounded-2xl bg-brand px-4 text-sm font-semibold text-white">
            <Icon name="Pin" size={20} /> {busy ? 'Finding you…' : 'Use my current location'}
          </button>
          {Object.entries(AREAS).map(([city, estates]) => (
            <div key={city} className="mb-2">
              <p className="px-3 py-1 text-xs font-semibold tracking-wide text-muted uppercase">{city}</p>
              {[city, ...Object.keys(estates)].map((place) => (
                <button key={place} type="button" aria-pressed={place === location} onClick={() => pick(place)} className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm hover:bg-field ${place === location ? 'font-bold text-brand' : ''}`}>
                  {place === city ? `All of ${city}` : place}{place === location && <span aria-hidden="true">✓</span>}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
