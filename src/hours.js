// Opening hours: null means "by appointment". Otherwise { 0..6: ['08:00', '20:00'] or null }, where 0 is Sunday.
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const mins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
export const clock = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}` }

// Same hours Monday to Saturday, and optionally on Sunday.
export const week = (open, close, sunday = null) => ({ 0: sunday, ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((d) => [d, [open, close]])) })

export function openStatus(hours, now = new Date()) {
  if (!hours) return null
  const day = now.getDay()
  const at = now.getHours() * 60 + now.getMinutes()
  const today = hours[day]
  if (today && at >= mins(today[0]) && at < mins(today[1])) {
    const soon = mins(today[1]) - at <= 60
    return { open: true, soon, label: soon ? `Closing soon, at ${clock(today[1])}` : `Open now, until ${clock(today[1])}` }
  }
  if (today && at < mins(today[0])) return { open: false, label: `Closed, opens at ${clock(today[0])}` }
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7
    if (hours[d]) return { open: false, label: `Closed, opens ${i === 1 ? 'tomorrow' : DAYS[d]} at ${clock(hours[d][0])}` }
  }
  return { open: false, label: 'Closed' }
}

export const validHours = (hours) => hours === null || (typeof hours === 'object' && [0, 1, 2, 3, 4, 5, 6].every((d) => {
  const h = hours[d]
  return h === null || h === undefined || (/^\d\d:\d\d$/.test(h[0]) && /^\d\d:\d\d$/.test(h[1]) && mins(h[0]) < mins(h[1]))
}))
