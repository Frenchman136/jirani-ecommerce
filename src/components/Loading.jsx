// Placeholders shaped like the page that is coming, so nothing jumps when data arrives.
const Bone = ({ className = '' }) => <div className={`shimmer rounded-xl bg-field ${className}`} />
const Box = ({ className = '', children }) => <div className={`rounded-3xl bg-white p-4 ${className}`}>{children}</div>
const times = (n) => Array.from({ length: n }, (_, i) => i)

const Cards = ({ n = 8 }) => (
  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
    {times(n).map((i) => (
      <Box key={i} className="flex flex-col gap-2 !p-3">
        <Bone className="aspect-square !rounded-2xl" /><Bone className="h-4 w-3/4" /><Bone className="h-3 w-1/2" /><Bone className="h-9 w-full" />
      </Box>
    ))}
  </div>
)

const Rows = ({ n = 3 }) => times(n).map((i) => (
  <Box key={i} className="flex items-center gap-4">
    <Bone className="size-14 shrink-0" />
    <div className="flex flex-1 flex-col gap-2"><Bone className="h-4 w-2/3" /><Bone className="h-3 w-1/3" /></div>
  </Box>
))

const layouts = {
  list: <div className="mx-auto flex w-full max-w-xl flex-col gap-4 py-4"><Rows /></div>,
  grid: <Cards />,
  home: (
    <div className="mx-auto flex max-w-7xl flex-col gap-4 py-4">
      <Bone className="h-48 !rounded-3xl !bg-white md:h-64" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {times(4).map((i) => <Box key={i} className="grid grid-cols-2 gap-3">{times(4).map((j) => <Bone key={j} className="aspect-square" />)}</Box>)}
      </div>
      <Cards n={4} />
    </div>
  ),
  product: (
    <div className="mx-auto grid max-w-7xl items-start gap-4 py-4 md:grid-cols-2 lg:grid-cols-[5fr_4fr_3fr]">
      <Box><Bone className="aspect-square !rounded-2xl" /></Box>
      <Box className="flex flex-col gap-3"><Bone className="h-8 w-3/4" /><Bone className="h-4 w-1/2" /><Bone className="h-8 w-1/3" /><Bone className="h-20" /></Box>
      <Box className="flex flex-col gap-3 md:col-span-2 lg:col-span-1"><Bone className="h-8 w-1/2" /><Bone className="h-11 !rounded-full" /><Bone className="h-11 !rounded-full" /></Box>
    </div>
  ),
}

export default function Loading({ variant = 'list' }) {
  return (
    <div role="status" className="px-3 md:px-4">
      <span className="sr-only">Loading…</span>
      <div aria-hidden="true">{layouts[variant]}</div>
    </div>
  )
}
