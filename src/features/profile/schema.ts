import { z } from 'zod'

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Adın en az 2 karakter olmalı.').max(60, 'Ad en fazla 60 karakter olabilir.'),
  username: z
    .string()
    .trim()
    .min(3, 'Kullanıcı adı en az 3 karakter olmalı.')
    .max(24, 'Kullanıcı adı en fazla 24 karakter olabilir.')
    .regex(/^[a-zA-Z0-9_]+$/, 'Yalnızca harf, rakam ve alt çizgi kullan.'),
  bio: z.string().trim().max(280, 'Biyografi en fazla 280 karakter olabilir.'),
  location: z.string().trim().max(60, 'Konum en fazla 60 karakter olabilir.'),
  website: z.union([z.literal(''), z.string().trim().url('Geçerli bir bağlantı yaz (https://…).').startsWith('https://', 'Bağlantı https:// ile başlamalı.')]),
})

export type ProfileValues = z.infer<typeof profileSchema>

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024
export const AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/webp']
