import { useState } from 'react'

// Shrinks a photo in the browser before upload, which saves data and storage.
async function shrink(file, max = 900) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.75)
}

export default function PhotoInput({ label, onPhoto }) {
  const [error, setError] = useState('')
  const change = async (e) => {
    const input = e.target
    const file = input.files[0]
    if (!file) return
    setError('')
    try { await onPhoto(await shrink(file)) } catch { setError('That file could not be read. Try a JPG or PNG photo.') }
    input.value = ''
  }
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold">
      {label}
      <input type="file" accept="image/*" onChange={change} className="min-h-11 rounded-xl bg-field p-2 font-normal" />
      {error && <span role="alert" className="font-normal text-bad">{error}</span>}
    </label>
  )
}
