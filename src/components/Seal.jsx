// A round "verified" stamp. Shown on shops that have passed at least one check.
export default function Seal({ className = '' }) {
  return (
    <svg role="img" aria-label="Verified by Jirani" viewBox="0 0 100 100" className={className}>
      <circle cx="50" cy="50" r="46" fill="#f8f4ec" stroke="#d6453a" strokeWidth="4" />
      <circle cx="50" cy="50" r="37" fill="none" stroke="#d6453a" strokeWidth="2" strokeDasharray="3 3" />
      <text x="50" y="48" textAnchor="middle" fontFamily="system-ui" fontWeight="800" fontSize="13" fill="#d6453a">VERIFIED</text>
      <text x="50" y="63" textAnchor="middle" fontFamily="system-ui" fontWeight="700" fontSize="9" fill="#d6453a">JIRANI</text>
    </svg>
  )
}
