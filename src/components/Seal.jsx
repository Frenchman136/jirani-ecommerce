// A round "verified" stamp. Shown on shops that have passed at least one check.
export default function Seal({ className = '' }) {
  return (
    <svg role="img" aria-label="Verified by Jirani" viewBox="0 0 100 100" className={className}>
      <circle cx="50" cy="50" r="46" fill="#f4f7fd" stroke="#ff7900" strokeWidth="4" />
      <circle cx="50" cy="50" r="37" fill="none" stroke="#ff7900" strokeWidth="2" strokeDasharray="3 3" />
      <text x="50" y="48" textAnchor="middle" fontFamily="system-ui" fontWeight="800" fontSize="13" fill="#ff7900">VERIFIED</text>
      <text x="50" y="63" textAnchor="middle" fontFamily="system-ui" fontWeight="700" fontSize="9" fill="#ff7900">JIRANI</text>
    </svg>
  )
}
