import { useApp } from '../context/AppContext'

export default function SaveButton({ item, className = '' }) {
  const { saved, toggleSaved } = useApp()
  const on = saved.includes(item.id)
  return (
    <button type="button" aria-pressed={on} aria-label={`Save ${item.name}`} onClick={() => toggleSaved(item.id)}
      className={`size-11 shrink-0 rounded-full bg-white/90 text-2xl leading-none shadow ${on ? 'text-bad' : 'text-muted'} ${className}`}>
      {on ? '♥' : '♡'}
    </button>
  )
}
