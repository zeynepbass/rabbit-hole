const rtf = new Intl.RelativeTimeFormat('tr', { numeric: 'auto' })
const dateFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })
const numFmt = new Intl.NumberFormat('tr-TR')

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
]

export function relativeTime(iso: string, now: Date = new Date()) {
  const diff = (new Date(iso).getTime() - now.getTime()) / 1000
  if (Math.abs(diff) < 45) return 'az önce'
  for (const [unit, secs] of UNITS) {
    if (Math.abs(diff) >= secs || unit === 'minute') return rtf.format(Math.round(diff / secs), unit)
  }
  return 'az önce'
}

export function formatDate(iso: string) {
  return dateFmt.format(new Date(iso))
}

export function formatNumber(value: number) {
  return numFmt.format(value)
}
