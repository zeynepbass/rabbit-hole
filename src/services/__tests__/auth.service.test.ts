import { DEMO_CREDENTIALS } from '@/data/seed'
import { authService } from '../auth.service'
import { resetForTests } from '../db'

describe('authService (mock)', () => {
  beforeEach(() => resetForTests())

  it('signs in the seeded demo user and restores the session', async () => {
    const user = await authService.login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password)
    expect(user.username).toBe('zeynepbas')
    expect(user).not.toHaveProperty('passwordHash')
    expect((await authService.getCurrentUser())?.id).toBe(user.id)
  })

  it('rejects a wrong password with a field-level error', async () => {
    await expect(authService.login(DEMO_CREDENTIALS.email, 'yanlis')).rejects.toMatchObject({ field: 'password' })
  })

  it('registers a new user, prevents duplicates and logs out', async () => {
    const user = await authService.register({ name: 'Ada', username: 'Ada', email: 'ada@example.com', password: 'Merak2026!' })
    expect(user.username).toBe('ada')
    await authService.logout()
    expect(await authService.getCurrentUser()).toBeNull()
    await expect(authService.register({ name: 'X', username: 'ada', email: 'x@example.com', password: 'Merak2026!' })).rejects.toMatchObject({ field: 'username' })
    await expect(authService.register({ name: 'X', username: 'yeni', email: 'ADA@example.com', password: 'Merak2026!' })).rejects.toMatchObject({ field: 'email' })
    expect((await authService.login('ada@example.com', 'Merak2026!')).id).toBe(user.id)
  })

  it('treats expired sessions as signed out', async () => {
    await authService.login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password)
    const raw = JSON.parse(localStorage.getItem('rh:v1:session') ?? '{}')
    localStorage.setItem('rh:v1:session', JSON.stringify({ ...raw, expiresAt: '2000-01-01T00:00:00Z' }))
    expect(await authService.getCurrentUser()).toBeNull()
  })
})

describe('password reset (mock)', () => {
  beforeEach(() => resetForTests())

  it('issues a one-time token and lets the user sign in with the new password', async () => {
    const { demoToken } = await authService.requestPasswordReset(DEMO_CREDENTIALS.email)
    expect(demoToken).toBeTruthy()
    await authService.resetPassword(demoToken as string, 'YeniSifre!42')
    await expect(authService.login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password)).rejects.toThrow()
    expect((await authService.login(DEMO_CREDENTIALS.email, 'YeniSifre!42')).username).toBe('zeynepbas')
    await expect(authService.resetPassword(demoToken as string, 'Baska!4242')).rejects.toThrow('geçersiz')
  })

  it('does not issue tokens for unknown e-mails', async () => {
    expect((await authService.requestPasswordReset('kimse@example.com')).demoToken).toBeNull()
  })
})
