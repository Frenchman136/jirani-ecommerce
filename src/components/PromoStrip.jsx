import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

// One short line at a time. Say true things about how the site works; no fake sales.
const MESSAGES = [
  { text: 'Your money is held safely until you are happy' },
  { text: 'Every seller, provider and rider is checked. Look for the badge' },
  { text: 'New: virtual malls. Everything within a few kilometres, in one place', to: '/malls', action: 'Explore' },
]

export default function PromoStrip() {
  const [i, setI] = useState(0)
  const [hidden, setHidden] = useState(() => { try { return sessionStorage.getItem('jirani-promo') === '1' } catch { return false } })
  useEffect(() => {
    if (hidden || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setI((n) => (n + 1) % MESSAGES.length), 6000)
    return () => clearInterval(t)
  }, [hidden])
  if (hidden) return null
  const m = MESSAGES[i]
  const close = () => { setHidden(true); try { sessionStorage.setItem('jirani-promo', '1') } catch { /* private window */ } }
  return (
    <div className="print:hidden relative bg-brand text-white">
      <p key={i} className="fade-in mx-auto max-w-7xl px-10 py-2 leading-snug flex min-h-12 items-center justify-center sm:min-h-0 text-center text-xs font-semibold sm:text-sm">
        {m.text}{m.to && <> <Link to={m.to} className="underline underline-offset-2">{m.action}</Link></>}
      </p>
      <button type="button" aria-label="Close announcement" onClick={close} className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-lg leading-none text-white/80 hover:bg-white/10">×</button>
    </div>
  )
}
