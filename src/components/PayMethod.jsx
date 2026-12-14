import { Link } from 'react-router-dom'
import { getCustomerWallet } from '../api'
import { useData } from './useData'
import { useApp } from '../context/AppContext'
import { money } from '../config'

// Choose how to pay. Returns nothing itself: the parent keeps `value` and checks `enough` through `useBalance`.
export const useBalance = () => {
  const { user } = useApp()
  const { data } = useData(() => (user ? getCustomerWallet() : Promise.resolve({ balance: 0 })), [user?.id])
  return data?.balance ?? 0
}

export default function PayMethod({ value, onChange, total, balance }) {
  const short = balance < total
  const opt = (id, title, text) => (
    <button type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)}
      className={`flex min-h-14 flex-col items-start rounded-2xl px-4 py-2 text-left ring-1 transition ${value === id ? 'bg-white ring-2 ring-brand' : 'bg-white/60 ring-line hover:bg-white'}`}>
      <span className="font-semibold">{title}</span>
      <span className="text-sm text-muted">{text}</span>
    </button>
  )
  return (
    <div className="flex flex-col gap-2">
      <div role="radiogroup" aria-label="Pay with" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
        {opt('wallet', 'Jirani wallet', `Balance ${money(balance)}`)}
        {opt('mpesa', 'M-Pesa', 'Pay from your phone')}
      </div>
      {value === 'wallet' && short && (
        <p className="rounded-xl bg-held-bg p-3 text-sm text-held">You need {money(total - balance)} more. <Link to="/wallet" className="font-semibold underline">Add money</Link></p>
      )}
    </div>
  )
}
