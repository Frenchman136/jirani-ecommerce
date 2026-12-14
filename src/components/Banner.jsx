import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { art } from '../art'

const slides = [
  ['Groceries from verified neighbours', 'Shop groceries', '/c/food', 'veggies', 'from-[#e8f4f3] to-[#bfe0de]'],
  ['Book trusted hands for home repairs', 'Find a service', '/c/repairs', 'toolbox', 'from-[#fdeee9] to-[#f2d3a8]'],
  ['A ride or a delivery, from a verified driver', 'Book a ride', '/ride', 'scooterphone', 'from-[#e6eef0] to-[#c3d6dc]'],
  ['Building materials, delivered from nearby suppliers', 'See suppliers', '/c/suppliers', 'wrench', 'from-[#efeee6] to-[#d8d6c4]'],
  ['Work close to home. See jobs near you', 'Find a job', '/jobs', 'jobman', 'from-[#fde8e4] to-[#f8c8c1]'],
  ['Your money is held until you are happy', 'How it works', '/help', 'shield3d', 'from-[#e3f0ef] to-[#b5dcd9]'],
]

export default function Banner() {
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
      className={`relative rounded-[2rem] bg-gradient-to-r ${tint}`}>
      <div key={index} className="fade-in flex min-h-44 items-center justify-between gap-4 px-5 pt-4 pb-10 md:min-h-56 md:px-10">
        <div className="flex flex-col items-start gap-3">
          <h1 className="max-w-md text-3xl font-bold tracking-tight md:text-5xl">{title}</h1>
          <Link to={to} className="flex min-h-12 items-center whitespace-nowrap rounded-xl bg-brand px-6 sm:px-7 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0a5f5e]">{action}</Link>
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
