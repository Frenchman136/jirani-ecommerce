import { Link } from 'react-router-dom'
import { APP_NAME } from '../config'

const columns = [
  ['Shop', [['/browse?type=product', 'Products'], ['/browse?type=service', 'Services'], ['/cart', 'Cart']]],
  ['Earn', [['/join?role=seller', 'Sell products'], ['/join?role=provider', 'Offer services'], ['/join?role=transporter', 'Deliver']]],
  ['Account', [['/orders', 'My orders'], ['/wallet', 'Wallet'], ['/account', 'Profile']]],
  ['Support', [['/help', 'Help and contact'], ['/terms', 'Terms of use'], ['/privacy', 'Privacy notice']]],
]

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-white">
      {/* Phones: the bottom tab bar already has orders, wallet and account, so only the rest is shown, as chips. */}
      <div className="flex flex-col gap-4 px-4 py-6 sm:hidden">
        <div><p className="text-xl font-bold tracking-tight">{APP_NAME}</p><p className="mt-1 text-sm text-muted">Verified sellers, trusted riders and money that waits until you are happy.</p></div>
        <nav aria-label="More" className="flex flex-wrap gap-2">
          {[...columns[1][1], ...columns[3][1]].map(([to, label]) => <Link key={to} to={to} className="flex min-h-9 items-center rounded-full bg-field px-3 text-sm font-semibold">{label}</Link>)}
        </nav>
      </div>
      <div className="mx-auto hidden max-w-7xl gap-8 px-4 py-12 sm:grid sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <p className="text-2xl font-bold tracking-tight">{APP_NAME}</p>
          <p className="mt-2 max-w-xs text-sm text-muted">Verified sellers, trusted riders and money that waits until you are happy.</p>
        </div>
        {columns.map(([title, links]) => (
          <nav key={title} aria-label={title} className="flex flex-col items-start gap-2 text-sm">
            <p className="font-semibold">{title}</p>
            {links.map(([to, label]) => <Link key={to} to={to} className="text-muted hover:text-brand">{label}</Link>)}
          </nav>
        ))}
      </div>
      <p className="border-t border-line px-4 py-4 text-center text-xs text-muted">Demo website with sample data. No real payments are taken.</p>
    </footer>
  )
}
