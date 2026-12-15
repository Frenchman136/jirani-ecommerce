import { useRef, useState } from 'react'
import { Picture } from './ui'

// Main picture with thumbnails. Select a real photo to see it large.
export default function Gallery({ item }) {
  const photos = item.photos || []
  const [index, setIndex] = useState(0)
  const dialog = useRef(null)
  const photo = photos[index]
  const main = <Picture item={{ ...item, photo }} className="h-64 rounded-none md:h-[28rem] md:rounded-[2rem]" />

  return (
    <div className="flex flex-col gap-2">
      {photo ? <button type="button" aria-label="Zoom photo" className="cursor-zoom-in" onClick={() => dialog.current.showModal()}>{main}</button> : main}
      {photos.length > 1 && (
        <div className="flex gap-2">
          {photos.map((p, i) => (
            <button key={i} type="button" aria-label={`Show photo ${i + 1}`} aria-pressed={i === index} onClick={() => setIndex(i)} className={`size-16 overflow-hidden rounded-2xl border-2 ${i === index ? 'border-brand' : 'border-transparent'}`}>
              <img src={p} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} aria-label="Large photo" onClick={() => dialog.current.close()} className="m-auto max-w-[95vw] rounded-3xl bg-white p-2 backdrop:bg-black/80">
        {photo && <img src={photo} alt={item.name} className="max-h-[80vh] rounded-2xl object-contain" />}
        <button type="button" className="min-h-11 w-full font-semibold text-ink">Close</button>
      </dialog>
    </div>
  )
}
