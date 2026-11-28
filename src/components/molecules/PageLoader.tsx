import { cn } from '@/lib/utils'

export function OrbitLoader({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('size-16', className)} aria-hidden="true">
      <circle cx="32" cy="32" r="24" fill="none" stroke="#2E3450" strokeDasharray="1 4" />
      <g className="origin-center animate-orbit">
        <path d="M32 8a24 24 0 0 1 24 24" fill="none" stroke="#5CE1E6" strokeWidth="2" strokeLinecap="round" />
        <circle cx="56" cy="32" r="2.6" fill="#5CE1E6" />
      </g>
      <circle cx="32" cy="32" r="7" fill="#F2B866" />
      <circle cx="32" cy="32" r="14" fill="#F2B866" opacity=".12" />
    </svg>
  )
}

export function PageLoader({ label = 'Yükleniyor', className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cn('flex min-h-[50dvh] flex-col items-center justify-center gap-4 text-t3', className)}>
      <OrbitLoader />
      <span className="font-mono text-xs tracking-widest uppercase">{label}…</span>
    </div>
  )
}
