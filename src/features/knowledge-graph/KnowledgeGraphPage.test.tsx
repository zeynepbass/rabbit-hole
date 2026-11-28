import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signInDemo } from '@/services/__tests__/helpers'
import { renderRoutes } from '@/test/render'
import { KnowledgeGraphPage } from './KnowledgeGraphPage'
import { useEditorStore } from './store/editor-store'

const routes = [{ path: '/app/maps/:mapId', element: <KnowledgeGraphPage /> }]

describe('KnowledgeGraphPage', () => {
  beforeEach(signInDemo)

  it('loads the saved graph into an editable canvas', async () => {
    renderRoutes(routes, '/app/maps/map_zihin')
    expect(await screen.findByText('23 düğüm · 28 bağlantı')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Zihnin Kısayolları' })).toBeInTheDocument()
    expect(useEditorStore.getState().readOnly).toBe(false)
    expect(screen.getByRole('button', { name: 'Geri al' })).toBeDisabled()
  })

  it('opens the detail panel and the accessible topic list', async () => {
    renderRoutes(routes, '/app/maps/map_zihin')
    await screen.findByText('23 düğüm · 28 bağlantı')
    await userEvent.click(screen.getByRole('button', { name: 'Konu listesi' }))
    const list = screen.getByRole('region', { name: 'Konu listesi' })
    await userEvent.click(within(list).getByRole('button', { name: /Karar Verme/ }))
    expect(await screen.findByRole('complementary', { name: 'Karar Verme detayları' })).toBeInTheDocument()
    expect(screen.getByText(/İlişkili konular · 6/)).toBeInTheDocument()
  })

  it('opens other users’ public maps in read-only mode', async () => {
    renderRoutes(routes, '/app/maps/map_bilinc')
    expect(await screen.findByRole('button', { name: /Kopyala ve düzenle/ })).toBeInTheDocument()
    expect(useEditorStore.getState().readOnly).toBe(true)
  })

  it('shows an error for maps that do not exist', async () => {
    renderRoutes(routes, '/app/maps/yok')
    expect(await screen.findByRole('heading', { name: 'Harita açılamadı' })).toBeInTheDocument()
  })
})
