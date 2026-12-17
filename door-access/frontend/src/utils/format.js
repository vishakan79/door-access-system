/** Formatting helpers shared by every page. */

export const statusLabel = s => (s === 'ALLOWED' ? 'Allowed' : 'Not Allowed')

/** "17 Dec 2026, 10:05 am" */
export const fmtDateTime = iso =>
  new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

/** "10:05 am" */
export const fmtTime = iso => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

/** "5 min ago", "3 h ago", "2 days ago" */
export function timeAgo(iso, now = Date.now()) {
  const m = Math.round((now - new Date(iso).getTime()) / 60_000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24)
  return `${d} ${d === 1 ? 'day' : 'days'} ago`
}

/** The browser's IANA time zone, sent to the API so "today" means the admin's today. */
export const browserZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export function greeting(hour = new Date().getHours()) {
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
}
