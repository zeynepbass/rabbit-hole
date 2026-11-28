import type { DiscoveryEvent } from '@/types/domain'

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

export function discoveryStreak(events: Pick<DiscoveryEvent, 'createdAt'>[], now = new Date()) {
  const days = new Set(events.map((e) => dayKey(new Date(e.createdAt))))
  const cursor = new Date(now)
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (days.has(dayKey(cursor))) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}
