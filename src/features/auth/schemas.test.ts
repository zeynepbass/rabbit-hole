import { loginSchema, passwordScore, registerSchema, resetSchema } from './schemas'

describe('kimlik doğrulama şemaları', () => {
  it('şifre gücünü sağlanan kural sayısına göre puanlar', () => {
    expect(passwordScore('abc')).toBe(0)
    expect(passwordScore('abcdefgh')).toBe(1)
    expect(passwordScore('Merak2026!')).toBe(4)
  })

  it('giriş alanlarını Türkçe mesajlarla doğrular', () => {
    const r = loginSchema.safeParse({ email: 'nope', password: '', remember: false })
    expect(r.success).toBe(false)
    expect(r.error?.issues.map((i) => i.message)).toEqual(['Geçerli bir e-posta adresi yaz.', 'Şifreni yaz.'])
  })

  it('kayıtta güçlü şifre, geçerli kullanıcı adı ve kabul edilmiş koşullar ister', () => {
    const base = { name: 'Ada', username: 'ada_l', email: 'ada@example.com', password: 'Merak2026!', terms: true }
    expect(registerSchema.safeParse(base).success).toBe(true)
    expect(registerSchema.safeParse({ ...base, username: 'ada lovelace' }).success).toBe(false)
    expect(registerSchema.safeParse({ ...base, password: 'abcdefgh' }).success).toBe(false)
    expect(registerSchema.safeParse({ ...base, terms: false }).success).toBe(false)
  })

  it('sıfırlama şifrelerinin eşleştiğini kontrol eder', () => {
    const r = resetSchema.safeParse({ password: 'Merak2026!', confirm: 'Merak2026?' })
    expect(r.error?.issues[0]).toMatchObject({ path: ['confirm'], message: 'Şifreler eşleşmiyor.' })
  })
})
