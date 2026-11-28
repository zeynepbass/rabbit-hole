import { loginSchema, passwordScore, registerSchema, resetSchema } from './schemas'

describe('auth schemas', () => {
  it('scores password strength by rule count', () => {
    expect(passwordScore('abc')).toBe(0)
    expect(passwordScore('abcdefgh')).toBe(1)
    expect(passwordScore('Merak2026!')).toBe(4)
  })

  it('validates login fields with Turkish messages', () => {
    const r = loginSchema.safeParse({ email: 'nope', password: '', remember: false })
    expect(r.success).toBe(false)
    expect(r.error?.issues.map((i) => i.message)).toEqual(['Geçerli bir e-posta adresi yaz.', 'Şifreni yaz.'])
  })

  it('requires a strong password, valid username and accepted terms on register', () => {
    const base = { name: 'Ada', username: 'ada_l', email: 'ada@example.com', password: 'Merak2026!', terms: true }
    expect(registerSchema.safeParse(base).success).toBe(true)
    expect(registerSchema.safeParse({ ...base, username: 'ada lovelace' }).success).toBe(false)
    expect(registerSchema.safeParse({ ...base, password: 'abcdefgh' }).success).toBe(false)
    expect(registerSchema.safeParse({ ...base, terms: false }).success).toBe(false)
  })

  it('checks that reset passwords match', () => {
    const r = resetSchema.safeParse({ password: 'Merak2026!', confirm: 'Merak2026?' })
    expect(r.error?.issues[0]).toMatchObject({ path: ['confirm'], message: 'Şifreler eşleşmiyor.' })
  })
})
