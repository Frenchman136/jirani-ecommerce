import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export const MODES = {
  customer: { label: 'Customer', work: 'Shopping', home: '/' },
  seller: { label: 'Seller', work: 'Selling', home: '/dashboard' },
  provider: { label: 'Service provider', work: 'Offering services', home: '/open-jobs' },
  transporter: { label: 'Transporter', work: 'Delivering', home: '/transport' },
}

// Roles the person is approved for, with customer always first.
export const rolesOf = (user) => Object.keys(MODES).filter((r) => r === 'customer' || user?.roles?.includes(r))

export default function RoleSwitcher({ className = '', onPick }) {
  const { user, mode, setMode } = useApp()
  const navigate = useNavigate()
  const roles = rolesOf(user)
  if (roles.length < 2) return null
  return (
    <div role="radiogroup" aria-label="Switch role" className={`flex flex-wrap gap-2 ${className}`}>
      {roles.map((r) => (
        <button key={r} type="button" role="radio" aria-checked={mode === r} onClick={() => { setMode(r); navigate(MODES[r].home); onPick?.() }}
          className={`min-h-10 rounded-full px-4 text-sm font-semibold transition ${mode === r ? 'bg-brand text-white' : 'bg-white text-ink ring-1 ring-line hover:bg-field'}`}>
          {MODES[r].label}
        </button>
      ))}
    </div>
  )
}
