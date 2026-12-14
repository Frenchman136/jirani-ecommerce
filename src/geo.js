import { AREAS, PLACES } from './config'

export const km = ([a, b], [c, d]) => {
  const r = (x) => (x * Math.PI) / 180
  const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

// The closest estate if the person is within 15 km of one, otherwise the closest city, otherwise null (not served yet).
export function nearestPlace(position) {
  const estates = Object.values(AREAS).flatMap((a) => Object.keys(a))
  const best = (names) => names.map((name) => [name, km(position, PLACES[name])]).sort((x, y) => x[1] - y[1])[0]
  const [estate, estateKm] = best(estates)
  if (estateKm <= 15) return estate
  const [city, cityKm] = best(Object.keys(AREAS))
  return cityKm <= 80 ? city : null
}

export function currentPlace() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('This browser cannot share your location. Choose it from the list.'))
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const place = nearestPlace([coords.latitude, coords.longitude])
        place ? resolve(place) : reject(new Error('We are not in your area yet. Choose a place from the list.'))
      },
      () => reject(new Error('Location is turned off. Choose it from the list.')),
      { timeout: 10000, maximumAge: 600000 },
    )
  })
}
