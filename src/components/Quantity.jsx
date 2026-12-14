export default function Quantity({ value, onStep, max, label }) {
  const btn = 'size-9 rounded-full bg-field text-lg font-semibold md:size-11 md:text-xl'
  return (
    <div role="group" aria-label={`Quantity${label ? ` of ${label}` : ''}`} className="flex items-center gap-2">
      <button type="button" className={btn} aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onStep(-1)}>−</button>
      <span aria-live="polite" className="w-8 text-center font-semibold">{value}</span>
      <button type="button" className={btn} aria-label="Increase quantity" disabled={max != null && value >= max} onClick={() => onStep(1)}>+</button>
    </div>
  )
}
