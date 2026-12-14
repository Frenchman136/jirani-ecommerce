import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { signIn } from '../api'
import { useApp } from '../context/AppContext'
import { Button, Card, Field, Page } from '../components/ui'

export default function SignIn() {
  const { refreshUser } = useApp()
  const navigate = useNavigate()
  const from = useLocation().state?.from || '/'
  const [form, setForm] = useState({ name: '', phone: '', otp: '' })
  const [sent, setSent] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (!sent) return setSent(true)
    await signIn(form)
    await refreshUser()
    navigate(from, { replace: true })
  }

  return (
    <Page image="shield3d" tint="mint" eyebrow="Welcome" title="Sign in or join" subtitle="One account for buying, selling and delivering." narrow>
      <Card>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <Field label="Your name" required value={form.name} onChange={set('name')} />
          <Field label="Phone number" type="tel" required pattern="0[17][0-9]{8}" placeholder="07XXXXXXXX" value={form.phone} onChange={set('phone')} />
          {sent && <Field label="Verification code (demo: any 4 digits)" inputMode="numeric" required pattern="[0-9]{4}" value={form.otp} onChange={set('otp')} />}
          <p className="text-sm text-muted">By continuing you accept the <Link to="/terms" className="text-brand">terms</Link> and <Link to="/privacy" className="text-brand">privacy notice</Link>.</p>
          <Button type="submit">{sent ? 'Verify and continue' : 'Send code'}</Button>
        </form>
      </Card>
    </Page>
  )
}
