import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type ChipTone = 'default' | 'on' | 'warm' | 'moss' | 'rose'

const tones: Record<ChipTone, string> = {
  default: 'border-b1 bg-s2 text-t2',
  on: 'border-cyan/28 bg-cyan/12 text-cyan',
  warm: 'border-ember/30 bg-ember/14 text-ember',
  moss: 'border-moss/30 bg-moss/14 text-moss',
  rose: 'border-rose/30 bg-rose/14 text-rose',
}

export function Chip({ className, tone = 'default', ...props }: ComponentProps<'span'> & { tone?: ChipTone }) {
  return (
    <span
      className={cn('inline-flex h-[26px] items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap [&_svg]:size-3.5', tones[tone], className)}
      {...props}
    />
  )
}

export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      className={cn('inline-flex items-center rounded-[5px] border border-b2 border-b-2 bg-s1 px-1.5 py-[3px] font-mono text-[11px] leading-none text-t3', className)}
      {...props}
    />
  )
}

export function Badge({ className, ...props }: ComponentProps<'span'>) {
  return <span className={cn('inline-flex items-center rounded-full bg-cyan px-2 py-0.5 text-[10px] font-bold text-on-cyan', className)} {...props} />
}

export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-shimmer rounded-md bg-[linear-gradient(90deg,var(--color-s2),var(--color-s3),var(--color-s2))] bg-[length:200%_100%]', className)}
      {...props}
    />
  )
}
