import { memo, useId } from 'react'
import { createRng, hashString } from '@/lib/rng'
import { cn } from '@/lib/utils'

const PALETTES: [string, string][] = [
  ['#F2B866', '#EF7F9A'],
  ['#5CE1E6', '#9B8CFF'],
  ['#9B8CFF', '#EF7F9A'],
  ['#7FD6A4', '#5CE1E6'],
  ['#F2B866', '#9B8CFF'],
  ['#EF7F9A', '#F2B866'],
]

interface AvatarProps {
  name: string
  src?: string | null
  size?: number
  className?: string
}

export const Avatar = memo(function Avatar({ name, src, size = 40, className }: AvatarProps) {
  const gradientId = useId()
  const classes = cn('shrink-0 overflow-hidden rounded-full ring-1 ring-white/12', className)
  if (src) {
    return <img src={src} alt={`${name} profil görseli`} width={size} height={size} className={cn(classes, 'object-cover')} style={{ width: size, height: size }} />
  }
  const seed = hashString(name)
  const rng = createRng(seed * 13 + 1)
  const [from, to] = PALETTES[seed % PALETTES.length]
  const cx = 12 + rng() * 16
  const cy = 12 + rng() * 16
  const r = 14 + rng() * 8
  const stars = Array.from({ length: 5 }, () => ({ x: rng() * 40, y: rng() * 40, r: 0.6 + rng() * 1.2, o: 0.4 + rng() * 0.5 }))
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} className={classes} role="img" aria-label={`${name} avatarı`}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="40" height="40" fill="#141828" />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${gradientId})`} opacity={0.85} />
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />
      ))}
    </svg>
  )
})
