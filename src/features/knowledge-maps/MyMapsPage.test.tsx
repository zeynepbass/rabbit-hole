import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signInDemo } from '@/services/__tests__/helpers'
import { renderRoutes } from '@/test/render'
import { MyMapsPage } from './MyMapsPage'

const routes = [
  { path: '/app/maps', element: <MyMapsPage /> },
  { path: '/app/maps/:mapId', element: <h1>Editör</h1> },
]

describe('MyMapsPage', () => {
  beforeEach(signInDemo)

  it('lists maps and filters by visibility tab and search', async () => {
    renderRoutes(routes, '/app/maps')
    expect(await screen.findByRole('link', { name: 'Zihnin Kısayolları' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', { name: /Herkese açık/ }))
    expect(screen.queryByRole('link', { name: 'Zihnin Kısayolları' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Mantar Ağları' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', { name: /Tümü/ }))
    await userEvent.type(screen.getByRole('searchbox', { name: 'Haritalarda ara' }), 'bizans')
    expect(screen.getAllByRole('article')).toHaveLength(1)
  })

  it('creates a map from ?new=1 and opens it in the editor', async () => {
    renderRoutes(routes, '/app/maps?new=1')
    const dialog = await screen.findByRole('dialog', { name: 'Yeni bilgi haritası' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Haritayı oluştur' }))
    expect(await within(dialog).findByText('Başlık en az 2 karakter olmalı.')).toBeInTheDocument()
    await userEvent.type(within(dialog).getByLabelText('Başlık'), 'Kara Delikler')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Haritayı oluştur' }))
    expect(await screen.findByRole('heading', { name: 'Editör' })).toBeInTheDocument()
  })

  it('deletes a map after confirmation', async () => {
    renderRoutes(routes, '/app/maps')
    await userEvent.click(await screen.findByRole('button', { name: 'Stoacılığın Haritası için işlemler' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Sil' }))
    const confirm = await screen.findByRole('dialog', { name: /Stoacılığın Haritası.*silinsin mi/ })
    await userEvent.click(within(confirm).getByRole('button', { name: 'Haritayı sil' }))
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Stoacılığın Haritası' })).not.toBeInTheDocument())
  })
})
