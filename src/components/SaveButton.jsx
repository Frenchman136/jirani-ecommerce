import { useApp } from '../context/AppContext'

export default function SaveButton({ item, className = '' }) {
  const { saved, toggleSaved } = useApp()
  const on = saved.includes(item.id)
  return (
    <button type="button" aria-pressed={on} aria-label={`Save ${item.name}`} onClick={() => toggleSaved(item.id)}
      className={`size-9 shrink-0 rounded-full bg-white/90 text-xl leading-none shadow md:size-11 md:text-2xl ${on ? 'text-bad' : 'text-muted'} ${className}`}>
      {on ? '♥' : '♡'}
    </button>
  )
}
