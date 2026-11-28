import { discoveryStreak } from './streak'

describe('discoveryStreak', () => {
  const now = new Date(2026, 10, 27, 12)
  const at = (daysAgo: number) => ({ createdAt: new Date(2026, 10, 27 - daysAgo, 10).toISOString() })

  it('bugün biten ardışık aktif günleri sayar', () => {
    expect(discoveryStreak([at(0), at(1), at(2), at(4)], now)).toBe(3)
  })
  it('bugün henüz etkinlik yoksa dünkü seriyi korur', () => {
    expect(discoveryStreak([at(1), at(2)], now)).toBe(2)
  })
  it('yakın zamanda etkinlik yoksa 0 döndürür', () => {
    expect(discoveryStreak([at(3)], now)).toBe(0)
  })
})
