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
      {/* Two columns on phones, five on desktop. */}
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-8 sm:py-12 lg:grid-cols-5 lg:gap-8">
        <div className="col-span-2 lg:col-span-1">
          <p className="text-2xl font-bold tracking-tight">{APP_NAME}</p>
          <p className="mt-2 max-w-xs text-sm text-muted">Verified sellers, trusted riders and money that waits until you are happy.</p>
        </div>
        {columns.map(([title, links]) => (
          <nav key={title} aria-label={title} className="flex flex-col items-start gap-2 text-sm">
            <p className="font-semibold">{title}</p>
            {links.map(([to, label]) => <Link key={to} to={to} className="flex min-h-8 items-center text-muted hover:text-brand">{label}</Link>)}
          </nav>
        ))}
      </div>
      <p className="border-t border-line px-4 py-4 text-center text-xs text-muted">Demo website with sample data. No real payments are taken.</p>
    </footer>
  )
}
