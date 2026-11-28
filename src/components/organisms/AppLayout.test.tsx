import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signInDemo } from '@/services/__tests__/helpers'
import { renderRoutes } from '@/test/render'
import { AppLayout } from './AppLayout'

const routes = [
  {
    path: '/app',
    element: <AppLayout />,
    children: [
      { index: true, element: <h1>Ana sayfa içeriği</h1> },
      { path: 'maps/:id', element: <h1>Editör</h1> },
    ],
  },
]

describe('AppLayout', () => {
  beforeEach(signInDemo)

  it('offers a skip link, landmark navigation and marks the current page', async () => {
    renderRoutes(routes, '/app')
    expect(screen.getByRole('link', { name: 'İçeriğe geç' })).toHaveAttribute('href', '#main')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
    const navs = screen.getAllByRole('navigation', { name: 'Ana gezinme' })
    expect(navs.length).toBeGreaterThanOrEqual(2)
    expect(within(navs[0]).getByRole('link', { name: 'Ana sayfa' })).toHaveAttribute('aria-current', 'page')
  })

  it('opens the command palette with ⌘K and navigates with the keyboard', async () => {
    renderRoutes(routes, '/app')
    await screen.findByRole('link', { name: /Zihnin Kısayolları/ })
    await userEvent.keyboard('{Meta>}k{/Meta}')
    const input = await screen.findByRole('combobox', { name: 'Harita, konu ya da keşif ara' })
    await userEvent.type(input, 'kozmos')
    expect(await screen.findByRole('option', { name: /Kozmosun Dili/ })).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByRole('heading', { name: 'Editör' })).toBeInTheDocument()
  })
})
