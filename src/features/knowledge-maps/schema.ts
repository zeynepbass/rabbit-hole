import { z } from 'zod'
import { MAP_CATEGORIES } from '@/types/domain'

export const COVER_IMAGES = [
  { src: '/images/map-cover-zihnin-kisayollari.jpg', label: 'Zihin' },
  { src: '/images/map-cover-kozmosun-dili.jpg', label: 'Kozmos' },
  { src: '/images/map-cover-bizans-isiklari.jpg', label: 'Bizans' },
  { src: '/images/map-cover-mantar-aglari.jpg', label: 'Mantar' },
  { src: '/images/map-cover-zamanin-oku.jpg', label: 'Zaman' },
  { src: '/images/map-cover-stoaciligin-haritasi.jpg', label: 'Stoa' },
  { src: '/images/map-cover-bilincin-kiyilari.jpg', label: 'Bilinç' },
  { src: '/images/map-cover-dilin-dogusu.jpg', label: 'Dil' },
] as const

export const mapFormSchema = z.object({
  title: z.string().trim().min(2, 'Başlık en az 2 karakter olmalı.').max(80, 'Başlık en fazla 80 karakter olabilir.'),
  description: z.string().trim().max(280, 'Açıklama en fazla 280 karakter olabilir.'),
  category: z.enum(MAP_CATEGORIES),
  visibility: z.enum(['public', 'private', 'draft']),
  cover: z.discriminatedUnion('type', [
    z.object({ type: z.literal('image'), src: z.string().startsWith('/images/') }),
    z.object({ type: z.literal('constellation'), seed: z.number().int().nonnegative() }),
  ]),
})

export type MapFormValues = z.infer<typeof mapFormSchema>

export const VISIBILITY_LABEL = { public: 'Herkese açık', private: 'Özel', draft: 'Taslak' } as const
