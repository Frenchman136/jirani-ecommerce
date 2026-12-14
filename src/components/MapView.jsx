import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Button } from './ui'
import { MAP_TILES } from '../config'

// OpenStreetMap does not serve map images to a page opened straight from a file.
const fromFile = window.location.protocol === 'file:'

// The only map component. Change it here to move to another map provider.
export default function MapView({ position, centre, area, radiusKm, onPick, markers, onMarker, height = 'h-64' }) {
  const box = useRef(null)
  const [error, setError] = useState('')
  const point = position || centre
  const key = point?.join(',')

  useEffect(() => {
    if (fromFile || !box.current) return
    const map = L.map(box.current, { scrollWheelZoom: false }).setView(point, radiusKm ? 12 : 15)
    L.tileLayer(MAP_TILES, { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map)
    if (position) {
      if (radiusKm) { const c = L.circle(position, { radius: radiusKm * 1000, color: '#0e7c7b', weight: 2, fillOpacity: 0.06, dashArray: '6' }).addTo(map); map.fitBounds(c.getBounds(), { padding: [10, 10] }) }
      else L.circleMarker(position, { radius: 10, color: '#fff', weight: 3, fillColor: '#0e7c7b', fillOpacity: 1 }).addTo(map)
    }
    markers?.forEach((m) => L.circleMarker(m.position, { radius: 11, color: '#fff', weight: 3, fillColor: '#d6453a', fillOpacity: 1 }).addTo(map).bindTooltip(m.label, { permanent: true, direction: 'top', offset: [0, -8] }).on('click', () => onMarker?.(m)))
    if (onPick) map.on('click', (e) => onPick([e.latlng.lat, e.latlng.lng]))
    return () => map.remove()
  }, [key, radiusKm, Boolean(position), markers?.map((m) => m.label).join('|')]) // eslint-disable-line react-hooks/exhaustive-deps

  const locate = () => {
    setError('')
    if (!navigator.geolocation) return setError('Your browser cannot share location.')
    navigator.geolocation.getCurrentPosition(
      (p) => onPick([p.coords.latitude, p.coords.longitude]),
      () => setError('Could not get your location. Allow location access or pick on the map.'),
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {fromFile
        ? <div className="flex h-40 items-center justify-center rounded-2xl bg-field p-4 text-center text-sm text-muted">The map shows when the project runs with npm run dev or on a website, not from a double-clicked file.</div>
        : <div ref={box} role="application" aria-label="Map" className={`isolate ${height} rounded-2xl bg-field`} />}
      {onPick && (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={locate}>Use my current location</Button>
          <Button variant="secondary" onClick={() => onPick(centre)}>Use centre of {area}</Button>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
    </div>
  )
}
