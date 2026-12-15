import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { art } from '../art'

// Desktop and tablet: the original rotating hero. Phones: the swipeable offers slider below.
const slides = [
  ['Groceries from verified neighbours', 'Shop groceries', '/c/food', 'veggies', 'from-[#f3f3f5] to-[#dcdee3]'],
  ['Book trusted hands for home repairs', 'Find a service', '/c/repairs', 'toolbox', 'from-[#fff1e3] to-[#ffc999]'],
  ['A ride or a delivery, from a verified driver', 'Book a ride', '/ride', 'scooterphone', 'from-[#f5f1ea] to-[#e5dccd]'],
  ['Building materials, delivered from nearby suppliers', 'See suppliers', '/c/suppliers', 'wrench', 'from-[#f3f3f5] to-[#dcdee3]'],
  ['Work close to home. See jobs near you', 'Find a job', '/jobs', 'jobman', 'from-[#ffe9d6] to-[#ffd2a8]'],
  ['Your money is held until you are happy', 'How it works', '/help', 'shield3d', 'from-[#f3f3f5] to-[#dcdee3]'],
]

function Hero() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000)
    return () => clearInterval(t)
  }, [paused])
  const [title, action, to, icon, tint] = slides[index]

  return (
    <section aria-label="Highlights" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      className={`relative hidden rounded-[2rem] bg-gradient-to-r lg:block ${tint}`}>
      <div key={index} className="fade-in flex min-h-44 items-center justify-between gap-4 px-5 pt-4 pb-10 md:min-h-56 md:px-10">
        <div className="flex flex-col items-start gap-3">
          <h1 className="max-w-md text-3xl font-bold tracking-tight md:text-5xl">{title}</h1>
          <Link to={to} className="flex min-h-12 items-center whitespace-nowrap rounded-xl bg-brand px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0f43a3] sm:px-7">{action}</Link>
        </div>
        <img src={art(icon)} alt="" className="h-28 w-auto max-w-[42%] shrink-0 object-contain drop-shadow-xl md:h-48" />
      </div>
      <div className="absolute inset-x-0 bottom-1 flex justify-center">
        {slides.map(([label], i) => (
          <button key={label} type="button" aria-label={`Show highlight ${i + 1}`} aria-pressed={i === index} onClick={() => setIndex(i)} className="flex size-8 items-center justify-center">
            <span className={`size-2 rounded-full ${i === index ? 'bg-ink' : 'bg-ink/25'}`} />
          </button>
        ))}
      </div>
    </section>
  )
}

// Sample offers. Backend: return the live offers for the person's area, in the same shape.
const offers = [
  ['Free delivery on orders over KSh 1,000', 'Shop now', '/browse?type=product', 'veggies', 'from-[#f3f3f5] to-[#dcdee3]'],
  ['Plumbers and cleaners from KSh 500', 'Find a service', '/c/repairs', 'toolbox', 'from-[#fff1e3] to-[#ffc999]'],
  ['Boda rides from KSh 70. Pay only when you arrive', 'Book a ride', '/ride', 'scooterphone', 'from-[#f5f1ea] to-[#e5dccd]'],
  ['Building materials delivered from nearby suppliers', 'See suppliers', '/c/suppliers', 'wrench', 'from-[#f3f3f5] to-[#dcdee3]'],
  ['Hiring this week near you', 'See jobs', '/jobs', 'jobman', 'from-[#ffe9d6] to-[#ffd2a8]'],
  ['Your money is held until you are happy', 'How it works', '/help', 'shield3d', 'from-[#f3f3f5] to-[#dcdee3]'],
]

function OffersSlider() {
  const track = useRef(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const go = (i) => {
    const el = track.current
    if (!el) return
    const card = el.children[i]
    if (card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' })
  }
  // Work out which card is first in view, for the dots.
  const onScroll = () => {
    const el = track.current
    if (!el) return
    const w = el.children[0].offsetWidth + 12
    setIndex(Math.min(offers.length - 1, Math.round(el.scrollLeft / w)))
  }
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => {
      const el = track.current
      if (!el) return
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
      go(atEnd ? 0 : Math.min(offers.length - 1, Math.round(el.scrollLeft / (el.children[0].offsetWidth + 12)) + 1))
    }, 5000)
    return () => clearInterval(t)
  }, [paused])

  return (
    <section aria-label="Offers" className="lg:hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} onTouchStart={() => setPaused(true)}>
      <h2 className="sr-only">Offers</h2>
      <ul ref={track} onScroll={onScroll} className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth">
        {offers.map(([title, action, to, icon, tint]) => (
          <li key={title} className={`relative flex min-h-32 w-[86%] shrink-0 snap-start items-center justify-between gap-3 rounded-2xl bg-gradient-to-r ${tint} p-4 sm:w-[48.5%] md:min-h-36 md:rounded-3xl md:p-5`}>
            <div className="flex min-w-0 flex-col items-start gap-3">
              <p className="text-xs font-bold tracking-widest text-ink uppercase">Offer</p>
              <p className="font-display text-lg leading-tight font-bold md:text-2xl">{title}</p>
              <Link to={to} className="flex min-h-9 items-center whitespace-nowrap rounded-full bg-white px-3.5 text-sm font-semibold text-ink ring-1 ring-black/5 transition hover:bg-brand hover:text-white">{action}<span aria-hidden="true" className="ml-1">›</span></Link>
            </div>
            <img src={art(icon)} alt="" className="h-16 w-auto max-w-[36%] shrink-0 object-contain drop-shadow-lg md:h-24" />
          </li>
        ))}
      </ul>
      <div className="-mt-6 flex justify-center md:mt-1">
        {offers.map(([label], i) => (
          <button key={label} type="button" aria-label={`Show offer ${i + 1}`} aria-pressed={i === index} onClick={() => go(i)} className="flex size-8 items-center justify-center">
            <span className={`h-1.5 rounded-full transition-all ${i === index ? 'w-4 bg-ink' : 'w-1.5 bg-ink/30'}`} />
          </button>
        ))}
      </div>
    </section>
  )
}

export default function Banner() {
  return <><Hero /><OffersSlider /></>
}
