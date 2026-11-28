import { Constellation } from '@/components/molecules/Constellation'
import { cn } from '@/lib/utils'
import type { MapCover as Cover } from '@/types/domain'

export function MapCover({ cover, title, className }: { cover: Cover; title: string; className?: string }) {
  if (cover.type === 'image') {
    return <img src={cover.src} alt={`${title} haritasının kapak görseli`} loading="lazy" decoding="async" className={cn('size-full object-cover', className)} />
  }
  return <Constellation seed={cover.seed} label={`${title} haritasının takımyıldız kapağı`} className={cn('size-full', className)} />
}
