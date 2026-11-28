import { discoveryStreak } from './streak'

describe('discoveryStreak', () => {
  const now = new Date(2026, 10, 27, 12)
  const at = (daysAgo: number) => ({ createdAt: new Date(2026, 10, 27 - daysAgo, 10).toISOString() })

  it('counts consecutive active days ending today', () => {
    expect(discoveryStreak([at(0), at(1), at(2), at(4)], now)).toBe(3)
  })
  it('keeps yesterday’s streak alive when today has no activity yet', () => {
    expect(discoveryStreak([at(1), at(2)], now)).toBe(2)
  })
  it('returns 0 without recent activity', () => {
    expect(discoveryStreak([at(3)], now)).toBe(0)
  })
})
