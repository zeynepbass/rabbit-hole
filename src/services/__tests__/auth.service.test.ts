import { DEMO_CREDENTIALS } from '@/data/seed'
import { authService } from '../auth.service'
import { resetForTests } from '../db'

describe('authService (sahte)', () => {
  beforeEach(() => resetForTests())

  it('hazır demo kullanıcıyla giriş yapar ve oturumu geri yükler', async () => {
    const user = await authService.login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password)
    expect(user.username).toBe('zeynepbas')
    expect(user).not.toHaveProperty('passwordHash')
    expect((await authService.getCurrentUser())?.id).toBe(user.id)
  })

  it('yanlış şifreyi alan düzeyinde hatayla reddeder', async () => {
    await expect(authService.login(DEMO_CREDENTIALS.email, 'yanlis')).rejects.toMatchObject({ field: 'password' })
  })

  it('yeni kullanıcı kaydeder, yinelenenleri engeller ve çıkış yapar', async () => {
    const user = await authService.register({ name: 'Ada', username: 'Ada', email: 'ada@example.com', password: 'Merak2026!' })
    expect(user.username).toBe('ada')
    await authService.logout()
    expect(await authService.getCurrentUser()).toBeNull()
    await expect(authService.register({ name: 'X', username: 'ada', email: 'x@example.com', password: 'Merak2026!' })).rejects.toMatchObject({ field: 'username' })
    await expect(authService.register({ name: 'X', username: 'yeni', email: 'ADA@example.com', password: 'Merak2026!' })).rejects.toMatchObject({ field: 'email' })
    expect((await authService.login('ada@example.com', 'Merak2026!')).id).toBe(user.id)
  })

  it('süresi dolmuş oturumları çıkış yapılmış sayar', async () => {
    await authService.login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password)
    const raw = JSON.parse(localStorage.getItem('rh:v1:session') ?? '{}')
    localStorage.setItem('rh:v1:session', JSON.stringify({ ...raw, expiresAt: '2000-01-01T00:00:00Z' }))
    expect(await authService.getCurrentUser()).toBeNull()
  })
})

describe('şifre sıfırlama (sahte)', () => {
  beforeEach(() => resetForTests())

  it('tek kullanımlık token üretir ve kullanıcının yeni şifreyle girmesini sağlar', async () => {
    const { demoToken } = await authService.requestPasswordReset(DEMO_CREDENTIALS.email)
    expect(demoToken).toBeTruthy()
    await authService.resetPassword(demoToken as string, 'YeniSifre!42')
    await expect(authService.login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password)).rejects.toThrow()
    expect((await authService.login(DEMO_CREDENTIALS.email, 'YeniSifre!42')).username).toBe('zeynepbas')
    await expect(authService.resetPassword(demoToken as string, 'Baska!4242')).rejects.toThrow('geçersiz')
  })

  it('bilinmeyen e-postalar için token üretmez', async () => {
    expect((await authService.requestPasswordReset('kimse@example.com')).demoToken).toBeNull()
  })
})
