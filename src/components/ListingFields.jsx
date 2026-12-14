import PhotoInput from './PhotoInput'
import { Field } from './ui'
import { GROUPS, MAX_PHOTOS, groupOf } from '../config'

// Shared by "New listing" and "Edit".
export default function ListingFields({ type, categories, values, setValues }) {
  const set = (k) => (e) => { const { value } = e.target; setValues((v) => ({ ...v, [k]: value })) }
  const photos = values.photos || []
  const filters = groupOf(values.category)?.filters || []
  const setAttr = (k) => (e) => { const { value } = e.target; setValues((v) => ({ ...v, attrs: { ...v.attrs, [k]: value } })) }
  return (
    <>
      <Field label="Name" required value={values.name} onChange={set('name')} />
      <Field label={type === 'service' ? 'Starting price (KSh)' : 'Price (KSh)'} type="number" min="1" required value={values.price} onChange={set('price')} />
      <Field label="Category" as="select" value={values.category} onChange={set('category')}>{categories.map((c) => <option key={c}>{c}</option>)}</Field>
      {filters.map((f) => (
        <Field key={f.key} label={`${f.label} (optional)`} as="select" value={values.attrs?.[f.key] || ''} onChange={setAttr(f.key)}>
          <option value="">Not set</option>{f.values.map((v) => <option key={v}>{v}</option>)}
        </Field>
      ))}
      <Field label="Description" as="textarea" required value={values.description} onChange={set('description')} />
      {type === 'product' && (
        <>
          <Field label="Number in stock" type="number" min="0" step="1" required value={values.stock} onChange={set('stock')} />
          <Field label="Choice name (optional)" placeholder="Size or Colour" value={values.choiceLabel} onChange={set('choiceLabel')} />
          <Field label="Choices, separated by commas (optional)" placeholder="38, 39, 40" value={values.choices} onChange={set('choices')} />
        </>
      )}
      {photos.length < MAX_PHOTOS && <PhotoInput label={`Add a photo (${photos.length} of ${MAX_PHOTOS})`} onPhoto={(p) => setValues((v) => ({ ...v, photos: [...(v.photos || []), p].slice(0, MAX_PHOTOS) }))} />}
      {photos.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {photos.map((p, i) => (
            <div key={i} className="flex flex-col items-center">
              <img src={p} alt={`Preview ${i + 1}`} className="size-20 rounded-2xl object-cover" />
              <button type="button" aria-label={`Remove photo ${i + 1}`} className="min-h-11 text-sm text-bad" onClick={() => setValues((v) => ({ ...v, photos: v.photos.filter((_, n) => n !== i) }))}>Remove</button>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
