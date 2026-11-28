import { z } from 'zod'

export const PASSWORD_RULES = [
  { id: 'length', label: 'En az 8 karakter', test: (v: string) => v.length >= 8 },
  { id: 'upper', label: 'Bir büyük harf', test: (v: string) => /[A-ZÇĞİÖŞÜ]/.test(v) },
  { id: 'number', label: 'Bir rakam', test: (v: string) => /\d/.test(v) },
  { id: 'symbol', label: 'Bir sembol', test: (v: string) => /[^A-Za-z0-9ÇĞİÖŞÜçğıöşü]/.test(v) },
] as const

export function passwordScore(value: string) {
  return PASSWORD_RULES.filter((r) => r.test(value)).length
}

const email = z.string().trim().min(1, 'E-posta adresini yaz.').email('Geçerli bir e-posta adresi yaz.')

const strongPassword = z
  .string()
  .min(8, 'Şifre en az 8 karakter olmalı.')
  .refine((v) => passwordScore(v) >= 3, 'Daha güçlü bir şifre seç: büyük harf, rakam ya da sembol ekle.')

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Şifreni yaz.'),
  remember: z.boolean(),
})

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Adın en az 2 karakter olmalı.').max(60, 'Ad en fazla 60 karakter olabilir.'),
  username: z
    .string()
    .trim()
    .min(3, 'Kullanıcı adı en az 3 karakter olmalı.')
    .max(24, 'Kullanıcı adı en fazla 24 karakter olabilir.')
    .regex(/^[a-zA-Z0-9_]+$/, 'Yalnızca harf, rakam ve alt çizgi kullan.'),
  email,
  password: strongPassword,
  terms: z.literal(true, { error: 'Devam etmek için koşulları kabul et.' }),
})

export const forgotSchema = z.object({ email })

export const resetSchema = z
  .object({ password: strongPassword, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: 'Şifreler eşleşmiyor.', path: ['confirm'] })

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
export type ForgotValues = z.infer<typeof forgotSchema>
export type ResetValues = z.infer<typeof resetSchema>
