import { badgesOf } from '../config'

const COLOURS = ['', '#7d8f84', '#2f8a5b', '#1f4d3a', '#c9962b']
export const levelOf = (seller) => badgesOf(seller).reduce((n, b, i) => (b.earned ? i + 1 : n), 0)

// A scalloped seal with a check. Its colour shows how much has been checked (1 to 4), and the full wording is in the label.
const points = Array.from({ length: 24 }, (_, i) => {
  const a = (Math.PI * 2 * i) / 24 - Math.PI / 2
  const r = i % 2 ? 9.4 : 11
  return `${(12 + r * Math.cos(a)).toFixed(2)},${(12 + r * Math.sin(a)).toFixed(2)}`
}).join(' ')

export default function VerifiedBadge({ seller, size = 18, className = '' }) {
  const level = levelOf(seller)
  if (!level) return null
  const label = badgesOf(seller)[level - 1].label
  return (
    <span role="img" aria-label={label} title={`${label} (level ${level} of 4)`} className={`inline-flex shrink-0 align-middle ${className}`}>
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
        <polygon points={points} fill={COLOURS[level]} stroke={COLOURS[level]} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M7.800 12.400l2.900 2.900 5.500-6" fill="none" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

// Four dots: how far along the checks a business is.
export function LevelDots({ seller }) {
  const level = levelOf(seller)
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-1">
      {[1, 2, 3, 4].map((n) => <span key={n} className="size-2 rounded-full" style={{ background: n <= level ? COLOURS[level] : '#e0d8c8' }} />)}
    </span>
  )
}
