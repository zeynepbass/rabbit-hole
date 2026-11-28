import { screen } from '@testing-library/react'
import { renderPage } from '@/test/render'
import { LandingPage } from './LandingPage'

describe('LandingPage', () => {
  it('ziyaretçiler için hero, yolculuk şeridi ve eylem çağrılarını gösterir', async () => {
    renderPage(<LandingPage />)
    expect(await screen.findByRole('heading', { level: 1, name: /Merakının sınırı yok/ })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /Keşfetmeye Başla/ })[0]).toHaveAttribute('href', '/register')
    expect(screen.getByRole('list', { name: 'Bir önyargıdan insan davranışına' }).children).toHaveLength(5)
    for (const img of screen.getAllByRole('img')) expect(img).toHaveAccessibleName()
  })
})
