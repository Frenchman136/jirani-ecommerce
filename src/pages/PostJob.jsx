import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { postRequest } from '../api'
import { useApp } from '../context/AppContext'
import PhotoInput from '../components/PhotoInput'
import { Button, Card, Field, Page } from '../components/ui'
import { MAX_PHOTOS, SERVICE_CATEGORIES } from '../config'

export default function PostJob() {
  const { location, run } = useApp()
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', category: SERVICE_CATEGORIES[0], details: '', address: '', date: '', budget: '' })
  const [photos, setPhotos] = useState([])
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    let id
    if (await run(postRequest({ ...form, area: location, photos }).then((r) => { id = r.id }), 'Job posted')) navigate(`/requests/${id}`)
    else setBusy(false)
  }

  return (
    <Page image="wrench" tint="apricot" eyebrow="Get quotes" title="Request a service" subtitle="Show what needs doing. Verified providers send you their prices." narrow>
      <Card>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <PhotoInput label={`Photo of the problem (${photos.length} of ${MAX_PHOTOS})`} onPhoto={(p) => setPhotos((list) => [...list, p].slice(0, MAX_PHOTOS))} />
          {photos.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {photos.map((p, i) => (
                <li key={i} className="relative">
                  <img src={p} alt={`Job photo ${i + 1}`} className="size-20 rounded-xl object-cover" />
                  <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => setPhotos(photos.filter((_, n) => n !== i))} className="absolute -top-2 -right-2 size-7 rounded-full bg-ink text-sm text-white">×</button>
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-muted">Providers see these photos, so leave out faces, documents and house numbers.</p>
          <Field label="Job title" required maxLength="60" placeholder="Leaking kitchen sink" value={form.title} onChange={set('title')} />
          <Field label="Type of work" as="select" value={form.category} onChange={set('category')}>
            {SERVICE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </Field>
          <Field label="Describe the job" as="textarea" rows="3" required maxLength="500" value={form.details} onChange={set('details')} />
          <Field label="Exact address" required value={form.address} onChange={set('address')} />
          <p className="text-xs text-muted">Providers see only your area ({location}) until you book one.</p>
          <Field label="When" type="date" required min={new Date().toLocaleDateString('en-CA')} value={form.date} onChange={set('date')} />
          <Field label="Your budget in KSh (optional)" type="number" min="1" value={form.budget} onChange={set('budget')} />
          <Button type="submit" disabled={busy}>Post job and get quotes</Button>
        </form>
      </Card>
    </Page>
  )
}
