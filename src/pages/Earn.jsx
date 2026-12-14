import { art } from '../art'
import { Button, Page } from '../components/ui'

const roles = [
  ['seller', 'shop', 'Sell products', 'Open your shop to neighbours.'],
  ['provider', 'toolbox', 'Offer services', 'Get booked and send your own quotes.'],
  ['transporter', 'scooter', 'Deliver', 'Pick up orders and drop them off.'],
]

export default function Earn() {
  return (
    <Page image="money" tint="apricot" eyebrow="Earn" title="Earn with your neighbourhood" subtitle="One account. Add a role when you are ready.">
      <div className="grid gap-4 md:grid-cols-3">
        {roles.map(([role, icon, title, text]) => (
          <div key={role} className="flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center">
            <img src={art(icon)} alt="" className="size-28 object-contain drop-shadow-xl" />
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="text-muted">{text}</p>
            <Button to={`/join?role=${role}`}>Join as a {role}</Button>
          </div>
        ))}
      </div>
    </Page>
  )
}
