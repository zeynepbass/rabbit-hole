import { relativeTime } from './format'

describe('relativeTime', () => {
  const now = new Date('2026-11-27T12:00:00Z')
  it('çok yakın tarihler için "az önce" döndürür', () => {
    expect(relativeTime('2026-11-27T11:59:40Z', now)).toBe('az önce')
  })
  it('saat ve günleri Türkçe biçimlendirir', () => {
    expect(relativeTime('2026-11-27T10:00:00Z', now)).toBe('2 saat önce')
    expect(relativeTime('2026-11-26T12:00:00Z', now)).toBe('dün')
  })
})
