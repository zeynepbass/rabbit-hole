import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signInDemo } from '@/services/__tests__/helpers'
import { renderRoutes } from '@/test/render'
import { KnowledgeGraphPage } from './KnowledgeGraphPage'
import { useEditorStore } from './store/editor-store'

const routes = [{ path: '/app/maps/:mapId', element: <KnowledgeGraphPage /> }]

describe('KnowledgeGraphPage', () => {
  beforeEach(signInDemo)

  it('kayıtlı grafı düzenlenebilir tuvale yükler', async () => {
    renderRoutes(routes, '/app/maps/map_zihin')
    expect(await screen.findByText('23 düğüm · 28 bağlantı')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Zihnin Kısayolları' })).toBeInTheDocument()
    expect(useEditorStore.getState().readOnly).toBe(false)
    expect(screen.getByRole('button', { name: 'Geri al' })).toBeDisabled()
  })

  it('detay panelini ve erişilebilir konu listesini açar', async () => {
    renderRoutes(routes, '/app/maps/map_zihin')
    await screen.findByText('23 düğüm · 28 bağlantı')
    await userEvent.click(screen.getByRole('button', { name: 'Konu listesi' }))
    const list = screen.getByRole('region', { name: 'Konu listesi' })
    await userEvent.click(within(list).getByRole('button', { name: /Karar Verme/ }))
    expect(await screen.findByRole('complementary', { name: 'Karar Verme detayları' })).toBeInTheDocument()
    expect(screen.getByText(/İlişkili konular · 6/)).toBeInTheDocument()
  })

  it('diğer kullanıcıların herkese açık haritalarını salt okunur modda açar', async () => {
    renderRoutes(routes, '/app/maps/map_bilinc')
    expect(await screen.findByRole('button', { name: /Kopyala ve düzenle/ })).toBeInTheDocument()
    expect(useEditorStore.getState().readOnly).toBe(true)
  })

  it('var olmayan haritalar için hata gösterir', async () => {
    renderRoutes(routes, '/app/maps/yok')
    expect(await screen.findByRole('heading', { name: 'Harita açılamadı' })).toBeInTheDocument()
  })
})
