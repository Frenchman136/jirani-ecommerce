import { lazy, Suspense, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { apply, getMyApplications } from '../api'
import { useData } from '../components/useData'
import { useApp } from '../context/AppContext'
import { PLACES, AREAS, ESTATES } from '../config'
import { Button, Card, Field, Loading, Page, Status } from '../components/ui'

const MapView = lazy(() => import('../components/MapView'))

const ROLES = {
  seller: ['Product seller', ['National ID', 'Business location photo']],
  provider: ['Service provider', ['National ID', 'Certificate or proof of past work']],
  transporter: ['Transporter', ['National ID', 'Driving licence', 'Vehicle document']],
}

export default function Join() {
  const { run, location: area } = useApp()
  const [place, setPlace] = useState({ premises: 'shop', position: null, landmark: '', area: ESTATES.includes(area) ? area : '' })
  const initial = useSearchParams()[0].get('role')
  const [role, setRole] = useState(ROLES[initial] ? initial : '')
  const [name, setName] = useState('')
  const [vehicle, setVehicle] = useState('Motorbike')
  const [plate, setPlate] = useState('')
  const [files, setFiles] = useState({})
  const { data: apps, reload } = useData(getMyApplications)

  const existing = apps?.find((a) => a.role === role && a.status !== 'rejected')
  const submit = async (e) => {
    e.preventDefault()
    // Demo keeps file names only. The backend should receive the files over a secure upload.
    if (await run(apply({ role, businessName: name, documents: Object.values(files), location: role === 'transporter' ? null : place, vehicle, plate }), 'Application sent')) reload()
  }

  return (
    <Page image="handshake" tint="sand" eyebrow="Join" title="Earn with us" subtitle="Choose a role, add your documents, and wait for approval." narrow>
      <div className="grid gap-2 sm:grid-cols-3">
        {Object.entries(ROLES).map(([key, [label]]) => (
          <button key={key} aria-pressed={role === key} onClick={() => { setRole(key); setFiles({}) }} className={`min-h-16 rounded-2xl p-3 font-semibold ${role === key ? 'bg-brand text-white' : 'bg-white'}`}>{label}</button>
        ))}
      </div>
      {role && existing && (
        <Card className="flex flex-col items-start gap-3">
          <Status value={existing.status} />
          <p>{existing.status === 'pending' ? 'We are checking your documents.' : 'You are verified for this role.'}</p>
          {existing.status === 'pending'
            ? <Button to="/admin" variant="secondary">Demo: approve it as admin</Button>
            : <Button to={role === 'transporter' ? '/transport' : '/dashboard'}>Open your dashboard</Button>}
        </Card>
      )}
      {role && apps && !existing && (
        <Card>
          <form key={role} onSubmit={submit} className="flex flex-col gap-3">
            <Field label={role === 'transporter' ? 'Your full name' : 'Business name'} required value={name} onChange={(e) => setName(e.target.value)} />
            {ROLES[role][1].map((doc) => (
              <Field key={doc} label={doc} type="file" required accept="image/*,.pdf" onChange={(e) => setFiles({ ...files, [doc]: e.target.files[0]?.name })} />
            ))}
            {role === 'transporter' && (
              <>
                <Field label="Your vehicle" as="select" required value={vehicle} onChange={(e) => setVehicle(e.target.value)}>{['Motorbike', 'Car', 'Pickup', 'Van', 'Truck', 'Bicycle'].map((v) => <option key={v}>{v}</option>)}</Field>
                <Field label="Number plate" required placeholder="KMGH 482X" value={plate} onChange={(e) => setPlate(e.target.value)} />
              </>
            )}
            {role !== 'transporter' && (
              <>
                <Field label="How do you work?" as="select" value={place.premises} onChange={(e) => setPlace({ ...place, premises: e.target.value })}>
                  <option value="shop">Shop or fixed premises (exact pin is public)</option>
                  <option value="home">From home (only the approximate area is public)</option>
                  <option value="mobile">I travel to customers (a service area is public)</option>
                </Field>
                <Field label="Your estate" as="select" required value={place.area} onChange={(e) => setPlace({ ...place, area: e.target.value })}>
                  <option value="">Choose your estate</option>
                  {Object.entries(AREAS).map(([city, estates]) => <optgroup key={city} label={city}>{Object.keys(estates).map((e) => <option key={e}>{e}</option>)}</optgroup>)}
                </Field>
                <p className="text-sm font-semibold">Business location</p>
                <Suspense fallback={<Loading />}>
                  <MapView position={place.position} centre={PLACES[area]} area={area} onPick={(position) => setPlace((p) => ({ ...p, position }))} />
                </Suspense>
                <p role="status" className="text-sm text-muted">{place.position ? 'Location set.' : 'No location set yet.'}</p>
                <Field label="Landmark (optional)" placeholder="Next to the blue gate" value={place.landmark} onChange={(e) => setPlace({ ...place, landmark: e.target.value })} />
              </>
            )}
            <Button type="submit">Submit for review</Button>
          </form>
        </Card>
      )}
    </Page>
  )
}
