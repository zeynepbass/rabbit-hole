import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signInDemo } from '@/services/__tests__/helpers'
import { graphService } from '@/services/graph.service'
import { Toaster } from '@/components/ui/toaster'
import { renderRoutes } from '@/test/render'
import { DiscoverTopicPage } from './DiscoverTopicPage'
import { JourneyPage } from './JourneyPage'
import { JourneysPage } from './JourneysPage'

const routes = [
  { path: '/app/journeys', element: <JourneysPage /> },
  { path: '/app/journeys/:journeyId', element: <JourneyPage /> },
  { path: '/app/discover/:slug', element: <><DiscoverTopicPage /><Toaster /></> },
  { path: '/app/maps/:mapId', element: <h1>Editör</h1> },
]

describe('Keşif yolculuğu', () => {
  beforeEach(signInDemo)

  it('Psikoloji yolculuğunu durak durak gezer ve zinciri uzatır', async () => {
    renderRoutes(routes, '/app/journeys/jr_onyargi')
    expect(await screen.findByRole('heading', { level: 2, name: 'Karar Verme' })).toBeInTheDocument()
    expect(screen.getByText('Durak 3 / 5')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Sıradaki durak/ }))
    expect(await screen.findByRole('heading', { level: 2, name: 'Davranışsal Ekonomi' })).toBeInTheDocument()

    await userEvent.keyboard('{ArrowRight}')
    expect(await screen.findByRole('heading', { level: 2, name: 'İnsan Davranışı' })).toBeInTheDocument()

    const next = screen.getByRole('complementary', { name: 'Sonraki olası keşifler' })
    await userEvent.click(within(next).getByRole('button', { name: /Sosyal Psikoloji/ }))
    expect(await screen.findByRole('heading', { level: 2, name: 'Sosyal Psikoloji' })).toBeInTheDocument()
    expect(screen.getByText('Durak 6 / 6')).toBeInTheDocument()
  })

  it('yolculuklar sayfasından öne çıkan bir yolculuk başlatır', async () => {
    renderRoutes(routes, '/app/journeys')
    const featured = await screen.findByRole('region', { name: 'Örnek yolculuklar' })
    await userEvent.click(within(featured).getAllByRole('button', { name: /Bu yolculuğa çık/ })[1])
    expect(await screen.findByRole('heading', { level: 2, name: 'Zamanın Oku' })).toBeInTheDocument()
    expect(screen.getByText('Durak 1 / 4')).toBeInTheDocument()
  })

  it('keşfedilen bir konuyu haritaya ekler', async () => {
    renderRoutes(routes, '/app/discover/noroekonomi')
    expect(await screen.findByRole('heading', { level: 1, name: 'Nöroekonomi' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Haritama ekle' }))
    const dialog = await screen.findByRole('dialog', { name: 'Haritana ekle' })
    await userEvent.click(await within(dialog).findByRole('radio', { name: /Zihnin Kısayolları/ }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Haritaya ekle' }))
    await screen.findByText(/Nöroekonomi → Zihnin Kısayolları/)
    const graph = await graphService.load('map_zihin')
    expect(graph.nodes.some((n) => n.data.label === 'Nöroekonomi')).toBe(true)
  })

  it('keşif geçmişini filtrelerle gösterir', async () => {
    renderRoutes(routes, '/app/journeys')
    expect(await screen.findByText('“Özgür irade bir yanılsama mı?”')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Keşifler' }))
    expect(screen.queryByText('“Özgür irade bir yanılsama mı?”')).not.toBeInTheDocument()
  })
})
