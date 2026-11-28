import { useId } from 'react'
import { cn } from '@/lib/utils'

export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  const glow = `rh-logo-glow${useId().replace(/:/g, '')}`
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={glow} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#F2B866" />
          <stop offset="1" stopColor="#F2B866" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="14.5" stroke="#2E3450" />
      <circle cx="16" cy="16" r="9.5" stroke="#5CE1E6" strokeOpacity=".55" strokeDasharray="1.5 2.5" />
      <circle cx="16" cy="16" r="4.6" stroke="#9B8CFF" strokeOpacity=".9" />
      <circle cx="16" cy="16" r="7" fill={`url(#${glow})`} opacity=".5" />
      <circle cx="16" cy="16" r="1.9" fill="#F2B866" />
      <circle cx="25.5" cy="9" r="1.6" fill="#5CE1E6" />
      <path d="M17.5 14.6L24.3 9.9" stroke="#5CE1E6" strokeOpacity=".6" />
    </svg>
  )
}

export function Logo({ size = 28, withText = true, className }: { size?: number; withText?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 text-[15px] font-semibold tracking-[0.14em] text-t1', className)}>
      <LogoMark size={size} />
      {withText ? <span>RABBIT HOLE</span> : <span className="sr-only">RABBIT HOLE</span>}
    </span>
  )
}
