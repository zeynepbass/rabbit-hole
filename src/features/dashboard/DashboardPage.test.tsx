import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Outlet } from 'react-router'
import { signInDemo } from '@/services/__tests__/helpers'
import { renderRoutes } from '@/test/render'
import { DashboardPage } from './DashboardPage'

const openSearch = vi.fn()
const routes = [
  { element: <Outlet context={{ openSearch }} />, children: [{ path: '/app', element: <DashboardPage /> }] },
  { path: '/app/maps/:mapId', element: <h1>Editör</h1> },
]

describe('DashboardPage', () => {
  beforeEach(signInDemo)

  it('greets the user and summarises their universe', async () => {
    renderRoutes(routes, '/app')
    expect(await screen.findByText('Zeynep.')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: '6 harita, tek bir gökyüzü' })).toBeInTheDocument()
    const maps = screen.getByRole('region', { name: 'Haritalarım' })
    expect(within(maps).getAllByRole('article')).toHaveLength(4)
    expect(await screen.findByRole('img', { name: /aktif gün/ })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Konu, harita ya da keşif ara/ }))
    expect(openSearch).toHaveBeenCalled()
  })

  it('starts a map from a question via the Q shortcut', async () => {
    renderRoutes(routes, '/app')
    await screen.findByText('Zeynep.')
    await userEvent.keyboard('q')
    const dialog = await screen.findByRole('dialog', { name: 'Bir sorudan başla' })
    await userEvent.type(within(dialog).getByLabelText('Merak ettiğin soru'), 'Neden rüya görürüz')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Haritayı başlat' }))
    expect(await screen.findByRole('heading', { name: 'Editör' })).toBeInTheDocument()
  })
})
