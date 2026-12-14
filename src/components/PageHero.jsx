import { art } from '../art'

// The same soft gradients as the home page, so inner pages belong to the same site.
export const TINTS = {
  sage: 'from-[#e8f4f3] to-[#bfe0de]',
  sand: 'from-[#efeee6] to-[#d8d6c4]',
  apricot: 'from-[#fdeee9] to-[#f2d3a8]',
  clay: 'from-[#fde8e4] to-[#f8c8c1]',
  mint: 'from-[#e3f0ef] to-[#b5dcd9]',
}

// A page opener: small label, big serif title, one line of help, optional controls, and 3D art on the right.
export default function PageHero({ eyebrow, title, text, image, tint = 'sage', extra, children }) {
  return (
    <section className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-r ${TINTS[tint] || TINTS.sage}`}>
      <div className="flex items-center justify-between gap-4 px-5 py-6 md:px-10 md:py-8">
        <div className="flex min-w-0 flex-col gap-2">
          {eyebrow && <p className="text-xs font-bold tracking-[0.18em] text-brand uppercase">{eyebrow}</p>}
          <h1 className="max-w-2xl text-3xl font-bold tracking-tight md:text-5xl">{title}</h1>
          {text && <p className="max-w-xl text-ink/70 md:text-lg">{text}</p>}
          {children && <div className="mt-2">{children}</div>}
        </div>
        {image && <img src={art(image)} alt="" className="h-24 w-auto max-w-[42%] shrink-0 object-contain drop-shadow-xl md:h-44" />}
        {extra}
      </div>
    </section>
  )
}

// A soft, tinted block to group related things so a page has sections, not a stack of white boxes.
export function Panel({ title, action, tint = 'white', children, className = '' }) {
  const bg = tint === 'white' ? 'bg-white' : `bg-gradient-to-br ${TINTS[tint]}`
  return (
    <section className={`rounded-3xl p-4 md:p-5 ${bg} ${className}`}>
      {(title || action) && <div className="mb-3 flex items-center justify-between gap-3">{title && <h2 className="text-xl font-bold tracking-tight">{title}</h2>}{action}</div>}
      {children}
    </section>
  )
}
