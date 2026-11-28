import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signInDemo } from '@/services/__tests__/helpers'
import { renderRoutes } from '@/test/render'
import { ExplorePage } from './ExplorePage'

const routes = [
  { path: '/app/explore', element: <ExplorePage /> },
  { path: '/app/journeys/:id', element: <h1>Yolculuk</h1> },
]

describe('ExplorePage', () => {
  beforeEach(signInDemo)

  it('en çok beğenilen açık haritayı öne çıkarır, popüler haritaları yaratıcılarıyla listeler', async () => {
    renderRoutes(routes, '/app/explore')
    expect(await screen.findByRole('heading', { level: 2, name: 'Bilincin Kıyıları' })).toBeInTheDocument()
    const popular = screen.getByRole('region', { name: 'Popüler haritalar' })
    expect(within(popular).getAllByRole('article')).toHaveLength(6)
    expect(await within(popular).findByText('Elif Yıldız')).toBeInTheDocument()
  })

  it('kategori ve aramayla filtreler', async () => {
    renderRoutes(routes, '/app/explore')
    await screen.findByRole('region', { name: 'Popüler haritalar' })
    await userEvent.click(screen.getByRole('button', { name: 'Doğa' }))
    const results = await screen.findByRole('region', { name: 'Sonuçlar' })
    expect(await within(results).findAllByRole('article')).toHaveLength(2)
    await userEvent.type(screen.getByRole('searchbox', { name: 'Keşfette ara' }), 'mantar')
    expect(await within(results).findByRole('link', { name: 'Mantar Ağları' })).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Keşfette ara' }), 'xyz')
    expect(await screen.findByText('Bu aramayla eşleşen harita yok')).toBeInTheDocument()
  })

  it('örnek bir yolculuk başlatır', async () => {
    renderRoutes(routes, '/app/explore')
    const section = await screen.findByRole('region', { name: 'Örnek keşif yolculukları' })
    await userEvent.click(within(section).getAllByRole('button', { name: 'Yolculuğa çık' })[0])
    expect(await screen.findByRole('heading', { name: 'Yolculuk' })).toBeInTheDocument()
  })
})
