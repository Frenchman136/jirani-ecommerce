import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getNotifications } from '../api'
import { useApp } from '../context/AppContext'

// Unread count. A real backend should push this (websocket or push notification) instead of polling.
export function useUnread() {
  const { user } = useApp()
  const { pathname } = useLocation()
  const [unread, setUnread] = useState(0)
  useEffect(() => {
    if (!user) { setUnread(0); return }
    const load = () => getNotifications().then((list) => setUnread(list.filter((n) => !n.read).length)).catch(() => {})
    load()
    const timer = setInterval(load, 15000)
    window.addEventListener('focus', load)
    window.addEventListener('jirani-notifications', load)
    return () => { clearInterval(timer); window.removeEventListener('focus', load); window.removeEventListener('jirani-notifications', load) }
  }, [user, pathname])
  return unread
}

export default function Bell() {
  const { user } = useApp()
  const unread = useUnread()
  if (!user) return null
  return (
    <Link to="/notifications" aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'} className="relative hidden size-10 items-center justify-center md:size-11 lg:flex">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 17V11a6 6 0 0112 0v6l1.5 2h-15L6 17zM10 21h4" /></svg>
      {unread > 0 && <span aria-hidden="true" className="absolute top-1 right-0.5 flex min-w-5 items-center justify-center rounded-full bg-bad px-1 text-[11px] font-bold text-white">{unread > 9 ? '9+' : unread}</span>}
    </Link>
  )
}
